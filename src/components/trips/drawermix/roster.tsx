// Schedule looks without a calendar (user, 23 Dec 2026: "kamu terlalu menonjolkan bentuk calendar, saya juga mau yang
// bentuk card atau ada yang lebih minimalis"). They start from the driver, as the schedule in UAT does:
//   card   one frame: dates and repeat on top, a row per driver    lines  a line per driver, days on the right
//   cards  a card per driver, side by side                         words  one sentence
import { Fragment, type ReactNode } from 'react'
import { Tooltip } from 'antd'
import { ExclamationCircleFilled, WarningFilled } from '@ant-design/icons'
import { ALL, everyLabel } from '../pattern'
import { fmtDate, fmtEnd, periodOf, type DriverAssignment, type Schedule } from '../tripsData'
import { TripTag } from '../TripParts'
import { slotState } from '../drawerux/parts'
import { Ava } from '../sets2/kit'
import { useCap } from '../../detailmix/blocks'
import { daysText, gapsOf, ownDates } from '../view'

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
const Clash = () => <Tooltip title="Schedule Clashed"><ExclamationCircleFilled className="err" aria-label="Schedule Clashed" /></Tooltip>
export const Name = ({ r }: { r: Row }) => <b>{r.d?.name ?? 'No driver'}{r.clash && <> <Clash /></>}</b>
export const Face = ({ r, size }: { r: Row; size: number }) => (r.d ? <Ava name={r.d.name} size={size} /> : <span className="dm-open" style={{ width: size, height: size }} aria-hidden><WarningFilled className="warn" /></span>)

export function Roster({ s, look, page, holiday, children }: { /** Other drivers than the rows of the card. */ children?: ReactNode; holiday?: boolean; s: Schedule; look: 'card' | 'cards' | 'lines' | 'words'; page?: boolean }) {
  const all = rowsOf(s)
  const [some, more] = useCap(all.filter((r) => r.d), page ? 8 : 6, 'drivers')
  // Days without a driver are never behind the button.
  const rows = [...some, ...all.filter((r) => !r.d)]
  if (look === 'words') {
    return (
      <><p className="dm-sentence dm-words">
        {rows.map((r, i) => <Fragment key={r.key}>{i > 0 && ' '}<b>{r.d?.name ?? 'No driver'}</b>{r.d && ' drives'} on {r.days.replace('All active days', 'all active days')}{r.dates && `, ${r.dates}`}{r.clash && <> <Clash /></>}.</Fragment>)}
      </p>{more}</>
    )
  }
  const line = (r: Row) => (
    <li key={r.key} className={r.d ? undefined : 'open'}>
      <Face r={r} size={look === 'lines' ? 24 : 32} />
      <span className="who"><Name r={r} />{r.d && <span className="dm-sub">{r.d.vehicle}{(look !== 'lines' || page) && ` · ${r.d.owner}`}{page && <> · <a href={`tel:${r.d.phone.replace(/\s/g, '')}`}>{r.d.phone}</a></>}</span>}</span>
      <span className="when"><b>{r.days}</b>{r.dates && <span className="dm-sub">{r.dates}</span>}</span>
    </li>
  )
  if (look !== 'card') return <><ul className={`dm-roster ${look}${rows.length === 1 ? ' one' : ''}`}>{rows.map(line)}</ul>{more}</>
  return (
    <div className="dm-schedcard">
      <div className="top"><b>{span(s)}</b><TripTag status={periodOf(s) === 'Current' ? 'Active' : periodOf(s)} /><span className="dm-sub">{everyLabel(s.pattern)}, {daysText(s, s.pattern.slots)}{(!page || holiday) && ` · Public Holiday: ${s.pattern.holiday}`}</span></div>
      {children ? <div className="fill">{children}</div> : <ul className="dm-roster rows">{rows.map(line)}</ul>}
      {!children && more && <div className="end">{more}</div>}
    </div>
  )
}
