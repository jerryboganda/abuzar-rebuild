//! Trader application server.
//!
//! A thin, typed gateway between the UI runtime and PostgreSQL.  The original application was a two-tier client that talked
//! to SQL Server directly, with one connection and one implicit transaction per transaction object (`sqlca`, `lt_...`).
//! A *session* here is exactly that: a dedicated connection with the same transaction behaviour:
//!   * `autocommit = false`: the first statement starts a transaction that lasts until COMMIT / ROLLBACK
//!   * a failing statement only undoes itself (SQL Server semantics), implemented with a savepoint per statement
//!
//! Statements arrive with `$n` placeholders and JSON parameters and are executed with the simple query protocol, so every
//! result is returned in text form together with its PostgreSQL type name (the client decodes by type).

pub mod auth;
pub mod fiscal;
pub mod fs;
pub mod inet;
pub mod jobs;
pub mod sqlsub;

use std::collections::HashMap;
use std::sync::Arc;
use std::time::{Duration, Instant};

use axum::extract::State;
use axum::http::StatusCode;
use axum::response::{IntoResponse, Response};
use axum::routing::{get, post};
use axum::{Json, Router};
use serde::{Deserialize, Serialize};
use serde_json::{json, Value};
use sqlx::postgres::PgConnection;
use sqlx::{Column, Connection, Executor, Row, TypeInfo, ValueRef};
use tokio::sync::Mutex;

pub struct Session {
    conn: PgConnection,
    autocommit: bool,
    in_tx: bool,
    /// a statement that may have written ran since the last COMMIT / ROLLBACK
    dirty: bool,
    last_used: Instant,
}

#[derive(Clone)]
pub struct AppState {
    pub database_url: Arc<String>,
    pub training_mode: bool,
    pub sessions: Arc<Mutex<HashMap<String, Arc<Mutex<Session>>>>>,
}

impl AppState {
    pub fn new(database_url: String) -> Self {
        Self::with_training_mode(database_url, false)
    }

    pub fn with_training_mode(database_url: String, training_mode: bool) -> Self {
        Self { database_url: Arc::new(database_url), training_mode, sessions: Arc::new(Mutex::new(HashMap::new())) }
    }

    /// drop sessions that were idle: `clean` ones (nothing written since the last COMMIT / ROLLBACK) after `idle_clean`, the others after
    /// `idle_dirty`.  A client whose session was dropped opens a new one and repeats its request (HttpDb).
    pub async fn reap(&self, idle_clean: Duration, idle_dirty: Duration) {
        let mut map = self.sessions.lock().await;
        let mut dead = Vec::new();
        for (k, s) in map.iter() {
            if let Ok(g) = s.try_lock() {
                let limit = if g.dirty { idle_dirty } else { idle_clean };
                if g.last_used.elapsed() > limit {
                    dead.push(k.clone());
                }
            }
        }
        for k in dead {
            map.remove(&k);
        }
    }

    /// make room for one more session below `max` (PostgreSQL has a connection limit, windows open one session per transaction object):
    /// the sessions idle for the longest time go first - only ones that wrote nothing, unless they are idle for half an hour
    pub async fn make_room(&self, max: usize) -> bool {
        let mut map = self.sessions.lock().await;
        if map.len() < max {
            return true;
        }
        let mut idle: Vec<(String, Duration)> = Vec::new();
        for (k, s) in map.iter() {
            if let Ok(g) = s.try_lock() {
                let age = g.last_used.elapsed();
                if (!g.dirty && age > Duration::from_secs(2)) || age > Duration::from_secs(1800) {
                    idle.push((k.clone(), age));
                }
            }
        }
        idle.sort_by_key(|x| std::cmp::Reverse(x.1));
        // free a few more than needed so the next opens do not evict again
        let take = (map.len() + 1).saturating_sub(max) + 8;
        for (k, _) in idle.into_iter().take(take) {
            map.remove(&k);
        }
        map.len() < max
    }
}

#[derive(Debug, thiserror::Error)]
pub enum ApiError {
    #[error("unknown session")]
    NoSession,
    #[error("{0}")]
    Bad(String),
    #[error("{message}")]
    Db { code: String, message: String, detail: Option<String> },
}

