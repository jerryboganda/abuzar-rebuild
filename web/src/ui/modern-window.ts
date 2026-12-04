import type { WinView } from './dom-ui.ts'
import type { PBObject } from '../runtime/object.ts'
import { windowSurfaceIssues, windowContentItems } from './window-surfaces.ts'
import type { WindowSurface } from './window-surfaces.ts'
import { modalWindowSurfaceByName } from './window-registry.ts'
import { ModernDwView } from './modern-dwview.ts'
import { planGrid, applyGrid, anchoredBox, resolveAnchors } from './grid-plan.ts'
import type { GridBox } from './grid-plan.ts'
import { useSourceTabOrder } from './source-tab-order.ts'

let nextWindow = 0

/**
 * An embedded container (a user object, a tab page) keeps its own Classic layout, so its fields have no Modern caption. A
 * field the source paints without a name takes the source text that captions it: the nearest text on its line to the left,
 * else the nearest text directly above it (`w_graph_color`: "Red:" before the red value and its scroll bar).
 */
function nameEmbeddedFields(view: WinView, container: PBObject, identity: string): void {
  const inside = (control: PBObject) => {
    for (let owner = control.parent; owner; owner = owner.parent) if (owner === container) return true
    return false
  }
  const box = (control: PBObject) => {
    const value = (name: string) => Number(control.props.get(name) ?? 0) || 0
    return { x: value('x'), y: value('y'), right: value('x') + value('width'), bottom: value('y') + value('height') }
  }
  const children = [...view.ctlViews].filter(([control]) => inside(control))
  const texts = children.filter(([control, binding]) => control.native === 'statictext' && !!binding.el.textContent?.trim() &&
    control.props.get('visible') !== false)
  for (const [control, binding] of children) {
    if (control.native === 'statictext') continue
    const field = binding.el.matches('input,select,textarea') ? binding.el :
      binding.el.querySelector<HTMLElement>('input:not([type=checkbox]):not([type=radio]),select,textarea')
    if (!field || field.hasAttribute('aria-label') || field.hasAttribute('aria-labelledby') ||
      (field as HTMLInputElement).labels?.length) continue
    const own = box(control)
    const peers = texts.filter(([text]) => text.parent === control.parent)
      .map(([text, binding]) => ({ element: binding.el, name: text.name, at: box(text) }))
    const left = peers.filter(({ at }) => at.right <= own.x + 4 && at.y < own.bottom && at.bottom > own.y)
      .sort((a, b) => b.at.right - a.at.right)[0]
    const above = peers.filter(({ at }) => at.bottom <= own.y + 4 && at.x < own.right && at.right > own.x)
      .sort((a, b) => b.at.bottom - a.at.bottom)[0]
    const caption = left ?? above
    if (!caption) continue
    caption.element.id ||= `${identity}-${caption.name}`
    field.setAttribute('aria-labelledby', caption.element.id)
  }
}

