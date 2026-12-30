// The bento map: the user sets out the boxes of a details page by hand (user, 24 Dec 2026: "klo bisa ada semacam mapping
// tool untuk bento nya only if user choose bento"). Each module has its own map. The first change copies the bento on
// screen; picking a ready-made one again puts the map aside without losing it.
import { useEffect, useRef, useState, useSyncExternalStore, type DragEvent, type PointerEvent, type ReactNode } from 'react'
import { Button, Segmented } from 'antd'
import { ArrowDownOutlined, ArrowLeftOutlined, ArrowRightOutlined, ArrowUpOutlined, MergeCellsOutlined, MinusOutlined, PlusOutlined } from '@ant-design/icons'
import { MixRow } from '../trips/mixui'
import { styleParam } from '@/url'
import { Nothing, Sec, type SecDef } from './blocks'
import type { SectionsDef } from './sections'
import { THEME, designStore } from './theme'

/** Boxes on top of each other share a cell; the widths of a row add up to 12. */
export interface MapCell { w: number; keys: string[] }
export type MapRows = MapCell[][]
interface Own { rows: MapRows; /** Boxes as high as the row, instead of as high as their content (user, 24 Dec 2026: "tinggi setiap section itu wrap content"). */ fill: boolean; on: boolean }
interface Seen { rows: MapRows; titles: Record<string, string>; /** Boxes with something in them for this record. */ shown: string[] }
export interface BentoDef {
  use: () => Own | null
  get: () => Own | null
  put: (rows: MapRows, fill?: boolean) => void
  /** Ready-made maps to start from, by name. */
  presets?: Record<string, MapRows>
  /** The design's own map is on, unchanged. */
  starts: () => boolean
  /** This design has a map of its own and a map is on: the page is a bento, whatever the version says. */
  chosen: () => boolean
  /** Back to the ready-made bento; the map stays stored. */
  off: () => void
  again: () => void
  reset: () => void
  seen: () => Seen
  /** The same outside a component. */
  last: () => Seen
  see: (s: Seen) => void
}

const MIN = 3
const MAX_CELLS = 4
const clean = (raw: unknown): MapRows => (Array.isArray(raw) ? raw : []).map((r) => (Array.isArray(r) ? r : []).filter((c) => c && c.w >= 1 && c.w <= 12 && Array.isArray(c.keys) && c.keys.length && c.keys.every((k: unknown) => typeof k === 'string' && /^[a-z]+$/.test(k)))).filter((r) => r.length)
// `bento=8.schedule-4.driver.notes_12.about`: rows, cells with their width, boxes from top to bottom. `_fill` at the end; `_fit`, from before that was the
// standard, still reads.
const write = (o: Own) => [...o.rows.map((r) => r.map((c) => [c.w, ...c.keys].join('.')).join('-')), ...(o.fill ? ['fill'] : [])].join('_')
const read = (v: string): Own | null => {
  const l = v.split('_'); const end = l[l.length - 1]; const fill = end === 'fill'
  const rows = clean((fill || end === 'fit' ? l.slice(0, -1) : l).map((r) => r.split('-').map((c) => { const [w, ...keys] = c.split('.'); return { w: Number(w), keys } })))
  return rows.length ? { rows, fill, on: true } : null
}

/** `start`: the map a design has before the user makes one, by the design's word in the address. It turns v1 into a bento for
 *  this module only (user, 28 Dec 2026: "simpan itu sebagai default untuk incident"); see `linkPage`. */