impl IntoResponse for ApiError {
    fn into_response(self) -> Response {
        let (status, body) = match &self {
            ApiError::NoSession => (StatusCode::UNAUTHORIZED, json!({"error": {"code": "NOSESSION", "message": self.to_string()}})),
            ApiError::Bad(m) => (StatusCode::BAD_REQUEST, json!({"error": {"code": "BAD", "message": m}})),
            ApiError::Db { code, message, detail } => (StatusCode::OK, json!({"error": {"code": code, "message": message, "detail": detail}})),
        };
        (status, Json(body)).into_response()
    }
}

fn db_err(e: sqlx::Error) -> ApiError {
    match e {
        sqlx::Error::Database(d) => ApiError::Db { code: d.code().map(|c| c.to_string()).unwrap_or_default(), message: d.message().to_string(), detail: None },
        other => ApiError::Db { code: "XX000".into(), message: other.to_string(), detail: None },
    }
}

#[derive(Deserialize, Default)]
struct OpenReq {
    #[serde(default)]
    autocommit: bool,
    /// session time zone (`SET TIME ZONE`), applied when the connection opens, outside any transaction, so a rollback keeps it
    #[serde(default)]
    timezone: Option<String>,
    /// application user of the audit trail (`set_config('app.user', ...)`), applied the same way
    #[serde(default)]
    user: Option<String>,
}

/// an IANA time zone name or offset such as `Asia/Karachi`, `UTC`, `+05:00` (it is spliced into `SET TIME ZONE`)
fn valid_timezone(tz: &str) -> bool {
    !tz.is_empty() && tz.len() <= 64 && tz.chars().all(|c| c.is_ascii_alphanumeric() || matches!(c, '/' | '_' | '+' | '-' | ':'))
}

#[derive(Deserialize)]
struct StmtReq {
    sid: String,
    sql: String,
    #[serde(default)]
    params: Vec<Value>,
}

#[derive(Deserialize)]
struct SidReq {
    sid: String,
}

#[derive(Serialize)]
struct ColumnInfo {
    name: String,
    #[serde(rename = "type")]
    ty: String,
}

async fn health(State(st): State<AppState>) -> Json<Value> {
    let db = match PgConnection::connect(&st.database_url).await {
        Ok(mut c) => c.ping().await.is_ok(),
        Err(_) => false,
    };
    Json(json!({
        "ok": true,
        "db": db,
        "sessions": st.sessions.lock().await.len(),
        "training": st.training_mode
    }))
}

async fn open_session(State(st): State<AppState>, Json(req): Json<OpenReq>) -> Result<Json<Value>, ApiError> {
    let max: usize = std::env::var("MAX_SESSIONS").ok().and_then(|v| v.parse().ok()).unwrap_or(80);
    if !st.make_room(max).await {
        return Err(ApiError::Bad(format!("too many open sessions ({max}); close windows or raise MAX_SESSIONS (PostgreSQL max_connections)")));
    }
    let mut conn = PgConnection::connect(&st.database_url).await.map_err(db_err)?;
    // DateStyle MDY: the original's logins are all us_english (dateformat mdy), so date text such as the dashboard's
    // `CAST('11/09/2026' AS DATETIME)` is month first there; PostgreSQL would otherwise follow the cluster's locale.
    conn.execute("SET standard_conforming_strings = on; SET search_path TO dbo, public; SET DateStyle = 'ISO, MDY';").await.map_err(db_err)?;
    // one round trip instead of three for every session the client opens (the client used to send both as queries afterwards)
    let mut init = serde_json::Map::new();
    if let Some(tz) = req.timezone.as_deref() {
        if !valid_timezone(tz) {
            return Err(ApiError::Bad(format!("invalid time zone {tz:?}")));
        }
        conn.execute(format!("SET TIME ZONE '{tz}'").as_str()).await.map_err(db_err)?;
        init.insert("timezone".into(), json!(tz));
    }
    if let Some(user) = req.user.as_deref() {
        sqlx::query("SELECT set_config('app.user', $1, false)").bind(user).execute(&mut conn).await.map_err(db_err)?;
        // the Session Monitor lists the application's connections: the connection names its signed-in user, as the original's
        // session table (tempdb..SysIsolaation, filled at login) did
        sqlx::query("SELECT set_config('application_name', $1, false)").bind(format!("waseela ({user})")).execute(&mut conn).await.map_err(db_err)?;
        init.insert("user".into(), json!(user));
    }
    let sid = uuid::Uuid::new_v4().to_string();
    let s = Session { conn, autocommit: req.autocommit, in_tx: false, dirty: false, last_used: Instant::now() };
    st.sessions.lock().await.insert(sid.clone(), Arc::new(Mutex::new(s)));
    Ok(Json(json!({ "sid": sid, "init": init })))
}

