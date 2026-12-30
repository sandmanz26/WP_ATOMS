// Schedule looks without a calendar (user, 23 Dec 2026: "kamu terlalu menonjolkan bentuk calendar, saya juga mau yang
// bentuk card atau ada yang lebih minimalis"). They start from the driver, as the schedule in UAT does:
//   card   one frame: dates and repeat on top, a row per driver    lines  a line per driver, days on the right
//   cards  a card per driver, side by side                         words  a sentence per driver
import { Cut } from '../../detailmix/Cut'
import { useContext, type ReactNode } from 'react'
import { Tooltip } from 'antd'
import { ExclamationCircleFilled, WarningFilled } from '@ant-design/icons'
import { ALL, everyLabel } from '../pattern'
import { fmtDate, fmtEnd, periodOf, type DriverAssignment, type Schedule } from '../tripsData'
import { TripTag } from '../TripParts'
import { slotState } from '../drawerux/parts'
import { FaceLook, faceIn } from '../sets2/face'
import { Ava } from '../sets2/kit'
import { useCap } from '../../detailmix/blocks'
import { Cycle } from './cycle'
import { daysText, gapsOf, ownDates } from '../view'
import { RowList } from './driverrow'
import { Saying, useDayWidth, useNoDriver } from './saying'

const span = (x: { start: string; end: string }) => `${fmtDate(x.start)} – ${fmtEnd(x.end)}`
export interface Row { d?: DriverAssignment; key: string; days: string; slots: string[]; dates?: string; clash?: boolean }

/** One row per driver, vehicle and period; dates only when they differ from the schedule's. Open days come last. */
export function rowsOf(s: Schedule): Row[] {
  const by = new Map<string, DriverAssignment[]>()
  for (const d of s.drivers) { const k = [d.name, d.vehicle, d.start, d.end].join('|'); by.set(k, [...(by.get(k) ?? []), d]) }
  const gaps = s.drivers.length ? gapsOf(s) : s.pattern.slots
  return [
    ...[...by].map(([key, l]) => {
      const slots = [...new Set(l.flatMap((d) => d.slots))]
      return { d: l[0], key, days: daysText(s, slots), slots, dates: ownDates(s, l[0]) ? span(l[0]) : undefined, clash: (slots.includes(ALL) ? [ALL] : slots).some((x) => slotState(s, x).clash) }
    }),
    ...(gaps.length || !s.drivers.length ? [{ key: 'none', days: daysText(s, gaps), slots: gaps }] : []),
  ]
}
/** Without the days nobody drives when those are hidden. A schedule without any driver still says so: its list would be empty. */
export function useRowsOf(s: Schedule): Row[] {
  const says = useNoDriver()
  return rowsOf(s).filter((r) => r.d || says || !s.drivers.length)
}
const Clash = () => <Tooltip title="Schedule Clashed"><ExclamationCircleFilled className="err" aria-label="Schedule Clashed" /></Tooltip>
export const Name = ({ r }: { r: Row }) => (r.d ? <span className="dm-cutrow"><Cut bold name={r.d.name} />{r.clash && <Clash />}</span> : <b>No driver</b>)
export function Face({ r, size, must }: { r: Row; size: number; must?: boolean }) {
  const look = faceIn(useContext(FaceLook))
  if (r.d) return <Ava name={r.d.name} size={size} must={must} />
  if (!must && (look === 'none' || look === 'dot')) return <WarningFilled className="warn" aria-hidden />
  return <span className="dm-open" style={{ width: size, height: size }} aria-hidden><WarningFilled className="warn" /></span>
}

export function Roster({ s, look, page, holiday, children }: { /** Other drivers than the rows of the card. */ children?: ReactNode; holiday?: boolean; s: Schedule; look: 'card' | 'cards' | 'lines' | 'words'; page?: boolean }) {
  const all = useRowsOf(s), total = s.pattern.slots.length
  const { row } = useContext(Saying)
  const width = useDayWidth()
  const [some, more] = useCap(all.filter((r) => r.d), page ? 8 : 6, 'drivers')
  // Days without a driver are never behind the button.
  const rows = [...some, ...all.filter((r) => !r.d)]
  if (look === 'words') {
    // First what matters: how many drive, and whether a day is left. Then a sentence each, the days marked.
    const every = s.pattern.slots.includes(ALL)
    const people = new Set(all.flatMap((r) => (r.d ? [r.d.name] : []))).size
    const open = all.filter((r) => !r.d), left = rowsOf(s).reduce((n, r) => n + (r.d ? 0 : r.slots.length), 0)
    const days = (r: Row) => <><mark>{r.days.replace('All active days', 'every active day')}</mark>{r.dates && `, ${r.dates}`}</>
    return (
      <div className="dm-say">
        {people > 0 && <p className="sum"><b>{people} driver{people === 1 ? '' : 's'}</b> cover{people === 1 ? 's' : ''} {every ? 'every active day' : left ? <><b>{total - left} of {total}</b> active days</> : `all ${total} active days`}.</p>}
        {open.map((r) => <p key={r.key} className="gap"><Face r={r} size={24} /><span><b>No driver</b> on {days(r)}</span></p>)}
        {some.length > 0 && <ul>{some.map((r) => <li key={r.key}><Face r={r} size={24} /><span><b>{r.d!.name}</b> drives {r.slots.includes(ALL) ? '' : 'on '}{days(r)}{r.clash && <> <Clash /></>}</span></li>)}</ul>}
        {more}
      </div>
    )
  }
  const tel = (r: Row) => r.d && <a href={`tel:${r.d.phone.replace(/\s/g, '')}`}>{r.d.phone}</a>
  const sub = (r: Row) => r.d && <span className="dm-sub">{r.d.vehicle}{(look !== 'lines' || page) && ` · ${r.d.owner}`}{page && <> · {tel(r)}</>}</span>
  const moved = row !== 'now' && look !== 'cards' && <RowList s={s} all={all} cap={page ? 8 : 6} size={look === 'lines' ? 24 : 32} sub={sub} phone={page ? tel : undefined} />
  if (moved && look === 'lines') return moved
  const line = (r: Row) => (
    <li key={r.key} className={r.d ? undefined : 'open'}>
      <Face r={r} size={look === 'lines' ? 24 : 32} />
      <span className="who"><Name r={r} />{sub(r)}</span>
      <span className="when"><b>{r.days}</b>{r.dates && <span className="dm-sub">{r.dates}</span>}</span>
    </li>
  )
  if (look !== 'card') return <><ul className={`dm-roster ${look}${rows.length === 1 ? ' one' : ''}`} {...(look !== 'cards' && width)}>{rows.map(line)}</ul>{more}</>
  return (
    <div className="dm-schedcard">
      <div className="top"><b>{span(s)}</b><TripTag status={periodOf(s) === 'Current' ? 'Active' : periodOf(s)} /><Cycle s={s} rule={!page || holiday ? s.pattern.holiday : undefined} /></div>
      {children || moved ? <div className="fill">{children || moved}</div> : <ul className="dm-roster rows" {...width}>{rows.map(line)}</ul>}
      {!children && !moved && more && <div className="end">{more}</div>}
    </div>
  )
}