export function defineBento({ store: key, url, start = {}, presets }: { store: string; url: RegExp; presets?: Record<string, MapRows>; start?: Record<string, MapRows> }): BentoDef {
  const starts: Record<string, Own> = Object.fromEntries(Object.entries(start).map(([k, rows]) => [k, { rows, fill: false, on: true }]))
  const first = (): Own | null => starts[THEME.get().slot] ?? null
  const made = designStore<Own | null>(key, (raw) => { const o = raw as Own | null; const rows = clean(o?.rows); return rows.length ? { rows, fill: !!o!.fill, on: !!o!.on } : null })
  const own = { get: () => made.get() ?? first(), put: made.put, use: () => { const o = made.use(); return o ?? first() } }
  let now: Seen = { rows: [], titles: {}, shown: [] }
  const listeners = new Set<() => void>()
  const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
  const turn = (on: boolean) => { const o = own.get(); if (o && o.on !== on) own.put({ ...o, on }) }
  styleParam({ name: 'bento', on: url, get: () => { const o = own.get(); return !THEME.get().on || o === first() ? null : o?.on ? write(o) : first() ? 'off' : null }, set: (v) => { if (v === 'off') return turn(false); const o = read(v); if (o) own.put(o) }, missing: () => (first() ? own.put(null) : turn(false)) })
  return {
    presets,
    starts: () => own.get() === first() && !!first(), chosen: () => !!first() && !!own.get()?.on,
    use: own.use, get: own.get, reset: () => own.put(null), off: () => turn(false), again: () => turn(true),
    put: (rows, fill) => own.put({ rows, fill: fill ?? (own.get()?.on ? own.get()!.fill : false), on: true }),
    last: () => now, seen: () => useSyncExternalStore(subscribe, () => now),
    see: (s) => { now = s; listeners.forEach((f) => f()) },
  }
}

/* ── Changing a map ── */

const has = (r: MapCell[], k: string) => r.some((c) => c.keys.includes(k))
const even = (r: MapCell[]) => r.map((c, i) => ({ ...c, w: Math.floor(12 / r.length) + (i < 12 % r.length ? 1 : 0) }))
/** Takes a box out; the width of a cell that is left empty goes to its neighbour. */
function without(rows: MapRows, key: string): MapRows {
  return rows.flatMap((r) => {
    const i = r.findIndex((c) => c.keys.includes(key))
    if (i < 0) return [r]
    if (r[i].keys.length > 1) return [r.map((c, n) => (n === i ? { ...c, keys: c.keys.filter((k) => k !== key) } : c))]
    const left = r.filter((_, n) => n !== i)
    if (!left.length) return []
    const to = Math.max(0, i - 1)
    return [left.map((c, n) => (n === to ? { ...c, w: c.w + r[i].w } : c))]
  })
}
/** `up` and `down` stack in the same cell, `above` and `below` make a row. */
export type Side = 'left' | 'right' | 'up' | 'down' | 'above' | 'below'
function place(rows: MapRows, key: string, target: string, side: Side): MapRows {
  if (key === target) return rows
  const out = without(rows, key)
  const at = out.findIndex((r) => has(r, target))
  if (at < 0) return rows
  if (side === 'above' || side === 'below') return [...out.slice(0, side === 'above' ? at : at + 1), [{ w: 12, keys: [key] }], ...out.slice(side === 'above' ? at : at + 1)]
  const row = out[at]
  const c = row.findIndex((x) => x.keys.includes(target))
  if (side === 'up' || side === 'down') {
    const keys = [...row[c].keys]; keys.splice(keys.indexOf(target) + (side === 'down' ? 1 : 0), 0, key)
    return out.map((r, i) => (i === at ? r.map((x, n) => (n === c ? { ...x, keys } : x)) : r))
  }
  if (row.length >= MAX_CELLS) return rows
  const half = Math.floor(row[c].w / 2)
  const next = row.flatMap((x, n) => { if (n !== c) return [x]; const fresh = { w: half, keys: [key] }; const old = { ...x, w: x.w - half }; return side === 'left' ? [fresh, old] : [old, fresh] })
  return out.map((r, i) => (i === at ? (half < MIN ? even(next) : next) : r))
}
/** Moves the edge between two cells of a row. */
function resize(rows: MapRows, a: string, b: string, by: number): MapRows {
  return rows.map((r) => {
    const [x, y] = [r.find((c) => c.keys.includes(a)), r.find((c) => c.keys.includes(b))]
    if (!x || !y) return r
    const d = Math.max(MIN - x.w, Math.min(y.w - MIN, by))
    return d ? r.map((c) => (c === x ? { ...c, w: c.w + d } : c === y ? { ...c, w: c.w - d } : c)) : r
  })
}
/** Every box once: one the map does not know gets a row at the end. */
function complete(rows: MapRows, keys: string[]): MapRows {
  const known = new Set<string>()
  const once = rows.map((r) => r.map((c) => ({ ...c, keys: c.keys.filter((k) => keys.includes(k) && !known.has(k) && !!known.add(k)) })).filter((c) => c.keys.length)).filter((r) => r.length)
  return [...once, ...keys.filter((k) => !known.has(k)).map((k) => [{ w: 12, keys: [k] }])]
}
const visible = (rows: MapRows, shown: string[]) => rows.map((r) => r.map((c) => ({ ...c, keys: c.keys.filter((k) => shown.includes(k)) })).filter((c) => c.keys.length)).filter((r) => r.length)
const total = (r: MapCell[]) => r.reduce((n, c) => n + c.w, 0)

