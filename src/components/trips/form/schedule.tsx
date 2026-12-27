// Active days and blackout days in the Trip form, in five looks. Assign driver, edit and delete are in every one.
import type { ReactNode } from 'react'
import { useState } from 'react'
import { Badge, Button, Tooltip } from 'antd'
import dayjs from 'dayjs'
import { CarOutlined, DeleteOutlined, DownOutlined, EditOutlined, ExclamationCircleFilled, WarningFilled } from '@ant-design/icons'
import { assignmentProblem, fmtRange, periodOf, type Blackout, type DriverAssignment, type Schedule } from '../tripsData'
import { ScheduleBlock, TripTag, type ScheduleControls } from '../TripParts'
import { Ava } from '../sets2/kit'
import { More, useCap } from '../../detailmix/blocks'
import { days, daysText, gapsOf, ownDates, patternText } from '../view'
import type { TripFormMix } from './mix'

type Look = TripFormMix['days']
export interface DaysProps {
  look: Look
  /** What has passed has no buttons. */
  controls: (s: Schedule) => ScheduleControls | undefined
  clashes: Record<string, string>
}
/** Also the target of an error link. */
export const daysId = (s: Schedule) => `trip-days-${s.id}`
const problemOf = (s: Schedule, d: DriverAssignment, clashes: Record<string, string>) => assignmentProblem(s, d) ?? clashes[d.id]
const holiday = (s: Schedule) => `Public Holiday : ${s.pattern.holiday}`

/** Every driver with vehicle, owner and days; wrong ones first, so they are never behind "Show more". */
function People({ s, clashes, face }: { s: Schedule; clashes: DaysProps['clashes']; face?: boolean }) {
  const bad = (d: DriverAssignment) => (problemOf(s, d, clashes) ? 0 : 1)
  const [list, more] = useCap([...s.drivers].sort((a, b) => bad(a) - bad(b)), 6, 'drivers')
  return (
    <>
      <ul className="tf-people">
        {list.map((d) => {
          const problem = problemOf(s, d, clashes)
          return (
            <li key={d.id}>
              {face && <Ava name={d.name} size={24} />}
              <span className="who"><b>{d.name}</b><span className="dm-sub">{d.vehicle} · {d.owner}</span>{problem && <span className="tf-err"><ExclamationCircleFilled aria-hidden /> {problem}</span>}</span>
              <span className="on">{daysText(s, d.slots)}{ownDates(s, d) && <span className="dm-sub">{fmtRange(d)}</span>}</span>
            </li>
          )
        })}
      </ul>
      {more}
    </>
  )
}
/** Active days of the pattern that no driver has. */
function Open({ s }: { s: Schedule }) {
  const gaps = gapsOf(s)
  if (s.drivers.length && !gaps.length) return null
  return <p className="tf-open"><WarningFilled aria-hidden /> No Driver Assigned{gaps.length > 0 && s.drivers.length > 0 && `: ${daysText(s, gaps)}`}</p>
}

function Acts({ s, c, bad, icons }: { s: Schedule; c?: ScheduleControls; bad: boolean; icons?: boolean }) {
  const n = s.drivers.length
  if (!c) return icons ? null : <span className="dm-sub">{n} Driver Assigned</span>
  const main = { type: n ? 'default' as const : 'primary' as const, danger: bad, icon: <CarOutlined />, onClick: c.onDrivers }
  return (
    <span className="tf-acts">
      {icons ? <Tooltip title="Manage Driver"><Button {...main} aria-label="Manage Driver" /></Tooltip> : <Button {...main}>Manage Driver {n > 0 && <Badge count={n} color={bad ? undefined : '#1677ff'} />}</Button>}
      <Button aria-label="Edit active days" icon={<EditOutlined />} onClick={c.onEdit} />
      <Button aria-label="Delete active days" icon={<DeleteOutlined />} onClick={c.onDelete} />
    </span>
  )
}
const Dates = ({ s }: { s: Schedule }) => <span className="tf-dates"><b>{fmtRange(s)}</b><TripTag status={periodOf(s)} /></span>

