// Settings a descendant menu or window changes relative to its parent, recovered 2026-11-27 (the export had dropped them).
// Each expectation is what the original program shows.
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { sheetToolbar } from '../src/ui/toolbar.ts'

const data = resolve(import.meta.dirname, '..', '..', 'data', 'src')

/** the lines of a menu item's `create` event */
function created(lib: string, menu: string, item: string): string[] {
  const lines = readFileSync(resolve(data, 'scripts', lib, `${menu}.pbs`), 'utf8').split(/\r?\n/)
  const start = lines.findIndex((line) => line.startsWith(`// ${item}.create(`))
  assert.ok(start >= 0, `${menu}.${item}.create`)
  const end = lines.findIndex((line, i) => i > start && line.startsWith('// '))
  return lines.slice(start + 1, end < 0 ? undefined : end).map((line) => line.trim())
}

test('child menus keep the captions and visibility they set on inherited entries', () => {
  assert.ok(created('components', 'm_entry', 'm_saleandreturnonecategory').includes('this.text = "Sale And Return "'))
  assert.ok(created('components', 'm_entry', 'm_lpledger').includes('this.visible = true'))
})

test('a child window keeps the zero and false settings it puts over its parent', () => {
  const w = JSON.parse(readFileSync(resolve(data, 'objects', 'accounts', 'window', 'w_agingintervals.json'), 'utf8'))
  assert.equal(w.fields.find((f: { name: string }) => f.name === 'controlmenu')?.value, false)
})

test('a sheet bar ends with one door: the Exit entry is not drawn a second time', () => {
  type Item = { name: string; props: Map<string, unknown>; children: Map<string, Item> }
  const item = (name: string, props: Record<string, unknown> = {}, children: Item[] = []): Item =>
    ({ name, props: new Map(Object.entries(props)), children: new Map(children.map((c) => [c.name, c])) })
  const exit = item('m_exit', { toolbaritemname: 'exit!', toolbaritemorder: 11 })
  const post = item('m_post', { toolbaritemname: 'dbadmin!', toolbaritemorder: 12 })
  const menu = item('m_x', {}, [item('m_file', {}, [exit, post])])
  const sheet = sheetToolbar(menu, true)
  assert.deepEqual(sheet.items.map((x) => x.button.name), ['m_post'])
  assert.equal(sheet.door, true)
  assert.deepEqual(sheetToolbar(menu, false).items.map((x) => x.button.name), ['m_exit', 'm_post'])
  assert.equal(sheetToolbar(item('m_x', {}, [item('m_file', {}, [exit])]), true).door, true)
  assert.equal(sheetToolbar(item('m_x'), true).door, false)
})
