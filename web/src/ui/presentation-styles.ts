export const PRESENTATION_CSS = `
.presentation-ui,.presentation-settings,.modern-surface,.modern-window,.modern-entry-window,.mh-palette {
  --p-surface:#fff;--p-canvas:#f3f5f8;--p-rail:#edf1f6;--p-text:#192432;
  --p-muted:#4c5d70;--p-line:#7d8c9d;--p-accent:#0f6b6f;--p-on-accent:#fff;
  --p-selected:#e1f0ef;--p-danger:#b51c2b;--p-scale:1;
  --p-chrome:#13232a;--p-chrome-text:#e7f0f1;--p-chrome-muted:#a3b6bb;--p-chrome-line:#2c4249;--p-chrome-hover:#1d3138;--p-sunk:#eef1f4;--p-hair:#dde2e8;
  color-scheme:light;color:var(--p-text);font:calc(14px * var(--p-scale))/1.5 "IBM Plex Sans","Segoe UI",Tahoma,Arial,sans-serif;
}
.presentation-ui[data-theme=dark],.presentation-settings[data-theme=dark],.modern-surface[data-theme=dark],.modern-window[data-theme=dark],.modern-entry-window[data-theme=dark],.mh-palette[data-theme=dark] {
  color-scheme:dark;--p-surface:#161d23;--p-canvas:#0f1418;--p-rail:#1c252c;--p-text:#e6ecf1;
  --p-muted:#a9b5c1;--p-line:#7a8a9e;--p-accent:#4fb8b2;--p-on-accent:#06201f;
  --p-selected:#163331;--p-danger:#ffb5bd;
  --p-chrome:#0a1013;--p-chrome-text:#e6ecf1;--p-chrome-muted:#8fa2a7;--p-chrome-line:#22323a;--p-chrome-hover:#152027;--p-sunk:#1c252c;--p-hair:#27323b;
}
.presentation-ui {position:absolute;inset:0;display:grid;grid-template-columns:220px minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);background:var(--p-surface);}
.presentation-header {grid-column:1/-1;display:flex;align-items:center;flex-wrap:wrap;gap:12px;padding:10px 18px;border-bottom:1px solid var(--p-line);}
.presentation-header strong {font-weight:650;}
.presentation-header:not(.mh-context) span {color:var(--p-muted);flex:1;font-size:.86em;}
.presentation-sidebar {background:var(--p-rail);padding:14px;min-width:0;overflow:auto;display:flex;flex-direction:column;gap:10px;}
.presentation-sidebar label {display:block;font-weight:600;}
.presentation-sidebar input {width:100%;margin-top:6px;min-width:0;}
.presentation-sidebar p {margin:0;color:var(--p-muted);font-size:.86em;}
.presentation-commands {display:flex;flex-direction:column;gap:5px;}
.presentation-command {text-align:left;overflow-wrap:anywhere;}
.presentation-command .command-shortcut {float:right;padding-inline-start:12px;color:var(--p-muted);}
.presentation-command:disabled .command-shortcut {color:inherit;}
.presentation-module {display:flex;flex-direction:column;gap:5px;}
.presentation-module > summary {cursor:pointer;min-height:32px;padding:5px 10px;font-weight:600;overflow-wrap:anywhere;}
.presentation-module > summary:focus-visible {outline:2px solid var(--p-accent);outline-offset:2px;}
.presentation-module[open] > .presentation-command {margin-block-start:5px;}
.presentation-work {display:flex;flex-direction:column;min-width:0;min-height:0;}
.presentation-tabs {display:flex;gap:4px;padding:8px 12px 0;background:var(--p-rail);overflow-x:auto;min-height:42px;}
.presentation-tab {display:flex;align-items:center;flex:none;}
.presentation-tab>[role=tab] {border-radius:5px 0 0 0;white-space:nowrap;border-bottom:0;}
.presentation-tab>[aria-selected=true] {background:var(--p-surface);box-shadow:inset 0 2px var(--p-accent);}
.presentation-tab>button:last-child {min-width:30px;border-radius:0 5px 0 0;border-bottom:0;padding:4px;}
.presentation-compatibility {margin:0;padding:5px 14px;background:var(--p-canvas);color:var(--p-muted);font-size:.86em;}
.presentation-stage {position:relative;flex:1;min-height:0;min-width:0;color-scheme:light;color:#000;font:var(--font);}
.presentation-stage [hidden] {display:none!important;}
.keyboard-tabs>.strip {height:28px;overflow-x:auto;overflow-y:hidden;}
.keyboard-tabs>.strip>.t {flex:none;min-height:28px;cursor:pointer;}
.keyboard-tabs>.strip>.t:focus-visible {outline:2px solid currentColor;outline-offset:-3px;}
.keyboard-tabs>.strip>.t[aria-disabled=true] {cursor:default;}
.keyboard-tabs>.page {top:28px;}
.keyboard-tabs>.page:focus-visible {outline:2px solid currentColor;outline-offset:-3px;}
.presentation-ui .presentation-action,.presentation-settings button,.presentation-settings select,
.presentation-ui .presentation-sidebar input,.presentation-ui .presentation-command,.presentation-ui .presentation-tab button {
  font:inherit;min-height:32px;border:1px solid var(--p-line);border-radius:4px;padding:5px 10px;
  background:var(--p-surface);color:var(--p-text);cursor:pointer;
}
.presentation-ui[data-density=comfortable] .presentation-action,
.presentation-ui[data-density=comfortable] .presentation-command,
.presentation-settings[data-density=comfortable] button {min-height:42px;}
.presentation-ui .presentation-action:hover,.presentation-command:hover,.presentation-settings button:hover {background:var(--p-selected);}
.presentation-ui .presentation-action:focus-visible,.presentation-sidebar :focus-visible,
.presentation-tab button:focus-visible,.presentation-settings :focus-visible {outline:2px solid var(--p-accent);outline-offset:2px;}
.presentation-settings {width:min(650px,calc(100vw - 32px));max-width:calc(100vw - 32px);max-height:calc(100vh - 32px);overflow:auto;border:1px solid var(--p-line);border-radius:8px;padding:24px;background:var(--p-surface);box-shadow:0 8px 28px #00000040;}
.presentation-settings fieldset {min-width:0;margin:16px 0;padding:12px 14px;border:1px solid var(--p-line);border-radius:6px;}
.presentation-settings legend {padding:0 6px;font-weight:650;}
.presentation-print-families p {margin:6px 0;color:var(--p-muted);font-size:.9em;}
.presentation-print-families .print-family {display:grid;grid-template-columns:minmax(0,1fr) minmax(150px,auto);gap:8px 12px;align-items:center;margin-top:10px;}
.presentation-print-families .print-family label {font-weight:600;overflow-wrap:anywhere;}
.presentation-print-families .print-family select {min-width:0;}
.presentation-print-families .print-family p {grid-column:1/-1;margin:0;}
@media (max-width:520px) {.presentation-print-families .print-family {grid-template-columns:minmax(0,1fr);}}
.presentation-settings::backdrop {background:#0c192b70;}
.presentation-compatibility-dialog {position:fixed;inset:0;width:100vw;height:100vh;max-width:none;max-height:none;margin:0;padding:0;border:0;background:transparent;overflow:hidden;color-scheme:light;color:#000;font:var(--font);}
.presentation-compatibility-dialog::backdrop {background:#0c192b70;}
.presentation-modern-dialog[open] {display:grid;place-items:center;padding:16px;}
.modern-window.pbwin {position:relative!important;inset:auto!important;width:min(max(34em,calc(var(--source-width,0px) * 1.3)),100%)!important;height:auto!important;max-height:100%;min-height:0;border:1px solid var(--p-line);border-radius:8px;overflow:auto;background:var(--p-surface);box-shadow:0 8px 28px #00000040;}
.modern-window.pbwin>.tbar {height:auto;flex:none;padding:12px 16px;gap:12px;background:var(--p-surface);color:var(--p-text);align-items:flex-start;}
.modern-window .tbar .ic {display:none;}
.modern-window .tbar .ttl {font-size:1.35em;line-height:1.25;font-weight:650;white-space:normal;overflow-wrap:anywhere;align-self:center;}
.modern-window.window-untitled>.tbar {position:absolute;top:0;right:0;padding:12px 16px 0;}
.modern-window.window-untitled .ttl {display:none;}
.modern-window.window-untitled>.client {padding-top:20px;}
.modern-window.window-untitled .window-field:first-child label {min-height:calc(1em + 12px);padding-right:calc(2em + 20px);}
.modern-window .tbar .cls {flex:none;min-width:32px;min-height:32px;width:auto;height:auto;font:inherit;padding:0 8px;color:var(--p-text);border:1px solid var(--p-line);border-radius:4px;background:var(--p-surface);cursor:pointer;}
.modern-window>.client {position:static;flex:none;overflow:visible;background:var(--p-surface)!important;padding:4px 20px 20px;}
.modern-window .window-fields {display:grid;gap:16px;}
.modern-window .window-field {display:grid;gap:6px;min-width:0;align-content:start;}
.modern-window .window-fields.has-grid {grid-template-columns:var(--grid-columns);grid-template-rows:var(--grid-rows);column-gap:0;row-gap:0;align-items:stretch;}
.modern-window .window-fields.has-grid > .grid-cell {padding:3px 8px;min-width:0;}
/* A field owns its content box, not the whole (possibly tall) source row track: adjacent rows must not visually swallow it.
   A list stretches over the rows it spans. */
.modern-window .window-fields.has-grid > .window-field {align-self:start;}
@media (max-width:520px) {
  .modern-window .window-fields.has-grid {grid-template-columns:minmax(0,1fr);grid-template-rows:none;row-gap:12px;}
  .modern-window .window-fields.has-grid > * {grid-column:auto!important;grid-row:auto!important;}
}
.modern-window .window-field:has(>input.hidden):has(>label>.hidden),.modern-window .window-field>label:has(>.hidden) {display:none;}
.modern-window .window-frame {min-width:0;border:0;margin:0;padding:0;background:transparent!important;color:var(--p-text)!important;}
/* A groupbox drawn over the area its members occupy on the grid: behind them, its caption on its top band, never taking a click. */
.modern-window .window-fields.has-grid > .window-frame-area {z-index:0;pointer-events:none;align-self:stretch;height:100%!important;box-sizing:border-box;border:1px solid var(--p-line)!important;border-radius:6px;margin:0 2px;padding:0 8px;}
.modern-window .window-fields.has-grid > .window-frame-area > legend {padding:0 4px;}
.modern-window .window-fields.has-grid > .grid-cell:not(.window-frame-area) {z-index:1;}
@media (max-width:520px) {.modern-window .window-fields.has-grid > .window-frame-area {border-width:0 0 1px!important;border-radius:0;margin:0;padding:0;}}
.modern-window .window-frame legend {padding:0;white-space:normal;overflow-wrap:anywhere;font-weight:600;color:var(--p-text)!important;background:transparent!important;}
.modern-window .window-list {display:grid;gap:6px;min-width:0;align-content:start;}
.modern-window .window-list select.ctl {min-width:0;min-height:10em;padding:6px;background:var(--p-surface)!important;border:1px solid var(--p-line)!important;border-radius:4px;}
/* A container or rich control kept as its original element (a tab control with its pages) scrolls inside the dialog instead of widening it. */
/* The container takes its cell's width (its source width would widen the dialog past a narrow screen) and keeps its own height; its
   children keep their Classic positions inside it and scroll there. */
.modern-window .window-embedded {position:relative!important;left:auto!important;top:auto!important;width:100%!important;max-width:100%;min-width:0;color:#000;background-color:#f0f0f0;color-scheme:light;}
/* Only a container (tab control, user object) scrolls; a link or text control never becomes a scroll region a keyboard cannot reach. */
.modern-window .window-embedded[data-embedded-scroll] {max-height:calc(100vh - 14em);overflow:auto;}
.modern-window .window-caption {white-space:normal;overflow-wrap:normal;background:transparent!important;color:var(--p-text)!important;}
.modern-window .window-option {display:flex;align-items:center!important;gap:8px;min-height:36px;padding:6px 0!important;white-space:normal;overflow-wrap:anywhere;background:transparent!important;color:var(--p-text)!important;}
.modern-window .window-option input {flex:none;accent-color:var(--p-accent);inline-size:24px;block-size:24px;margin:0;}
.modern-window .window-option span {outline:none!important;}
.modern-window .window-option:has(input:focus-visible) {outline:none;}
.modern-window .window-option input:is([type=radio],[type=checkbox]):focus-visible {outline:2px solid var(--p-accent)!important;outline-offset:2px;}
.modern-window[data-density=comfortable] .window-option {min-height:42px;}
/* Reflowed controls only: a container kept as its original element (a tab control, an embedded DataWindow) keeps its own size and its
   children keep their Classic positions and colours inside it. */
.modern-window .ctl:not(.window-embedded):not(.window-embedded *):not(.window-source-layout *) {position:static!important;inset:auto!important;width:100%!important;height:auto!important;font:inherit!important;color:var(--p-text)!important;}
/* A DataWindow host stays the containing block of its view: a view that falls back to Classic rendering (no surface for a dataobject a
   script assigns, print preview) is positioned inside its box, never over the dialog. */
.modern-window .ctl.window-data:not(.window-embedded):not(.window-embedded *):not(.window-source-layout *) {position:relative!important;}
/* Artwork (a picture, a colour key, a progress bar) keeps its source size, never wider than its cell. */
.modern-window .ctl.window-artwork:not(.window-embedded):not(.window-embedded *) {width:min(var(--artwork-width,100%),100%)!important;height:var(--artwork-height,auto)!important;overflow:hidden;}
/* A command button placed among the content (a "...." picker beside its option) is a Modern button at its natural width. */
.modern-window button.ctl.window-button:not(.window-embedded *) {width:auto!important;max-width:100%;justify-self:start;min-height:36px;padding:6px 14px;border:1px solid var(--p-line)!important;border-radius:4px;background:var(--p-surface)!important;color:var(--p-text)!important;cursor:pointer;}
.modern-window button.ctl.window-button:hover:not(:disabled):not(.window-embedded *) {background:var(--p-selected)!important;}
/* disabled and default states win over the reflow colours above */
.modern-window :is(input,textarea,select,button).ctl:disabled:not(.window-embedded *) {background:var(--p-canvas)!important;color:var(--p-muted)!important;cursor:default;}
.modern-window .window-actions button.ctl.default:not(:disabled):not(.window-embedded *) {color:var(--p-on-accent)!important;}
.modern-calendar-window.pbwin {width:min(27em,100%)!important;}
.modern-calendar-window>.client {padding-inline:8px;}
@media (max-width:400px) {.presentation-modern-dialog[open]:has(>.modern-calendar-window) {padding-inline:4px;}
  .modern-calendar-window>.client {padding-inline:2px;} .modern-window.modern-calendar-window .pb-calendar {padding-inline:0;}}
.modern-window .pb-calendar {width:100%!important;min-width:0;padding:4px;background:var(--p-surface)!important;border-color:var(--p-line);}
.modern-window .pb-calendar button,.modern-window .pb-calendar td,.modern-window .pb-calendar th {min-height:36px;font:inherit;}
.modern-window .pb-calendar td,.modern-window .pb-calendar th {height:2em;padding:3px 0;}
.modern-window .pb-calendar [aria-selected=true] {background:var(--p-accent);color:var(--p-on-accent);}
.modern-window .pb-calendar .calendar-trailing {color:var(--p-muted);}
.modern-window .pb-calendar .calendar-trailing[aria-selected=true] {color:var(--p-on-accent);}
.modern-window .pb-calendar button:hover:not(:disabled),.modern-window .pb-calendar [role=gridcell]:hover:not([aria-disabled=true]) {background:var(--p-selected);color:var(--p-text);}
.modern-window .pb-calendar [aria-selected=true]:focus-visible {outline-color:var(--p-on-accent);}
.modern-window .pb-calendar [aria-disabled=true] {color:var(--p-muted);}
.modern-window .window-field label .ctl {display:block;white-space:normal;overflow-wrap:normal;background:transparent!important;color:var(--p-text)!important;font-weight:600!important;text-align:left!important;}
.modern-window :is(input,textarea).ctl:not(.window-embedded *) {min-width:0;min-height:36px;padding:6px 10px;background:var(--p-surface)!important;border:1px solid var(--p-line)!important;border-radius:4px;}
/* The surface background above is forced, so the text colour must follow the theme too (a source colour of black on the dark surface measured 1.38:1). */
.modern-window :is(input,textarea,select).ctl:not(:disabled):not(.window-embedded *) {color:var(--p-text)!important;}
.modern-window .window-actions {display:flex;justify-content:flex-end;flex-wrap:wrap;gap:8px;margin-top:24px;}
.modern-window .window-actions button {width:auto!important;min-width:6em;min-height:36px;padding:6px 14px;border:1px solid var(--p-line);background:var(--p-surface);cursor:pointer;}
.modern-window .window-actions button.default {background:var(--p-accent);color:var(--p-on-accent)!important;}
.modern-window .window-actions button:hover:not(:disabled),.modern-window .tbar .cls:hover {background:var(--p-selected);}
.modern-window .window-actions button.default:hover:not(:disabled) {background:var(--p-accent);text-decoration:underline;}
.modern-window button:disabled,.modern-window input:disabled,.modern-window select:disabled {background:var(--p-canvas)!important;color:var(--p-muted)!important;cursor:default;}
.modern-window[data-density=comfortable] input.ctl:not(.window-embedded *),.modern-window[data-density=comfortable] button {min-height:42px;}
.modern-window :focus-visible,.modern-window .ctl:focus-visible {outline:2px solid var(--p-accent);outline-offset:2px;}
.modern-data-window.pbwin {width:min(max(58em,calc(var(--source-width,0px) * 1.3)),100%)!important;}
.modern-data-window.window-untitled>.tbar {position:static;justify-content:flex-end;}
.modern-data-window.window-untitled>.client {padding-top:12px;}
.modern-window .window-data {min-width:0;border:1px solid var(--p-line);border-radius:4px;overflow:hidden;}
.modern-window .window-data:not(.window-source-layout *) {position:relative!important;}
/* Source-proportional placement positions the field/list/option wrapper and the groupbox; the original control
   inside it fills that box instead of keeping its absolute source coordinates. */
.modern-window .window-source-layout .window-field>.ctl,
.modern-window .window-source-layout .window-field>label .ctl,
.modern-window .window-source-layout .window-list>.ctl,
.modern-window .window-source-layout .window-option .ctl {
  position:static!important;inset:auto!important;width:100%!important;height:100%!important;
  font:inherit!important;color:var(--p-text)!important;
}
.modern-window .window-source-layout :is(input,textarea,select).ctl:not([type=checkbox]):not([type=radio]) {
  background:var(--p-surface)!important;border:1px solid var(--p-line)!important;border-radius:4px;
}
.modern-window .window-data>.modern-surface {position:relative;inset:auto;min-height:6em;}
.modern-window .window-data:has(>.dw:not(.modern-surface)):not(.window-source-layout *) {height:20em!important;}
.modern-window .window-data>.dw:not(.modern-surface) {font:var(--font);color:#000;color-scheme:light;}
.modern-entry-window.pbwin {inset:0!important;width:100%!important;height:100%!important;min-width:0;min-height:0;border:0;background:var(--p-surface);}
.modern-entry-window>.tbar {height:auto;min-height:32px;flex:none;background:var(--p-surface);color:var(--p-text);padding:4px 12px;}
.modern-entry-window>.tbar .ttl {font:inherit;font-weight:600;white-space:normal;overflow-wrap:anywhere;}
.modern-entry-window>.client {background:var(--p-surface)!important;overflow:auto;padding:12px;min-height:0;}
.modern-entry-window .entry-control {position:relative!important;inset:auto!important;width:100%!important;height:auto!important;min-width:0;font:inherit!important;color:var(--p-text)!important;background:transparent!important;}
/* an extra DataWindow placed as a plain control (a detail list whose height a script sets) keeps a visible box, as in Classic */
.modern-entry-window .entry-extras>.entry-control:has(>.dw:not(.modern-surface)) {min-height:10em;}
.modern-entry-window .entry-tabs>.strip {height:auto;min-height:36px;gap:8px;border-bottom:1px solid var(--p-line);}
.modern-entry-window .entry-tabs>.strip>.t {font:inherit;padding:8px 16px;margin:0;background:var(--p-canvas);border:1px solid var(--p-line);white-space:normal;min-width:5em;justify-content:center;}
.modern-entry-window .entry-tabs>.strip>.t.on {background:var(--p-selected);outline:none;border-bottom:3px solid var(--p-accent);}
.modern-entry-window .entry-tabs>.strip>.t:focus-visible {outline:2px solid var(--p-accent);outline-offset:-3px;}
.modern-entry-window .entry-tabs>.strip>.t[aria-disabled=true] {color:var(--p-muted);}
.modern-entry-window .entry-tabs>.page {position:static;inset:auto;border:0;background:var(--p-surface);padding-top:16px;}
.modern-entry-window .entry-detail,.modern-entry-window .entry-list {display:grid;gap:20px;min-width:0;}
.modern-entry-window .entry-data {border:1px solid var(--p-line);border-radius:4px;overflow:hidden;}
.modern-entry-window .entry-form>.modern-surface {position:relative;inset:auto;min-height:6em;}
.modern-entry-window .entry-form:has(>.dw:not(.modern-surface)) {height:9em!important;}
.modern-entry-window .entry-grid,.modern-entry-window .entry-auxiliary {height:clamp(14em,42vh,26em)!important;}
.modern-entry-window .entry-data>.dw:not(.modern-surface) {font:var(--font);color:#000;color-scheme:light;}
.modern-entry-window .entry-extras {display:grid;gap:12px;margin-top:12px;}
.modern-entry-window .entry-extras.has-grid {grid-template-columns:var(--grid-columns);grid-template-rows:var(--grid-rows);column-gap:0;row-gap:0;align-items:stretch;}
.modern-entry-window .entry-extras.has-grid > .grid-cell {padding:3px 8px;min-width:0;}
@media (max-width:520px) {.modern-entry-window .entry-extras.has-grid {grid-template-columns:minmax(0,1fr);grid-template-rows:none;row-gap:12px;} .modern-entry-window .entry-extras.has-grid > * {grid-column:auto!important;grid-row:auto!important;}}
.modern-entry-window .entry-criteria {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,23em),1fr));gap:24px;}
.modern-entry-window .entry-criteria-group {display:grid;align-content:start;gap:10px;min-width:0;}
.modern-entry-window .entry-caption {border:0;padding:0;margin:0;font-weight:600!important;}
.modern-entry-window .entry-caption legend {padding:0;white-space:normal;overflow-wrap:anywhere;}
.modern-entry-window .entry-order,.modern-entry-window .entry-filter-actions {display:flex;flex-wrap:wrap;align-items:center;gap:12px;}
.modern-entry-window .entry-order .entry-control {display:flex;align-items:center;gap:8px;width:auto!important;min-height:32px;}
.modern-entry-window .entry-order input {width:18px;height:18px;flex:none;accent-color:var(--p-accent);}
.modern-entry-window .entry-order input:focus {outline:2px solid var(--p-accent)!important;outline-offset:2px!important;}
.modern-entry-window .entry-order input:focus+span {outline:none!important;}
.modern-entry-window .entry-filter-fields {display:grid;grid-template-columns:minmax(0,1fr) minmax(5em,.6fr) minmax(0,1fr);gap:8px;}
.modern-entry-window select.entry-control,.modern-entry-window button.entry-control {background:var(--p-surface)!important;border:1px solid var(--p-line);border-radius:4px;min-height:36px;padding:6px 10px;}
.modern-entry-window button.entry-control {width:auto!important;min-width:6em;cursor:pointer;}
.modern-entry-window button.entry-control:hover:not(:disabled) {background:var(--p-selected)!important;}
.modern-entry-window .pb-dropdown>.dropdown-input,.modern-entry-window .pb-dropdown>.dropdown-select,.modern-entry-window .pb-dropdown>.dropdown-toggle {height:auto;min-height:36px;font:inherit;background:var(--p-surface);color:var(--p-text);border-color:var(--p-line);border-radius:4px;padding:6px 10px;}
.modern-entry-window .pb-dropdown>.dropdown-input {border-start-end-radius:0;border-end-end-radius:0;}
.modern-entry-window .pb-dropdown>.dropdown-toggle {width:2em;border-start-start-radius:0;border-end-start-radius:0;padding:0;}
.modern-entry-window .pb-dropdown>.dropdown-toggle:hover:not(:disabled) {background:var(--p-selected);}
.modern-entry-window .pb-dropdown .dropdown-list {background:var(--p-surface);color:var(--p-text);border-color:var(--p-line);}
.modern-entry-window .pb-dropdown .dropdown-list [role=option] {padding:6px 10px;min-height:36px;}
.modern-entry-window .pb-dropdown .dropdown-list [aria-selected=true] {background:var(--p-selected);color:var(--p-text);outline:2px solid var(--p-accent);outline-offset:-2px;}
.modern-entry-window .pb-dropdown :disabled {color:var(--p-muted);background:var(--p-canvas);}
.modern-entry-window[data-density=comfortable] .pb-dropdown>.dropdown-input,.modern-entry-window[data-density=comfortable] .pb-dropdown>.dropdown-select,.modern-entry-window[data-density=comfortable] .pb-dropdown>.dropdown-toggle {min-height:42px;}
@media(forced-colors:active) {.modern-entry-window .pb-dropdown .dropdown-list [aria-selected=true] {background:Highlight;color:HighlightText;outline-color:HighlightText;}}
/* The same Modern drop-down colours in dialogs (the reflow colours its text; its Classic white field would make it unreadable in the
   dark theme).  A container kept as its original element keeps its Classic colours. */
.modern-window .pb-dropdown:not(.window-embedded *)>:is(.dropdown-input,.dropdown-select,.dropdown-toggle) {background:var(--p-surface);color:var(--p-text);border-color:var(--p-line);}
.modern-window .pb-dropdown:not(.window-embedded *)>.dropdown-toggle:hover:not(:disabled) {background:var(--p-selected);}
.modern-window .pb-dropdown:not(.window-embedded *) .dropdown-list {background:var(--p-surface);color:var(--p-text);border-color:var(--p-line);}
.modern-window .pb-dropdown:not(.window-embedded *) .dropdown-list [aria-selected=true] {background:var(--p-selected);color:var(--p-text);outline:2px solid var(--p-accent);outline-offset:-2px;}
.modern-window .pb-dropdown:not(.window-embedded *) :disabled {color:var(--p-muted);background:var(--p-canvas);}
.modern-entry-window .entry-control:disabled {background:var(--p-canvas)!important;color:var(--p-muted)!important;}
.modern-entry-window .entry-search {display:grid;gap:6px;max-width:52em;min-width:0;}
.modern-entry-window .entry-search .st {white-space:normal;line-height:1.5!important;overflow-wrap:anywhere;}
.modern-entry-window .entry-search .st:first-child {font-weight:600!important;}
.modern-entry-window .entry-search .st:not(:first-child) {color:var(--p-muted)!important;font-size:.9em!important;}
.modern-entry-window .entry-decoration {height:0!important;overflow:hidden;pointer-events:none;}
.modern-entry-window[data-density=comfortable] select.entry-control,.modern-entry-window[data-density=comfortable] button.entry-control,.modern-entry-window[data-density=comfortable] .entry-order .entry-control {min-height:42px;}
.modern-entry-window :focus-visible {outline:2px solid var(--p-accent);outline-offset:-2px;}
.modern-entry-window [tabindex],.modern-entry-window input,.modern-entry-window select,.modern-entry-window button {scroll-margin:12px;}
.modern-entry-window .surface-grid [tabindex] {scroll-margin:0;}
@container (max-width:32em) {.modern-entry-window .entry-filter-fields {grid-template-columns:minmax(0,1fr);}}
.modern-entry-window>.client {container-type:inline-size;}
.presentation-settings h2 {margin:0 0 8px;font-size:1.5em;overflow-wrap:anywhere;}
.presentation-settings p {color:var(--p-muted);margin:0 0 16px;}
.presentation-settings .presentation-copy {white-space:pre-wrap;overflow-wrap:anywhere;}
.presentation-message-icon {display:inline-flex;align-items:center;margin-right:.4em;vertical-align:middle;}
.presentation-message-icon svg {width:1em;height:1em;}
.presentation-visually-hidden {position:absolute;width:1px;height:1px;padding:0;overflow:hidden;clip-path:inset(50%);white-space:nowrap;}
.presentation-settings input {font:inherit;min-width:0;width:100%;min-height:32px;padding:5px 8px;border:1px solid var(--p-line);background:var(--p-surface);color:var(--p-text);}
.presentation-settings label {display:flex;justify-content:space-between;align-items:center;gap:16px;margin:16px 0;font-weight:600;}
.presentation-settings select {width:13em;max-width:100%;font-weight:400;}
.presentation-settings .presentation-error {color:var(--p-danger);}
.presentation-settings footer {display:flex;flex-wrap:wrap;justify-content:end;gap:8px;margin-top:22px;}
.presentation-settings button[type=submit] {background:var(--p-accent);color:var(--p-on-accent);}
.presentation-lookup {width:min(72em,calc(100vw - 32px));box-sizing:border-box;}
.presentation-lookup .lookup-search {display:grid;gap:6px;}
.presentation-lookup .lookup-search input {font-weight:400;}
.presentation-lookup .lookup-status {margin-bottom:8px;}
.presentation-lookup .lookup-grid-wrap {container-type:inline-size;max-height:45vh;overflow:auto;border:1px solid var(--p-line);}
.presentation-lookup table {border-spacing:0;min-width:100%;width:max-content;}
.presentation-lookup th {position:sticky;top:0;z-index:1;padding:8px 12px;text-align:start;background:var(--p-rail);border-bottom:1px solid var(--p-line);max-width:100cqi;overflow-wrap:anywhere;}
.presentation-lookup td {padding:0;border-bottom:1px solid var(--p-line);cursor:pointer;}
.presentation-lookup td>span {display:block;padding:8px 12px;min-width:min(8em,100cqi);max-width:min(22em,100cqi);min-height:2.5em;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;}
.presentation-lookup[data-density=comfortable] td>span {min-height:3em;}
.presentation-lookup .lookup-number {text-align:end;font-variant-numeric:tabular-nums;}
.presentation-lookup tr[aria-selected=true] {background:var(--p-selected);}
.presentation-lookup td:focus {outline:2px solid var(--p-accent);outline-offset:-2px;}
.presentation-lookup .lookup-details {margin-top:16px;}
.presentation-lookup summary {cursor:pointer;font-weight:600;overflow-wrap:anywhere;}
.presentation-lookup dl {margin:12px 0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14em),1fr));gap:6px 16px;}
.presentation-lookup dl>div {min-width:0;}
.presentation-lookup dt {font-weight:600;}
.presentation-lookup dd {margin:0;white-space:pre-wrap;overflow-wrap:anywhere;}
.presentation-lookup .lookup-pages {display:flex;flex-wrap:wrap;gap:8px;margin-inline-end:auto;}
.presentation-lookup button {overflow-wrap:anywhere;max-width:100%;}
.presentation-lookup button:disabled {background:var(--p-canvas);color:var(--p-muted);cursor:default;}
.presentation-lookup .lookup-select:not(:disabled) {background:var(--p-accent);color:var(--p-on-accent);}
.presentation-lookup .lookup-select:hover:not(:disabled) {text-decoration:underline;}
@media(forced-colors:active) {.presentation-lookup tr[aria-selected=true] {background:Highlight;color:HighlightText;}.presentation-lookup td:focus {outline-color:HighlightText;}}
.appearance-trigger {margin-left:auto!important;padding:2px 8px!important;cursor:pointer;}
.modern-surface {background:var(--p-surface)!important;color:var(--p-text);container-type:inline-size;}
.modern-surface .surface-status {position:sticky;left:0;width:100cqi;max-width:100%;padding:8px 12px;margin:0;color:var(--p-muted);overflow-wrap:anywhere;}
.modern-surface .surface-empty {padding:20px;margin:0;color:var(--p-muted);}
/* .surface-missing is announced only (the original draws an empty control) */
/* a grid takes the card's width and shares it in the source's column proportions (colgroup); columns narrower than their content
   (or the floor below) widen the table, which then scrolls.  At max-content every column sat at the 8em floor: the item column of the
   Cash Sale was as narrow as Disc% and the last columns were cut off. */
.modern-surface .surface-grid {border-spacing:0;min-width:100%;width:100%;}
.modern-surface .surface-grid td > .surface-value:not(.surface-spinner) {min-width:4.5em;}
/* a column the user types text into (Item Name, Alias Name) and a drop-down (its chevron) keep room for their value; read-only text
   and numbers take what their content needs */
.modern-surface .surface-grid td > .surface-value.editable:not(.surface-number):not(.surface-spinner) {min-width:8.5em;}
.modern-surface .surface-grid td > .surface-value.surface-choice:not(.surface-spinner) {min-width:8em;}
.modern-surface th {position:sticky;top:0;z-index:2;padding:8px 12px;text-align:left;background:var(--p-rail);border-bottom:1px solid var(--p-line);font-weight:600;max-width:100cqi;overflow-wrap:anywhere;}
.modern-surface .surface-header-flow th {position:static;}
.modern-surface td {padding:0;border-bottom:1px solid var(--p-line);}
.modern-surface .surface-value {position:relative;min-width:min(8em,100cqi);min-height:var(--surface-row-height);padding:6px 12px;line-height:1.5;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:min(34em,100cqi);}
.modern-surface .surface-image {display:flex;align-items:center;justify-content:center;min-height:var(--surface-row-height);height:100%;border:1px solid var(--p-line);border-radius:4px;background:var(--p-canvas);overflow:hidden;}
.modern-surface .surface-image img {display:block;max-width:100%;max-height:100%;object-fit:contain;}
.modern-surface .surface-artwork {min-width:0;min-height:var(--surface-row-height);}
.modern-surface .surface-artwork-image,.modern-surface .surface-artwork-image img {display:block;width:100%;height:100%;object-fit:contain;}
.modern-surface .surface-band-checkbox {display:inline-flex;align-items:center;justify-content:center;min-width:var(--surface-row-height);min-height:var(--surface-row-height);padding:4px;border:1px solid var(--p-line);border-radius:4px;background:var(--p-surface);cursor:pointer;}
.modern-surface .surface-band-checkbox .cbx {display:inline-flex;align-items:center;justify-content:center;width:1.1em;height:1.1em;border:1px solid var(--p-line);border-radius:2px;background:var(--p-surface);font-size:.9em;line-height:1;}
.modern-surface .surface-band-checkbox .cbx.on {border-color:var(--p-accent);background:var(--p-accent);color:var(--p-on-accent);}
.modern-surface .surface-embedded {min-width:0;min-height:var(--surface-row-height);border:1px solid var(--p-line);border-radius:4px;background:var(--p-canvas);}
.modern-surface .surface-embedded-object {display:block;width:100%;height:100%;}
.modern-surface td .surface-value {height:calc(var(--surface-row-height) - 1px);min-height:0;}
.modern-surface td .surface-multiline {white-space:pre-wrap;overflow:auto;overflow-wrap:anywhere;text-overflow:clip;}
.modern-surface .surface-number {text-align:right;font-variant-numeric:tabular-nums;}
.modern-surface .surface-spinner,.modern-surface .surface-spin-heading {padding-right:calc(4em + 12px);}
.modern-surface .surface-spinner {min-width:calc(9em + 8px);isolation:isolate;}
.modern-surface .surface-spin-controls {position:absolute;inset:0 2px 0 auto;z-index:2;display:flex;gap:2px;}
.modern-surface .surface-spin-controls button {width:2em;min-width:24px;min-height:24px;padding:0 4px;line-height:1;border:1px solid var(--p-line);border-radius:0;background:var(--p-rail);color:var(--p-text);font:inherit;cursor:pointer;}
.modern-surface .surface-spin-controls button:hover:not(:disabled) {background:var(--p-selected);}
.modern-surface .surface-spin-controls button:disabled {color:var(--p-muted);cursor:default;}
.modern-surface .surface-spin-controls svg {display:block;width:1em;height:1em;margin:auto;}
.modern-surface .surface-spinner .surface-editor {z-index:1;padding-right:calc(4em + 12px);}
.modern-surface .surface-grid .cur {background:var(--p-selected);}
.modern-surface .surface-grid .cur .surface-value {background:var(--p-selected);}
.modern-surface .row.sel {background:var(--p-accent);}
.modern-surface .row.sel .surface-value {background:var(--p-accent);}
.modern-surface .row.sel .o {color:var(--p-on-accent)!important;}
.modern-surface .surface-spacer {padding:0;border:0;}
/* fit-content: an overflowing table widens the body, so sticky totals bands stay in view when the grid scrolls sideways */
.modern-surface .surface-body-grid {width:fit-content;min-width:100%;}
.modern-surface .surface-body-with-footer {display:flex;flex-direction:column;min-height:100%;}
.modern-surface .surface-body-with-footer > * {flex-shrink:0;}
.modern-surface .surface-band {position:sticky;left:0;width:100cqi;max-width:100%;padding:10px 12px;border-top:1px solid var(--p-line);background:var(--p-canvas);color:var(--p-text);}
.modern-surface .surface-band-footer {bottom:0;z-index:2;margin-top:auto;}
.modern-surface .surface-band-flow {bottom:auto;}
.modern-surface .surface-band dl {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16em),1fr));gap:12px;margin:0;}
.modern-surface .surface-band dl > div {display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:8px 16px;min-width:0;}
.modern-surface .surface-band dt {font-weight:600;overflow-wrap:anywhere;}
.modern-surface .surface-band dd {min-width:0;max-width:100%;margin:0;}
.modern-surface .surface-total-value {position:relative;font:inherit;line-height:1.5;overflow-wrap:anywhere;padding:2px;}
.modern-surface section.surface-row {display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16em),1fr));gap:16px;padding:12px;}
.modern-surface .surface-group {grid-column:1/-1;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,16em),1fr));gap:16px;min-width:0;padding-block:12px;border-block-start:1px solid var(--p-line);}
.modern-surface section.surface-row.has-grid,.modern-surface .surface-group.has-grid {display:grid;grid-template-columns:var(--grid-columns);grid-template-rows:var(--grid-rows);column-gap:0;row-gap:0;align-items:stretch;}
.modern-surface .grid-cell.surface-field,.modern-surface .grid-cell.surface-caption,.modern-surface .grid-cell.surface-button {padding:3px 8px;min-width:0;}
/* The cell keeps the source row track; the field itself stays content-sized, so a tall row does not merge neighbour rows. */
.modern-surface .grid-cell.surface-field {align-self:start;}
.modern-surface .has-grid > .grid-cell.surface-group {min-width:0;}
@container (max-width:30em) {
  .modern-surface section.surface-row.has-grid,.modern-surface .surface-group.has-grid {grid-template-columns:minmax(0,1fr);grid-template-rows:none;row-gap:12px;}
  .modern-surface .grid-cell {grid-column:auto!important;grid-row:auto!important;}
}
.modern-surface .surface-group-caption {grid-column:1/-1;font-weight:650;overflow-wrap:anywhere;}
.modern-surface .surface-group-plain {border-color:transparent;}
.modern-surface .surface-caption {grid-column:1/-1;margin:0;overflow-wrap:anywhere;}
.modern-surface .surface-header {margin:0 0 12px;padding:10px 12px;border-bottom:1px solid var(--p-line);background:var(--p-canvas);}
.modern-surface .surface-header.has-grid {display:grid;grid-template-columns:var(--grid-columns);grid-template-rows:var(--grid-rows);column-gap:0;row-gap:6px;}
.modern-surface .surface-header-field {display:flex;flex-wrap:wrap;align-items:baseline;gap:2px 8px;min-width:0;padding:2px 6px;}
.modern-surface .surface-header-label {font-weight:600;overflow-wrap:anywhere;}
.modern-surface .surface-header-value {min-width:0;overflow-wrap:anywhere;}
.modern-surface .surface-header-caption {font-weight:600;}
.modern-surface .surface-separator {grid-column:1/-1;width:100%;margin:0;border:0;border-block-start:1px solid var(--p-line);}
.modern-surface .surface-field {min-width:0;}
.modern-surface .surface-label {display:block;margin-bottom:6px;font-weight:600;overflow-wrap:anywhere;}
.modern-surface td .surface-row-label {margin-bottom:2px;font-size:.9em;}
.modern-surface .surface-fixed-checkbox {display:flex;align-items:center;min-height:var(--surface-row-height);cursor:default;}
.modern-surface .surface-fixed-checkbox .cbx {display:inline-flex;align-items:center;justify-content:center;width:1.1em;height:1.1em;border:1px solid var(--p-line);border-radius:2px;background:var(--p-surface);font-size:.9em;line-height:1;}
.modern-surface .surface-fixed-checkbox .cbx.on {border-color:var(--p-accent);background:var(--p-accent);color:var(--p-on-accent);}
.modern-surface .surface-input-group {display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;}
.modern-surface .surface-input-group > .surface-value {flex:1 1 8em;}
.modern-surface .surface-suffix {max-width:100%;overflow-wrap:anywhere;}
.modern-surface .row.sel .surface-suffix {color:var(--p-on-accent);}
.modern-surface section .surface-value {min-width:0;max-width:none;border:1px solid var(--p-line);border-radius:4px;}
.modern-surface section .surface-multiline {height:calc(6em + 14px);white-space:pre-wrap;overflow:auto;overflow-wrap:anywhere;}
.modern-surface .surface-help,.modern-surface .surface-required {display:block;color:var(--p-muted);line-height:1.5;margin-block:4px;}
.modern-surface .surface-required {font-weight:400;}
.modern-surface .row.sel .surface-required {color:var(--p-on-accent);}
.modern-surface [aria-readonly=true] {background:var(--p-canvas);}
.modern-surface .surface-editor {position:absolute;inset:0;width:100%;height:100%;min-width:0;font:inherit;color:var(--p-text);background:var(--p-surface);border:1px solid var(--p-accent);padding:6px 12px;text-align:inherit;}
.modern-surface textarea.surface-editor {resize:none;line-height:1.5;white-space:pre-wrap;overflow-wrap:anywhere;}
.modern-surface .surface-multiline:has(textarea.surface-editor) {overflow:hidden;}
.modern-surface .surface-choice {padding-inline-end:2.2em;cursor:pointer;}
.modern-surface .surface-choice-arrow {position:absolute;inset-inline-end:.8em;top:50%;width:.45em;height:.45em;border-inline-end:1.5px solid currentColor;border-bottom:1.5px solid currentColor;transform:translateY(-75%) rotate(45deg);pointer-events:none;}
.modern-surface .surface-radio {height:auto;min-height:var(--surface-row-height);white-space:normal;cursor:pointer;}
.modern-surface .surface-radio > .dw-radio-options {grid-template-columns:repeat(auto-fit,minmax(min(100%,12em),1fr));gap:8px;}
.modern-surface .surface-radio:has(fieldset.dw-radio-options) > span.dw-radio-options {display:none;}
.modern-surface fieldset.dw-radio-options.surface-editor {position:relative;inset:auto;width:100%;height:auto;padding:0;background:transparent;border:0;}
.modern-surface .dw-radio-option {gap:10px;min-height:32px;padding:4px 0;}
.modern-surface .dw-radio-option input,.modern-surface .dw-radio-marker {font:inherit;width:1.1em;height:1.1em;accent-color:var(--p-accent);}
.modern-surface fieldset.dw-radio-options input:focus-visible {outline:2px solid var(--p-accent);outline-offset:2px;}
.modern-surface .dw-radio-options:disabled {color:var(--p-muted);cursor:progress;}
.modern-surface select.surface-editor:disabled {color:var(--p-muted);background:var(--p-canvas);}
.modern-surface select.surface-editor[aria-busy=true] {cursor:progress;}
.modern-surface .surface-toggle {display:flex;align-items:center;gap:10px;cursor:pointer;}
.modern-surface .surface-toggle[aria-readonly=true] {cursor:default;}
.modern-surface .surface-toggle.dw-checkbox-left {white-space:normal;height:auto;min-height:var(--surface-row-height);}
.modern-surface .dw-checkbox-caption {min-width:0;overflow-wrap:anywhere;}
.modern-surface .surface-field:has(.dw-checkbox-left) > .surface-label {display:none;}
.modern-surface .surface-toggle .cbx {position:relative;width:1.25em;height:1.25em;border:1px solid var(--p-line);background:var(--p-surface);}
.modern-surface .surface-toggle .cbx.on {background:var(--p-accent);border-color:var(--p-accent);}
.modern-surface .surface-toggle .cbx.on::after {content:"";position:absolute;inset:15% 28% 25% 30%;border-inline-end:2px solid var(--p-on-accent);border-bottom:2px solid var(--p-on-accent);transform:rotate(45deg);}
.modern-surface .surface-toggle .cbx.mixed::after {content:"";position:absolute;inset:42% 18%;background:var(--p-text);}
.modern-surface .surface-toggle:has(input.surface-editor[type=checkbox]) .cbx {visibility:hidden;}
.modern-surface input.surface-editor[type=checkbox] {inset:0 auto 0 12px;width:1.25em;height:1.25em;margin-block:auto;padding:0;accent-color:var(--p-accent);}
.modern-surface input.surface-editor[type=checkbox]:focus-visible {outline-offset:2px;}
.modern-surface .dw-checkbox-left input.surface-editor[type=checkbox] {inset:0 12px 0 auto;}
@media(forced-colors:active) {.modern-surface .surface-toggle .cbx.on {background:Highlight;border-color:Highlight;}.modern-surface .surface-toggle .cbx.on::after {border-color:HighlightText;}}
.modern-surface .surface-choice-details select.surface-editor {width:calc(100% - 2.4em);inset-inline-end:2.4em;}
.modern-surface .dw-choice-browse {position:absolute;inset-block:0;inset-inline-end:0;width:2.4em;min-width:32px;min-height:32px;z-index:2;padding:0 4px;font:inherit;border:1px solid var(--p-line);background:var(--p-rail);color:var(--p-text);cursor:pointer;}
.modern-surface .dw-choice-browse:hover:not(:disabled) {background:var(--p-selected);}
.modern-surface .dw-choice-browse:disabled {background:var(--p-canvas);color:var(--p-muted);cursor:default;}
.modern-surface input.surface-editor[role=combobox] {padding-inline-end:2.6em;text-align:start;}
.modern-surface input.surface-editor.dw-choice-automatic[role=combobox] {padding-inline-end:10px;}
.modern-surface .dw-choice-toggle {position:absolute;inset-block:0;inset-inline-end:0;width:2.4em;min-width:24px;min-height:24px;z-index:2;font:inherit;border-color:var(--p-line);background:var(--p-rail);color:var(--p-text);}
.modern-surface .dw-choice-toggle:hover:not(:disabled) {background:var(--p-selected);}
.modern-surface .dw-choice-toggle:disabled {color:var(--p-muted);cursor:default;}
.modern-surface .surface-choice-details input.surface-editor[role=combobox] {padding-inline-end:5em;}
.modern-surface .surface-choice-details input.surface-editor.dw-choice-automatic[role=combobox] {padding-inline-end:2.6em;}
.modern-surface .surface-choice-details .dw-choice-toggle {inset-inline-end:2.4em;}
.modern-surface .dw-choice-popup {background:var(--p-surface);color:var(--p-text);border-color:var(--p-line);}
.modern-surface .dw-choice-popup [role=option] {padding:6px 10px;min-height:2em;}
.modern-surface .dw-choice-popup [aria-selected=true] {background:var(--p-selected);color:var(--p-text);outline:2px solid var(--p-accent);outline-offset:-2px;}
.modern-surface .dw-choice-popup [role=option]:hover {outline-color:var(--p-accent);}
@media(forced-colors:active) {.modern-surface .dw-choice-popup [aria-selected=true] {background:Highlight;color:HighlightText;outline-color:HighlightText;}}
.modern-surface :focus-visible {outline:2px solid var(--p-accent);outline-offset:-2px;}
.modern-surface .row.sel .surface-value:focus-visible {outline-color:var(--p-on-accent);}
.modern-surface [aria-invalid=true] {border-color:var(--p-danger);}
.modern-window .window-field input[aria-invalid=true] {border-color:var(--p-danger)!important;}
.modern-surface .surface-stale {padding:16px;color:var(--p-danger);}
.modern-surface .surface-stale label {display:block;color:var(--p-text);}
.modern-surface .surface-stale input,.modern-surface .surface-stale textarea,.modern-surface .surface-stale button {display:block;width:100%;font:inherit;margin:8px 0;padding:8px;border:1px solid var(--p-line);background:var(--p-surface);color:var(--p-text);}
.modern-surface .surface-stale textarea {resize:vertical;line-height:1.5;}
@media(max-width:850px) {
  .presentation-ui {grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto minmax(24em,1fr);overflow:auto;}
  .presentation-sidebar {max-height:180px;padding:8px 14px;}
  .presentation-commands {max-height:90px;overflow:auto;}
}
@media(max-width:480px) {.presentation-settings label {align-items:stretch;flex-direction:column;gap:6px;}.presentation-settings select{width:100%;}}
@media(forced-colors:active) {
  .presentation-tab>[aria-selected=true] {outline:2px solid Highlight;}
  .modern-surface .row.sel,.modern-surface .row.sel .surface-value {background:Highlight;}
  /* Suppress selection text backplates, but keep native editors on system colors. */
  .modern-surface .row.sel .surface-value {forced-color-adjust:none;border-color:HighlightText;}
  .modern-surface .row.sel .o {color:HighlightText!important;}
  .modern-surface .row.sel .surface-suffix {forced-color-adjust:none;color:HighlightText;}
  .modern-surface .row.sel .surface-value :is(.surface-editor,input,textarea,select,button,.dw-choice-popup,.surface-spin-controls) {forced-color-adjust:auto;}
  .presentation-lookup tr[aria-selected=true] {forced-color-adjust:none;}
  .presentation-lookup tr[aria-selected=true] td {border-color:HighlightText;}
  .modern-surface .surface-grid .cur:not(.sel) .surface-value:not(:focus-visible) {outline:1px dashed Highlight;outline-offset:-1px;}
  .modern-surface .row.sel .surface-value:focus-visible {outline-color:HighlightText;}
  .modern-surface .surface-toggle .cbx {background:Canvas;border-color:CanvasText;}
  .modern-surface .surface-toggle .cbx.mixed::after {background:CanvasText;}
  .modern-surface [aria-invalid=true] {border-color:CanvasText;border-style:dashed;}
  .modern-window .window-field input[aria-invalid=true] {border-color:CanvasText!important;border-style:dashed!important;}
  .modern-window .window-actions button.default:not(:disabled),
  .presentation-settings button[type=submit]:not(:disabled),
  .presentation-lookup .lookup-select:not(:disabled) {border:2px solid Highlight;}
}
/* Approved simplified layouts (simplified-layouts.ts): secondary fields wait behind a disclosure or a column toggle. */
.modern-surface .simplified-grid table.surface-grid:not(.simplified-all) .simplified-secondary {display:none;}
.modern-surface .simplified-toggle {align-self:flex-start;margin:4px 0 6px;min-height:30px;padding:4px 12px;border:1px solid var(--p-line);border-radius:999px;background:var(--p-surface);color:var(--p-accent);font:inherit;font-weight:600;cursor:pointer;}
.modern-surface .simplified-toggle:hover {background:var(--p-selected);}
.modern-surface .simplified-toggle:focus-visible,.modern-surface .simplified-more > summary:focus-visible {outline:2px solid var(--p-accent);outline-offset:2px;}
.modern-surface .simplified-more {grid-column:1/-1;flex-basis:100%;margin-top:8px;padding-top:8px;border-top:1px dashed var(--p-line);}
.modern-surface .simplified-more > summary {cursor:pointer;min-height:30px;display:flex;align-items:center;color:var(--p-accent);font-weight:600;}
.modern-surface .simplified-more-fields {display:grid;grid-template-columns:repeat(auto-fill,minmax(min(14em,100%),1fr));gap:8px 16px;margin-top:8px;}
.modern-surface .simplified-emphasis {padding:6px 10px;border-radius:6px;background:var(--p-selected);font-weight:650;}
.modern-surface .simplified-emphasis .surface-value {font-size:1.25em;}
/* Modern header (approved parity exception 2026-11-11, modern-header.ts): context bar, grouped toolbar, menu bar, search palette. */
.presentation-header.mh-context {background:var(--p-chrome);color:var(--p-chrome-text);border-bottom:0;gap:10px;padding:8px 16px;}
.mh-context .mh-brand {display:flex;align-items:center;gap:10px;min-width:0;}
.mh-context .mh-mark {width:28px;height:28px;border-radius:7px;background:var(--p-accent);color:var(--p-on-accent);display:grid;place-items:center;font-weight:700;font-size:.85em;flex:none;}
.mh-context .mh-brand b {display:block;font-weight:600;letter-spacing:.02em;white-space:nowrap;}
.mh-context .mh-sub {display:block;font-size:.8em;color:var(--p-chrome-muted);line-height:1.2;}
.mh-context .mh-crumbs {color:var(--p-chrome-muted);min-width:0;}
.mh-context .mh-crumbs strong {color:var(--p-chrome-text);font-weight:600;white-space:nowrap;}
.mh-context .mh-crumbs::before {content:"/";margin-right:8px;opacity:.5;}
.presentation-header.mh-context .mh-fill {flex:1;}
.mh-context button {font:inherit;color:inherit;cursor:pointer;}
.mh-context .mh-search {display:flex;align-items:center;gap:8px;width:min(340px,100%);padding:6px 10px;border-radius:8px;border:1px solid var(--p-chrome-line);background:var(--p-chrome-hover);color:var(--p-chrome-muted);text-align:left;}
.mh-context .mh-search span {flex:1;}
.mh-context .mh-search:hover {border-color:var(--p-chrome-muted);}
.mh-context kbd,.mh-palette kbd {font:.75em ui-monospace,Consolas,monospace;border:1px solid currentColor;border-radius:4px;padding:0 5px;opacity:.8;}
.mh-context .mh-chip {display:flex;align-items:center;gap:6px;font-size:.86em;color:var(--p-chrome-muted);padding:4px 10px;border-radius:999px;border:1px solid var(--p-chrome-line);background:none;white-space:nowrap;}
.mh-context button.mh-chip:hover {background:var(--p-chrome-hover);color:var(--p-chrome-text);}
.mh-context .mh-chip b {color:var(--p-chrome-text);font-weight:500;font-variant-numeric:tabular-nums;}
.mh-context .mh-dot {width:7px;height:7px;border-radius:50%;background:#4ec98a;}
.mh-context .mh-theme {display:flex;padding:2px;border-radius:999px;border:1px solid var(--p-chrome-line);}
.mh-context .mh-theme button {border:0;background:none;color:var(--p-chrome-muted);width:28px;height:26px;border-radius:999px;display:grid;place-items:center;}
.mh-context .mh-theme button:hover {color:var(--p-chrome-text);}
.mh-context .mh-theme button[aria-pressed=true] {background:var(--p-chrome-text);color:var(--p-chrome);}
.mh-context .mh-icon {border:1px solid var(--p-chrome-line);background:none;color:var(--p-chrome-muted);width:32px;height:30px;border-radius:8px;display:grid;place-items:center;}
.mh-context .mh-icon:hover {color:var(--p-chrome-text);background:var(--p-chrome-hover);}
.mh-context .mh-user {display:flex;align-items:center;gap:8px;padding:3px 10px 3px 3px;border-radius:999px;background:var(--p-chrome-hover);border:0;}
.mh-context .mh-avatar {width:26px;height:26px;border-radius:50%;background:var(--p-accent);color:var(--p-on-accent);display:grid;place-items:center;font-size:.75em;font-weight:600;}
.mh-context :focus-visible {outline:2px solid var(--p-chrome-text);outline-offset:2px;}
.mh-popover {position:fixed;z-index:1000;min-width:230px;max-width:calc(100vw - 16px);background:var(--p-surface);color:var(--p-text);border:1px solid var(--p-line);border-radius:10px;box-shadow:0 12px 32px #0003;padding:6px;}
.mh-popover button {display:block;width:100%;text-align:left;border:0;background:none;padding:7px 10px;border-radius:6px;}
.mh-popover button:hover:not(:disabled),.mh-popover button:focus-visible {background:var(--p-selected);outline:none;}
.mh-popover button:disabled {opacity:.45;cursor:not-allowed;}
.mh-popover .mh-pop-head {margin:6px 10px 2px;font-size:.78em;text-transform:uppercase;letter-spacing:.06em;color:var(--p-muted);font-weight:600;}
.mh-popover .mh-pop-row {display:flex;justify-content:space-between;gap:16px;margin:0;padding:5px 10px;}
.mh-popover .mh-pop-row span {color:var(--p-muted);}
@media (max-width:1000px){.mh-context .mh-search{order:9;width:100%}.mh-context .mh-crumbs,.mh-context .mh-chip{display:none}}
.presentation-ui.mh-commands-hidden {grid-template-columns:minmax(0,1fr);}
.presentation-ui.mh-commands-hidden .presentation-sidebar {display:none;}
/* the frame's own title bar repeats the context bar */
.presentation-ui .pbwin:has(> div > .mdi-client) > .tbar {display:none;}
/* menu bar */
.presentation-ui .menubar {height:auto;flex:none;align-items:center;gap:2px;padding:2px 12px;background:var(--p-surface);color:var(--p-text);border-bottom:1px solid var(--p-line);box-shadow:none;font:calc(14px * var(--p-scale))/1.4 "IBM Plex Sans","Segoe UI",Tahoma,Arial,sans-serif;}
.presentation-ui .menubar .mi {padding:6px 11px;line-height:1.4;border-radius:6px;color:var(--p-muted);font-weight:500;cursor:pointer;}
.presentation-ui .menubar .mi:hover,.presentation-ui .menubar .mi.open {background:var(--p-sunk);color:var(--p-text);}
.presentation-ui .menu-drop {background:var(--p-surface);color:var(--p-text);border:1px solid var(--p-line);border-radius:10px;box-shadow:0 12px 32px #0002;padding:6px;}
/* grouped command bar */
.presentation-ui .toolbar.mh-toolbar {height:auto;flex:none;gap:8px;padding:8px 12px;background:var(--p-surface);border:0;border-bottom:1px solid var(--p-line);box-shadow:none;flex-wrap:wrap;}
.presentation-ui .toolbar.mh-toolbar::before {display:none;}
.mh-toolbar .mh-group {display:flex;align-items:center;gap:2px;padding:2px;border-radius:9px;background:var(--p-sunk);}
.mh-toolbar .mh-group-label {font-size:.7em;text-transform:uppercase;letter-spacing:.07em;color:var(--p-muted);font-weight:600;padding:0 4px 0 6px;}
.mh-toolbar .mh-spacer {flex:1;}
.presentation-ui .mh-toolbar .tb {width:auto;height:auto;min-height:32px;min-width:32px;gap:6px;padding:5px 9px;border:0;border-radius:7px;color:var(--p-text);font:500 calc(14px * var(--p-scale)) "IBM Plex Sans","Segoe UI",Tahoma,Arial,sans-serif;}
.presentation-ui .mh-toolbar .tb:hover:not(:disabled) {background:var(--p-surface);border:0;box-shadow:0 1px 2px #0002;}
.presentation-ui .mh-toolbar .tb:disabled {opacity:.38;}
.presentation-ui .mh-toolbar .tb.mh-danger:hover:not(:disabled) {color:var(--p-danger);}
.presentation-ui .mh-toolbar .tb.mh-primary {background:var(--p-accent);color:var(--p-on-accent);}
.presentation-ui .mh-toolbar .tb.mh-primary:hover:not(:disabled) {background:var(--p-accent);filter:brightness(1.08);}
.presentation-ui .mh-toolbar .tb .pic {flex:none;}
@media (max-width:1200px){.mh-toolbar .mh-label,.mh-toolbar .mh-group-label{display:none}.mh-toolbar .tb.mh-primary .mh-label{display:inline}}
/* open-window tabs */
.presentation-ui .presentation-tabs {background:var(--p-canvas);border-bottom:1px solid var(--p-line);}
/* search palette */
.mh-palette {width:min(640px,calc(100vw - 32px));margin:12vh auto auto;padding:0;border:1px solid var(--p-line);border-radius:12px;background:var(--p-surface);color:var(--p-text);box-shadow:0 24px 64px #0005;font:calc(14px * var(--p-scale))/1.45 "IBM Plex Sans","Segoe UI",Tahoma,Arial,sans-serif;}
.mh-palette::backdrop {background:#0a121780;}
.mh-palette .mh-q {display:flex;align-items:center;gap:10px;padding:12px 14px;border-bottom:1px solid var(--p-line);}
.mh-palette input {flex:1;min-width:0;border:0;background:none;color:inherit;font:inherit;font-size:1.1em;outline:none;}
.mh-palette .mh-results {max-height:min(440px,58vh);overflow:auto;padding:6px;}
.mh-palette .mh-group-head {margin:8px 10px 4px;font-size:.75em;text-transform:uppercase;letter-spacing:.06em;color:var(--p-muted);font-weight:600;}
.mh-palette [role=option] {display:flex;align-items:center;gap:12px;width:100%;border:0;background:none;color:inherit;font:inherit;padding:7px 10px;border-radius:7px;text-align:left;cursor:pointer;}
.mh-palette [role=option].mh-hot {background:var(--p-selected);}
.mh-palette [role=option]:disabled {opacity:.45;cursor:not-allowed;}
.mh-palette .mh-kind {width:28px;height:28px;border-radius:7px;background:var(--p-sunk);display:grid;place-items:center;color:var(--p-muted);flex:none;}
.mh-palette .mh-text {display:flex;flex-direction:column;min-width:0;}
.mh-palette .mh-text small {color:var(--p-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;}
.mh-palette .mh-empty {padding:28px 12px;text-align:center;color:var(--p-muted);}
.mh-palette .mh-palette-foot {display:flex;gap:14px;flex-wrap:wrap;margin:0;padding:8px 14px;border-top:1px solid var(--p-line);font-size:.85em;color:var(--p-muted);}
/* Modern header, second pass: match the approved mockup (layout order, tabs, empty bars, workspace ground). */
.presentation-ui .presentation-compatibility {display:none;}
.presentation-ui .presentation-work {background:var(--p-canvas);}
.presentation-ui .mdi-client {background:var(--p-canvas);}
.presentation-ui .pbwin:has(> div > .mdi-client) {background:var(--p-canvas);}
.presentation-ui .menubar {border-bottom:1px solid var(--p-hair);}
.presentation-ui .menubar .mi {text-decoration:none;}
.presentation-ui .menubar .mi u {text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:2px;}
.presentation-ui .toolbar::before {display:none;}
.presentation-ui .toolbar:not(:has(button)) {display:none!important;}
.presentation-ui .toolbar.mh-toolbar {border-bottom:1px solid var(--p-hair);align-items:center;}
.mh-toolbar .mh-title {font-size:1.2em;font-weight:600;letter-spacing:-.01em;white-space:nowrap;color:var(--p-text);margin-right:6px;}
.mh-toolbar .mh-title:empty {display:none;}
/* open-window tabs, under the command bar */
.presentation-ui .presentation-tabs {display:flex;gap:4px;min-height:0;padding:8px 12px 0;background:var(--p-canvas);border-bottom:1px solid var(--p-hair);overflow-x:auto;flex:none;}
.presentation-ui .presentation-tabs:empty {display:none;}
.presentation-ui .presentation-tab {margin-bottom:-1px;}
.presentation-ui .presentation-tab>[role=tab] {min-height:34px;padding:6px 6px 6px 14px;border:1px solid transparent;border-right:0;border-bottom:0;border-radius:8px 0 0 0;background:none;color:var(--p-muted);box-shadow:none;}
.presentation-ui .presentation-tab>button:last-child {min-height:34px;min-width:30px;padding:4px 8px;border:1px solid transparent;border-left:0;border-bottom:0;border-radius:0 8px 0 0;background:none;color:var(--p-muted);}
.presentation-ui .presentation-tab>[role=tab]:hover,.presentation-ui .presentation-tab>button:last-child:hover {color:var(--p-text);background:var(--p-sunk);}
.presentation-ui .presentation-tab:has(>[aria-selected=true])>button {background:var(--p-surface);border-color:var(--p-hair);color:var(--p-text);}
.presentation-ui .presentation-tab>[aria-selected=true] {font-weight:500;box-shadow:none;}
/* context bar spans: the old header rule no longer applies, keep chips compact */
.mh-context .mh-chip span,.mh-context .mh-search span {color:inherit;}
.mh-popover .mh-pop-note {margin:6px 10px 4px;font-size:.8em;color:var(--p-muted);max-width:26em;}
/* Menu drop-downs as in the approved mockup: rows with a soft accent hover, muted shortcut, chevron for sub-menus, hairline separators. */
.presentation-ui .menu-drop {top:calc(100% + 4px);min-width:240px;padding:6px;border:1px solid var(--p-hair);border-radius:10px;background:var(--p-surface);color:var(--p-text);box-shadow:0 12px 32px #0000002e;font:400 calc(14px * var(--p-scale))/1.45 "IBM Plex Sans","Segoe UI",Tahoma,Arial,sans-serif;}
.presentation-ui .menubar .mi .menu-drop {color:var(--p-text);}
.presentation-ui .menu-drop .it {height:auto;min-height:34px;line-height:1.45;margin:0;padding:7px 10px;gap:10px;border-radius:6px;color:var(--p-text);font-weight:400;cursor:pointer;}
.presentation-ui .menu-drop .it:hover,.presentation-ui .menu-drop .it.hl,.presentation-ui .menu-drop .it:focus-visible {background:var(--p-selected);color:var(--p-text);outline:none;}
.presentation-ui .menu-drop .it.sub-open > .sub {display:block;}
.presentation-ui .menu-drop .it .ck {flex:0 0 14px;font-size:.8em;color:var(--p-accent);}
.presentation-ui .menu-drop .it .ck:empty {flex-basis:0;margin-right:-10px;}
.presentation-ui .menu-drop .it .lb {flex:1;padding-right:12px;}
.presentation-ui .menu-drop .it .hk {padding:0 5px;color:var(--p-muted);font:.75em ui-monospace,Consolas,monospace;border:1px solid var(--p-hair);border-bottom-width:2px;border-radius:4px;background:var(--p-surface);}
.presentation-ui .menu-drop .it .hk:empty {display:none;}
.presentation-ui .menu-drop .it .ar::after {border-color:var(--p-muted);}
.presentation-ui .menu-drop .it.dis,.presentation-ui .menu-drop .it.dis .hk {color:var(--p-muted);opacity:.55;cursor:not-allowed;}
.presentation-ui .menu-drop .it.dis:hover {background:none;}
.presentation-ui .menu-drop .sep {height:1px;margin:4px 6px;background:var(--p-hair);}
.presentation-ui .menu-drop .it .sub {top:-7px;left:100%;margin-left:0;}
.presentation-ui .menu-drop .it u {text-decoration:underline;text-decoration-thickness:1px;text-underline-offset:2px;}
/* Pack Purchase as in the approved mockup: cards with headings, a 4-column bill form, items, and the bill summary panel on the right. */
.modern-entry-window .entry-detail:has(.simplified-summary) {display:grid;grid-template-columns:minmax(0,1fr) minmax(260px,320px);grid-auto-rows:auto;gap:16px;align-items:start;padding:16px;}
.modern-entry-window .entry-detail:has(.simplified-summary) > .entry-control {position:relative!important;inset:auto!important;width:auto!important;min-width:0;}
.modern-entry-window .entry-detail:has(.simplified-summary) > .entry-control:not(:has(.simplified-summary)) {grid-column:1;}
.modern-entry-window .entry-detail:has(.simplified-summary) > .entry-control:has(.simplified-summary) {grid-column:2;grid-row:1 / span 2;position:sticky!important;top:0;}
@media (max-width:1000px){.modern-entry-window .entry-detail:has(.simplified-summary){grid-template-columns:minmax(0,1fr)}.modern-entry-window .entry-detail:has(.simplified-summary) > .entry-control:has(.simplified-summary){grid-column:1;grid-row:auto;position:relative!important}}
.modern-entry-window .entry-detail:has(.simplified-summary) > .entry-control > .modern-surface {height:auto!important;max-height:none;border:1px solid var(--p-hair);border-radius:10px;background:var(--p-surface);}
.modern-surface:has(> .simplified-surface) > .surface-status.surface-status-summary {display:none;}
.modern-surface .simplified-head {display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin:-2px 0 12px;padding:0 0 10px;border-bottom:1px solid var(--p-hair);}
.modern-surface .simplified-head h2 {margin:0;font-size:1em;font-weight:600;color:var(--p-text);}
.modern-surface .simplified-head span {color:var(--p-muted);font-size:.86em;}
/* required marks: a red asterisk after the caption, the word stays for screen readers */
.modern-surface .simplified-surface .surface-required {font-size:0;line-height:0;}
.modern-surface .simplified-surface .surface-required::after {content:"*";font-size:calc(13px * var(--p-scale));line-height:1;color:var(--p-danger);margin-left:3px;}
/* bill form: 4 equal columns in the mockup's order */
.modern-surface .simplified-form:not(.simplified-summary) .simplified-row {display:grid!important;grid-template-columns:repeat(4,minmax(0,1fr))!important;grid-template-rows:none!important;gap:12px 16px;align-items:start;}
.modern-surface .simplified-form:not(.simplified-summary) .simplified-row > * {grid-area:auto!important;}
.modern-surface .simplified-form:not(.simplified-summary) .simplified-row > .simplified-wide {grid-column:span 2!important;}
.modern-surface .simplified-form:not(.simplified-summary) .simplified-row > .simplified-more {grid-column:1 / -1!important;order:200;}
.modern-surface .simplified-form .simplified-row > .surface-field {display:flex;flex-direction:column;gap:4px;}
.modern-surface .simplified-form .simplified-row .surface-label {font-size:.86em;font-weight:500;color:var(--p-muted);}
@media (max-width:760px){.modern-surface .simplified-form:not(.simplified-summary) .simplified-row{grid-template-columns:repeat(2,minmax(0,1fr))!important}}
/* items: totals band follows the column toggle */
.modern-surface .simplified-grid:not(.simplified-all) .surface-band-footer .simplified-secondary {display:none;}
/* bill summary panel: one label / value row per line, grand total as the dark band */
.modern-surface .simplified-summary .simplified-row {display:flex!important;flex-direction:column;gap:2px;}
.modern-surface .simplified-summary .simplified-row > * {grid-area:auto!important;}
.modern-surface .simplified-summary .simplified-row > .surface-field {flex-direction:row;align-items:center;justify-content:space-between;gap:12px;padding:3px 0;}
.modern-surface .simplified-summary .simplified-row > .surface-field .surface-label {flex:1;font-size:.93em;}
.modern-surface .simplified-summary .simplified-row > .surface-field .surface-value {width:9.5em;max-width:55%;min-width:0;text-align:right;}
/* a summary value with a suffix (Discount% then "Disc. Value="): the group takes the value's place, the suffix a small note under it */
.modern-surface .simplified-summary .simplified-row > .surface-field > .surface-input-group {flex:0 0 auto;width:9.5em;max-width:55%;flex-direction:column;align-items:stretch;flex-wrap:nowrap;gap:2px;}
.modern-surface .simplified-summary .simplified-row > .surface-field > .surface-input-group > .surface-value {width:100%;max-width:none;flex:none;}
.modern-surface .simplified-summary .simplified-row > .surface-field > .surface-input-group > .surface-suffix {font-size:.8em;color:var(--p-muted);text-align:right;}
.modern-surface .simplified-summary .simplified-row > .surface-field[data-field="stock"] {margin-top:8px;padding-top:11px;border-top:1px solid var(--p-hair);}
.modern-surface .simplified-summary .simplified-row > .surface-caption,.modern-surface .simplified-summary .simplified-row > .grid-cell:not(.surface-field) {order:150;font-size:.86em;color:var(--p-muted);}
.modern-surface .simplified-summary .simplified-row > .simplified-emphasis {order:300!important;margin:12px -16px -16px;padding:14px 16px;border-radius:0 0 10px 10px;background:var(--p-text);}
.modern-surface .simplified-summary .simplified-emphasis .surface-label {color:var(--p-surface);text-transform:uppercase;letter-spacing:.06em;font-size:.78em;opacity:.8;}
.modern-surface .simplified-summary .simplified-emphasis .surface-value {background:transparent!important;border:0!important;box-shadow:none!important;color:var(--p-surface)!important;font:600 1.6em ui-monospace,Consolas,monospace!important;width:auto;max-width:none;padding:0;}
.modern-surface .simplified-summary .simplified-emphasis .surface-required {display:none;}
/* Pack Purchase, second pass: caption and asterisk on one line, panels grow with their content, equal summary inputs. */
.modern-surface .simplified-form .simplified-row > .surface-field {display:grid!important;grid-template-columns:max-content minmax(0,1fr);align-items:center;column-gap:0;row-gap:5px;}
.modern-surface .simplified-form .simplified-row > .surface-field > :not(.surface-label):not(.surface-required) {grid-column:1 / -1;}
.modern-surface .simplified-form .simplified-row > .surface-field > .surface-required {justify-self:start;}
.modern-entry-window .entry-detail:has(.simplified-summary) > .entry-control {height:auto!important;}
.modern-entry-window .entry-detail:has(.simplified-summary) > .entry-control > .modern-surface {overflow:visible!important;padding:14px 16px 16px;}
/* a scrolling grid starts at the scroller's top edge: the sticky column header sticks inside the padding, so a top padding left a
   band where scrolled rows showed above the header (the item search list of Purchases, a long sale) */
.modern-entry-window .entry-detail:has(.simplified-summary) > .entry-control > .modern-surface:has(> .surface-body-grid,> .simplified-surface > .surface-body-grid) {padding-top:0;}
.modern-surface .simplified-summary .simplified-row > .surface-field {grid-template-columns:max-content auto minmax(0,1fr)!important;}
.modern-surface .simplified-summary .simplified-row > .surface-field > .surface-label {grid-column:1;}
.modern-surface .simplified-summary .simplified-row > .surface-field > .surface-required {grid-column:2;}
.modern-surface .simplified-summary .simplified-row > .surface-field > :not(.surface-label):not(.surface-required) {grid-column:3!important;justify-self:end;width:9.5em!important;max-width:100%;text-align:right;}
.modern-surface .simplified-summary .simplified-row > .simplified-emphasis {display:grid!important;}
.modern-surface .simplified-summary .simplified-row > .simplified-emphasis > :not(.surface-label):not(.surface-required) {width:auto!important;}
.modern-surface .simplified-summary .simplified-row > .surface-field {align-self:stretch!important;}
/* the items grid keeps a fixed height: it draws only the rows in view and scrolls inside */
.modern-entry-window .entry-detail:has(.simplified-summary) > .entry-control:has(.simplified-grid) {height:clamp(300px,52vh,620px)!important;}
.modern-entry-window .entry-detail:has(.simplified-summary) > .entry-control:has(.simplified-grid) > .modern-surface {height:100%!important;overflow:auto!important;}
.modern-surface .simplified-grid th > span {display:inline;}
.modern-surface .simplified-grid th > .surface-required::after {margin-left:2px;}
.modern-entry-window .entry-detail:has(.simplified-summary) > .entry-control {border:0!important;box-shadow:none!important;background:none!important;}
`