async fn session(st: &AppState, sid: &str) -> Result<Arc<Mutex<Session>>, ApiError> {
    st.sessions.lock().await.get(sid).cloned().ok_or(ApiError::NoSession)
}

/// run `f` as one statement with SQL Server statement-level atomicity
async fn run_statement(s: &mut Session, sql: String, want_rows: bool) -> Result<(Vec<ColumnInfo>, Vec<Vec<Value>>, u64), ApiError> {
    s.last_used = Instant::now();
    let tx_mode = !s.autocommit;
    if tx_mode && !s.in_tx {
        s.conn.execute("BEGIN").await.map_err(db_err)?;
        s.in_tx = true;
    }
    if tx_mode {
        s.conn.execute("SAVEPOINT stmt").await.map_err(db_err)?;
    }
    let result = if want_rows {
        match s.conn.fetch_all(sql.as_str()).await {
            Ok(rows) => {
                let mut cols: Vec<ColumnInfo> = Vec::new();
                if let Some(r) = rows.first() {
                    cols = r.columns().iter().map(|c| ColumnInfo { name: c.name().to_string(), ty: c.type_info().name().to_lowercase() }).collect();
                }
                let mut data = Vec::with_capacity(rows.len());
                for r in &rows {
                    let mut row = Vec::with_capacity(cols.len());
                    for i in 0..cols.len() {
                        let raw = r.try_get_raw(i).map_err(db_err)?;
                        if raw.is_null() {
                            row.push(Value::Null);
                        } else {
                            let text = raw.as_str().map_err(|e| ApiError::Bad(e.to_string()))?;
                            row.push(Value::String(text.to_string()));
                        }
                    }
                    data.push(row);
                }
                // types sqlx does not name (citext, refcursor ...): a cursor is recognisable by its value, the rest is text
                for (i, c) in cols.iter_mut().enumerate() {
                    if c.ty == "?" {
                        let first = data.iter().find_map(|r| if let Value::String(t) = &r[i] { Some(t.as_str()) } else { None });
                        c.ty = if first.is_some_and(|t| t.starts_with("<unnamed portal") || t.starts_with("<portal")) { "refcursor".into() } else { "text".into() };
                    }
                }
                let n = data.len() as u64;
                Ok((cols, data, n))
            }
            Err(e) => Err(db_err(e)),
        }
    } else {
        match s.conn.execute(sql.as_str()).await {
            Ok(r) => Ok((Vec::new(), Vec::new(), r.rows_affected())),
            Err(e) => Err(db_err(e)),
        }
    };
    if tx_mode {
        match &result {
            Ok(_) => {
                s.conn.execute("RELEASE SAVEPOINT stmt").await.map_err(db_err)?;
            }
            Err(_) => {
                // undo only this statement; the transaction stays usable
                let _ = s.conn.execute("ROLLBACK TO SAVEPOINT stmt").await;
                let _ = s.conn.execute("RELEASE SAVEPOINT stmt").await;
            }
        }
    }
    result
}

async fn query(State(st): State<AppState>, Json(req): Json<StmtReq>) -> Result<Json<Value>, ApiError> {
    let sql = sqlsub::substitute(&req.sql, &req.params).map_err(|e| ApiError::Bad(e.to_string()))?;
    let sess = session(&st, &req.sid).await?;
    let mut s = sess.lock().await;
    let (cols, rows, _) = run_statement(&mut s, sql, true).await?;
    Ok(Json(json!({ "columns": cols, "rows": rows })))
}

async fn exec(State(st): State<AppState>, Json(req): Json<StmtReq>) -> Result<Json<Value>, ApiError> {
    let sql = sqlsub::substitute(&req.sql, &req.params).map_err(|e| ApiError::Bad(e.to_string()))?;
    let sess = session(&st, &req.sid).await?;
    let mut s = sess.lock().await;
    s.dirty = true;
    let (_, _, n) = run_statement(&mut s, sql, false).await?;
    Ok(Json(json!({ "rowcount": n })))
}

