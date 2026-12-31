// Eight more ways to show the schedule (23 Dec 2026: "terkait dengan drawer schedule buat lebih banyak varian option").
// Each answers one question, so they are not the same week grid in other clothes:
//   runs     when does it run next, and who drives then      letters  which days, at a glance
//   now      what happens today and right after              table    which days does each driver have
//   ranges   who drives which days, equal days merged        cover    are all days taken care of
//   bar      how is the week split between drivers           periods  how does the schedule change over the trip
// Looks drawn as a week use day ranges for patterns that do not repeat by week.
import { useRows } from '../../detailmix/rows'
import { Cut } from '../../detailmix/Cut'
import type { CSSProperties, ReactNode } from 'react'
import { useCap } from '../../detailmix/blocks'
import { Tooltip } from 'antd'
import { CheckOutlined, ExclamationCircleFilled, WarningFilled } from '@ant-design/icons'
import dayjs from 'dayjs'
import { sampleNow } from '../../../sampleDay'
import { ALL, WEEKDAYS, everyLabel } from '../pattern'
import { OPEN, fmtDate, fmtEnd, periodOf, planFor, type DriverAssignment, type Schedule, type Trip } from '../tripsData'
import { TripTag } from '../TripParts'
import { slotGroups, slotState, sortedSchedules } from '../drawerux/parts'
import { Ava, hue, uniqBy } from '../sets2/kit'
import { away, comingRuns, daysText, gapsOf, mainSchedule } from '../view'
import { Rest, iso, runWeeks, weekNow } from './boards'
import { driversAt, soloDriver } from './view'
import { useNoDriver } from './saying'

const Clash = () => <Tooltip title="Schedule Clashed"><ExclamationCircleFilled className="err" aria-label="Schedule Clashed" /></Tooltip>
const NoDriver = () => <span className="dm-who"><WarningFilled className="warn" /><span>No driver</span></span>
const Who = ({ list, clash }: { list: DriverAssignment[]; clash?: boolean }) => (list.length ? (
  <span className="dm-whos">{uniqBy(list).map((d) => <span key={d.id} className="dm-who"><Ava name={d.name} size={20} /><Cut name={d.name} /></span>)}{clash && <Clash />}</span>
) : <NoDriver />)
const weekly = (s: Schedule) => s.pattern.unit === 'week'
const slotsIn = (w: number) => WEEKDAYS.map((_, i) => `${w}:${i + 1}`)

/** The next five dates. One driver for all of them is named once, by the Driver section. */
export function NextRuns({ trip, s }: { trip: Trip; s: Schedule }) {
  const runs = comingRuns(trip, 5, true)
  if (!runs.length) return <span className="dm-sub">No coming run</span>
  if (soloDriver(s)) {
    return <ul className="dm-dates">{runs.map((r) => <li key={r.date.valueOf()} className={r.blackout ? 'off' : undefined}><span className="dm-sub">{r.date.format('ddd')}</span><b>{r.date.format('DD MMM')}</b><span className="dm-sub">{r.blackout ? 'No trip' : away(r.date)}</span></li>)}</ul>
  }
  return (
    <ul className="dm-runs">
      {runs.map((r) => {
        const on = driversAt(trip, r.date)
        return <li key={r.date.valueOf()}><b>{r.date.format('ddd, DD MMM')}</b><span className="dm-sub">{away(r.date)}</span>{r.blackout ? <span className="dm-sub">Blackout Days{r.blackout.end > r.date.format('YYYY-MM-DD') && ` until ${dayjs(r.blackout.end).format('DD MMM')}`}, no trip</span> : <Who list={on} clash={uniqBy(on).length > 1} />}</li>
      })}
    </ul>
  )
}

/** Today next to the next run. */
export function TodayNext({ trip }: { trip: Trip }) {
  const today = sampleNow().startOf('day')
  const here = driversAt(trip, today)
  const runsToday = planFor(trip, today).active
  const next = comingRuns(trip, 2).filter((r) => !r.date.isSame(today, 'day'))[0]
  const cell = (title: string, date: dayjs.Dayjs | undefined, body: ReactNode, cls = '') => <div className={cls}><span className="dm-lab">{title}</span>{date && <b>{date.format('ddd, DD MMM')}</b>}{body}</div>
  return (
    <div className="dm-now2">
      {cell('Today', today, runsToday ? <Who list={here} clash={uniqBy(here).length > 1} /> : <span className="dm-sub">No trip</span>, runsToday ? 'on' : '')}
      {next ? cell(`Next run, ${away(next.date).toLowerCase()}`, next.date, <Who list={driversAt(trip, next.date)} clash={uniqBy(driversAt(trip, next.date)).length > 1} />) : cell('Next run', undefined, <span className="dm-sub">No coming run</span>)}
    </div>
  )
}

