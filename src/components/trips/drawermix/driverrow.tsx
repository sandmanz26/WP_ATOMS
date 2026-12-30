// Where the text stands in a driver row (28 Dec 2026: weeks or days can be long). Days are never cut off, and never squeeze
// the name: each has its own width, or its own line. Weeks with the same days share one line. In a narrow box all of them
// put the days below the name.
//   days   who drives on these days    under  long days, narrow places    cols  compare drivers    week  one week at a time
import { useContext, type ReactNode } from 'react'
import { Cut } from '../../detailmix/Cut'
import { useCap } from '../../detailmix/blocks'
import { describe, everyLabel } from '../pattern'
import type { Schedule } from '../tripsData'
import { Face, Name, type Row } from './roster'
import { Saying, useDayWidth } from './saying'

export const ROW = { now: 'Days on the right', days: 'Days on the left', under: 'Days below the name', cols: 'Fixed columns', week: 'Grouped by week' } as const
export type RowLook = keyof typeof ROW

const cyclesOf = (s: Schedule, slots: string[]) => describe(s.pattern, slots).map((t) => { const [a, b] = t.split(' | '); return b ? { of: a, days: b } : { of: '', days: a } })
/** ["Week 1", "Week 2", "Week 4"] as "Week 1, 2, 4". */
const together = (of: string[]) => [of[0], ...of.slice(1).map((x) => x.replace(/^\D+/, ''))].join(', ')
const merged = (s: Schedule, slots: string[]) => {
  const by = new Map<string, string[]>()
  cyclesOf(s, slots).forEach((c) => by.set(c.days, [...(by.get(c.days) ?? []), c.of]))
  return by.size ? [...by].map(([days, of]) => ({ of: of[0] ? together(of) : '', days })) : [{ of: '', days: 'All active days' }]
}
const Days = ({ s, r }: { s: Schedule; r: Row }) => <span className="when">{merged(s, r.slots).map((c) => <span key={c.of + c.days} className="c">{c.of && <i>{c.of}</i>}<b>{c.days}</b></span>)}{r.dates && <span className="dm-sub">{r.dates}</span>}</span>

interface Info { size: number; /** Vehicle, owner and phone, as the look around it shows them. */ sub: (r: Row) => ReactNode }

/** Weeks where the same people drive the same days stand together. */
function weeksOf(s: Schedule, all: Row[]) {
  const by = new Map<string, { of: string[]; days: string; list: { r: Row; days: string }[] }>()
  for (const c of cyclesOf(s, s.pattern.slots)) {
    const list = all.flatMap((r) => { const own = cyclesOf(s, r.slots); const x = own.length ? own.find((y) => y.of === c.of) : c; return x ? [{ r, days: x.days }] : [] })
    const key = list.map((x) => `${x.r.key}:${x.days}`).join('|')
    const was = by.get(key)
    if (was) was.of.push(c.of); else by.set(key, { of: [c.of], days: c.days, list })
  }
  return [...by.values()]
}
function Week({ g, s, size, sub }: Info & { s: Schedule; g: ReturnType<typeof weeksOf>[number] }) {
  const [some, more] = useCap(g.list.filter((x) => x.r.d), 4, 'drivers')
  return (
    <section>
      <p className="hd"><b>{g.of[0] ? together(g.of) : everyLabel(s.pattern)}</b><span className="dm-sub">{g.days}</span></p>
      <ul>{[...some, ...g.list.filter((x) => !x.r.d)].map(({ r, days }) => <li key={r.key}><Face r={r} size={size} /><span className="who"><Name r={r} />{sub(r)}</span><span className="when"><b>{days}</b>{r.dates && <span className="dm-sub">{r.dates}</span>}</span></li>)}</ul>
      {more}
    </section>
  )
}

/** Every look but the first; that one stays with the look of the schedule. */
export function RowList({ s, all, cap, phone, ...info }: Info & { s: Schedule; all: Row[]; cap: number; phone?: (r: Row) => ReactNode }) {
  const { row } = useContext(Saying), width = useDayWidth()
  const [some, more] = useCap(all.filter((r) => r.d), cap, 'drivers')
  const weeks = row === 'week' ? weeksOf(s, all) : []
  if (weeks.length) return <div className="dr week" {...width}>{weeks.map((g) => <Week key={g.of.join()} g={g} s={s} {...info} />)}</div>
  return (
    <div className={`dr ${row}`} {...width}>
      <ul>{[...some, ...all.filter((r) => !r.d)].map((r) => (
        <li key={r.key}>
          {row === 'days' && <Days s={s} r={r} />}
          <Face r={r} size={info.size} />
          <span className="who"><Name r={r} />{row !== 'cols' && info.sub(r)}</span>
          {row === 'cols' && <span className="car">{r.d && <><span>{r.d.vehicle}</span><span className="dm-sub"><Cut name={r.d.owner} /></span>{phone?.(r)}</>}</span>}
          {row !== 'days' && <Days s={s} r={r} />}
        </li>
      ))}</ul>
      {more}
    </div>
  )
}
