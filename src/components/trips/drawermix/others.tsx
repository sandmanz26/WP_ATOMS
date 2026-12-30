// The schedules beside the current one, in the drawer (user, 24 Dec 2026: "saya pilih 12 schedule tapi yang muncul cuman
// 1 saja"). Coming ones first, the passed ones after them; no tabs, a drawer has none.
import type { CSSProperties } from 'react'
import { Tooltip } from 'antd'
import { WarningFilled } from '@ant-design/icons'
import { everyLabel } from '../pattern'
import { fmtDate, fmtEnd, periodOf, type Schedule, type Trip } from '../tripsData'
import { TripTag } from '../TripParts'
import { More, useCap } from '../../detailmix/blocks'
import { Ava, uniqBy } from '../sets2/kit'
import { gapsOf, mainSchedule } from '../view'
import { Named, useNoDriver } from './saying'

const passed = (s: Schedule) => periodOf(s) === 'Passed'
export const othersOf = (t: Trip) => {
  const main = mainSchedule(t)
  const l = t.schedules.filter((s) => s !== main)
  return [...l.filter((s) => !passed(s)).sort((a, b) => a.start.localeCompare(b.start)), ...l.filter(passed).sort((a, b) => b.start.localeCompare(a.start))]
}

/** The drivers as faces, names on hover and for a screen reader. */
export function Faces({ s }: { s: Schedule }) {
  const people = uniqBy(s.drivers)
  if (!people.length) return <span className="dm-sub">No driver</span>
  const names = people.map((d) => d.name).join(', ')
  return <Tooltip title={names}><span className="faces" role="img" aria-label={names}>{people.slice(0, 3).map((d) => <Ava key={d.id} name={d.name} size={20} head must />)}{people.length > 3 && <span className="dm-sub">+{people.length - 3}</span>}</span></Tooltip>
}

function Item({ s }: { s: Schedule }) {
  const people = uniqBy(s.drivers)
  const says = useNoDriver(), open = says && !passed(s) && (!people.length || gapsOf(s).length > 0)
  return (
    <li>
      <span className="when"><b>{fmtDate(s.start)} – {fmtEnd(s.end)}</b><span className="dm-sub">{everyLabel(s.pattern)}</span></span>
      <span className="who">
        <Named s={s} alone />
        {open && <Tooltip title={people.length ? 'No Driver Assigned on some days' : 'No Driver Assigned'}><WarningFilled className="warn" aria-label="No Driver Assigned" /></Tooltip>}
      </span>
      <TripTag status={periodOf(s)} />
    </li>
  )
}

export function OtherSchedules({ trip, look, per }: { trip: Trip; look: string; per: string }) {
  const all = othersOf(trip)
  const [some, more] = useCap(all, look === 'cards' ? 4 : 3, 'schedules')
  if (!all.length || look === 'page') return null
  if (look === 'count') {
    const old = all.filter(passed).length
    const say = [all.length - old > 0 && `${all.length - old} upcoming`, old > 0 && `${old} passed`].filter(Boolean).join(', ')
    return <div className="dm-oth"><More label={`${all.length} more schedule${all.length > 1 ? 's' : ''}: ${say}`}><ul className="rows">{all.map((s) => <Item key={s.id} s={s} />)}</ul></More></div>
  }
  return <div className="dm-oth"><h3>Other schedules <span className="dm-count">{all.length}</span></h3><ul className={look} style={look === 'cards' ? { '--n': per } as CSSProperties : undefined}>{some.map((s) => <Item key={s.id} s={s} />)}</ul>{more}</div>
}
