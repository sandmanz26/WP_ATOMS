// Several schedules on the details page (user, 24 Dec 2026: "bagaimana kalau case multi schedule belum ada di variant").
// One schedule is open at a time and the Driver section follows it. These are the ways to choose it; "Below each other"
// and the period tabs are in PageBody. The current schedule is open first. One schedule alone needs no choice.
import { useEffect, useRef, type ReactNode } from 'react'
import { Select, Tooltip } from 'antd'
import { DownOutlined, WarningFilled } from '@ant-design/icons'
import { everyLabel } from '../pattern'
import { fmtBlackout, fmtDate, fmtEnd, periodOf, type Schedule, type Trip } from '../tripsData'
import { TripTag } from '../TripParts'
import { Fields, useCap } from '../../detailmix/blocks'
import { daysText, gapsOf, mainSchedule } from '../view'
import { Faces, othersOf } from './others'

/** `periods` options that open one schedule at a time. */
export { ONE_AT_A_TIME as PICKS } from './mix'

const dates = (s: Schedule) => `${fmtDate(s.start)} – ${fmtEnd(s.end)}`
const days = (s: Schedule) => { const t = daysText(s, s.pattern.slots); return t.length <= 44 ? t : `${s.pattern.slots.length} days per cycle` }
const open = (s: Schedule) => periodOf(s) !== 'Passed' && (!s.drivers.length || gapsOf(s).length > 0)
const Warn = ({ s }: { s: Schedule }) => (open(s) ? <Tooltip title={s.drivers.length ? 'No Driver Assigned on some days' : 'No Driver Assigned'}><WarningFilled className="warn" aria-label="No Driver Assigned" /></Tooltip> : null)

function DatesLine({ list, sel, onSel }: { list: Schedule[]; sel: Schedule; onSel: (id: string) => void }) {
  const box = useRef<HTMLDivElement>(null)
  // The open one is in view, also when it is the tenth.
  useEffect(() => { const b = box.current; const e = b?.querySelector<HTMLElement>('[aria-pressed=true]'); if (b && e) b.scrollLeft = e.offsetLeft - (b.clientWidth - e.offsetWidth) / 2 }, [sel.id])
  return (
    <div className="ms-dates" ref={box} role="group" aria-label="Schedules">
      {[...list].sort((a, b) => a.start.localeCompare(b.start)).map((s) => (
        <button key={s.id} type="button" aria-pressed={s === sel} className={periodOf(s).toLowerCase()} onClick={() => onSel(s.id)}>
          <i aria-hidden /><b>{fmtDate(s.start)}</b><span className="dm-sub">to {fmtEnd(s.end)}</span><span className="st"><TripTag status={periodOf(s)} /><Warn s={s} /></span>
        </button>
      ))}
    </div>
  )
}

export function Several({ trip, how, sel, onSel, children }: { trip: Trip; how: string; sel: Schedule; onSel: (id: string) => void; /** The open schedule. */ children: ReactNode }) {
  const main = mainSchedule(trip)
  const all = [...(main ? [main] : []), ...othersOf(trip)]
  const [first, more] = useCap(all, how === 'cards' ? 6 : 5, 'schedules')
  // The open one never hides behind the button.
  const list = first.includes(sel) ? first : [...first, sel]
  const row = (s: Schedule) => ({ type: 'button' as const, 'aria-pressed': s === sel, onClick: () => onSel(s.id) })
  if (how === 'dates') return <><DatesLine list={all} sel={sel} onSel={onSel} /><div className="ms-body">{children}</div></>
  if (how === 'select') {
    return (
      <>
        <div className="ms-select">
          <Select
            aria-label="Schedule" value={sel.id} onChange={onSel} popupMatchSelectWidth={false}
            options={all.map((s) => ({ value: s.id, label: <span className="ms-opt"><TripTag status={periodOf(s)} />{dates(s)}<Warn s={s} /></span> }))}
          />
          <span className="dm-sub">{all.indexOf(sel) + 1} of {all.length} schedules</span>
        </div>
        <div className="ms-body">{children}</div>
      </>
    )
  }
  if (how === 'cards') {
    return (
      <>
        <div className="ms-cards" role="group" aria-label="Schedules">
          {list.map((s) => <button key={s.id} {...row(s)}><span className="st"><TripTag status={periodOf(s)} /><Warn s={s} /></span><b>{dates(s)}</b><span className="dm-sub">{everyLabel(s.pattern)}</span><Faces s={s} /></button>)}
        </div>
        {more}
        <div className="ms-body">{children}</div>
      </>
    )
  }
  if (how === 'table') {
    return (
      <>
        <div className="ms-scroll">
          <table className="dm-table ms-table">
            <thead><tr><th>Dates</th><th>Status</th><th>Repeats</th><th>Active Days</th><th>Drivers</th></tr></thead>
            <tbody>
              {list.map((s) => (
                <tr key={s.id} className={s === sel ? 'on' : undefined} onClick={() => onSel(s.id)}>
                  <td><button {...row(s)}>{dates(s)}</button></td><td><TripTag status={periodOf(s)} /></td><td>{everyLabel(s.pattern)}</td><td>{days(s)}</td><td><span className="st"><Faces s={s} /><Warn s={s} /></span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {more}
        <div className="ms-body">{children}</div>
      </>
    )
  }
  if (how === 'fold') {
    return (
      <>
        <ul className="ms-fold">
          {list.map((s) => (
            <li key={s.id} className={s === sel ? 'on' : undefined}>
              {/* One stays open, so the Driver section always has a schedule to follow. */}
              <button type="button" aria-expanded={s === sel} onClick={() => onSel(s.id)}><DownOutlined className={s === sel ? 'up' : ''} /><b>{dates(s)}</b><span className="dm-sub what">{everyLabel(s.pattern)}, {days(s)}</span><Faces s={s} /><Warn s={s} /><TripTag status={periodOf(s)} /></button>
              {s === sel && <div className="ms-body">{children}</div>}
            </li>
          ))}
        </ul>
        {more}
      </>
    )
  }
  return (
    <div className="ms-aside">
      <div role="group" aria-label="Schedules">{list.map((s) => <button key={s.id} {...row(s)}><b>{dates(s)}</b><span className="dm-sub">{everyLabel(s.pattern)}</span><span className="st"><TripTag status={periodOf(s)} /><Warn s={s} /></span></button>)}{more}</div>
      <div className="ms-body">{children}</div>
    </div>
  )
}

/** Blackout days belong to the trip, not to one schedule: always below. */
export function Blackouts({ trip }: { trip: Trip }) {
  const [off, more] = useCap(trip.blackouts, 3, 'blackout periods')
  if (!off.length) return null
  return <Fields look="left" items={[['Blackout Days', off.length === 1 ? fmtBlackout(off[0]) : <><ul className="dm-off">{off.map((b, i) => <li key={i}>{fmtBlackout(b)}</li>)}</ul>{more}</>]]} />
}
