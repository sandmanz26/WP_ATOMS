// More schedule cards and driver cards (user, 24 Dec 2026: "buatkan lebih banyak variasi schedule card dan driver card
// nya"). Each one leads with another fact, they are not recolours of ./roster:
//   s2 the period      s3 facts on the left   s4 a card per week or month   s5 one line that opens   s6 how much is covered
//   d2 the days        d3 days per week        d4 how to reach the driver    d5 the vehicle           d6 days in a footer     d7 as small as possible
import { createContext, useContext, useState, type ReactNode } from 'react'
import { DownOutlined, PhoneOutlined, WarningFilled } from '@ant-design/icons'
import { ALL, describe, everyLabel } from '../pattern'
import { fmtDate, fmtEnd, periodOf, type Schedule } from '../tripsData'
import { TripTag } from '../TripParts'
import { Ava } from '../sets2/kit'
import { useCap } from '../../detailmix/blocks'
import { daysText, gapsOf } from '../view'
import { Face, Name, rowsOf, type Row } from './roster'

export const SCARDS = { s2: 'Schedule card 2', s3: 'Schedule card 3', s4: 'Schedule card 4', s5: 'Schedule card 5', s6: 'Schedule card 6' } as const
export const DCARDS = { d2: 'Driver cards 2', d3: 'Driver cards 3', d4: 'Driver cards 4', d5: 'Driver cards 5', d6: 'Driver cards 6', d7: 'Driver cards 7' } as const
export type CardLook = keyof typeof SCARDS
export type DriverLook = keyof typeof DCARDS

