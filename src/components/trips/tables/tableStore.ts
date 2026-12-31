// The chosen Trips table look, without the tables themselves: the drawer and page read it for "Same as main table".
import { useSyncExternalStore } from 'react'
import { readStore, styleChanged, styleParam, writeStore } from '@/url'
import { ORIGINAL_TABLE, type TableSet } from '../../detailmix/tableLook'
import { CELL_KEYS, LOCKED, ORIGINAL, PART_KEYS, cleanMix, sameMix, type LayoutKey, type TableMix } from './mix'

// A new name with each new lock (28 and 31 Dec 2026), so what a browser kept from before does not hide it.
const STORE = 'trips.table.locked.2'
let now: TableMix = (() => { try { const s = readStore(STORE); return s ? cleanMix(JSON.parse(s)) : LOCKED } catch { return LOCKED } })()
const listeners = new Set<() => void>()
let tables = 0
const tell = () => { listeners.forEach((l) => l()); styleChanged() }
/** A table with this look is on the page: the panel shows and the address names the look. Returns the undo. */
export const showTable = () => { tables++; tell(); return () => { tables--; tell() } }
const setTableMix = (m: TableMix) => {
  now = cleanMix(m)
  writeStore(STORE, JSON.stringify(now))
  tell()
}
// `table=default` is the locked look, `table=uat` the original one; else the columns and every part in order; a part left as it was is `-`.
styleParam({
  name: 'table', on: /./,
  get: () => (!tables ? null : sameMix(now, LOCKED) ? 'default' : sameMix(now, ORIGINAL) ? 'uat' : [now.layout, ...PART_KEYS.map((k) => now[k] ?? '-')].join('.')),
  set: (v) => {
    const [layout, ...parts] = v.split('.')
    setTableMix(v === 'default' ? LOCKED : v === 'uat' ? ORIGINAL : { layout: layout as LayoutKey, ...Object.fromEntries(PART_KEYS.map((k, i) => [k, parts[i]])) })
  },
})

export function useTableMix() {
  return [useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => now), setTableMix] as const
}

export const useTablesOnPage = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => tables > 0)

/** The main table's look, for the tables inside a drawer or page. */
export function useMainTable(base: TableSet = ORIGINAL_TABLE): TableSet {
  const [m] = useTableMix()
  const own = Object.fromEntries(([...Object.keys(ORIGINAL_TABLE), ...CELL_KEYS] as (keyof TableSet)[]).flatMap((k) => (m[k] ? [[k, m[k]]] : [])))
  return { ...base, ...own }
}
