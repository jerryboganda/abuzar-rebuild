// DataWindow control, DataStore and DataWindowChild: the PowerScript-visible API on top of DwModel.
import { PBObject } from '../object.ts'
import type { Member } from '../object.ts'
import type { Runtime } from '../interp.ts'
import { Dec, PBDate, PBDateTime, PBTime, PBArray, PBRuntimeError, toNum, toStr, coerce } from '../values.ts'
import { compileDw } from '../../dw/expr.ts'
import { DwModel, DATA_MODIFIED, NEW, NEW_MODIFIED, NOT_MODIFIED, lookupDataWindows } from '../../dw/model.ts'
import type { DwRow } from '../../dw/model.ts'
import { argList, splitExpr } from '../../dw/def.ts'
import type { DwDef, DwObject } from '../../dw/def.ts'
import { commitDwValue, dwEditText, dwRequired } from '../../dw/edit.ts'
import { NTransaction } from './transaction.ts'
import { Ref } from '../interp.ts'

const bufferName = (v: unknown): string => String(v ?? 'primary!').replace(/!$/, '').toLowerCase()

export interface DwTextEditor {
  read(): string
  write(text: string): void
}

interface DwScriptText {
  model: DwModel
  row: number
  column: number
  record: DwRow
  text: string
}

/** `dw.object.<column>` : column properties and per-row values */
export class NDwColumn implements Member {
  dw: NDwBase
  col: string
  constructor(dw: NDwBase, col: string) {
    this.dw = dw
    this.col = col
  }
  pbGet(prop: string): unknown {
    const m = this.dw.model
    const path = `${this.col}.${prop}`
    if (!m) {
      // A DataWindow control without a definition (no DataObject yet, or the base class of an entry window) has no
      // columns and no objects.  The original answers 0 / '' and keeps running; a null reference would stop the
      // window's own Open script (the entry windows read the column count there to fill their column lists).
      const empty = emptyDescribe(path)
      return empty === '!' ? new NDwColumn(this.dw, path) : empty
    }
    // `object.column.visible` is an expression in many DataWindows
    // (`1~t0`).  Describe returns the expression string in the original, not
    // the static value half: the item form's security check compares it with
    // "1", and returning "1" would incorrectly reveal a hidden alias field.
    const dot = path.indexOf('.')
    if (dot > 0) {
      const obj = path.slice(0, dot)
      const attr = path.slice(dot + 1)
      if (attr === 'visible' || attr === 'protect') {
        const o = m.def.objects.find((x) => x.name.toLowerCase() === obj.toLowerCase())
        const raw = m.overrides.get(`${obj.toLowerCase()}.${attr}`) ?? o?.[attr]
        if (typeof raw === 'string') {
          const { value, expr } = splitExpr(raw)
          if (expr !== undefined) {
            const e = expr.trim()
            if (/^(0|1|true|false|yes|no)$/i.test(e)) return /^(1|true|yes)$/i.test(e) ? '1' : '0'
            return raw
          }
          return value
        }
      }
    }
    const v = m.describe(path)
    // `object.datawindow.column.count`: an unknown intermediate name continues the path
    return v === '!' ? new NDwColumn(this.dw, path) : v
  }
  pbSet(prop: string, v: unknown): void {
    this.dw.model?.setProperty(`${this.col}.${prop}`, typeof v === 'boolean' ? (v ? 'yes' : 'no') : toStr(v))
    this.dw.changed()
  }
  async pbIndex(idx: unknown[]): Promise<unknown> {
    await this.dw.ready
    const m = this.dw.model
    if (!m) return null
    if (this.col === 'data') {
      // object.data[row, col]
      return idx.length > 1 ? m.getItem(toNum(idx[0]), toNum(idx[1])) : null
    }
    return m.getValue(toNum(idx[0]), this.col)
  }
  pbSetIndex(idx: unknown[], v: unknown): void {
    const m = this.dw.model
    if (!m) return
    if (this.col === 'data') m.setItem(toNum(idx[0]), toNum(idx[1]), v)
    else m.setItem(toNum(idx[0]), this.col, v)
    this.dw.changed()
  }
}

/**
 * The properties of a DataWindow that has no definition: it has no columns and no objects, so the original answers
 * 0 and '' for them and '!' for every unknown property.
 */
function emptyDescribe(path: string): string {
  const p = path.toLowerCase()
  if (p === 'datawindow.column.count') return '0'
  if (p === 'datawindow.objects') return ''
  if (p === 'datawindow.processing') return '0'
  return '!'
}

export class NDwObject implements Member {
  dw: NDwBase
  constructor(dw: NDwBase) {
    this.dw = dw
  }
  pbGet(name: string): unknown {
    return new NDwColumn(this.dw, name)
  }
  pbSet(): void {
    /* assigning to dw.object itself is not meaningful */
  }
}

/** The controls that display one buffer (ShareData): a change made through any of them is shown by all, as in PowerBuilder. */
const shareGroups = new WeakMap<object, Set<NDwBase>>()

export class NDwBase extends PBObject {
  model: DwModel | null = null
  ready: Promise<void> = Promise.resolve()
  dwName = ''
  listeners = new Set<(selection?: 'column') => void>()
  private definitionRevision = 0
  private childControls = new Map<string, NDwBase>()
  private textEditor: { current: () => boolean; editor: DwTextEditor } | null = null
  private scriptText: DwScriptText | null = null
  private acceptingScriptText = false
  /** SetValidate() rules set by scripts at run time (they override the design-time validation) */
  validateRules = new Map<string, string>()

  constructor(rt: Runtime, className: string, native = 'datawindow') {
    super(rt, className, native)
  }
  /** the object that contains this DataWindow control (window, tab page, user object): PowerBuilder's GetParent */
  async n_getparent(): Promise<unknown> {
    return this.parent
  }

