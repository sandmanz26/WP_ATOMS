// Schedule looks made for the width of the details page (user, 24 Dec 2026: "schedule didalam detail page harus lebih
// banyak variasi"). Each starts from another question, and one driver fills the row as well as fourteen do:
//   owner    who do I call: drivers under their fleet owner      split   the facts of the schedule beside its drivers
//   profile  who is this driver: everything about each person    days    who drives on these days: equal days merged
//   share    how is the work divided                             brief   three answers: when, who, what is open
import { Cut } from '../../detailmix/Cut'
import type { CSSProperties, ReactNode } from 'react'
import { ExclamationCircleFilled, CheckCircleFilled, WarningFilled } from '@ant-design/icons'
import { ALL, everyLabel } from '../pattern'
import { fmtDate, fmtEnd, type DriverAssignment, type Schedule } from '../tripsData'
import { slotState } from '../drawerux/parts'
import { Ava, hue, uniqBy } from '../sets2/kit'
import { useCap } from '../../detailmix/blocks'
import { Cycle } from './cycle'
import { daysText, gapsOf } from '../view'
import { rowsOf, type Row } from './roster'
import { useNoDriver } from './saying'

export const WIDE = { owner: 'By fleet owner', split: 'Summary and drivers', profile: 'Driver profiles', days: 'Days, then driver', share: 'Share of days', brief: 'Three answers' } as const
export type WideLook = keyof typeof WIDE