/* ── The page ── */

/** The rows a list of sections takes in the page layout "Bento grid" (./blocks `Arrange`). */
export function rowsOfSpans(list: SecDef[]): MapRows {
  const cells: { cell?: string; w: number; keys: string[] }[] = []
  list.forEach((s) => { const c = s.cell && cells.find((x) => x.cell === s.cell); if (c) c.keys.push(s.key); else cells.push({ cell: s.cell, w: s.span ?? 6, keys: [s.key] }) })
  const rows: MapRows = []
  cells.forEach(({ w, keys }) => { const last = rows[rows.length - 1]; if (last && total(last) + w <= 12) last.push({ w, keys }); else rows.push([{ w, keys }]) })
  return rows.map((r) => r.map((c, i) => (i === r.length - 1 ? { ...c, w: c.w + 12 - total(r) } : c)))
}

/** A bento on a details page: the user's own map when it is on, otherwise the ready-made one (`children`).
 *  `adapt` picks another way to show a box that got narrow or wide. */
export function BentoArea({ def, rows, list, adapt = (s) => s, children }: { def: BentoDef; rows: MapRows; list: SecDef[]; adapt?: (s: SecDef, w: number) => SecDef; children: ReactNode }) {
  const own = def.use()
  const keys = list.map((s) => s.key)
  const full = complete(own?.on ? own.rows : rows, keys)
  const shown = list.filter((s) => s.node).map((s) => s.key)
  const seen = JSON.stringify({ rows: full, titles: Object.fromEntries(list.map((s) => [s.key, s.title])), shown })
  useEffect(() => { def.see(JSON.parse(seen)) }, [def, seen])
  if (!own?.on) return <>{children}</>
  if (!shown.length) return <Nothing />
  const by = new Map(list.map((s) => [s.key, s]))
  return (
    <div className={`tb${own.fill ? ' fill' : ''}`}>
      {visible(full, shown).map((r) => (
        <div key={r[0].keys[0]} className="tb-row" style={{ gridTemplateColumns: r.map((c) => `minmax(0, ${c.w}fr)`).join(' ') }}>
          {r.map((c) => <div key={c.keys[0]} className="dm-cell">{c.keys.map((k) => <Sec key={k} s={adapt(by.get(k)!, (12 * c.w) / total(r))} />)}</div>)}
        </div>
      ))}
    </div>
  )
}

/* ── The tool in the design panel ── */