  changed(selection?: 'column'): void {
    for (const l of this.listeners) l(selection)
    const buf = this.model?.buf
    const group = buf ? shareGroups.get(buf) : undefined
    if (!group) return
    // the other controls sharing this buffer repaint the same change (their own listeners only: no echo back)
    for (const other of group) {
      if (other === this || other.destroyed || other.model?.buf !== buf) continue
      for (const l of other.listeners) l()
    }
  }

  bindTextEditor(model: DwModel, row: number, column: string, editor: DwTextEditor): () => void {
    const record = model.rowAt(row)
    const draft = this.scriptText
    if (draft?.model === model && draft.record === record && draft.column === model.colIndex(column)) {
      editor.write(draft.text)
      this.scriptText = null
    }
    const binding = {
      current: () => !this.destroyed && this.model === model && !!record &&
        model.rowAt(model.row) === record && model.colNames[model.col - 1] === column.toLowerCase(),
      editor,
    }
    this.textEditor = binding
    return () => { if (this.textEditor === binding) this.textEditor = null }
  }

  private clearScriptText(): void {
    if (this.model) this.model.acceptScriptText = null
    this.scriptText = null
  }

  override destroy(): void {
    if (this.destroyed) return
    this.definitionRevision++
    super.destroy()
    this.clearChildren()
    this.clearScriptText()
    this.textEditor = null
    try { this.changed() }
    finally {
      this.listeners.clear()
      if (this.model) shareGroups.get(this.model.buf)?.delete(this)
    }
  }

  private clearChildren(): void {
    for (const child of this.childControls.values()) child.destroy()
    this.childControls.clear()
  }

  private async acceptScriptText(model: DwModel, navigation = false): Promise<number> {
    const draft = this.scriptText
    if (!draft || draft.model !== model) return 1
    if (this.acceptingScriptText) {
      console.warn('The current script entry is still being validated. Wait for it to finish before continuing.')
      return -1
    }
    const object = model.def.objects.find((o) => o.type === 'column' && model.colIndex(o.name) === draft.column) ??
      { type: 'column', name: model.colNames[draft.column], band: 'detail' }
    const guard = () => {
      if (this.destroyed || this.model !== model || model.rowAt(draft.row) !== draft.record ||
        draft.column >= model.colNames.length || (this.scriptText && this.scriptText !== draft)) {
        throw new Error('The script edit no longer belongs to the original record. The draft was not written.')
      }
    }
    this.acceptingScriptText = true
    try {
      guard()
      draft.text = dwEditText(model, draft.column, object, draft.text)
      const result = draft.text === toStr(model.getItem(draft.row, draft.column + 1)) ? 'accepted' :
        await commitDwValue(this, model, draft.row, draft.column, object, draft.text, guard)
      if (result !== 'rejected' && this.scriptText === draft) this.scriptText = null
      return result === 'accepted' || navigation && result === 'discarded' ? 1 : -1
    } finally {
      this.acceptingScriptText = false
    }
  }

  private async acceptScriptNavigation(model: DwModel): Promise<boolean> {
    const row = model.row, column = model.col, record = model.rowAt(row)
    if (await this.acceptScriptText(model, true) === -1) return false
    return !this.destroyed && this.model === model && model.row === row && model.col === column &&
      model.rowAt(row) === record
  }

  /** itemfocuschanged is running: SelectText from its script must not raise it again */
  inItemFocus = false
  /** the item focus raised by InsertRow while another control owns the keyboard: SelectText in the handler must not take the keyboard over */
  quietItemFocus = false
  async fireItemFocus(row: number, col: string, quiet = false): Promise<unknown> {
    const prev = this.inItemFocus
    const prevQuiet = this.quietItemFocus
    this.inItemFocus = true
    this.quietItemFocus = quiet
    try {
      return await this.rt.fire(this, 'itemfocuschanged', [row, { name: col }])
    } finally {
      this.inItemFocus = prev
      this.quietItemFocus = prevQuiet
    }
  }

  /** a script that changes visibility, position or size of the control (`dw.visible = false`, `dw.width = ...`) must see the change on the screen */
  override pbSet(name: string, value: unknown): void {
    // the design-time `dataobject` is a declared property: a script that assigns another one must still load that definition
    if (name.toLowerCase() === 'dataobject') return this.setNative('dataobject', value)
    super.pbSet(name, value)
    if (['visible', 'enabled', 'x', 'y', 'width', 'height'].includes(name.toLowerCase())) this.changed()
  }
  async n_hide(): Promise<number> {
    this.pbSet('visible', false)
    return 1
  }
  async n_show(): Promise<number> {
    this.pbSet('visible', true)
    return 1
  }

  // ---------------------------------------------------------------- properties
  override declare(name: string, type: string, value?: unknown): void {
    super.declare(name, type, value)
    // the design-time `dataobject` property loads the definition as soon as the control is created
    if (name === 'dataobject' && typeof value === 'string' && value) this.setNative('dataobject', value)
  }
  override getNative(name: string): unknown {
    switch (name) {
      case 'object':
        return new NDwObject(this)
      case 'dataobject':
        return this.dwName
      case 'rowcount':
        return this.model?.rowCount() ?? 0
    }
    return super.getNative(name)
  }
  /**
   * The decompiler emitted `.borderstyle.<column>` for what the original
   * PowerBuilder code does as `.object.<column>` (list -> detail code reads
   * `id_dwcontrol.object.code[row]` in dozens of windows).  `borderstyle` is a
   * real control property, so the alias has to sit in front of the property
   * lookup for DataWindows only.
   */
  override pbGet(name: string): unknown {
    if (name === 'borderstyle') return new NDwObject(this)
    return super.pbGet(name)
  }
  override pbHas(name: string): boolean {
    if (name === 'borderstyle') return true
    return super.pbHas(name)
  }
  override hasNative(name: string): boolean {
    return name === 'object' || name === 'dataobject'
  }
  override setNative(name: string, value: unknown): void {
    if (name === 'dataobject') {
      this.dwName = toStr(value).toLowerCase()
      this.props.set('dataobject', this.dwName)
      this.ready = this.loadDef(this.dwName)
      return
    }
    super.setNative(name, value)
  }