/** Reflow the existing controls; their runtime objects and event bindings stay intact. */
export function applyModernWindow(view: WinView): boolean {
  const surface = modalWindowSurfaceByName(view.w.className)
  if (!surface || !(view.modal || surface.sheet && view.sheet)) return false
  // Only the window's own controls are mapped; children of an embedded container stay inside it.
  const controls = [...view.ctlViews].filter(([control]) => control.parent === view.w).map(([control]) => ({
    name: control.name, native: control.native, children: control.children.size,
  }))
  const issues = windowSurfaceIssues(controls, surface)
  const data = (surface.data ?? []).map((binding) => ({
    ...binding, view: [...view.ctlViews].find(([control]) => control.parent === view.w && control.name === binding.control)?.[1],
  }))
  for (const binding of data) {
    if (!(binding.view?.dw instanceof ModernDwView)) issues.push(`Missing data presentation: ${binding.control}`)
  }
  if (issues.length) {
    console.warn(`Classic window layout retained for ${surface.name}: ${issues.join('; ')}`)
    return false
  }
  const elements = new Map([...view.ctlViews].filter(([control]) => control.parent === view.w).map(([control, binding]) => [control.name, binding.el]))
  const identity = `modern-window-${++nextWindow}`
  const content = document.createElement('div')
  content.className = 'window-fields'
  const contentItems = new Map<string, HTMLElement>()
  // The source controls behind each content item, so the arrangement can follow their positions.
  const itemControls = new Map<string, string[]>()
  const sourceFrame = (name: string) => {
    const frame = elements.get(name)!
    frame.classList.add('window-frame')
    frame.setAttribute('role', 'presentation')
    const legend = frame.querySelector('legend')!
    legend.id = `${identity}-${name}`
    return { frame, legend }
  }
  // A groupbox with recorded members keeps its caption with exactly the content it encloses in the source (a positioned group of its
  // own); the main frame labels the whole content only when it encloses all of it, or when its members are not recorded.
  const members = surface.members ?? {}
  const holds = (frame: string): Set<string> => {
    const held = new Set<string>()
    const walk = (name: string) => { for (const member of members[name] ?? []) { held.add(member); walk(member) } }
    walk(frame)
    return held
  }
  const mainHoldsAll = !!surface.frame && windowContentItems(surface).every((item) => holds(surface.frame!).has(item))
  const containers = new Set([
    ...(surface.frame && members[surface.frame]?.length && !mainHoldsAll ? [surface.frame] : []),
    ...(surface.frames ?? []).filter((name) => members[name]?.length),
  ])
  if (surface.frame && containers.has(surface.frame)) sourceFrame(surface.frame)
  else if (surface.frame) {
    const { frame, legend } = sourceFrame(surface.frame)
    content.setAttribute('role', 'group')
    content.setAttribute('aria-labelledby', legend.id)
    // A source groupbox is a caption/frame, not a visibility container.
    content.append(frame)
  }
  for (const name of surface.frames ?? []) {
    const { frame } = sourceFrame(name)
    // A groupbox with recorded members is drawn over the area it encloses (see below); one without stays a caption above the plan.
    if (containers.has(name)) continue
    content.append(frame)
    contentItems.set(name, frame)
    // A groupbox frame encloses its fields: it is a container, not a peer on their rows, so it takes no part in the line plan.
  }
  for (const list of surface.lists ?? []) {
    const input = elements.get(list.control)!
    input.id = `${identity}-${list.control}`
    const group = document.createElement('div')
    group.className = 'window-list'
    if (list.caption) {
      const { frame, legend } = sourceFrame(list.caption)
      input.setAttribute('aria-labelledby', legend.id)
      group.append(frame, input)
    } else if (list.name) {
      input.setAttribute('aria-label', list.name)
      group.append(input)
    } else {
      const text = elements.get(list.label!)!
      text.id = `${identity}-${list.label}`
      text.classList.add('window-caption')
      input.setAttribute('aria-labelledby', text.id)
      group.append(text, input)
    }
    content.append(group)
    contentItems.set(list.control, group)
    itemControls.set(list.control, [list.control, ...(list.caption ? [list.caption] : list.label ? [list.label] : [])])
  }
  for (const field of surface.fields) {
    const input = elements.get(field.control)!
    const text = field.label ? elements.get(field.label)! : Object.assign(document.createElement('span'), {
      className: 'presentation-visually-hidden', textContent: field.name,
    })
    input.id = `${identity}-${field.control}`
    text.id = `${identity}-${field.label ?? field.control + '-name'}`
    input.setAttribute('aria-labelledby', text.id)
    // The caption names the field (aria-labelledby) but is not bound to it: clicking a caption does not move the focus (and so fires
    // no GetFocus), as in Classic.
    const label = document.createElement('label')
    label.append(text)
    const group = document.createElement('div')
    group.className = 'window-field'
    group.append(label, input)
    content.append(group)
    contentItems.set(field.control, group)
    itemControls.set(field.control, [field.control, ...(field.label ? [field.label] : [])])
  }
  for (const name of surface.captions ?? []) {
    const element = elements.get(name)!
    element.classList.add('window-caption')
    // a caption the source draws large (About's 30 pt "WASEELA", its 16 pt "Abuzar Consultancy") stays a heading: the uniform
    // caption type drew it at body size over the tall empty box its large font needed
    const sourcePx = parseFloat(element.style.fontSize)
    if (sourcePx >= 32) element.classList.add('window-caption-heading')
    else if (sourcePx >= 20) element.classList.add('window-caption-subheading')
    content.append(element)
    contentItems.set(name, element)
    itemControls.set(name, [name])
  }
  for (const name of surface.calendars ?? []) {
    const binding = [...view.ctlViews].find(([control]) => control.parent === view.w && control.name === name)![1]
    binding.calendar!.setModern(true)
    content.append(binding.el)
    contentItems.set(name, binding.el)
    itemControls.set(name, [name])
    view.el.classList.add('modern-calendar-window')
  }
  for (const binding of data) {
    if (binding.view?.dw instanceof ModernDwView) {
      binding.view.el.classList.add('window-data')
      binding.view.el.dataset.windowData = binding.control
      const labels = new Map((binding.labels ?? []).map((label) => {
        const element = elements.get(label.control)!
        element.id = `${identity}-${label.control}`
        return [label.field, element] as const
      }))
      binding.view.dw.useContextSurface(binding.surface, labels)
      content.append(binding.view.el)
      contentItems.set(binding.control, binding.view.el)
      // The captions that name the DataWindow's fields stay grid items of their own (beside it, as the source draws them): the
      // DataWindow keeps its own area, or it would be stretched over them and cover their text.
      itemControls.set(binding.control, [binding.control])
    }
  }
  for (const name of surface.embedded ?? []) {
    const element = elements.get(name)!
    element.classList.add('window-embedded')
    // A container keeps its own children and may be larger than the dialog: it scrolls, and as a scroll region it is focusable.
    const native = [...view.ctlViews].find(([control]) => control.parent === view.w && control.name === name)?.[0].native
    if (native && ['tab', 'userobject', 'olecustomcontrol', 'richtextedit', 'listview', 'datawindow'].includes(native)) {
      element.dataset.embeddedScroll = ''
      if (element.tabIndex < 0 && !element.querySelector('a[href],button,input,select,textarea,[tabindex]:not([tabindex="-1"])')) element.tabIndex = 0
    }
    content.append(element)
    contentItems.set(name, element)
    itemControls.set(name, [name])
    const container = [...view.ctlViews].find(([control]) => control.parent === view.w && control.name === name)?.[0]
    if (container) nameEmbeddedFields(view, container, `${identity}-${name}`)
  }
  for (const option of surface.options ?? []) {
    const element = elements.get(option.control)!
    // An option keeps its source tab stop: one without a TabOrder is not a tab stop, as in Classic.
    element.classList.add('window-option')
    // An option the source paints without text (its caption is a separate text, or none) still needs a name: its control name.
    const input = element.querySelector('input')
    if (input && !element.textContent?.trim() && !input.hasAttribute('aria-label') && !input.hasAttribute('aria-labelledby')) {
      input.setAttribute('aria-label', option.control.replace(/^(rb|cbx|cb|chk|ck)_/i, '').replace(/_/g, ' '))
    }
    content.append(element)
    contentItems.set(option.control, element)
    itemControls.set(option.control, [option.control])
  }
  // A command button the source places among the content (a "...." picker beside its option) and visible artwork (a photo, a colour
  // key, a progress bar) keep their source position in the content.
  for (const [names, className] of [[surface.buttons ?? [], 'window-button'], [surface.artwork ?? [], 'window-artwork']] as const) {
    for (const name of names) {
      const element = elements.get(name)!
      element.classList.add(className)
      // artwork keeps its source size (the reflow rules size other controls to their cell)
      if (className === 'window-artwork') {
        if (element.style.width) element.style.setProperty('--artwork-width', element.style.width)
        if (element.style.height) element.style.setProperty('--artwork-height', element.style.height)
      }
      content.append(element)
      contentItems.set(name, element)
      itemControls.set(name, [name])
    }
  }
  const flexible = new Set([...(surface.embedded ?? []), ...data.map((binding) => binding.control)])
  for (const name of surface.contentOrder ?? []) if (contentItems.has(name)) content.append(contentItems.get(name)!)
  // Every item is placed on the one grid by its source position, groupbox members included, so a field beside a groupbox keeps its
  // row (`em_dscode` beside the date box).  A groupbox with recorded members is drawn behind them over the area it encloses, with its
  // caption on its top band.  Its caption describes each member it encloses (aria-describedby): the members keep their place in the
  // accessibility tree even when a script hides the groupbox, as Classic paints them without it.
  const areas = new Map<string, HTMLElement>()
  for (const frame of containers) {
    const element = elements.get(frame)!
    element.classList.add('window-frame-area')
    element.dataset.windowFrame = frame
    element.setAttribute('aria-hidden', 'true')
    const legend = element.querySelector('legend')!
    const held = holds(frame)
    for (const name of held) {
      const item = contentItems.get(name)
      if (!item) continue
      item.dataset.windowFrameMember = [...(item.dataset.windowFrameMember ?? '').split(' ').filter(Boolean), frame].join(' ')
      for (const target of frameDescribed(item)) {
        const described = (target.getAttribute('aria-describedby') ?? '').split(/\s+/).filter(Boolean)
        if (!described.includes(legend.id)) target.setAttribute('aria-describedby', [...described, legend.id].join(' '))
      }
    }
    const first = ([...content.children] as HTMLElement[]).find((child) => [...held].some((name) => contentItems.get(name) === child))
    content.insertBefore(element, first ?? null)
    areas.set(frame, element)
  }
  if (surface.sourceLayout) arrangeSourceWindow(view, content, contentItems, areas, surface)
  else arrangeGrid(view, content, contentItems, itemControls, flexible, areas)
  const actions = document.createElement('footer')
  actions.className = 'window-actions'
  for (const name of surface.actions) actions.append(elements.get(name)!)
  // Approved design: the window's main action is the primary button (its default button, else the first Ok / Save / Print / Run)
  // (checked again once the window has painted: a caption can be set by the window's open script after the layout)
  const markPrimary = () => {
    if (actions.querySelector('.default, .ds-primary')) return
    const main = [...actions.querySelectorAll<HTMLButtonElement>('button')].find((button) => /^(ok|save|yes|apply|print|run|retrieve|post|search|find|generate|show|preview|process)/i.test(button.textContent?.trim() ?? ''))
    main?.classList.add('ds-primary')
  }
  markPrimary()
  requestAnimationFrame(markPrimary)
  setTimeout(markPrimary, 400)
  const auxiliary = (surface.auxiliary ?? []).map((name) => {
    const element = elements.get(name)!
    element.classList.add('window-auxiliary')
    return element
  })
  // Timing controls have no UI; keep their runtime element attached but invisible.
  const nonVisual = (surface.nonVisual ?? []).flatMap((name) => {
    const element = elements.get(name)
    if (!element) return []
    element.classList.add('window-nonvisual')
    element.hidden = true
    return [element]
  })
  view.client.replaceChildren(content, actions, ...auxiliary, ...nonVisual)
  view.el.classList.add('modern-window')
  view.el.classList.toggle('modern-data-window', data.length > 0)
  // A dialog the source drew wide (two columns of options, side-by-side lists) gets a wider card: its width follows the source width.
  const sourceWidth = Number(view.w.props?.get('width'))
  if (Number.isFinite(sourceWidth) && sourceWidth > 0) view.el.style.setProperty('--source-width', `${Math.round(sourceWidth * 0.21875)}px`)
  // Whatever takes the focus is brought into view (a field below the fold of a short window, the first field a dialog opens on, the field
  // an asynchronous DataWindow editor or a Tab wrap moves to). The check repeats once the layout has settled; a field already in view
  // never scrolls, so a redraw that restores the focus keeps the user's scroll position.
  const reveal = (editor: HTMLElement) => {
    if (!editor.isConnected || !editor.getClientRects().length) return
    const bounds = editor.getBoundingClientRect(), area = view.client.getBoundingClientRect()
    if (bounds.top < Math.max(area.top, 0) || bounds.bottom > Math.min(area.bottom, innerHeight)) editor.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
  // A late reflow (fonts, text size, a DataWindow settling) can push the focused field out of view after it took the focus.
  const clientContent = view.client.firstElementChild
  if (clientContent && typeof ResizeObserver !== 'undefined') {
    new ResizeObserver(() => {
      const active = document.activeElement
      if (active instanceof HTMLElement && view.client.contains(active)) reveal(active)
    }).observe(clientContent)
  }
  view.el.addEventListener('focusin', (event) => {
    const target = event.target
    if (!(target instanceof HTMLElement) || !view.client.contains(target)) return
    const editor = target.closest<HTMLElement>('input,select,textarea,button,[tabindex]')
    if (!editor) return
    reveal(editor)
    requestAnimationFrame(() => requestAnimationFrame(() => { if (document.activeElement === editor) reveal(editor) }))
  })
  const close = view.el.querySelector('.tbar .cls')
  if (close) {
    const button = document.createElement('button')
    button.type = 'button'
    button.className = 'cls'
    button.textContent = '\u00d7'
    button.setAttribute('aria-label', 'Close window')
    // a mouse control, as the Classic title-bar cross: no extra tab stop, and Enter in the window never closes it
    button.tabIndex = -1
    button.onclick = () => { void view.ui.rt.closeWindowByUser(view.w).catch((error) => view.ui.rt.onError(error)) }
    close.replaceWith(button)
  }
  useSourceTabOrder(view.el, view.client, [...view.ctlViews].map(([control, binding]) => ({ element: binding.el, taborder: control.props?.get('taborder') })))
  // A dialog with no tab stop (a view-only window, or fields without a source TabOrder) can still be scrolled from the keyboard:
  // the window itself takes the focus.
  const tabStops = [...view.client.querySelectorAll<HTMLElement>('a[href],input,select,textarea,button,[tabindex]')]
    .filter((element) => element.tabIndex >= 0 && !element.matches(':disabled'))
  if (!tabStops.length) view.el.tabIndex = 0
  return true
}

/**
 * The elements a groupbox caption describes: a DataWindow host or embedded container itself (its content is repainted), otherwise the
 * item's controls.
 */
export function frameDescribed(item: HTMLElement): HTMLElement[] {
  if (item.matches('.window-data,.window-embedded')) return [item]
  // the item's tab stops (a drop-down's choice list and its pointer-only toggle are not)
  const focusable = 'input,select,textarea,button,[tabindex]'
  // A drop-down copies its own ARIA names onto its inner fields: it is described on the drop-down itself.
  return [...new Set([item, ...item.querySelectorAll<HTMLElement>(focusable)].filter((target) => target.matches(focusable) && target.tabIndex >= 0 &&
    !target.closest('.window-data,.window-embedded,[role=listbox]')).map((target) => target.closest<HTMLElement>('.pb-dropdown') ?? target))]
}

/**
 * Source-proportional placement for dialogs whose rows overlap by less than a CSS grid track can represent: every item keeps
 * its source box, scaled to the dialog width, so the Classic row-sharing survives.  Labels are positioned over their source
 * boxes without enlarging the measured field.
 */
function arrangeSourceWindow(view: WinView, content: HTMLElement, items: ReadonlyMap<string, HTMLElement>,
  frames: ReadonlyMap<string, HTMLElement>, surface: WindowSurface): void {
  const raw = (name: string): GridBox | null => {
    const control = view.w.children?.get(name)
    if (!control?.props) return null
    // A control a script hides is not painted and must not stretch the content box of the visible layout.
    const visible = control.props.get('visible')
    if (visible === false || visible === 'false' || visible === '0' || visible === 'no') return null
    const at = (key: string) => { const value = control.props!.get(key); return value === undefined || value === null || value === '' ? 0 : Number(value) }
    const width = at('width'), height = at('height')
    // A control without a recovered height (a list or a frame sized at run time) takes its box from its members.
    if (!(width > 0) || !(height > 0)) return null
    return { key: name, left: at('x'), top: at('y'), right: at('x') + width, bottom: at('y') + height }
  }
  const membersOf = (frame: string): string[] => {
    const result: string[] = []
    const walk = (name: string) => {
      for (const member of surface.members?.[name] ?? []) { result.push(member); walk(member) }
    }
    walk(frame)
    return result
  }
  const frameBox = (name: string): GridBox | null => {
    const own = raw(name)
    const members = membersOf(name).map(raw).filter((box): box is GridBox => !!box)
    if (!own && !members.length) return null
    // A groupbox always encloses its recorded members.  A script may resize the frame at run time (the
    // criteria dialogs shrink their main frame); the painted area still covers every member.
    const all = own ? [own, ...members] : members
    const pad = own ? 0 : 8
    return {
      key: name,
      left: Math.min(...all.map((box) => box.left)) - pad,
      top: Math.min(...all.map((box) => box.top)) - (own ? 0 : 24),
      right: Math.max(...all.map((box) => box.right)) + pad,
      bottom: Math.max(...all.map((box) => box.bottom)) + pad,
    }
  }
  const placed = new Map<HTMLElement, GridBox>()
  for (const [name, element] of frames) {
    const box = frameBox(name)
    if (box) placed.set(element, box)
  }
  for (const [name, element] of items) {
    const box = raw(name)
    if (box) placed.set(element, box)
  }
  if (!placed.size) return
  const left = Math.min(...[...placed.values()].map((box) => box.left))
  const top = Math.min(...[...placed.values()].map((box) => box.top))
  const right = Math.max(...[...placed.values()].map((box) => box.right))
  const bottom = Math.max(...[...placed.values()].map((box) => box.bottom))
  const width = Math.max(1, right - left)
  const height = Math.max(1, bottom - top)
  content.classList.add('window-source-layout')
  content.style.position = 'relative'
  content.style.padding = '0'
  content.style.aspectRatio = `${width} / ${height}`
  content.style.height = 'auto'
  for (const [element, box] of placed) {
    element.style.position = 'absolute'
    element.style.margin = '0'
    element.style.padding = '0'
    element.style.boxSizing = 'border-box'
    element.style.left = `${(box.left - left) / width * 100}%`
    element.style.top = `${(box.top - top) / height * 100}%`
    element.style.width = `${(box.right - box.left) / width * 100}%`
    element.style.height = `${(box.bottom - box.top) / height * 100}%`
  }
  for (const frame of frames.values()) {
    frame.style.zIndex = '0'
  }
  const labelOf = (element: HTMLElement, editor: GridBox, name: string | undefined) => {
    const label = element.querySelector<HTMLElement>(':scope > label')
    if (!label) return
    const labelBox = name ? raw(name) : null
    label.style.position = 'absolute'
    label.style.margin = '0'
    if (labelBox) {
      label.style.left = `${(labelBox.left - editor.left) / Math.max(1, editor.right - editor.left) * 100}%`
      label.style.top = `${(labelBox.top - editor.top) / Math.max(1, editor.bottom - editor.top) * 100}%`
      label.style.width = `${(labelBox.right - labelBox.left) / Math.max(1, editor.right - editor.left) * 100}%`
      label.style.height = `${(labelBox.bottom - labelBox.top) / Math.max(1, editor.bottom - editor.top) * 100}%`
    } else {
      label.style.left = '0'
      label.style.bottom = '100%'
    }
    const input = element.querySelector<HTMLElement>('input,select,textarea,button')
    if (input) {
      input.style.width = '100%'
      input.style.height = '100%'
      input.style.boxSizing = 'border-box'
    }
  }
  for (const field of surface.fields) {
    const element = items.get(field.control)
    const editor = element ? placed.get(element) : undefined
    if (element && editor) labelOf(element, editor, field.label)
  }
  for (const list of surface.lists ?? []) {
    const element = items.get(list.control)
    const editor = element ? placed.get(element) : undefined
    if (element && editor) labelOf(element, editor, list.label ?? list.caption)
  }
}

/**
 * Structural parity with the Classic dialog: the content is placed on a CSS grid derived from the source positions of its controls
 * (controls that share a row share it, a tall list beside stacked fields spans them, columns follow the source widths).  The DOM
 * order, and so the tab order, is untouched.  A window whose controls carry no usable geometry keeps the single-column flow.
 */
/** Height of a groupbox caption in source units (one line of the dialog font). */
const LEGEND_BAND = 56
function arrangeGrid(view: WinView, content: HTMLElement, items: ReadonlyMap<string, HTMLElement>, controls: ReadonlyMap<string, readonly string[]>,
  flexible: ReadonlySet<string>, frames: ReadonlyMap<string, HTMLElement> = new Map()): void {
  const read = (name: string) => {
    const control = view.w.children?.get(name)
    // A groupbox that holds positioned members keeps its source area even while its own caption is hidden: its members may be visible.
    if (!control?.props || control.props.get('visible') === false && !frames.has(name)) return null
    // PowerBuilder stores no x or y of 0 (the default), so a control at the window's left or top edge has none.
    const at = (key: string) => { const value = control.props.get(key); return value === undefined || value === null || value === '' ? 0 : Number(value) }
    const box = { x: at('x'), y: at('y'), width: Number(control.props.get('width')), height: Number(control.props.get('height')) }
    // A drop-down's stored height includes its open list; it occupies one line when closed, as Classic paints it.
    if (/dropdown|combobox/.test(String(control.native ?? ''))) box.height = Math.min(box.height, 80)
    return Object.values(box).every(Number.isFinite) ? box : null
  }
  const anchors: { editor: GridBox; anchored: GridBox }[] = []
  for (const [key, names] of controls) {
    if (!items.has(key)) continue
    const asBox = (name: string): GridBox | null => {
      const part = read(name)
      return part ? { key: name, left: part.x, top: part.y, right: part.x + part.width, bottom: part.y + Math.max(1, part.height) } : null
    }
    const editor = asBox(names[0])
    if (!editor) continue
    // Embedded containers and DataWindows size themselves; they add no minimum row height.
    const flex = flexible.has(key) ? { flex: true } : {}
    anchors.push({ editor: { ...editor, key, ...flex }, anchored: { ...anchoredBox(key, editor, names.slice(1).flatMap((name) => { const box = asBox(name); return box ? [box] : [] })), ...flex } })
  }
  const boxes = resolveAnchors(anchors)
  // A groupbox area is planned with its members (its edges become grid lines, its top band a row for the caption) but is not an
  // editor: it never takes a caption's place, and it overlaps the members it encloses.
  const areas = new Map<string, HTMLElement>()
  for (const [name, element] of frames) {
    const part = read(name)
    if (!part) continue
    boxes.push({ key: name, left: part.x, top: part.y, right: part.x + part.width, bottom: part.y + Math.max(1, part.height), flex: true })
    areas.set(name, element)
    // The caption of a groupbox needs a band of its own: without one its first member starts on the caption's line.
    if (element.querySelector('legend')?.textContent?.trim()) {
      boxes.push({ key: `${name}:legend`, left: part.x, top: part.y, right: part.x + Math.min(part.width, 1), bottom: part.y + Math.min(LEGEND_BAND, Math.max(1, part.height)) })
    }
  }
  // One placed item has nothing to be arranged against; a groupbox around it does (a selection list inside its box).
  if (boxes.length < 2) return
  // Anything the plan does not place (the window frame and its legend, groupbox captions) stays full width above the plan.
  const placed = new Set([...boxes.map((box) => items.get(box.key)), ...areas.values()])
  const unplaced = ([...content.children] as HTMLElement[]).filter((child) => !placed.has(child))
  unplaced.forEach((child, index) => { child.style.gridColumn = '1 / -1'; child.style.gridRow = String(index + 1) })
  // A dialog of options (radio buttons, check boxes, captions) is planned on single lines; one of captioned fields on four-line cells.
  const placedItems = boxes.flatMap((box) => { const element = items.get(box.key); return element ? [element] : [] })
  const single = placedItems.filter((element) => element.matches('.window-option, .window-caption')).length
  applyGrid(content, planGrid(boxes), new Map([...items, ...areas]), unplaced.length, single * 2 > placedItems.length ? 2.7 : 4)
  // "Selectable  User(s)": a caption the source draws on the line of a list's own caption stays on that line.  The list (caption
  // above its box) starts on the caption's row, and the caption stands beside the list's caption instead of in a row above it.
  for (const [key, names] of controls) {
    const list = items.get(key)
    const label = names[1] ? read(names[1]) : null
    const listBox = read(names[0])
    if (!list?.classList.contains('window-list') || !label || !listBox) continue
    for (const [other, element] of items) {
      if (!element.classList.contains('window-caption')) continue
      const caption = read(other)
      if (!caption) continue
      const overlap = Math.min(caption.y + caption.height, label.y + label.height) - Math.max(caption.y, label.y)
      if (overlap < 0.5 * Math.min(caption.height, label.height) || caption.x < label.x || caption.x > listBox.x + listBox.width) continue
      const captionRow = Number.parseInt(element.style.gridRowStart, 10), listRow = Number.parseInt(list.style.gridRowStart, 10)
      if (Number.isFinite(captionRow) && Number.isFinite(listRow) && captionRow < listRow) list.style.gridRowStart = String(captionRow)
      element.classList.add('window-caption-inline')
      // beside the list's own caption: as far in as the source draws it
      element.style.gridColumnStart = list.style.gridColumnStart
      element.style.gridColumnEnd = list.style.gridColumnEnd
      element.style.paddingInlineStart = `calc(${(Math.max(0, caption.x - label.x) / Math.max(1, listBox.width) * 100).toFixed(1)}% + 1.5em)`
    }
  }
  // A form DataWindow the dialog captions itself ("Customer:" left of a one-field DataWindow, a group box named like its only
  // field): the dialog's caption is the visible one, level with the field; the DataWindow's own caption would say it twice.
  const plain = (text: string | null | undefined) => (text ?? '').replace(/&/g, '').replace(/[:\s]+$/g, '').replace(/\s+/g, ' ').trim().toLowerCase()
  for (const [key, element] of items) {
    if (!element.classList.contains('window-data')) continue
    const data = read(key)
    if (!data) continue
    let captioned = false
    for (const [other, caption] of items) {
      if (!caption.classList.contains('window-caption')) continue
      const box = read(other)
      if (!box || box.x + box.width > data.x + 40 || box.y + box.height <= data.y || box.y >= data.y + data.height) continue
      caption.classList.add('window-caption-beside')
      captioned = true
    }
    const legends = [...frames].flatMap(([name, frame]) => {
      const box = read(name)
      return box && data.x >= box.x && data.y >= box.y && data.x + data.width <= box.x + box.width + 8 && data.y + data.height <= box.y + box.height + 8 ?
        [plain(frame.querySelector('legend')?.textContent)] : []
    }).filter(Boolean)
    const settle = () => {
      if (element.querySelector('.surface-body-grid')) return
      const labels = [...element.querySelectorAll<HTMLElement>('.surface-field > .surface-label')].filter((label) => !label.classList.contains('presentation-visually-hidden'))
      element.classList.toggle('window-data-captioned', captioned || (labels.length === 1 && legends.includes(plain(labels[0].textContent))))
    }
    settle(); setTimeout(settle, 300); setTimeout(settle, 1200)
    // A DataWindow ends where the next control under it begins: the source lets a row of options start inside the DataWindow's
    // area (it is drawn taller than its fields), and the Modern fields, taller than the source's, would run under those options.
    const line = (value: string) => Number.parseInt(value, 10)
    const rowStart = line(element.style.gridRowStart), rowEnd = line(element.style.gridRowEnd)
    const columnStart = line(element.style.gridColumnStart), columnEnd = line(element.style.gridColumnEnd)
    if ([rowStart, rowEnd, columnStart, columnEnd].every(Number.isFinite)) {
      let end = rowEnd
      for (const [other, sibling] of items) {
        if (sibling === element || other === key || sibling.classList.contains('window-caption-beside')) continue
        const top = line(sibling.style.gridRowStart), left = line(sibling.style.gridColumnStart), right = line(sibling.style.gridColumnEnd)
        if (![top, left, right].every(Number.isFinite) || left >= columnEnd || right <= columnStart) continue
        if (top > rowStart && top < end) end = top
      }
      if (end < rowEnd) element.style.gridRowEnd = String(end)
    }
  }
  // Measured finish (the grid gives rows, not baselines).  It runs when the dialog has its content and again when it changes size.
  const beside: [HTMLElement, HTMLElement][] = []
  for (const [key, element] of items) {
    if (!element.classList.contains('window-data')) continue
    const data = read(key)
    if (!data) continue
    for (const [other, sibling] of items) {
      if (sibling === element) continue
      const box = read(other)
      if (!box || box.y + box.height <= data.y || box.y >= data.y + data.height) continue
      // the dialog's caption left of the DataWindow, or a button right of its field ("Retrieve" beside the Supplier drop-down)
      if (sibling.classList.contains('window-caption-beside') && box.x + box.width <= data.x + 40) beside.push([sibling, element])
      else if (sibling.tagName === 'BUTTON' && !sibling.classList.contains('window-embedded') && box.x >= data.x + data.width * 0.5) beside.push([sibling, element])
    }
  }
  const nested: [HTMLElement, HTMLElement][] = []
  const inside = new Map<HTMLElement, HTMLElement[]>()
  for (const [name, frame] of frames) {
    const box = read(name)
    if (!box) continue
    const within = (other: { x: number; y: number; width: number; height: number }) =>
      other.x >= box.x - 4 && other.y >= box.y - 4 && other.x + other.width <= box.x + box.width + 8 && other.y + other.height <= box.y + box.height + 8
    for (const [otherName, outer] of frames) {
      const outerBox = read(otherName)
      if (outer !== frame && outerBox && outerBox.width * outerBox.height > box.width * box.height && box.x >= outerBox.x - 4 && box.y >= outerBox.y - 4 &&
        box.x + box.width <= outerBox.x + outerBox.width + 8 && box.y + box.height <= outerBox.y + outerBox.height + 8) nested.push([frame, outer])
    }
    const content: HTMLElement[] = []
    for (const [key, element] of items) {
      const other = read(key)
      if (other && element !== frame && !element.classList.contains('window-frame-area') && within(other)) content.push(element)
    }
    inside.set(frame, content)
  }
  // captions that stand left of a field on its line
  const lead: HTMLElement[] = []
  const leadField = new Map<HTMLElement, HTMLElement>()
  for (const [key, caption] of items) {
    if (!caption.classList.contains('window-caption')) continue
    const box = read(key)
    if (!box) continue
    for (const [other, element] of items) {
      if (element === caption || element.classList.contains('window-caption') || element.classList.contains('window-frame-area')) continue
      const field = read(other)
      if (!field || field.y + field.height <= box.y || field.y >= box.y + box.height) continue
      const gap = field.x - (box.x + box.width)
      if (gap >= -8 && gap <= Math.max(60, box.width * 0.3)) { lead.push(caption); leadField.set(caption, element); break }
    }
  }
  const tucked = new Set<HTMLElement>()
  const finish = () => {
    if (!content.isConnected) return
    // captions left of their fields end at their fields when the source draws them right-aligned or starts them at different
    // places (one caption started 130px left of the others)
    const starts = lead.map((caption) => caption.getBoundingClientRect()).filter((rect) => rect.width > 0).map((rect) => rect.left)
    if (lead.length > 1 && (lead.some((caption) => /right|end/.test(getComputedStyle(caption).textAlign)) || Math.max(...starts) - Math.min(...starts) > 24))
      for (const caption of lead) {
        if (!/right|end/.test(getComputedStyle(caption).textAlign)) caption.style.textAlign = 'end'
        // and each ends the same distance before its field
        if (caption.classList.contains('window-caption-beside')) continue
        caption.style.translate = ''
        const field = leadField.get(caption)?.getBoundingClientRect(), own = caption.getBoundingClientRect()
        const shift = field && field.width ? field.left - 14 - own.right : 0
        if (Math.abs(shift) >= 1.5 && Math.abs(shift) <= 48) caption.style.translate = `${shift.toFixed(1)}px 0`
      }
    // a caption or a button beside a DataWindow stands level with the field it belongs to
    for (const [element, data] of beside) {
      // a caption the DataWindow took in as its field's caption already stands over that field
      if (data.querySelector('.surface-body-grid') || data.contains(element)) { element.style.translate = ''; continue }
      element.style.translate = ''
      const button = element.tagName === 'BUTTON'
      if (!button) element.style.textAlign = 'end'
      const own = element.getBoundingClientRect()
      const centre = button ? own.top + own.height / 2 : own.top + Number.parseFloat(getComputedStyle(element).paddingTop) + Number.parseFloat(getComputedStyle(element).lineHeight) / 2
      let best = Infinity, left = 0
      for (const editor of data.querySelectorAll<HTMLElement>('.surface-field :is(.surface-value,input,select,textarea,.dw-choice)')) {
        const rect = editor.getBoundingClientRect()
        if (!rect.height) continue
        const delta = rect.top + rect.height / 2 - centre
        if (Math.abs(delta) < Math.abs(best)) { best = delta; left = rect.left }
      }
      // a caption also ends the same distance before that field
      const across = button ? 0 : left - 14 - own.right
      const dx = Math.abs(across) >= 1.5 && Math.abs(across) <= 48 ? across : 0
      const dy = Number.isFinite(best) && Math.abs(best) >= 1.5 && Math.abs(best) <= 44 ? best : 0
      if (dx || dy) element.style.translate = `${dx.toFixed(1)}px ${dy.toFixed(1)}px`
    }
    // a group box keeps air between its title, its content and its border; a box inside another ends above the outer border
    for (const element of tucked) element.style.marginBottom = ''
    tucked.clear()
    for (const [frame, content] of inside) {
      frame.style.marginTop = ''; frame.style.marginBottom = ''
      const rect = frame.getBoundingClientRect()
      if (!rect.height) continue
      const rects = content.map((element) => element.getBoundingClientRect()).filter((r) => r.height > 0 && r.top >= rect.top - 2 && r.bottom <= rect.bottom + 60)
      if (!rects.length) continue
      const base = Number.parseFloat(getComputedStyle(frame).marginTop) || 0
      // only options count for the lower edge: a DataWindow's area is taller than the fields it shows
      const options = content.filter((element) => element.classList.contains('window-option')).map((element) => element.getBoundingClientRect()).filter((r) => r.height > 0)
      const top = options.length ? Math.min(...options.map((r) => r.top)) - rect.top : Infinity
      // the lower edge counts what is drawn: options, editors, and the fields of a DataWindow (its own area is taller than they are)
      const drawn = content.flatMap((element) => element.classList.contains('window-data') ?
        [...element.querySelectorAll<HTMLElement>('.surface-field,table.surface-grid,.surface-empty')].map((part) => part.getBoundingClientRect()) : [element.getBoundingClientRect()])
        .filter((r) => r.height > 0 && r.bottom <= rect.bottom + 40)
      const bottom = drawn.length ? rect.bottom - Math.max(...drawn.map((r) => r.bottom)) : Infinity
      const titled = !!frame.querySelector('legend')?.textContent?.trim()
      const need = titled ? 24 : 10
      if (top < need) frame.style.marginTop = `${(base - (need - top)).toFixed(1)}px`
      if (bottom < 12 && bottom > -40) {
        // never into what stands under it (the next group box, a caption, a field): 8px stay between them
        let room = Infinity
        for (const other of [...inside.keys(), ...items.values()]) {
          if (other === frame || content.includes(other) || !other.isConnected) continue
          const below = other.getBoundingClientRect()
          if (below.top >= rect.bottom - 2 && below.left < rect.right && below.right > rect.left) room = Math.min(room, below.top - rect.bottom - 8)
        }
        const grow = Math.min(12 - bottom, Math.max(0, room))
        if (grow > 0) frame.style.marginBottom = `${(-grow).toFixed(1)}px`
        // no room to grow (another box follows at once): the lowest field gives the air instead
        const short = Math.min(10, 12 - bottom - grow)
        if (short >= 2) for (const element of content) {
          if (element.classList.contains('window-data') || element.getBoundingClientRect().bottom < rect.bottom - bottom - 1) continue
          element.style.marginBottom = `${short.toFixed(1)}px`
          tucked.add(element)
        }
      }
    }
    for (const [frame, outer] of nested) {
      // an outer box a script hides is not drawn: there is no border to end above (its 0 bottom would collapse the inner box)
      const outerRect = outer.getBoundingClientRect()
      if (!outerRect.height) continue
      const gap = outerRect.bottom - frame.getBoundingClientRect().bottom
      if (gap < 9 && !frame.style.marginBottom) frame.style.marginBottom = `${(10 - gap).toFixed(1)}px`
    }
  }
  if (beside.length || inside.size || lead.length > 1) {
    finish(); setTimeout(finish, 350); setTimeout(finish, 1300)
    let queued = 0
    new ResizeObserver(() => { cancelAnimationFrame(queued); queued = requestAnimationFrame(finish) }).observe(content)
  }
}
