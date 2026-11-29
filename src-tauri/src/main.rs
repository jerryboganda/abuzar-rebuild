// Desktop shell: starts the data server inside the process (127.0.0.1 only) and shows the UI in the webview.
// The database connection comes from DATABASE_URL or from `trader.conf` next to the executable (first line).
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

use std::net::SocketAddr;

fn parse_config(contents: &str) -> (Option<String>, bool) {
    let mut lines = contents.lines();
    let database_url = lines.next().map(str::trim).filter(|line| !line.is_empty()).map(str::to_string);
    let training_mode = lines.any(|line| line.trim().eq_ignore_ascii_case("TRAINING_MODE=1"));
    (database_url, training_mode)
}

fn configuration() -> (Option<String>, bool) {
    let (file_url, file_training_mode) = std::env::current_exe()
        .ok()
        .and_then(|exe| exe.parent().map(|parent| parent.join("trader.conf")))
        .and_then(|conf| std::fs::read_to_string(conf).ok())
        .map(|contents| parse_config(&contents))
        .unwrap_or((None, false));
    let database_url = std::env::var("DATABASE_URL").ok().filter(|url| !url.trim().is_empty()).or(file_url);
    let training_mode = file_training_mode
        || std::env::var("TRADER_TRAINING_MODE").is_ok_and(|value| value == "1");
    (database_url, training_mode)
}

fn configure_file_access(training_mode: bool) {
    if training_mode {
        std::env::remove_var("FS_UNRESTRICTED");
        let exe_dir = std::env::current_exe().ok().and_then(|exe| exe.parent().map(std::path::Path::to_path_buf));
        let root = exe_dir.unwrap_or_else(|| std::env::current_dir().expect("current directory")).join("training-files");
        std::fs::create_dir_all(&root).expect("create training file area");
        std::env::set_var("FS_ROOT", root);
    } else {
        std::env::set_var("FS_UNRESTRICTED", "1");
    }
}

fn main() {
    let (url, training_mode) = configuration();
    configure_file_access(training_mode);
    let url = url.unwrap_or_else(|| "postgres://postgres@127.0.0.1:5432/trader".to_string());
    std::env::set_var("DATABASE_URL", &url);
    let bind: SocketAddr = std::env::var("BIND").ok().and_then(|b| b.parse().ok()).unwrap_or_else(|| "127.0.0.1:8787".parse().unwrap());
    let rt = tokio::runtime::Builder::new_multi_thread().enable_all().build().expect("tokio runtime");
    rt.spawn(async move {
        let state = trader_server::AppState::with_training_mode(url, training_mode);
        let app = trader_server::router(state).layer(tower_http::cors::CorsLayer::permissive());
        match tokio::net::TcpListener::bind(bind).await {
            Ok(l) => {
                let _ = axum_serve(l, app).await;
            }
            Err(e) => eprintln!("cannot listen on {bind}: {e}"),
        }
    });
    tauri::Builder::default().run(tauri::generate_context!()).expect("error while running the Trader application");
}

async fn axum_serve(listener: tokio::net::TcpListener, app: trader_server::HttpRouter) -> std::io::Result<()> {
    trader_server::serve(listener, app).await
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn training_mode_requires_an_explicit_config_entry() {
        assert_eq!(
            parse_config("postgres://localhost/training\nTRAINING_MODE=1\n"),
            (Some("postgres://localhost/training".into()), true)
        );
        assert_eq!(parse_config("postgres://localhost/training\n"), (Some("postgres://localhost/training".into()), false));
        assert_eq!(parse_config("\ntraining_mode=1\n"), (None, true));
    }
}
