// Schedule cards that stay short with 1 or 14 drivers (user, 24 Dec 2026: "data nya scrolling panjang dan tidak bagus
// apalagi di drawer yang lebih sempit"). The card answers one question; vehicle, phone and every day are one click away in
// a list that opens over the page, so a card never grows and a row of cards stays level.
//   k1 a line per driver   k2 a face, one open at a time   k3 a line per week   k4 small tiles   k5 is everything covered?   k6 the numbers
import { useState, type ReactNode } from 'react'
import { Button, Popover } from 'antd'
import { CheckCircleFilled, PhoneOutlined, WarningFilled } from '@ant-design/icons'
import { ALL, describe, everyLabel } from '../pattern'
import { fmtDate, fmtEnd, OPEN, periodOf, type Schedule } from '../tripsData'
import { TripTag } from '../TripParts'
import { Ava } from '../sets2/kit'
import { Act } from '../../detailmix/blocks'
import { Face, Name, rowsOf, useRowsOf, type Row } from './roster'

export const COMPACT = { k1: 'Short lines', k2: 'One at a time', k3: 'Per week', k4: 'Tiles', k5: 'Open days first', k6: 'Numbers' } as const
export type CompactLook = keyof typeof COMPACT

/** The year once when both dates share it. */
const period = (s: Schedule) => { const a = fmtDate(s.start), b = fmtEnd(s.end); return s.end !== OPEN && a.slice(-4) === b.slice(-4) ? `${a.slice(0, -5)} – ${b}` : `${a} – ${b}` }
const groups = (s: Schedule, slots: string[]) => describe(s.pattern, slots).map((t) => { const [a, b] = t.split(' | '); return b ? { of: a, days: b } : { of: '', days: a } })
/** "Mon to Fri" instead of "Week 1 Mon to Fri, Week 2 Mon to Fri" when every week is the same. */
const short = (s: Schedule, slots: string[]) => {
  const g = groups(s, slots)
  if (!g.length) return 'All active days'
  if (g.every((x) => x.days === g[0].days) && g.length === s.pattern.every) return g.length > 1 ? `${g[0].days}, ${s.pattern.unit.startsWith('month') ? 'every month' : 'every week'}` : g[0].days
  return g.map((x) => (x.of ? `${x.of} ${x.days}` : x.days)).join(', ')
}
/** "W1, W3 Mon · W2 Tue", for the narrow places; written out in the list and on hover. */
const tiny = (s: Schedule, slots: string[]) => {
  const t = short(s, slots), g = groups(s, slots)
  if (!g.length || !g[0].of || !t.startsWith(g[0].of)) return t
  const by = new Map<string, string[]>()
  g.forEach((x) => by.set(x.days, [...(by.get(x.days) ?? []), x.of.replace(/^(\w)\D*/, '$1')]))
  // A line breaks between the weeks, not inside one.
  return [...by].map(([days, of]) => `${of.join(', ')} ${days}`.replace(/ /g, '\u00a0')).join(' · ')
}
const two = (name: string) => name.split(' ').slice(0, 2).join(' ')
const repeat = (s: Schedule) => {
  const g = groups(s, s.pattern.slots)
  return !g.length ? everyLabel(s.pattern) : g.every((x) => x.days === g[0].days) && g.length === s.pattern.every ? `${everyLabel(s.pattern)}, ${g[0].days}` : `${everyLabel(s.pattern)}, ${short(s, s.pattern.slots)}`
}
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`

/** Everyone with vehicle, phone and days. */
function Everyone({ s, rows, label }: { s: Schedule; rows: Row[]; label: string }) {
  const [open, setOpen] = useState(false)
  return (
    <Popover
      trigger="click" open={open} onOpenChange={setOpen} placement="bottomLeft" arrow={false} destroyOnHidden
      content={(
        <div className="cc-all">
          <p>{repeat(s)}<br />Public Holiday: {s.pattern.holiday}</p>
          <ul>{rows.map((r) => (
            <li key={r.key}><Face r={r} size={28} /><span><Name r={r} />{r.d && <span className="sub">{r.d.vehicle} · {r.d.owner}</span>}<span>{r.days}{r.dates && `, ${r.dates}`}</span>{r.d?.phone && <a href={`tel:${r.d.phone.replace(/\s/g, '')}`}><PhoneOutlined aria-hidden /> {r.d.phone}</a>}</span></li>
          ))}</ul>
        </div>
      )}
    ><Button type="link" className="cc-more" aria-expanded={open}>{label}</Button></Popover>
  )
}

const Faces = ({ names, max, size = 24 }: { names: string[]; max: number; size?: number }) => <span className="cc-faces" role="img" aria-label={names.join(', ')}>{names.slice(0, max).map((n) => <Ava key={n} name={n} size={size} must />)}{names.length > max && <span className="n">+{names.length - max}</span>}</span>

/** The chosen driver below the faces; the box is as high for everyone. */
function OneOpen({ s, rows }: { s: Schedule; rows: Row[] }) {
  const [key, setKey] = useState(rows[0].key)
  const people = rows.filter((r) => r.d), gap = rows.find((r) => !r.d)
  const shown = [...people.slice(0, gap ? 5 : 6), ...(gap ? [gap] : [])]
  const r = shown.find((x) => x.key === key) ?? shown[0]
  return (
    <div className="cc-pick">
      <div role="group" aria-label="Drivers">{shown.map((x) => <button key={x.key} type="button" aria-pressed={x === r} aria-label={x.d?.name ?? 'No driver'} onClick={() => setKey(x.key)}><Face r={x} size={28} must /></button>)}</div>
      <p aria-live="polite"><span className="cut"><Name r={r} /></span><span className="dm-sub cut">{r.d ? `${r.d.vehicle} · ${r.d.owner}` : 'Not assigned yet'}</span><span className="cut" title={r.days}>{tiny(s, r.slots)}</span></p>
    </div>
  )
}

/** The drivers in as little room as possible, one answer each. */
export function CompactBody({ s, look }: { s: Schedule; look: CompactLook }) {
  const rows = useRowsOf(s), full = !rowsOf(s).some((r) => !r.d)
  const people = rows.filter((r) => r.d), gap = rows.find((r) => !r.d)
  const names = [...new Set(people.map((r) => r.d!.name))]
  const every = !groups(s, s.pattern.slots).length
  const openText = gap && <span className="open"><WarningFilled className="warn" aria-hidden /> <span className="cut2">No driver{people.length > 0 && `: ${short(s, gap.slots)}`}</span></span>
  // How many fit; a day without a driver is never left out.
  const max = look === 'k1' ? 3 : 4
  const some = people.length + (gap ? 1 : 0) <= max ? people : people.slice(0, gap ? max - 1 : max)
  if (look === 'k1' || look === 'k4') {
    return (
      <ul className={look === 'k1' ? 'cc-lines' : 'cc-tiles'}>
        {[...some, ...(gap ? [gap] : [])].map((r) => <li key={r.key}><Face r={r} size={look === 'k1' ? 20 : 24} /><span className="cut"><Name r={r} /></span><span className={`dm-sub ${look === 'k1' ? 'cut' : 'cut2'}`} title={r.days}>{tiny(s, r.slots)}</span></li>)}
      </ul>
    )
  }
  if (look === 'k2') return <OneOpen s={s} rows={rows} />
  if (look === 'k3') {
    const weeks = groups(s, s.pattern.slots)
    const list = (weeks.length ? weeks : [{ of: '', days: 'Every day' }]).map((w) => {
      const on = (r: Row) => !weeks.length || r.slots.includes(ALL) ? w : groups(s, r.slots).find((g) => g.of === w.of)
      return { ...w, names: [...new Set(people.filter(on).map((r) => r.d!.name))], open: gap && on(gap)?.days }
    })
    return (
      <ul className="cc-weeks">
        {list.slice(0, 4).map((w) => (
          <li key={w.of}><b>{w.of || w.days}</b>{w.names.length > 0 && <Faces names={w.names} max={w.open ? 3 : 4} />}{w.open && <span className="open"><WarningFilled className="warn" aria-hidden /> <span>{w.names.length ? `${w.open} open` : 'No driver'}</span></span>}</li>
        ))}
        {list.length > 4 && <li className="dm-sub">{plural(list.length - 4, 'more month')}</li>}
      </ul>
    )
  }
  if (look === 'k5') {
    return (
      <div className="cc-cover">
        {openText ?? (full && <span className="open"><CheckCircleFilled className="ok" aria-hidden /> <span>All days have a driver</span></span>)}
        {names.length > 0 && <p className="cut2">{names.slice(0, 2).map(two).join(', ')}{names.length > 2 && ` and ${names.length - 2} more`}</p>}
      </div>
    )
  }
    const left = gap ? (every ? undefined : gap.slots.length) : 0
    return (
      <dl className="cc-nums">
        <div><dt>Drivers</dt><dd>{names.length}</dd></div>
        <div><dt>Active Days</dt><dd>{every ? 'All' : s.pattern.slots.length}</dd></div>
        {(gap || full) && <div className={gap ? 'bad' : undefined}><dt>No driver</dt><dd>{left ?? 'All'}</dd></div>}
      </dl>
    )
}
/** Opens the full list, for the bodies above. */
export function AllDrivers({ s }: { s: Schedule }) {
  const rows = useRowsOf(s)
  const n = new Set(rows.filter((r) => r.d).map((r) => r.d!.name)).size
  return n > 0 && <Everyone s={s} rows={rows} label={n === 1 ? 'Driver details' : `All ${n} drivers`} />
}

/** The compact card itself: dates and days on top, one line of actions below. */
export function Compact({ s, onFix, full, children }: { s: Schedule; onFix?: () => void; /** The drivers inside are complete. */ full?: boolean; children: ReactNode }) {
  const gap = rowsOf(s).some((r) => !r.d)
  return (
    <div className="cc">
      <div className="cc-top"><span className="line"><b>{period(s)}</b><TripTag status={periodOf(s) === 'Current' ? 'Active' : periodOf(s)} /></span><span className="dm-sub cut2">{repeat(s)}</span></div>
      {children}
      <div className="cc-foot">
        {!full && <AllDrivers s={s} />}
        {gap && periodOf(s) !== 'Passed' && onFix && <Act onClick={onFix}>Assign Driver</Act>}
      </div>
    </div>
  )
}