  async loadDef(name: string): Promise<void> {
    if (this.destroyed) return
    const revision = ++this.definitionRevision
    const cat = this.rt.dwCatalog
    if (!cat || !name) {
      this.clearChildren()
      this.clearScriptText()
      this.model = null
      this.changed()
      return
    }
    const def = await cat.get(name)
    if (revision !== this.definitionRevision) return
    if (!def) {
      this.rt.noteMissing('dw:' + name)
      this.clearChildren()
      this.clearScriptText()
      this.model = null
      this.changed()
      return
    }
    const model = new DwModel(this.rt, name, def as DwDef)
    this.attach(model)
    // d_find is the one-field "Find" box of every list tab (w_multi_entry): no table, never saved.  Its scripts only ever write
    // find[1]; nothing gives it that row, so the box could not take a keystroke.  The search popups insert their own row in their
    // open event: once the window has had time to do so, a box still empty gets its row.
    if (name.toLowerCase() === 'd_find') {
      // the Find box of a list tab has its row at once: the window's opening writes the first row's name into find[1] (Priority
      // Setting, Lock Item Batches show "ZYTO 500MG TAB" in the original); a row given later lost that value
      if (this.parent?.name?.toLowerCase() === 'tabpage_list' && model.rowCount() === 0) {
        model.insertRow(0)
        this.changed()
        return
      }
      setTimeout(() => {
        if (this.destroyed || this.model !== model || model.rowCount() > 0) return
        model.insertRow(0)
        this.changed()
      }, 1500)
    }
  }

  attach(model: DwModel): void {
    this.definitionRevision++
    const prevTrans = this.model?.trans ?? null
    if (this.model !== model) this.clearChildren()
    this.clearScriptText()
    this.model = model
    model.acceptScriptText = () => this.acceptScriptText(model)
    if (prevTrans) model.trans = prevTrans
    else if (this.trans) model.trans = this.trans
    this.changed()
  }

  trans: NTransaction | null = null

  // ---------------------------------------------------------------- methods
  async m(): Promise<DwModel | null> {
    await this.ready
    return this.model
  }

