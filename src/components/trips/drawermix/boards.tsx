// Two ways to read a repeating week, added 23 Dec 2026: one row per driver, or one block per day.
// Patterns that do not repeat by week fall back to words.
import { Cut } from '../../detailmix/Cut'
import type { ReactNode } from 'react'
import { Tooltip } from 'antd'
import { ExclamationCircleFilled, WarningFilled } from '@ant-design/icons'
import dayjs from 'dayjs'
import { sampleNow } from '../../../sampleDay'
import { WEEKDAYS } from '../pattern'
import { periodOf, type Schedule, type Trip } from '../tripsData'
import { slotState } from '../drawerux/parts'
import { Ava } from '../sets2/kit'
import { useCap } from '../../detailmix/blocks'
import { daysText } from '../view'
import { soloDriver } from './view'
import { useNoDriver } from './saying'

export const iso = () => ((sampleNow().day() + 6) % 7) + 1
const weeksOf = (s: Schedule) => Array.from({ length: s.pattern.every }, (_, i) => i + 1)
const monday = (d: dayjs.Dayjs) => d.startOf('day').subtract((d.day() + 6) % 7, 'day')
/** Week of the cycle that runs now; 0 when the schedule is not current. */
export const weekNow = (s: Schedule) => (periodOf(s) === 'Current' ? (monday(sampleNow()).diff(monday(dayjs(s.start)), 'week') % s.pattern.every) + 1 : 0)
const Words = ({ s }: { s: Schedule }) => <p className="dm-text">{daysText(s, s.pattern.slots)}</p>
const Week = ({ s, w, children }: { s: Schedule; w: number; children: ReactNode }) => (
  <>{s.pattern.every > 1 && <p className="dm-sub">Week {w}{w === weekNow(s) && ', this week'}</p>}{children}</>
)
/** Weeks without a trip do not get a row of empty days; one line names them. */
const restWeeks = (s: Schedule) => weeksOf(s).filter((w) => !s.pattern.slots.some((x) => x.startsWith(`${w}:`)))
export const Rest = ({ s }: { s: Schedule }) => { const r = restWeeks(s); return r.length ? <p className="dm-sub">No trips in week {r.join(', ')}{r.includes(weekNow(s)) && ' (this week)'}</p> : null }
export const runWeeks = (s: Schedule) => weeksOf(s).filter((w) => !restWeeks(s).includes(w))

/** One row per driver, a bar over the days they drive. Days without a driver get a row of their own. */
export function DriverMatrix({ s, page }: { trip: Trip; s: Schedule; page?: boolean }) {
  // From the week that runs now; a long cycle with many drivers keeps its later weeks behind a button.
  const list = runWeeks(s), now = Math.max(0, list.indexOf(weekNow(s)))
  const [weeks, more] = useCap([...list.slice(now), ...list.slice(0, now)], new Set(s.drivers.map((d) => d.name)).size > 6 ? 1 : 99, 'weeks')
  const says = useNoDriver() || !s.drivers.length
  if (s.pattern.unit !== 'week') return <Words s={s} />
  const told = new Set<string>()
  return (
    <div className="dm-matrix" role="table" aria-label="Who drives each day">
      <div role="row" className="hd"><span />{WEEKDAYS.map((d, i) => <span key={d} role="columnheader" className={weekNow(s) && i + 1 === iso() ? 'now' : undefined}>{d}</span>)}</div>
      {(weeks.length === list.length ? list : weeks).map((w) => {
        const slots = WEEKDAYS.map((_, i) => `${w}:${i + 1}`)
        const names = [...new Set(s.drivers.filter((d) => d.slots.some((x) => slots.includes(x))).map((d) => d.name))]
        const gaps = slots.map((x) => s.pattern.slots.includes(x) && slotState(s, x).empty)
        const bar = (on: boolean[], cls = '', bad?: boolean[]) => on.map((v, i) => (
          <span key={i} role="cell" className={v ? `on ${cls}${on[i - 1] ? '' : ' first'}${on[i + 1] ? '' : ' last'}` : 'off'} aria-label={v ? WEEKDAYS[i] : undefined}>
            {v && bad?.[i] && <Tooltip title="Schedule Clashed"><ExclamationCircleFilled className="err" /></Tooltip>}
          </span>
        ))
        return (
          <Week key={w} s={s} w={w}>
            {names.map((name) => {
              const own = s.drivers.filter((d) => d.name === name)
              const first = !told.has(name)
              told.add(name)
              return (
                <div role="row" key={name}>
                  <span role="rowheader"><Ava name={name} size={24} /><span><Cut name={name} />{first && !page && <span className="dm-sub">{own[0].vehicle}</span>}</span></span>
                  {bar(slots.map((x) => own.some((d) => d.slots.includes(x))), '', slots.map((x) => slotState(s, x).clash))}
                </div>
              )
            })}
            {says && gaps.some(Boolean) && <div role="row"><span role="rowheader" className="gap"><WarningFilled className="warn" /><span className="n">No driver</span></span>{bar(gaps, 'none')}</div>}
          </Week>
        )
      })}
      {more}
      <Rest s={s} />
    </div>
  )
}

/** One block per day with who drives. When one driver covers every day the blocks show the days only. */
export function DayBlocks({ s }: { trip: Trip; s: Schedule }) {
  if (s.pattern.unit !== 'week') return <Words s={s} />
  const solo = soloDriver(s)
  const names = (x: string) => { const st = slotState(s, x); return st.empty ? 'No driver' : [...new Set(st.drivers.map((p) => p.name))].map((n) => <Cut key={n} name={n} />) }
  // A cycle of several weeks: day names once, one slim row per week, empty days stay empty.
  if (s.pattern.every > 1) {
    return (
      <div className="dm-blocks weeks">
        <div className="hd"><span />{WEEKDAYS.map((d) => <span key={d}>{d}</span>)}</div>
        {runWeeks(s).map((w) => (
          <div key={w} className="wk">
            <span className={w === weekNow(s) ? 'now' : undefined}>Week {w}{w === weekNow(s) && <small>This week</small>}</span>
            {WEEKDAYS.map((d, i) => {
              const x = `${w}:${i + 1}`
              const st = s.pattern.slots.includes(x) ? slotState(s, x) : undefined
              return <span key={d} className={`${st ? 'on' : 'off'}${w === weekNow(s) && i + 1 === iso() ? ' now' : ''}`}>{st?.clash && <ExclamationCircleFilled className="err" />}{st?.empty && <WarningFilled className="warn" />}{st && names(x)}</span>
            })}
          </div>
        ))}
        <Rest s={s} />
      </div>
    )
  }
  return (
    <div className={`dm-blocks${solo ? ' solo' : ''}`}>
      {weeksOf(s).map((w) => (
        <Week key={w} s={s} w={w}>
          <ul>
            {WEEKDAYS.map((d, i) => {
              const x = `${w}:${i + 1}`
              const on = s.pattern.slots.includes(x)
              const st = on ? slotState(s, x) : undefined
              return (
                <li key={d} className={`${on ? 'on' : 'off'}${w === weekNow(s) && i + 1 === iso() ? ' now' : ''}`}>
                  <span className="d">{d}{st?.clash && <Tooltip title="Schedule Clashed"><ExclamationCircleFilled className="err" /></Tooltip>}{st?.empty && <WarningFilled className="warn" />}</span>
                  {!solo && (st ? <span className="w">{names(x)}</span> : <span className="w">-</span>)}
                </li>
              )
            })}
          </ul>
        </Week>
      ))}
    </div>
  )
}