/** Days with the same driver on one line. */
export function DayRanges({ s }: { s: Schedule }) {
  const [groups, more] = useCap(slotGroups(s), 8, 'lines')
  return (
    <>
      <ul className="dm-ranges">{groups.map((g) => <li key={g.slots[0]}><b>{g.label.replace(/ \| /g, ' ')}</b><Who list={g.state.drivers} clash={g.state.clash} /></li>)}</ul>
      {more}
      {weekly(s) && <Rest s={s} />}
    </>
  )
}

/** One bar per week, cut where the driver changes. A single day has room for the avatar only. */
export function WeekBar({ s }: { s: Schedule }) {
  if (!weekly(s)) return <DayRanges s={s} />
  const many = s.pattern.every > 1
  return (
    <div className={`dm-bar${many ? ' many' : ''}`}>
      <div className="hd">{many && <span />}{WEEKDAYS.map((d, i) => <span key={d} className={weekNow(s) && i + 1 === iso() ? 'now' : undefined}>{d}</span>)}</div>
      {runWeeks(s).map((w) => {
        const segs: { from: number; n: number; key: string; st?: ReturnType<typeof slotState> }[] = []
        slotsIn(w).forEach((x, i) => {
          const st = s.pattern.slots.includes(x) ? slotState(s, x) : undefined
          const key = st ? st.drivers.map((d) => d.name).join() || 'none' : ''
          const last = segs[segs.length - 1]
          if (last && last.key === key) last.n++; else segs.push({ from: i, n: 1, key, st })
        })
        return (
          <div key={w} className="wk">
            {many && <span className={`lab${w === weekNow(s) ? ' now' : ''}`}>Week {w}</span>}
            {segs.map(({ from, n, st }) => {
              const people = st ? uniqBy(st.drivers) : []
              const label = `${WEEKDAYS[from]}${n > 1 ? ` to ${WEEKDAYS[from + n - 1]}` : ''}: ${st ? people.map((d) => d.name).join(', ') || 'No Driver Assigned' : 'No trip'}`
              return (
                <Tooltip key={from} title={st && label}>
                  <span role="img" aria-label={label} className={`seg ${!st ? 'off' : !people.length ? 'none' : people.length > 1 ? 'two' : 'on'}`} style={{ gridColumn: `span ${n}`, '--c': people.length === 1 ? hue(people[0].name) : undefined } as CSSProperties}>
                    {people.map((d) => <Ava key={d.id} name={d.name} size={20} must />)}{st && !people.length && <WarningFilled className="warn" />}{n > 1 && people.length === 1 && <span className="n">{people[0].name}</span>}
                  </span>
                </Tooltip>
              )
            })}
          </div>
        )
      })}
      <Rest s={s} />
    </div>
  )
}

/** One row per driver with plate and days. */
export function DriverTable({ s }: { s: Schedule }) {
  const gaps = s.drivers.length ? gapsOf(s) : s.pattern.slots
  const clash = (d: DriverAssignment) => (d.slots.includes(ALL) ? [ALL] : d.slots).some((x) => slotState(s, x).clash)
  const [people, more] = useRows(uniqBy(s.drivers), 7, 'drivers')
  const says = useNoDriver() || !s.drivers.length
  return (
    <>
    <table className="dm-table dm-dtable">
      <thead><tr><th>Driver</th><th>Vehicle</th><th>Active Days</th></tr></thead>
      <tbody>
        {people.map((d) => {
          const own = s.drivers.filter((x) => x.name === d.name)
          return <tr key={d.id}><td className="nm"><span className="dm-who"><Ava name={d.name} size={20} /><Cut name={d.name} /></span></td><td className="nw">{d.vehicle}</td><td>{daysText(s, [...new Set(own.flatMap((x) => x.slots))])} {own.some(clash) && <Clash />}</td></tr>
        })}
        {says && gaps.length > 0 && <tr><td colSpan={2}><NoDriver /></td><td>{daysText(s, gaps)}</td></tr>}
      </tbody>
    </table>
    {more}
    </>
  )
}