function Row({ s, c, clashes, bad, first }: { s: Schedule; c?: ScheduleControls; clashes: DaysProps['clashes']; bad: boolean; first: boolean }) {
  const [on, set] = useState(first)
  const n = s.drivers.length, open = n > 0 && (on || bad)
  return (
    <li id={daysId(s)} tabIndex={-1}>
      <div className="top">
        <span className="t"><Dates s={s} /><span className="dm-sub">{patternText(s)} · {holiday(s)}</span><Open s={s} /></span>
        <Acts s={s} c={c} bad={bad} />
      </div>
      {n > 0 && <Button type="link" className="tf-fold" aria-expanded={open} disabled={bad} onClick={() => set(!on)}><DownOutlined aria-hidden /> {n} driver{n === 1 ? '' : 's'}</Button>}
      {open && <People s={s} clashes={clashes} face />}
    </li>
  )
}

export function ActiveDays({ list, look, controls, clashes }: DaysProps & { list: Schedule[] }) {
  const broken = (s: Schedule) => s.drivers.some((d) => !!problemOf(s, d, clashes))
  if (look === 'block') return <div className="tr-stack">{list.map((s, i) => <div key={s.id} id={daysId(s)} tabIndex={-1}><ScheduleBlock schedule={s} startOpen={i === 0} clashes={clashes} controls={controls(s)} /></div>)}</div>
  if (look === 'rows') return <ul className="tf-rows">{list.map((s, i) => <Row key={s.id} s={s} c={controls(s)} clashes={clashes} bad={broken(s)} first={i === 0 && list.length === 1} />)}</ul>
  if (look === 'table') return (
    <div className="tf-x">
      <table className="dm-table tf-days">
        <thead><tr><th>Dates</th><th>Active Days</th><th>Public Holiday</th><th>Drivers</th><th>Action</th></tr></thead>
        <tbody>
          {list.map((s) => (
            <tr key={s.id} id={daysId(s)} tabIndex={-1}>
              <td><Dates s={s} /></td><td>{patternText(s)}</td><td>{s.pattern.holiday}</td>
              <td>{s.drivers.length > 0 && <People s={s} clashes={clashes} />}<Open s={s} /></td>
              <td><Acts s={s} c={controls(s)} bad={broken(s)} icons /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
  return (
    <div className={look === 'cards' ? 'tf-cards' : 'tr-stack'}>
      {list.map((s) => {
        const acts = <Acts s={s} c={controls(s)} bad={broken(s)} />
        return (
          <article key={s.id} id={daysId(s)} tabIndex={-1} className={`tf-card ${look}`}>
            <div className="top"><span className="t"><Dates s={s} /><span className="dm-sub">{patternText(s)} · {holiday(s)}</span></span>{look === 'full' && acts}</div>
            <div className="in">{s.drivers.length > 0 && <People s={s} clashes={clashes} face />}<Open s={s} /></div>
            {look === 'cards' && <div className="foot">{acts}</div>}
          </article>
        )
      })}
    </div>
  )
}

/** Blackout days take the shape of the active days above them. */
export function BlackoutDays({ list, look, passed, onEdit, onDelete }: { list: Blackout[]; look: Look; passed: (b: Blackout) => boolean; onEdit: (b: Blackout) => void; onDelete: (b: Blackout) => void }) {
  const acts = (b: Blackout) => !passed(b) && (
    <span className="tf-acts">
      <Button aria-label="Edit blackout days" icon={<EditOutlined />} onClick={() => onEdit(b)} />
      <Button aria-label="Delete blackout days" icon={<DeleteOutlined />} onClick={() => onDelete(b)} />
    </span>
  )
  const long = (b: Blackout) => days(dayjs(b.end).diff(dayjs(b.start), 'day') + 1)
  if (look === 'table') return (
    <div className="tf-x">
      <table className="dm-table tf-black">
        <thead><tr><th>Dates</th><th>Length</th><th>Reason</th><th>Action</th></tr></thead>
        <tbody>{list.map((b) => <tr key={b.start}><td><b>{fmtRange(b)}</b></td><td>{long(b)}</td><td>{b.reason ?? '-'}</td><td>{acts(b)}</td></tr>)}</tbody>
      </table>
    </div>
  )
  return (
    <ul className={look === 'rows' || look === 'full' ? 'tf-off' : 'tf-off boxes'} data-look={look}>
      {list.map((b) => <li key={b.start}><span className="t"><b>{fmtRange(b)}</b><span className="dm-sub">{[long(b), b.reason].filter(Boolean).join(' · ')}</span></span>{acts(b)}</li>)}
    </ul>
  )
}

/** What has passed waits behind one click. */
export const Passed = ({ n, what, children }: { n: number; what: string; children: ReactNode }) => (n ? <More label={`Show ${n} passed ${what}`}>{children}</More> : null)