  async n_settransobject(t: unknown): Promise<number> {
    this.trans = t instanceof NTransaction ? t : null
    const m = await this.m()
    if (m) m.trans = this.trans
    // PowerBuilder shares the transaction with the drop-down DataWindow children that have none of their own
    for (const child of this.childControls.values()) {
      if (child.destroyed || child.trans) continue
      child.trans = this.trans
      const cm = await child.m()
      if (cm && !cm.trans) cm.trans = this.trans
    }
    return 1
  }
  async n_settrans(t: unknown): Promise<number> {
    return this.n_settransobject(t)
  }
  async n_retrieve(...args: unknown[]): Promise<number> {
    const m = await this.m()
    if (!m) return -1
    const start = await this.rt.fire(this, 'retrievestart')
    if (start === 1) return 0
    const n = await m.retrieve(args)
    if (n < 0 && m.lastError) await this.reportDbError(m)
    await this.rt.fire(this, 'retrieveend', [n])
    this.changed()
    if (n > 0) await this.autoRetrieveChildren()
    return n
  }
  async n_update(accept = true, resetFlag = true): Promise<number> {
    const m = await this.m()
    if (!m) return -1
    const ok = await this.rt.fire(this, 'updatestart')
    if (ok === 1) return -1
    const r = await m.update(accept !== false, resetFlag !== false)
    if (r < 0 && m.lastError) await this.reportDbError(m)
    this.changed()
    return r
  }
  private async reportDbError(model: DwModel): Promise<void> {
    const message = model.lastError
    const response = await this.rt.fire(this, 'dberror', [-1, message, '', 'primary!', 0])
    if (this.native !== 'datastore' && response !== 1 && response !== 3) {
      await this.rt.ui?.messageBox('Database Error', message, 'stopsign!', 'ok!', 1)
    }
  }
  async n_rowcount(): Promise<number> {
    return (await this.m())?.rowCount() ?? 0
  }
  async n_filteredcount(): Promise<number> {
    return (await this.m())?.filteredCount() ?? 0
  }
  async n_deletedcount(): Promise<number> {
    return (await this.m())?.deletedCount() ?? 0
  }
  /** `dw.SetValidate(column, rule)` / `dw.GetValidate(column)` (run-time validation) */
  async n_setvalidate(col: unknown, rule: unknown): Promise<number> {
    const m = await this.m()
    const name = toStr(col)
    const i = m?.colIndex(name) ?? -1
    if (!m || i < 0) return -1
    const text = toStr(rule)
    if (text) this.validateRules.set(name.toLowerCase(), text)
    else this.validateRules.delete(name.toLowerCase())
    return 1
  }
  async n_getvalidate(col: unknown): Promise<string> {
    const name = toStr(col)
    const m = await this.m()
    const i = m?.colIndex(name) ?? -1
    if (!m || i < 0) return ''
    return this.validateRules.get(name.toLowerCase()) ?? this.columnValidation(i)
  }
  /** validation expression of a column: SetValidate override, then the design-time rule */
  columnValidation(i: number): string {
    const c = this.model?.def.table.columns[i] as { validation?: unknown } | undefined
    return c && typeof c.validation === 'string' ? c.validation : ''
  }
  /** validation message of a column (shown when the rule fails and ItemError has no handler) */
  columnValidationMessage(i: number): string {
    const c = this.model?.def.table.columns[i] as { validationmsg?: unknown } | undefined
    return c && typeof c.validationmsg === 'string' ? c.validationmsg : ''
  }
  async n_modifiedcount(): Promise<number> {
    const m = await this.m()
    return m ? m.buf.primary.filter((r) => r.st === DATA_MODIFIED || r.st === 3).length : 0
  }
  async n_getrow(): Promise<number> {
    return (await this.m())?.row ?? 0
  }
  async n_setrow(r: unknown): Promise<number> {
    const m = await this.m()
    if (!m) return -1
    const n = toNum(r)
    if (n < 1 || n > m.rowCount()) return -1
    const target = m.rowAt(n)
    if (m.row !== n && !(await this.acceptScriptNavigation(m))) return -1
    if (this.destroyed || this.model !== m || m.rowAt(n) !== target) return -1
    m.row = n
    this.changed()
    return 1
  }
  async n_scrolltorow(r: unknown): Promise<number> {
    const m = await this.m()
    if (!m) return -1
    const n = toNum(r)
    if (n < 1 || n > m.rowCount()) return -1
    if (m.row !== n) {
      const target = m.rowAt(n)
      if (!(await this.acceptScriptNavigation(m)) || m.rowAt(n) !== target) return -1
      m.row = n
      await this.rt.fire(this, 'rowfocuschanged', [n])
    }
    this.changed()
    return n
  }
  /** ScrollNextRow / ScrollPriorRow / ScrollNextPage / ScrollPriorPage: the row scrolled to, -1 without rows */
  private async scrollBy(delta: number): Promise<number> {
    const m = await this.m()
    if (!m || !m.rowCount()) return -1
    return this.n_scrolltorow(Math.min(m.rowCount(), Math.max(1, Math.max(1, m.row) + delta)))
  }
  async n_scrollnextrow(): Promise<number> {
    return this.scrollBy(1)
  }
  async n_scrollpriorrow(): Promise<number> {
    return this.scrollBy(-1)
  }
  async n_scrollnextpage(): Promise<number> {
    return this.scrollBy(10)
  }
  async n_scrollpriorpage(): Promise<number> {
    return this.scrollBy(-10)
  }
  /** SetSQLPreview(sql): the SQLPreview event is not raised (its handlers only adapt literals for SQL Server), so there is nothing to replace */
  async n_setsqlpreview(): Promise<number> {
    return 1
  }
  async n_insertrow(r: unknown = 0): Promise<number> {
    const m = await this.m()
    if (!m) return -1
    const n = m.insertRow(toNum(r))
    this.changed()
    if (n > 0 && this.childControls.size) await this.autoRetrieveChildren()
    // the new row is the current row and its current cell gets the item focus: the entry windows rely on it (dw_itemsdetail.itemfocuschanged sets
    // `editflag`, which `wf_validatedate` returns; ue_newform clears `ib_focusdetail` right before it so that the event does not open the item list)
    // (a grid that another DataWindow's keyboard focus has passed by gets no event: the Purchase Order sets the focus on its header first and inserts the detail row without opening the item list)
    if (n > 0 && m.colNames.length) {
      if (m.col < 1) m.col = 1
      type Win = { lastFocusDw: PBObject | null; focusLive: boolean; focusOwner: PBObject | null }
      let p: PBObject | null = this.parent
      while (p && !('lastFocusDw' in p)) p = p.parent
      const win = p as unknown as Win | null
      const holder = win ? (win.focusLive ? win.focusOwner : win.lastFocusDw) : null
      if (holder === this) {
        // a real keyboard focus change raises the event
        await this.fireItemFocus(n, m.colNames[m.col - 1], true)
      } else {
        // PowerBuilder does not raise ItemFocusChanged for a row inserted into an
        // unfocused grid.  The entry windows still need their dirty flag for
        // wf_validatedate(); mark it directly without simulating a focus (that
        // used to open the item list as soon as Cash Sale or Purchase opened).
        let w: PBObject | null = this.parent
        while (w && !w.props.has('editflag')) w = w.parent
        if (w) w.props.set('editflag', true)
      }
    }
    return n
  }
  async n_deleterow(r: unknown = 0): Promise<number> {
    const m = await this.m()
    if (!m) return -1
    const n = m.deleteRow(toNum(r))
    if (this.scriptText?.model === m && !m.buf.primary.includes(this.scriptText.record)) this.scriptText = null
    this.changed()
    return n
  }
  async n_reset(): Promise<number> {
    const m = await this.m()
    this.scriptText = null
    m?.reset()
    this.changed()
    return 1
  }
  async n_resetupdate(): Promise<number> {
    ;(await this.m())?.resetUpdate()
    return 1
  }
  async n_setitem(row: unknown, col: unknown, val: unknown): Promise<number> {
    const m = await this.m()
    if (!m) return -1
    const r = m.setItem(toNum(row), typeof col === 'number' ? col : toStr(col), val)
    // SetItem on the current row and column also replaces what the edit control holds, typed or not, as in PowerBuilder: the
    // Credit Sale's Enter handler sets the customer it found and then calls AcceptText (wf_setcustomerinfo); keeping the typed
    // "CRED" made that AcceptText fail ("You must select some Customer") and reset the customer to 0.
    if (r === 1 && toNum(row) === m.row && m.colIndex(typeof col === 'number' ? m.colNames[col - 1] ?? '' : toStr(col)) === m.col - 1) {
      for (const listener of this.currentItemSet) listener()
    }
    this.changed()
    return r
  }
  /** views with an open editor on the current cell: they show the value a script has just set there */
  readonly currentItemSet = new Set<() => void>()
  async getAny(row: unknown, col: unknown, buffer?: unknown, orig?: unknown): Promise<unknown> {
    const m = await this.m()
    if (!m) return null
    const c = typeof col === 'number' ? col : toStr(col)
    const b = bufferName(buffer)
    if (orig === true) {
      const r = m.rowAt(toNum(row), b)
      const i = m.colIndex(c)
      return r && i >= 0 ? (r.orig ?? r.v)[i] : null
    }
    return m.getValue(toNum(row), c, b)
  }
  async n_getitemstring(row: unknown, col: unknown, buffer?: unknown, orig?: unknown): Promise<unknown> {
    const v = await this.getAny(row, col, buffer, orig)
    return v === null ? null : toStr(v)
  }
  async n_getitemnumber(row: unknown, col: unknown, buffer?: unknown, orig?: unknown): Promise<unknown> {
    const v = await this.getAny(row, col, buffer, orig)
    return v === null ? null : toNum(v)
  }
  async n_getitemdecimal(row: unknown, col: unknown, buffer?: unknown, orig?: unknown): Promise<unknown> {
    const v = await this.getAny(row, col, buffer, orig)
    return v === null ? null : coerce('decimal', v)
  }
  async n_getitemdatetime(row: unknown, col: unknown, buffer?: unknown, orig?: unknown): Promise<unknown> {
    const v = await this.getAny(row, col, buffer, orig)
    if (v instanceof PBDate) return new PBDateTime(v.n, 0)
    return v instanceof PBDateTime ? v : null
  }
  async n_getitemdate(row: unknown, col: unknown, buffer?: unknown, orig?: unknown): Promise<unknown> {
    const v = await this.getAny(row, col, buffer, orig)
    return v instanceof PBDateTime ? v.date : v instanceof PBDate ? v : null
  }
  async n_getitemtime(row: unknown, col: unknown, buffer?: unknown, orig?: unknown): Promise<unknown> {
    const v = await this.getAny(row, col, buffer, orig)
    return v instanceof PBDateTime ? v.time : v instanceof PBTime ? v : null
  }
  async n_getitemany(row: unknown, col: unknown): Promise<unknown> {
    return this.getAny(row, col)
  }
  async n_getitemstatus(row: unknown, col: unknown, buffer?: unknown): Promise<number | string> {
    const m = await this.m()
    if (!m) return -1
    const column = col === 0 || col === null ? null : typeof col === 'number' ? col : toStr(col)
    const st = m.getStatus(toNum(row), column, bufferName(buffer))
    // PowerBuilder returns the RowStatus / DWItemStatus enumeration, and every
    // recovered script compares it with `notmodified!`, `new!` ... (strings in
    // the runtime).  Returning the raw 0..3 made those comparisons always false.
    // A column's status is only NotModified! or DataModified! (New! / NewModified! describe rows): the Sale Template's
    // `if getitemstatus(row, "saleprice", primary!) = notmodified! then setitem(... saleprice ...)` left a new line without its price.
    if (column !== null) return st === NEW ? 'notmodified!' : st === NEW_MODIFIED ? 'datamodified!' : st === NOT_MODIFIED ? 'notmodified!' : st === DATA_MODIFIED ? 'datamodified!' : st
    return st === NOT_MODIFIED ? 'notmodified!' : st === DATA_MODIFIED ? 'datamodified!' : st === NEW ? 'new!' : st === NEW_MODIFIED ? 'newmodified!' : st
  }
  async n_setitemstatus(row: unknown, col: unknown, buffer: unknown, status: unknown): Promise<number> {
    const m = await this.m()
    if (!m) return -1
    const st = String(status).replace(/!$/, '').toLowerCase()
    const code = st === 'notmodified' ? NOT_MODIFIED : st === 'datamodified' ? DATA_MODIFIED : st === 'new' ? 2 : st === 'newmodified' ? 3 : toNum(status)
    const r = m.setStatus(toNum(row), col === 0 || col === null ? null : typeof col === 'number' ? col : toStr(col), code, bufferName(buffer))
    this.changed()
    return r
  }
  /** an invalid expression is an error code (-1 / -5), not a runtime error, as in PowerBuilder */
  async n_find(expr: unknown, start: unknown, end: unknown): Promise<number> {
    const m = await this.m()
    if (!m) return -1
    try {
      return await m.find(toStr(expr), toNum(start), toNum(end))
    } catch (e) {
      if (e instanceof PBRuntimeError && /DataWindow expression/.test(e.message)) return -5
      throw e
    }
  }
  async n_setfilter(text: unknown): Promise<number> {
    const m = await this.m()
    if (!m) return -1
    const t = toStr(text).trim()
    if (t && !/^(none|\?)$/i.test(t)) {
      try {
        compileDw(t)
      } catch {
        return -1
      }
    }
    return m.setFilter(toStr(text))
  }
  async n_filter(): Promise<number> {
    const m = await this.m()
    if (!m) return -1
    const r = await m.filter()
    this.changed()
    return r
  }
  async n_setsort(text: unknown): Promise<number> {
    const m = await this.m()
    if (!m) return -1
    for (const part of toStr(text).split(',')) {
      const expr = part.trim().replace(/\s+[AD]$/i, '').trim()
      if (!expr) continue
      try {
        compileDw(expr)
      } catch {
        return -1
      }
    }
    return m.setSort(toStr(text))
  }
  async n_sort(): Promise<number> {
    const m = await this.m()
    if (!m) return -1
    const r = await m.sort()
    // Native Sort resets the current row without firing row-focus events.
    if (r === 1 && m.sortText.trim()) m.row = m.rowCount() ? 1 : 0
    this.changed()
    return r
  }
  async n_groupcalc(): Promise<number> {
    ;(await this.m())?.touch()
    this.changed()
    return 1
  }
  async n_modify(text: unknown): Promise<string> {
    const m = await this.m()
    if (!m) return '!'
    const r = m.modify(toStr(text))
    this.changed()
    return r
  }
  async n_describe(text: unknown): Promise<string> {
    const m = await this.m()
    if (!m) return '!'
    const parts = toStr(text).split(/\s+/).filter(Boolean)
    return parts.map((p) => m.describe(p)).join('\n')
  }
  async n_accepttext(): Promise<number> {
    const m = await this.m()
    return m ? m.acceptText() : 1
  }
  async n_selectrow(row: unknown, sel: unknown): Promise<number> {
    const m = await this.m()
    if (!m) return -1
    const n = toNum(row)
    if (n === 0) {
      for (const r of m.buf.primary) r.sel = sel === true
    } else {
      const r = m.rowAt(n)
      if (!r) return -1
      r.sel = sel === true
    }
    this.changed()
    return 1
  }
  async n_isselected(row: unknown): Promise<boolean> {
    const m = await this.m()
    return !!m?.rowAt(toNum(row))?.sel
  }
  async n_getselectedrow(from: unknown): Promise<number> {
    const m = await this.m()
    if (!m) return 0
    for (let i = toNum(from); i < m.rowCount(); i++) if (m.buf.primary[i].sel) return i + 1
    return 0
  }
  async n_getcolumn(): Promise<number> {
    return (await this.m())?.col ?? 0
  }
  async n_setcolumn(c: unknown): Promise<number> {
    const m = await this.m()
    if (!m) return -1
    const i = m.colIndex(typeof c === 'number' ? c : toStr(c))
    if (i < 0) return -1
    if (m.col !== i + 1 && !(await this.acceptScriptNavigation(m))) return -1
    if (this.destroyed || this.model !== m || i >= m.colNames.length) return -1
    m.col = i + 1
    this.changed('column')
    return 1
  }
  async n_getcolumnname(): Promise<string> {
    const m = await this.m()
    return m && m.col > 0 ? m.colNames[m.col - 1] : ''
  }
  async n_gettext(): Promise<string> {
    const m = await this.m()
    if (!m || this.destroyed || !m.rowAt(m.row) || m.col < 1 || m.col > m.colNames.length) return ''
    if (this.textEditor?.current()) return this.textEditor.editor.read()
    if (this.scriptText?.model === m && this.scriptText.record === m.rowAt(m.row) && this.scriptText.column === m.col - 1) {
      return this.scriptText.text
    }
    return toStr(m.getItem(m.row, m.col))
  }
  async n_settext(t: unknown): Promise<number | null> {
    if (t === null || t === undefined) return null
    const m = await this.m()
    const record = m?.rowAt(m.row)
    if (!m || this.destroyed || !record || m.col < 1 || m.col > m.colNames.length) return -1
    const column = m.col - 1
    const object = m.def.objects.find((o) => o.type === 'column' && m.colIndex(o.name) === column) ??
      { type: 'column', name: m.colNames[column], band: 'detail' }
    const text = dwEditText(m, column, object, toStr(t))
    if (this.textEditor?.current()) {
      this.textEditor.editor.write(text)
      return 1
    }
    const draft = this.scriptText
    if (draft && draft.model === m && draft.record === record && draft.column === m.col - 1) {
      draft.text = text
    } else {
      if (draft) throw new Error('Accept or cancel the previous script edit before replacing it with another field.')
      this.scriptText = { model: m, row: m.row, column, record, text }
    }
    return 1
  }
  async n_setfocus(): Promise<number> {
    type Win = { lastFocusDw: PBObject | null; focusLive: boolean; focusOwner: PBObject | null }
    let p: PBObject | null = this.parent
    while (p && !('lastFocusDw' in p)) p = p.parent
    const win = p as unknown as Win | null
    if (win?.focusLive === false || !(await this.rt.ui?.focusDw?.(this, true))) this.rt.ui?.focus?.(this)
    if (!win) return 1
    if (!win.focusLive) win.lastFocusDw = this // the window is still opening: GetFocus comes when it is up
    else if (win.focusOwner !== this) {
      const from = win.focusOwner
      win.focusOwner = this
      if (from && from.native === 'datawindow') await this.rt.fire(from, 'losefocus')
      await this.rt.fire(this, 'getfocus')
    }
    return 1
  }
  /**
   * SelectText: select the text of the current editable cell. The item list's
   * Clicked script calls this on id_detail after writing icode/itemname; the
   * click has taken the DOM focus, so the detail editor has to be restored and
   * its item focus raised again (after the Clicked script has set its flags).
   */
  async n_selecttext(): Promise<number> {
    const m = await this.m()
    if (!m || m.row < 1 || m.col < 1) return 1
    const ui = this.rt.ui as { focusDw?: (o: PBObject) => Promise<boolean>; focus?: (o: PBObject) => void } | null
    if (this.quietItemFocus) return 1
    if (this.inItemFocus) {
      await ui?.focusDw?.(this)
      return 1
    }
    const row = m.row
    const col = m.colNames[m.col - 1]
    this.rt.post(async () => {
      const ok = await ui?.focusDw?.(this)
      if (!ok) {
        ui?.focus?.(this)
        return
      }
      const cur = this.model
      if (!cur || cur.row < 1 || cur.col < 1 || cur.colNames[cur.col - 1] !== col) return
      await this.fireItemFocus(cur.row, col)
    }, this)
    return 1
  }
  async n_setredraw(): Promise<number> {
    return 1
  }
  /** GetChild(column, ref DataWindowChild): returns 1 and stores the child in the reference, -1 when the column is not a drop-down DataWindow */
  async n_getchild(col: unknown, ref?: unknown): Promise<unknown> {
    const m = await this.m()
    if (!m || this.destroyed) return -1
    const name = toStr(col).toLowerCase()
    const o = m.def.objects.find((x) => x.type === 'column' && x.name.toLowerCase() === name)
    const report = o ? undefined : m.def.objects.find((x) => x.type === 'report' && x.name.toLowerCase() === name)
    if (report) return this.nestedReportChild(m, report, ref)
    const dddw = m.overrides.get(`${name}.dddw.name`) ?? o?.['dddw.name']
    const store = this.childControls
    let ch = store.get(name)
    if (ch && (ch.destroyed || ch.dwName !== dddw?.toLowerCase())) {
      ch.destroy()
      store.delete(name)
      ch = undefined
    }
    if (!ch) {
      if (!dddw) {
        // the variable receives an object even when the column has no DropDownDataWindow (GetChild returns -1): scripts that ignore the return code
        // go on calling SetTransObject / Retrieve on it, and the original's reports (w_reviewreport.wf_retrieve) rely on that
        if (ref instanceof Ref && (ref.get() === null || ref.get() === undefined)) await ref.set(new NDwBase(this.rt, 'datawindowchild', 'datawindowchild'))
        return -1
      }
      ch = new NDwBase(this.rt, 'datawindowchild', 'datawindowchild')
      ch.dwName = dddw.toLowerCase()
      lookupDataWindows.add(ch.dwName)
      ch.ready = ch.loadDef(ch.dwName)
      if (this.trans) ch.trans = this.trans
      // a script that retrieves the child (`idc_category.retrieve()`) changes what the column shows: the parent repaints
      ch.listeners.add(() => this.changed())
      store.set(name, ch)
    }
    await this.autoRetrieveChild(name, ch)
    if (ref instanceof Ref) {
      await ref.set(ch)
      return 1
    }
    return ch
  }
  /**
   * GetChild of a nested report (the report objects of a composite): the child is that report's DataWindow, and what a script
   * retrieves into it is what the composite shows (f_getnestedreport, 34 call sites; the sale reprint with summaries said
   * "Problem in Retrieving Report" because only drop-down columns had children).
   */
  private async nestedReportChild(m: DwModel, report: DwObject, ref: unknown): Promise<unknown> {
    const name = report.name.toLowerCase()
    const dataobject = m.reportObjectName(report).toLowerCase()
    const key = `report:${name}`
    let ch = this.childControls.get(key)
    if (ch && (ch.destroyed || ch.dwName !== dataobject || ch.model !== m.nested.get(name))) {
      ch.destroy()
      this.childControls.delete(key)
      ch = undefined
    }
    if (!ch) {
      if (!dataobject || !(await this.rt.dwCatalog?.get(dataobject))) return -1
      ch = new NDwBase(this.rt, 'datawindowchild', 'datawindowchild')
      ch.dwName = dataobject
      ch.ready = ch.loadDef(dataobject)
      await ch.ready
      if (!ch.model) return -1
      if (this.trans) ch.trans = this.trans
      if (!ch.model.trans?.db) ch.model.trans = m.trans
      m.nested.set(name, ch.model)
      ch.listeners.add(() => this.changed())
      this.childControls.set(key, ch)
    }
    if (ref instanceof Ref) {
      await ref.set(ch)
      return 1
    }
    return ch
  }
  /**
   * AutoRetrieve of a drop-down DataWindow: PowerBuilder retrieves an empty child (no retrieval arguments, AutoRetrieve = yes) with
   * the parent's transaction once the parent has rows (InsertRow / Retrieve), whether or not the column is ever drawn.  Scripts rely
   * on it: the report criteria windows fill their "Selectable" list boxes from `GetChild(...).RowCount()` right after InsertRow
   * (w_arg_manufacturers_v3, the category, user and area lists); retrieving only when the view drew the column left them empty.
   */
  private autoRetrieved = new WeakMap<NDwBase, { model: unknown; ready: Promise<void>; failed: boolean; error?: unknown }>()
  /** the outcome of this control's AutoRetrieve of a child, so the view does not retrieve the same list a second time */
  autoRetrieveOutcome(ch: NDwBase, model: unknown): { ready: Promise<void>; failed: boolean; error?: unknown } | undefined {
    const state = this.autoRetrieved.get(ch)
    return state && state.model === model ? state : undefined
  }
  private async autoRetrieveChild(name: string, ch: NDwBase): Promise<void> {
    const m = this.model
    if (!m || m.rowCount() < 1 || ch.destroyed || this.autoRetrieved.has(ch)) return
    const o = m.def.objects.find((x) => x.type === 'column' && x.name.toLowerCase() === name)
    const auto = String(m.overrides.get(`${name}.dddw.autoretrieve`) ?? o?.['dddw.autoretrieve'] ?? '').toLowerCase()
    if (auto !== 'yes') return
    const cm = await ch.m()
    if (!cm || cm.rowCount() > 0) return
    if (!ch.trans && this.trans) { ch.trans = this.trans; if (!cm.trans) cm.trans = this.trans }
    if (!cm.trans?.db || argList(cm.def).length) return
    const state: { model: unknown; ready: Promise<void>; failed: boolean; error?: unknown } = { model: cm, ready: Promise.resolve(), failed: false }
    this.autoRetrieved.set(ch, state)
    state.ready = (async () => {
      try { if (await ch.n_retrieve() < 0) state.failed = true } catch (error) { state.failed = true; state.error = error; this.rt.onError(error) }
    })()
    await state.ready
  }
  /** after InsertRow / Retrieve: the drop-down children a script already holds are retrieved as PowerBuilder does */
  private async autoRetrieveChildren(): Promise<void> {
    for (const [name, ch] of this.childControls) await this.autoRetrieveChild(name, ch)
  }
  async n_sharedata(other: unknown): Promise<number> {
    const m = await this.m()
    if (!m || !(other instanceof NDwBase)) return -1
    const o = await other.m()
    if (!o) return -1
    o.buf = m.buf
    let group = shareGroups.get(m.buf)
    if (!group) shareGroups.set(m.buf, group = new Set())
    group.add(this)
    group.add(other)
    other.changed()
    return 1
  }
  async n_sharedataoff(): Promise<number> {
    const m = await this.m()
    if (m) {
      const b = m.buf
      shareGroups.get(b)?.delete(this)
      m.buf = Object.assign(Object.create(Object.getPrototypeOf(b)), b)
      m.buf.primary = b.primary.slice()
    }
    return 1
  }
  async n_rowscopy(start: unknown, end: unknown, srcBuf: unknown, target: unknown, before: unknown, dstBuf: unknown): Promise<number> {
    const m = await this.m()
    if (!m || !(target instanceof NDwBase)) return -1
    const t = await target.m()
    if (!t) return -1
    const rows = (bufferName(srcBuf) === 'filter' ? m.buf.filtered : bufferName(srcBuf) === 'delete' ? m.buf.deleted : m.buf.primary).slice(toNum(start) - 1, toNum(end))
    const dst = bufferName(dstBuf) === 'filter' ? t.buf.filtered : bufferName(dstBuf) === 'delete' ? t.buf.deleted : t.buf.primary
    let at = Math.max(0, Math.min(dst.length, toNum(before) - 1))
    for (const r of rows) {
      const copy = { v: t.colNames.map((n, i) => (m.colIdx.has(n) ? this.cp(r.v[m.colIdx.get(n)!]) : t.defaultFor(i))), orig: null, st: 2, mod: new Set<number>(), sel: false }
      dst.splice(at++, 0, copy)
    }
    t.touch()
    target.changed()
    return 1
  }
  private cp(v: unknown): unknown {
    return v
  }
  async n_rowsdiscard(start: unknown, end: unknown, buf: unknown): Promise<number> {
    const m = await this.m()
    if (!m) return -1
    const list = bufferName(buf) === 'filter' ? m.buf.filtered : bufferName(buf) === 'delete' ? m.buf.deleted : m.buf.primary
    list.splice(toNum(start) - 1, toNum(end) - toNum(start) + 1)
    m.touch()
    this.changed()
    return 1
  }
  async n_rowsmove(start: unknown, end: unknown, srcBuf: unknown, target: unknown, before: unknown, dstBuf: unknown): Promise<number> {
    const r = await this.n_rowscopy(start, end, srcBuf, target, before, dstBuf)
    if (r > 0) await this.n_rowsdiscard(start, end, srcBuf)
    return r
  }
  async n_getmessage(): Promise<string> {
    return (await this.m())?.lastError ?? ''
  }
  async n_print(): Promise<number> {
    return (await this.rt.ui?.print?.(this)) ? 1 : -1
  }
  /** SaveAs(file, type, headers): without a file name the user is asked (a download) */
  async n_saveas(file: unknown = '', type: unknown = '', headers?: unknown): Promise<number> {
    const f = toStr(file)
    const h = headers === undefined || headers === null ? !f : headers === true || (typeof headers === 'number' && headers !== 0)
    return (await (this.rt.ui as { saveAs?: (c: unknown, f: string, t: string, h: boolean) => Promise<boolean> } | null)?.saveAs?.(this, f, toStr(type), h)) ? 1 : -1
  }
  async n_object(): Promise<unknown> {
    return new NDwObject(this)
  }
  async n_getdwchild(col: unknown): Promise<unknown> {
    return this.n_getchild(col)
  }
  async n_setposition(): Promise<number> {
    return 1
  }
  /** FindRequired reports the next required null and sets row to zero at the end of the search. */
  async n_findrequired(buffer?: unknown, row?: unknown, colNo?: unknown, colName?: unknown, updateOnly?: unknown): Promise<number | null> {
    const m = await this.m()
    if (!m) return -1
    if ([buffer, row, colNo, colName, updateOnly].some((value) => (value instanceof Ref ? value.get() : value) === null)) return null
    if (!(row instanceof Ref) || !(colNo instanceof Ref) || !(colName instanceof Ref)) return -1
    const which = bufferName(buffer)
    if (which !== 'primary' && which !== 'filter') return -1
    const rows = which === 'filter' ? m.buf.filtered : m.buf.primary
    const only = updateOnly === true || (typeof updateOnly === 'number' && updateOnly !== 0)
    const required = m.def.objects
      .filter((o) => dwRequired(o, m.overrides) && m.colIndex(o.name) >= 0)
      .map((o) => m.colIndex(o.name))
      .sort((a, b) => a - b)
    const startRow = Math.max(1, toNum(row.get()))
    const startColumn = Math.max(1, toNum(colNo.get()))
    for (let r = startRow; r <= rows.length; r++) {
      const dr = rows[r - 1]
      if (only && dr.st !== DATA_MODIFIED && dr.st !== NEW_MODIFIED) continue
      for (const ci of required) {
        if (r === startRow && ci + 1 < startColumn) continue
        const v = dr.v[ci]
        if (v === null || v === undefined) {
          await row.set(r)
          await colNo.set(ci + 1)
          await colName.set(m.colNames[ci])
          return 1
        }
      }
    }
    await row.set(0)
    await colNo.set(1)
    await colName.set('')
    return 1
  }
  /** SetTabOrder(column, n): column-level tab sequence */
  async n_settaborder(col: unknown, n: unknown): Promise<number> {
    const m = await this.m()
    if (!m || m.colIndex(typeof col === 'number' ? col : toStr(col)) < 0) return -1
    m.modify(`${typeof col === 'number' ? m.colNames[col - 1] : toStr(col)}.tabsequence=${toNum(n)}`)
    this.changed()
    return 1
  }
  async n_insertrow_array(): Promise<number> {
    return 1
  }
  async n_importstring(text: unknown): Promise<number> {
    const m = await this.m()
    if (!m) return -1
    let n = 0
    for (const line of toStr(text).split(/\r?\n/)) {
      if (!line) continue
      const cells = line.split('\t')
      const r = m.insertRow(0)
      cells.forEach((c, i) => m.setItem(r, i + 1, c))
      n++
    }
    this.changed()
    return n
  }
  async n_getsqlselect(): Promise<string> {
    return (await this.m())?.describe('datawindow.table.select') ?? ''
  }
  async n_setsqlselect(s: unknown): Promise<number> {
    const m = await this.m()
    if (!m) return -1
    m.modify(`datawindow.table.select='${toStr(s)}'`)
    return 1
  }
}

void PBArray
void Dec