export function BentoMap({ def, sections }: { def: BentoDef; sections?: SectionsDef }) {
  const own = def.use()
  // Hidden under Sections: named here with a way back, or a missing box looks like a mistake.
  const useHidden = sections?.use ?? (() => [])
  const off = useHidden('page').filter((k) => !sections!.shown([k], k))
  const { rows: full, titles, shown } = def.seen()
  const [held, hold] = useState<string>()
  const [drop, setDrop] = useState<{ key: string; side: Side }>()
  const [picked, pick] = useState<string>()
  const pull = useRef<{ x: number; done: number; unit: number } | undefined>(undefined)
  const rows = visible(full, shown)
  if (!rows.length) return null
  const fill = !!own?.on && own.fill
  const put = (next: MapRows) => { if (next !== full) def.put(next) }
  const end = () => { hold(undefined); setDrop(undefined) }
  const over = (e: DragEvent, key: string, side: Side) => { if (!held || held === key) return; e.preventDefault(); e.stopPropagation(); if (drop?.key !== key || drop.side !== side) setDrop({ key, side }) }
  const dropped = (e: DragEvent) => { e.preventDefault(); if (held && drop) { put(place(full, held, drop.key, drop.side)); pick(held) } end() }
  const sideOf = (e: DragEvent): Side => {
    const r = e.currentTarget.getBoundingClientRect(); const [x, y] = [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height]
    return x < 0.25 ? 'left' : x > 0.75 ? 'right' : y < 0.5 ? 'up' : 'down'
  }

  // The chosen box, for the buttons: everything the mouse can do.
  const key = picked && shown.includes(picked) ? picked : undefined
  const ri = key ? rows.findIndex((r) => has(r, key)) : -1
  const row = rows[ri] ?? []
  const ci = key ? row.findIndex((c) => c.keys.includes(key)) : -1
  const cell = row[ci]
  const pos = cell ? cell.keys.indexOf(key!) : -1
  const [stacked, alone] = [(cell?.keys.length ?? 0) > 1, row.length === 1 && cell?.keys.length === 1]
  const other = (i: number) => row[i]?.keys[0]
  const mate = row.flatMap((c) => c.keys).find((k) => k !== key)
  const to = (target: string | undefined, side: Side) => (target ? () => put(place(full, key!, target, side)) : undefined)
  const go = !cell ? {} as Record<string, (() => void) | undefined> : {
    up: pos > 0 ? to(cell.keys[pos - 1], 'up') : alone ? to(rows[ri - 1]?.[0].keys[0], 'above') : to(mate, 'above'),
    down: pos < cell.keys.length - 1 ? to(cell.keys[pos + 1], 'down') : alone ? to(rows[ri + 1]?.[0].keys[0], 'below') : to(mate, 'below'),
    left: stacked ? to(cell.keys.find((k) => k !== key), 'left') : alone ? to(rows[ri - 1]?.[0].keys[0], 'left') : to(other(ci - 1), 'left'),
    right: stacked ? to(cell.keys.find((k) => k !== key), 'right') : alone ? to(rows[ri - 1]?.slice(-1)[0].keys[0], 'right') : to(other(ci + 1), 'right'),
    stack: stacked ? undefined : to(row.length > 1 ? row[ci ? ci - 1 : 1].keys.slice(-1)[0] : rows[ri - 1]?.[0].keys.slice(-1)[0], 'down'),
  }
  // The edge to the next cell, or to the one before for the last cell.
  const wider = (by: number) => { const next = row[ci + 1]; const a = next ?? row[ci - 1]; if (!key || !a) return undefined; const res = next ? resize(full, key, a.keys[0], by) : resize(full, a.keys[0], key, -by); return JSON.stringify(res) === JSON.stringify(full) ? undefined : () => def.put(res) }
  const tool = (label: string, icon: ReactNode, run?: () => void) => <Button size="small" icon={icon} title={label} aria-label={`${label}: ${titles[key ?? ''] ?? ''}`} disabled={!run} onClick={run} />

  const grab = (e: PointerEvent<HTMLElement>, r: MapCell[]) => {
    e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId)
    pull.current = { x: e.clientX, done: 0, unit: e.currentTarget.closest('.row')!.getBoundingClientRect().width / total(r) }
  }
  const drag = (e: PointerEvent, a: string, b: string) => {
    const p = pull.current; if (!p) return
    const step = Math.round((e.clientX - p.x) / p.unit)
    if (step === p.done) return
    const next = resize(full, a, b, step - p.done)
    const w = (m: MapRows) => m.flat().find((c) => c.keys.includes(a))!.w
    const moved = w(next) - w(full)
    if (moved) { p.done += moved; def.put(next) }
  }
  const edge = (r: MapCell[], side: 'above' | 'below') => <div className={`gap${drop?.side === side && has(r, drop.key) ? ' on' : ''}`} onDragOver={(e) => { const k = r.flatMap((c) => c.keys).find((x) => x !== held); if (k) over(e, k, side) }} onDrop={dropped} />
  return (
    <div className="dmx-fields dmx-map">
      <h4>Bento map</h4>
      <p className="dmx-note">
        Drag a box beside, on top of or between the others. Drag an edge to change the width.
        {own?.on && <Button type="link" size="small" onClick={def.off}>Back to ready-made</Button>}
        {own && !own.on && <Button type="link" size="small" onClick={def.again}>Use my bento</Button>}
      </p>
      {def.presets && <MixRow label="Arrangement" name="bento-ready" options={Object.fromEntries(Object.keys(def.presets).map((k) => [k, k]))} value={Object.keys(def.presets).find((k) => own?.on && JSON.stringify(visible(def.presets![k], shown)) === JSON.stringify(rows)) ?? ''} onChange={(k) => k && def.put(def.presets![k])} />}
      <div className={`map${held ? ' dragging' : ''}`}>
        {rows.map((r, i) => (
          <div key={r[0].keys[0]}>
            {edge(r, 'above')}
            <div className="row">
              {r.map((c, n) => (
                <div key={c.keys[0]} className="cell" style={{ flexGrow: c.w }}>
                  {c.keys.map((k, x) => (
                    <button
                      key={k} type="button" draggable aria-pressed={k === key} data-drop={drop?.key === k && !['above', 'below'].includes(drop.side) ? drop.side : undefined} className={held === k ? 'held' : undefined}
                      onClick={() => pick(k === key ? undefined : k)}
                      onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', titles[k]); hold(k) }} onDragOver={(e) => over(e, k, sideOf(e))} onDrop={dropped} onDragEnd={end}
                    >
                      <span>{titles[k]}</span>{!x && r.length > 1 && <small>{Math.round((100 * c.w) / total(r))}%</small>}
                    </button>
                  ))}
                  {n < r.length - 1 && <i className="grip" aria-hidden title="Drag to change the width" onPointerDown={(e) => { if (e.button === 0) grab(e, r) }} onPointerMove={(e) => drag(e, c.keys[0], r[n + 1].keys[0])} onPointerUp={() => { pull.current = undefined }} onPointerCancel={() => { pull.current = undefined }} />}
                </div>
              ))}
            </div>
            {i === rows.length - 1 && edge(r, 'below')}
          </div>
        ))}
      </div>
      {off.length > 0 && <p className="dmx-note">Hidden on this page: {off.map((k) => <Button key={k} type="link" size="small" icon={<PlusOutlined />} title={`Show ${sections!.kinds[k].label}`} onClick={() => sections!.toggle(k, 'page')}>{sections!.kinds[k].label}</Button>)}</p>}
      <div className="tools" role="group" aria-label="Chosen box">
        <span>{key ? titles[key] : 'Click a box to move it with buttons'}</span>
        {key && <>
          {tool('Move up', <ArrowUpOutlined />, go.up)}{tool('Move down', <ArrowDownOutlined />, go.down)}{tool('Move left', <ArrowLeftOutlined />, go.left)}{tool('Move right', <ArrowRightOutlined />, go.right)}
          {tool('Stack under the box before', <MergeCellsOutlined />, go.stack)}{tool('Narrower', <MinusOutlined />, wider(-1))}{tool('Wider', <PlusOutlined />, wider(1))}
        </>}
      </div>
      <div className="fit"><span>Box height</span><Segmented size="small" value={fill ? 'fill' : 'fit'} onChange={(v) => def.put(full, v === 'fill')} options={[{ value: 'fit', label: 'As the content' }, { value: 'fill', label: 'Fill the row' }]} /></div>
    </div>
  )
}
