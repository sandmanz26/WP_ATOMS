// The next run, four ways (user, 24 Dec 2026: "next run good tapi harus buatkan variasi yang lebih baik, buatkan next
// run 1 - 4"). No calendar, and no times: header or details tell those once.
//   1  one answer: when, who, how to reach them; the dates after it in one line
//   2  who takes over: runs in a row with the same driver are one step
//   3  a sentence, for who only wants to know
//   4  a board of the next runs, a row each, to compare them
import { Cut } from '../../detailmix/Cut'
import type { ReactNode } from 'react'
import { Tooltip } from 'antd'
import { ExclamationCircleFilled, WarningFilled } from '@ant-design/icons'
import { periodOf, tripStatus, type DriverAssignment, type Trip } from '../tripsData'
import { Ava } from '../sets2/kit'
import { away, comingRuns, type Run } from '../view'
import { driversAt } from './view'

const Clash = () => <Tooltip title="Schedule Clashed"><ExclamationCircleFilled className="err" aria-label="Schedule Clashed" /></Tooltip>
const Open = ({ size = 32 }: { size?: number }) => <span className="dm-open" style={{ width: size, height: size }} aria-hidden><WarningFilled className="warn" /></span>
const day = (r: Run, year?: boolean) => r.date.format(year ? 'dddd, DD MMM YYYY' : 'ddd, DD MMM')
const tel = (p: string) => p && <a href={`tel:${p.replace(/\s/g, '')}`} aria-label={`Call ${p}`}>{p}</a>
const names = (l: DriverAssignment[]) => l.map((d) => d.name).join(' and ')

/** Why there is no next run, as far as the trip knows. */
const none = (t: Trip) => (tripStatus(t) === 'Inactive' ? 'No coming run, the trip has ended' : !t.schedules.some((s) => periodOf(s) !== 'Passed') ? 'No coming run, every schedule has passed' : 'No coming run')

function One({ trip, runs }: { trip: Trip; runs: Run[] }) {
  const [up, ...then] = runs
  const on = driversAt(trip, up.date)
  return (
    <div className="nr1">
      <div className="top"><span className="dm-lab">Next run</span><b>{away(up.date)}</b><span>{day(up, true)}</span></div>
      <ul>
        {on.map((d) => <li key={d.id}><Ava name={d.name} size={32} /><span><Cut bold name={d.name} /><span className="dm-sub">{d.vehicle}{d.phone && <> · {tel(d.phone)}</>}</span></span></li>)}
        {!on.length && <li><Open /><b>No driver</b></li>}
        {on.length > 1 && <li className="note"><Clash /> Schedule Clashed</li>}
      </ul>
      {then.length > 0 && <p className="dm-sub">Then {then.slice(0, 3).map((r) => day(r)).join(' · ')}</p>}
    </div>
  )
}

/** Runs in a row with the same people. */
function Steps({ trip, runs }: { trip: Trip; runs: Run[] }) {
  const steps: { key: string; on: DriverAssignment[]; runs: Run[] }[] = []
  for (const r of runs) {
    const on = driversAt(trip, r.date); const key = names(on)
    const last = steps[steps.length - 1]
    if (last?.key === key) last.runs.push(r); else steps.push({ key, on, runs: [r] })
  }
  return (
    <ol className="nr2">
      {steps.slice(0, 4).map((s, i) => {
        const [a, z] = [s.runs[0], s.runs[s.runs.length - 1]]
        return (
          <li key={i} className={i ? undefined : 'on'}>
            <span className="face">{s.on.length ? s.on.slice(0, 2).map((d) => <Ava key={d.id} name={d.name} size={28} must />) : <Open size={28} />}</span>
            <span className="who"><span className="dm-lab">{i ? 'Then' : 'Next run'}</span><b>{s.key || 'No driver'}{s.on.length > 1 && <> <Clash /></>}</b></span>
            <span className="when"><b>{day(a)}{a !== z && ` – ${day(z)}`}</b><span className="dm-sub">{i ? '' : away(a.date)}{s.runs.length > 1 && `${i ? '' : ', '}${s.runs.length} runs`}</span></span>
          </li>
        )
      })}
    </ol>
  )
}

function Words({ trip, runs }: { trip: Trip; runs: Run[] }) {
  const on = driversAt(trip, runs[0].date)
  const who = (l: DriverAssignment[]): ReactNode => (l.length ? <>with <b>{names(l)}</b>{l.length > 1 && <> <Clash /></>}</> : <b>without a driver <WarningFilled className="warn" /></b>)
  const when = away(runs[0].date)
  const next = runs[1]
  const same = next && names(driversAt(trip, next.date)) === names(on)
  return (
    <p className="dm-sentence nr3">
      Runs {when === 'Today' || when === 'Tomorrow' ? <><b>{when.toLowerCase()}</b>, {day(runs[0])},</> : <>on <b>{day(runs[0])}</b></>} {who(on)}.
      {next && <span className="dm-sub"> After that on {day(next)}{same ? (on.length ? ', same driver' : ', also without one') : <> {who(driversAt(trip, next.date))}</>}.</span>}
      {!next && <span className="dm-sub"> This is the last run.</span>}
    </p>
  )
}

function Board({ trip, runs }: { trip: Trip; runs: Run[] }) {
  return (
    <ul className="nr4">
      {runs.slice(0, 4).map((r, i) => {
        const on = driversAt(trip, r.date)
        return (
          <li key={r.date.valueOf()} className={i ? undefined : 'on'}>
            <b>{away(r.date)}</b><span className="date">{day(r)}</span>
            <span className="who">{on.length ? on.map((d) => <span key={d.id}><Cut name={d.name} /> <span className="dm-sub">{d.vehicle}</span></span>) : <span><WarningFilled className="warn" /> No driver</span>}</span>
            {on.length > 1 && <Clash />}
          </li>
        )
      })}
    </ul>
  )
}

export function NextRun({ trip, look }: { trip: Trip; look: 'n1' | 'n2' | 'n3' | 'n4' }) {
  const runs = comingRuns(trip, look === 'n2' ? 12 : 4)
  if (!runs.length) return <span className="dm-sub">{none(trip)}</span>
  const Look = { n1: One, n2: Steps, n3: Words, n4: Board }[look]
  return <Look trip={trip} runs={runs} />
}