/** "Week 1" and "Mon, Thu" apart; no first part when the pattern has a single week or month. */
const cycles = (s: Schedule, slots: string[]) => {
  const l = describe(s.pattern, slots).map((t) => { const [a, b] = t.split(' | '); return b ? { of: a, days: b } : { of: '', days: a } })
  return l.length ? l : [{ of: '', days: 'All active days' }]
}
const Cycles = ({ s, r }: { s: Schedule; r: Row }) => <span className="cy">{cycles(s, r.slots).map((c) => <span key={c.of + c.days}>{c.of && <i>{c.of}</i>}<b>{c.days}</b></span>)}{r.dates && <span className="dm-sub">{r.dates}</span>}</span>
const Call = ({ r }: { r: Row }) => (r.d?.phone ? <a className="tel" href={`tel:${r.d.phone.replace(/\s/g, '')}`}><PhoneOutlined aria-hidden /> {r.d.phone}</a> : null)
const Tag = ({ s }: { s: Schedule }) => <TripTag status={periodOf(s) === 'Current' ? 'Active' : periodOf(s)} />
const plural = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`

/** One week or month with everyone who drives in it. Each has its own cap, so a week never looks empty when it is not. */
function Week({ s, g, rows }: { s: Schedule; g: { of: string; days: string }; rows: Row[] }) {
  const own = rows.flatMap((r) => { const c = cycles(s, r.slots).find((x) => x.of === g.of); return c ? [{ r, days: c.days }] : [] })
  const [some, more] = useCap(own.filter((x) => x.r.d), 5, 'drivers')
  return (
    <section className="sc">
      <div className="hd"><b>{g.of || everyLabel(s.pattern)}</b><span className="dm-sub">{g.days}</span></div>
      <ul>{[...some, ...own.filter((x) => !x.r.d)].map(({ r, days }) => (
        <li key={r.key}><Face r={r} size={28} /><span className="who"><Name r={r} />{r.d && <span className="dm-sub">{r.d.vehicle}</span>}</span><span className="cy"><span><b>{days}</b></span>{r.dates && <span className="dm-sub">{r.dates}</span>}</span></li>
      ))}</ul>
      {more && <div className="end">{more}</div>}
    </section>
  )
}

const sub = (r: Row) => r.d && <span className="dm-sub">{r.d.vehicle} · {r.d.owner}</span>
/** The first drivers; days without one are never behind the button. */
function useRows(s: Schedule, page?: boolean) {
  const all = rowsOf(s)
  const [some, more] = useCap(all.filter((r) => r.d), page ? 8 : 6, 'drivers')
  return [[...some, ...all.filter((r) => !r.d)], more] as const
}
export function DriverRows({ s, page }: { s: Schedule; page?: boolean }) {
  const [rows, more] = useRows(s, page)
  return <><ul className="sc-rows">{rows.map((r) => <li key={r.key}><Face r={r} size={32} /><span className="who"><Name r={r} />{sub(r)}</span><Cycles s={s} r={r} /></li>)}</ul>{more}</>
}

/** Several cards that open: one at a time (user, 24 Dec 2026: "konsepnya accordion buka 1 tutup lainnya"). Without it a card opens on its own. */
export const OneOpen = createContext<{ id?: string; set: (id?: string) => void } | null>(null)

/** The card around the drivers. */
export function Cards({ s, look, holiday, children }: { s: Schedule; look: CardLook; holiday?: boolean; children: ReactNode }) {
  const all = rowsOf(s)
  const group = useContext(OneOpen)
  const [alone, setAlone] = useState(false)
  const open = group ? group.id === s.id : alone
  const toggle = (el: HTMLElement) => {
    if (!group) return setAlone(!open)
    group.set(open ? undefined : s.id)
    // A long one above that closes would move this one out of view.
    if (!open) requestAnimationFrame(() => el.scrollIntoView({ block: 'nearest' }))
  }
  const gaps = all.filter((r) => !r.d)
  const rule = holiday ? ` · Public Holiday: ${s.pattern.holiday}` : ''
  const facts: [string, ReactNode][] = [['Repeats', everyLabel(s.pattern)], ['Active Days', daysText(s, s.pattern.slots)], ['Public Holiday', s.pattern.holiday]]
  const dl = (l: [string, ReactNode][]) => <dl>{l.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>

  if (look === 's2') return (
    <div className="sc">
      <div className="sc-dates">
        <span><span className="dm-sub">Start Date</span><b>{fmtDate(s.start)}</b></span>
        <span className="arrow" aria-hidden>→</span>
        <span><span className="dm-sub">End Date</span><b>{fmtEnd(s.end)}</b></span>
        <Tag s={s} />
      </div>
      <div className="sc-in"><p className="dm-sub">{everyLabel(s.pattern)}, {daysText(s, s.pattern.slots)}{rule}</p>{children}</div>
    </div>
  )
  if (look === 's3') return (
    <div className="sc sc-side">
      <div className="facts"><Tag s={s} />{dl([['Start Date', fmtDate(s.start)], ['End Date', fmtEnd(s.end)], ...facts])}</div>
      <div className="sc-in">{children}</div>
    </div>
  )
  if (look === 's4') {
    const groups = cycles(s, s.pattern.slots)
    return <div className={`sc-weeks${groups.length === 1 ? ' one' : ''}`}>{groups.map((g) => <Week key={g.of + g.days} s={s} g={g} rows={all} />)}</div>
  }
  const crew = [...new Map(all.filter((r) => r.d).map((r) => [r.d!.name, r.d!])).values()]
  const openDays = gaps.length > 0
  if (look === 's5') return (
    <div className="sc sc-fold">
      <button type="button" aria-expanded={open} onClick={(e) => toggle(e.currentTarget)}>
        <span className="txt"><span className="line"><b>{fmtDate(s.start)} – {fmtEnd(s.end)}</b><Tag s={s} /></span><span className="dm-sub">{everyLabel(s.pattern)}, {daysText(s, s.pattern.slots)}{rule}</span>{openDays && <span className="gap"><WarningFilled className="warn" /> No driver: {gaps[0].days}</span>}</span>
        <span className="faces" aria-label={plural(crew.length, 'driver')}>{crew.slice(0, 4).map((d) => <Ava key={d.name} name={d.name} size={28} />)}{crew.length > 4 && <span className="n">+{crew.length - 4}</span>}</span>
        <DownOutlined className="chev" aria-hidden />
      </button>
      {open && <div className="sc-in">{children}</div>}
    </div>
  )
  const total = s.pattern.slots.length, left = !s.drivers.length ? total : gapsOf(s).length
  const every = s.pattern.slots.includes(ALL)
  const share = every ? (s.drivers.length ? 100 : 0) : Math.round(((total - left) / total) * 100)
  const word = every ? (s.drivers.length ? 'All days have a driver' : 'No driver yet') : left ? `${total - left} of ${total} days have a driver` : `All ${total} days have a driver`
  return (
    <div className="sc">
      <div className="sc-cover"><span className="line"><b>{fmtDate(s.start)} – {fmtEnd(s.end)}</b><Tag s={s} /></span><span className="dm-sub">{word}{rule}</span><span className="bar" aria-hidden><i style={{ width: `${share}%` }} /></span></div>
      <div className="sc-in">{children}</div>
    </div>
  )
}

export function DriverCards({ s, look, page }: { s: Schedule; look: DriverLook; page?: boolean }) {
  const [rows, more] = useRows(s, page)
  const card = (r: Row) => {
    const cls = r.d ? undefined : 'open'
    if (look === 'd2') return <li key={r.key} className={cls}><Cycles s={s} r={r} /><span className="row"><Face r={r} size={24} /><span className="who"><Name r={r} />{r.d && <span className="dm-sub">{r.d.vehicle}</span>}</span></span></li>
    if (look === 'd3') return <li key={r.key} className={cls}><span className="row"><Face r={r} size={32} /><span className="who"><Name r={r} />{sub(r)}</span></span><Cycles s={s} r={r} /></li>
    if (look === 'd4') return <li key={r.key} className={cls}><Face r={r} size={48} /><span className="who"><Name r={r} />{r.d && <><span className="dm-sub">{r.d.vehicle}</span><span className="dm-sub">{r.d.owner}</span></>}</span><Cycles s={s} r={r} /><Call r={r} /></li>
    if (look === 'd5') return <li key={r.key} className={cls}><span className="top"><b className="plate">{r.d?.vehicle ?? 'No vehicle'}</b>{r.d && <span className="dm-sub">{r.d.owner}</span>}</span><span className="row"><Face r={r} size={24} /><span className="who"><Name r={r} /></span></span><Cycles s={s} r={r} /></li>
    if (look === 'd6') return <li key={r.key} className={cls}><span className="row"><Face r={r} size={32} /><span className="who"><Name r={r} />{r.d && <><span className="dm-sub">{r.d.vehicle} · {r.d.owner}</span><Call r={r} /></>}</span></span><span className="foot"><Cycles s={s} r={r} /></span></li>
    return <li key={r.key} className={cls}><Face r={r} size={24} /><span className="who"><Name r={r} /><span className="dm-sub">{r.days}{r.dates && `, ${r.dates}`}</span></span></li>
  }
  return <><ul className={`dc ${look}${rows.length === 1 ? ' one' : ''}`}>{rows.map(card)}</ul>{more}</>
}