/// Call a translated stored procedure (`SELECT * FROM dbo.sp(...)`): the first row holds the status / INOUT values and one
/// refcursor per result set; every cursor that was opened is fetched completely and closed (see docs/SQL-TRANSLATION.md).
async fn call(State(st): State<AppState>, Json(req): Json<StmtReq>) -> Result<Json<Value>, ApiError> {
    let sql = sqlsub::substitute(&req.sql, &req.params).map_err(|e| ApiError::Bad(e.to_string()))?;
    let sess = session(&st, &req.sid).await?;
    let mut s = sess.lock().await;
    // cursors only live inside a transaction: autocommit sessions get one for the duration of the call
    let own_tx = s.autocommit;
    if own_tx {
        s.conn.execute("BEGIN").await.map_err(db_err)?;
    }
    s.dirty = true;
    let res = call_inner(&mut s, sql).await;
    if own_tx {
        let end = if res.is_ok() { "COMMIT" } else { "ROLLBACK" };
        let _ = s.conn.execute(end).await;
    }
    res.map(Json)
}

async fn call_inner(s: &mut Session, sql: String) -> Result<Value, ApiError> {
    let (cols, rows, _) = run_statement(s, sql, true).await?;
    let mut result_sets = Vec::new();
    if let Some(row) = rows.first() {
        for (i, c) in cols.iter().enumerate() {
            if c.ty == "refcursor" {
                if let Value::String(name) = &row[i] {
                    let q = format!("\"{}\"", name.replace('"', "\"\""));
                    let (rc, rr, _) = run_statement(s, format!("FETCH ALL FROM {q}"), true).await?;
                    let _ = s.conn.execute(format!("CLOSE {q}").as_str()).await;
                    result_sets.push(json!({ "column": c.name, "columns": rc, "rows": rr }));
                    continue;
                }
            }
        }
    }
    Ok(json!({ "columns": cols, "row": rows.first(), "resultsets": result_sets }))
}

async fn end_tx(st: &AppState, sid: &str, sql: &str) -> Result<Json<Value>, ApiError> {
    let sess = session(st, sid).await?;
    let mut s = sess.lock().await;
    s.last_used = Instant::now();
    if s.in_tx {
        s.conn.execute(sql).await.map_err(db_err)?;
        s.in_tx = false;
    }
    s.dirty = false;
    Ok(Json(json!({ "ok": true })))
}

async fn commit(State(st): State<AppState>, Json(req): Json<SidReq>) -> Result<Json<Value>, ApiError> {
    end_tx(&st, &req.sid, "COMMIT").await
}

async fn rollback(State(st): State<AppState>, Json(req): Json<SidReq>) -> Result<Json<Value>, ApiError> {
    end_tx(&st, &req.sid, "ROLLBACK").await
}

async fn close(State(st): State<AppState>, Json(req): Json<SidReq>) -> Result<Json<Value>, ApiError> {
    if let Some(s) = st.sessions.lock().await.remove(&req.sid) {
        // dropping the connection rolls back any open transaction
        drop(s);
    }
    Ok(Json(json!({ "ok": true })))
}

pub use axum::Router as HttpRouter;

/// serve `app` on `listener` (used by the desktop shell, which owns the process and the runtime)
pub async fn serve(listener: tokio::net::TcpListener, app: Router) -> std::io::Result<()> {
    axum::serve(listener, app).await
}

pub fn router(state: AppState) -> Router {
    Router::new()
        .route("/api/health", get(health))
        .route("/api/session", post(open_session))
        .route("/api/query", post(query))
        .route("/api/exec", post(exec))
        .route("/api/call", post(call))
        .route("/api/fs/read", post(fs::read))
        .route("/api/fs/write", post(fs::write))
        .route("/api/fs/exists", post(fs::exists))
        .route("/api/fs/delete", post(fs::delete))
        .route("/api/fs/copy", post(fs::copy))
        .route("/api/print/raw", post(fs::print_raw))
        .route("/api/backup", post(fs::backup))
        .route("/api/fiscal", post(fiscal::fiscal))
        .route("/api/inet", post(inet::inet))
        .route("/api/commit", post(commit))
        .route("/api/rollback", post(rollback))
        .route("/api/close", post(close))
        .with_state(state)
}