const tel = (p?: string) => (p ? <a href={`tel:${p.replace(/\s/g, '')}`} aria-label={`Call ${p}`}>{p}</a> : null)
const Clash = () => <span className="wl-flag"><ExclamationCircleFilled className="err" /> Schedule Clashed</span>
const count = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`
const everyDay = (s: Schedule) => s.pattern.slots.includes(ALL)
const clashDays = (s: Schedule) => s.pattern.slots.filter((x) => slotState(s, x).clash)
const Open = ({ s }: { s: Schedule }) => (useNoDriver() || !s.drivers.length) && <p className="wl-open"><WarningFilled className="warn" /> <b>No driver</b> <span>{daysText(s, s.drivers.length ? gapsOf(s) : s.pattern.slots)}</span></p>
const isOpen = (s: Schedule) => !s.drivers.length || gapsOf(s).length > 0
const When = ({ r }: { r: Row }) => <>{r.days}{r.dates && <span className="dm-sub">{r.dates}</span>}{r.clash && <Clash />}</>

function Owners({ s }: { s: Schedule }) {
  const rows = rowsOf(s).filter((r) => r.d)
  const by = new Map<string, Row[]>()
  for (const r of rows) by.set(r.d!.owner, [...(by.get(r.d!.owner) ?? []), r])
  return (
    <div className="wl-owner">
      {[...by].map(([owner, l]) => <Owner key={owner} owner={owner} phone={l[0].d!.ownerPhone} rows={l} />)}
      {isOpen(s) && <Open s={s} />}
    </div>
  )
}
function Owner({ owner, phone, rows }: { owner: string; phone?: string; rows: Row[] }) {
  const [some, more] = useCap(rows, 6, 'drivers')
  return (
    <section>
      <div className="hd"><b>{owner}</b><span className="dm-sub">{count(rows.length, 'driver')}{phone && <> · {tel(phone)}</>}</span></div>
      <ul>{some.map((r) => <li key={r.key}><Ava name={r.d!.name} size={28} /><span><Cut bold name={r.d!.name} /><span className="dm-sub">{r.d!.vehicle}{r.d!.phone && <> · {tel(r.d!.phone)}</>}</span></span><span className="when"><When r={r} /></span></li>)}</ul>
      {more}
    </section>
  )
}

function Split({ s }: { s: Schedule }) {
  const rows = rowsOf(s).filter((r) => r.d)
  const [some, more] = useCap(rows, 7, 'drivers')
  const gaps = gapsOf(s).length, all = s.pattern.slots.length
  const fact = (l: string, v: ReactNode) => <div><dt>{l}</dt><dd>{v}</dd></div>
  return (
    <div className="wl-split">
      <dl>
        {fact('Dates', `${fmtDate(s.start)} – ${fmtEnd(s.end)}`)}{fact('Repeats', everyLabel(s.pattern))}{fact('Active Days', <Cycle s={s} fact />)}{fact('Public Holiday', s.pattern.holiday)}
        {fact('Days with a driver', !s.drivers.length ? 'None' : everyDay(s) || !gaps ? 'All' : `${all - gaps} of ${all}`)}
      </dl>
      <div>
        <ul>{some.map((r) => <li key={r.key}><Ava name={r.d!.name} size={32} /><span><Cut bold name={r.d!.name} /><span className="dm-sub">{r.d!.vehicle} · {r.d!.owner}{r.d!.phone && <> · {tel(r.d!.phone)}</>}</span></span><span className="when"><When r={r} /></span></li>)}</ul>
        {more}
        {isOpen(s) && <Open s={s} />}
      </div>
    </div>
  )
}

function Profiles({ s }: { s: Schedule }) {
  const rows = rowsOf(s).filter((r) => r.d)
  const [some, more] = useCap(rows, 6, 'drivers')
  return (
    <>
      <ul className={`wl-profile${rows.length === 1 ? ' one' : ''}`}>
        {some.map((r) => (
          <li key={r.key}>
            <div className="hd"><Ava name={r.d!.name} size={40} /><span><Cut bold name={r.d!.name} /><span className="dm-sub">{r.d!.phone ? tel(r.d!.phone) : 'No phone number'}</span></span></div>
            <dl><div><dt>Vehicle</dt><dd>{r.d!.vehicle}</dd></div><div><dt>Active Days</dt><dd><When r={r} /></dd></div><div><dt>Fleet Owner</dt><dd>{r.d!.owner}{r.d!.ownerPhone && <span className="dm-sub">{tel(r.d!.ownerPhone)}</span>}</dd></div></dl>
          </li>
        ))}
      </ul>
      {more}
      {isOpen(s) && <Open s={s} />}
    </>
  )
}

/** Days with the same people, also when they are not next to each other. */
function groupsOf(s: Schedule) {
  const by = new Map<string, { slots: string[]; on: DriverAssignment[] }>()
  for (const x of s.pattern.slots) {
    const on = uniqBy(slotState(s, x).drivers)
    const k = on.map((d) => d.name).sort().join('|')
    by.set(k, { slots: [...(by.get(k)?.slots ?? []), x], on })
  }
  return [...by.values()].sort((a, b) => +!!a.on.length - +!!b.on.length)
}
function Days({ s }: { s: Schedule }) {
  const [some, more] = useCap(groupsOf(s), 8, 'lines')
  return (
    <>
      <ul className="wl-days">
        {some.map((g) => (
          <li key={g.slots[0]} className={g.on.length ? undefined : 'open'}>
            <span className="d"><b>{daysText(s, g.slots)}</b>{!everyDay(s) && <span className="dm-sub">{count(g.slots.length, 'day')}</span>}</span>
            <span className="p">{g.on.map((d) => <span key={d.id}><Ava name={d.name} size={28} /><span><Cut bold name={d.name} /><span className="dm-sub">{d.vehicle}{d.phone && <> · {tel(d.phone)}</>}</span></span></span>)}{!g.on.length && <span className="no"><WarningFilled className="warn" /> No driver</span>}{g.on.length > 1 && <Clash />}</span>
          </li>
        ))}
      </ul>
      {more}
    </>
  )
}

function Share({ s }: { s: Schedule }) {
  const all = s.pattern.slots.length
  const people = uniqBy(s.drivers).map((d) => ({ d, n: everyDay(s) ? all : s.pattern.slots.filter((x) => slotState(s, x).drivers.some((y) => y.name === d.name)).length })).sort((a, b) => b.n - a.n)
  const [some, more] = useCap(people, 7, 'drivers')
  const gaps = s.drivers.length ? gapsOf(s).length : all, says = useNoDriver() || !s.drivers.length
  const line = (key: string, name: ReactNode, sub: ReactNode, n: number, color?: string) => (
    <li key={key}><span className="who">{name}<span className="dm-sub">{sub}</span></span><span className="bar" aria-hidden><i className={color ? undefined : 'open'} style={{ width: `${Math.max(3, (n / all) * 100)}%`, '--c': color } as CSSProperties} /></span><span className="n">{everyDay(s) ? 'Every day' : `${n} of ${all} days`}</span></li>
  )
  return (
    <>
      <ul className="wl-share">
        {says && gaps > 0 && line('open', <b><WarningFilled className="warn" /> No driver</b>, daysText(s, s.drivers.length ? gapsOf(s) : s.pattern.slots), gaps)}
        {some.map(({ d, n }) => line(d.id, <Cut bold name={d.name} />, <>{d.vehicle}{d.phone && <> · {tel(d.phone)}</>}</>, n, hue(d.name)))}
      </ul>
      {more}
      {clashDays(s).length > 0 && <p className="wl-open"><ExclamationCircleFilled className="err" /> <b>Schedule Clashed</b> <span>{daysText(s, clashDays(s))}</span></p>}
    </>
  )
}

function Brief({ s }: { s: Schedule }) {
  const people = uniqBy(s.drivers)
  const [some, more] = useCap(people, 5, 'drivers')
  const clash = clashDays(s), says = useNoDriver(), nothing = !clash.length && (!says || !isOpen(s))
  return (
    <div className="wl-brief">
      <div><span className="dm-lab">When</span><p className="big">{daysText(s, s.pattern.slots)}</p><span className="dm-sub">{everyLabel(s.pattern)}, {fmtDate(s.start)} – {fmtEnd(s.end)}</span></div>
      <div><span className="dm-lab">{people.length > 1 ? `Who, ${people.length} drivers` : 'Who'}</span><ul>{some.map((d) => <li key={d.id}><Cut bold name={d.name} /><span className="dm-sub">{d.vehicle}</span></li>)}{!people.length && <li><b>No driver</b></li>}</ul>{more}</div>
      <div>
        {!(isOpen(s) && nothing) && <span className="dm-lab">Needs attention</span>}
        {says && isOpen(s) && <p><WarningFilled className="warn" /> <b>No driver:</b> {daysText(s, people.length ? gapsOf(s) : s.pattern.slots)}</p>}
        {clash.length > 0 && <p><ExclamationCircleFilled className="err" /> <b>Schedule Clashed:</b> {daysText(s, clash)}</p>}
        {!isOpen(s) && nothing && <p><CheckCircleFilled className="ok" /> Every active day has one driver</p>}
      </div>
    </div>
  )
}

export function WideSchedule({ s, look }: { s: Schedule; look: WideLook }) {
  const Look = { owner: Owners, split: Split, profile: Profiles, days: Days, share: Share, brief: Brief }[look]
  return <Look s={s} />
}
