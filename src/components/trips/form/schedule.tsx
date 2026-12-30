// Active days and blackout days in the Trip form, in seven looks. Assign driver, edit and delete are in every one.
import type { ReactNode } from 'react'
import { Fragment, useState } from 'react'
import { Badge, Button, Tooltip } from 'antd'
import dayjs from 'dayjs'
import { CarOutlined, CheckOutlined, DeleteOutlined, DownOutlined, EditOutlined, ExclamationCircleFilled, WarningFilled } from '@ant-design/icons'
import { assignmentProblem, fmtRange, periodOf, type Blackout, type DriverAssignment, type Range, type Schedule } from '../tripsData'
import { ScheduleBlock, TripTag, type ScheduleControls } from '../TripParts'
import { Ava } from '../sets2/kit'
import { More, useCap } from '../../detailmix/blocks'
import { WEEKDAYS, everyLabel } from '../pattern'
import { days, daysText, driversOn, gapsOf, ownDates, patternText } from '../view'
import type { TripFormMix } from './mix'

type Look = TripFormMix['days']
export interface DaysProps {
  look: Look
  /** What has passed has no buttons. */
  controls: (s: Schedule) => ScheduleControls | undefined
  clashes: Record<string, string>
  /** "Week to click": turns one day of the pattern on or off. */
  onDay: (slot: string, s?: Schedule) => void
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

/** Complete ones take one line; what still needs a driver or has a problem stands open. In order of date. */
function Todo({ s, c, clashes, bad }: { s: Schedule; c?: ScheduleControls; clashes: DaysProps['clashes']; bad: boolean }) {
  const [on, set] = useState(false)
  const n = s.drivers.length, stuck = !!c && (bad || !n || gapsOf(s).length > 0), open = stuck || on
  return (
    <li id={daysId(s)} tabIndex={-1} className={open ? 'open' : undefined}>
      <div className="top">
        <span className="t"><Dates s={s} />{open && <><span className="dm-sub">{patternText(s)} · {holiday(s)}</span><Open s={s} /></>}</span>
        {!stuck && <Button type="link" className="tf-fold" aria-expanded={on} onClick={() => set(!on)}><DownOutlined aria-hidden /> {n} driver{n === 1 ? '' : 's'}</Button>}
        <Acts s={s} c={c} bad={bad} icons={!open} />
      </div>
      {open && n > 0 && <People s={s} clashes={clashes} face />}
    </li>
  )
}

/** The week as buttons: a click turns a day on or off, without the dialog. Longer cycles have a row per week; other
 *  patterns are said in words and changed with the edit button. Without a schedule: one empty week, which adds the first. */
export function Weeks({ list, controls, clashes, onDay, next }: Omit<DaysProps, 'look'> & { list: Schedule[]; /** The dates of the empty week; without them it cannot be used yet. */ next?: Range }) {
  const day = (slot: string, s?: Schedule, locked?: boolean) => {
    const on = !!s?.pattern.slots.includes(slot), who = s && on ? driversOn(s, slot) : []
    const name = WEEKDAYS[Number(slot.split(':')[1]) - 1]
    const says = !on ? 'not an active day' : who.length ? who.map((d) => d.name).join(', ') : 'No Driver Assigned'
    const face = on ? (who.length ? <Ava name={who[0].name} size={22} /> : <CheckOutlined />) : null
    const cls = `tf-day${on ? ' on' : ''}${on && !who.length ? ' open' : ''}`
    return (
      <td key={slot} className="day">
        {locked
          ? <span className={cls} title={on ? says : undefined}>{face}<span className="fx-sr">{says}</span></span>
          : <button type="button" className={cls} disabled={!s && !next} aria-pressed={on} aria-label={`${name}, ${says}`} title={on ? says : undefined} onClick={() => onDay(slot, s)}>{face ?? <span className="plus" aria-hidden>+</span>}{who.length > 1 && <small>+{who.length - 1}</small>}</button>}
      </td>
    )
  }
  return (
    <div className="tf-x">
      <table className="dm-table tf-weeks">
        <thead><tr><th>Dates</th>{WEEKDAYS.map((d) => <th key={d} className="day">{d}</th>)}<th>Action</th></tr></thead>
        <tbody>
          {!list.length && <tr><td>{next && fmtRange(next)}</td>{WEEKDAYS.map((d, i) => day(`1:${i + 1}`))}<td /></tr>}
          {list.map((s) => {
            const c = controls(s), weekly = s.pattern.unit === 'week', n = s.drivers.length
            const rows = weekly ? s.pattern.every : 1, broken = s.drivers.some((d) => !!problemOf(s, d, clashes))
            return (
              <Fragment key={s.id}>
                {Array.from({ length: rows }, (_, w) => (
                  <tr key={w} id={w ? undefined : daysId(s)} tabIndex={w ? undefined : -1} className={w < rows - 1 || n ? 'more' : undefined}>
                    {!w && <td rowSpan={rows}><Dates s={s} /><span className="dm-sub">{weekly ? `${everyLabel(s.pattern)} · ` : ''}{holiday(s)}</span><Open s={s} /></td>}
                    {weekly ? WEEKDAYS.map((_d, i) => day(`${w + 1}:${i + 1}`, s, !c)) : <td colSpan={7}>{patternText(s)}</td>}
                    {!w && <td rowSpan={rows}><Acts s={s} c={c} bad={broken} icons /></td>}
                  </tr>
                ))}
                {n > 0 && <tr><td colSpan={9}><WeekPeople s={s} clashes={clashes} bad={broken} /></td></tr>}
              </Fragment>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}
/** Vehicle, owner and dates of the drivers, which the week has no room for. */
function WeekPeople({ s, clashes, bad }: { s: Schedule; clashes: DaysProps['clashes']; bad: boolean }) {
  const [on, set] = useState(false)
  const n = s.drivers.length, open = on || bad
  return <><Button type="link" className="tf-fold" aria-expanded={open} disabled={bad} onClick={() => set(!on)}><DownOutlined aria-hidden /> {n} driver{n === 1 ? '' : 's'}</Button>{open && <People s={s} clashes={clashes} face />}</>
}

export function ActiveDays({ list, look, controls, clashes, onDay }: DaysProps & { list: Schedule[] }) {
  if (look === 'weeks') return <Weeks list={list} controls={controls} clashes={clashes} onDay={onDay} />
  const broken = (s: Schedule) => s.drivers.some((d) => !!problemOf(s, d, clashes))
  if (look === 'block') return <div className="tr-stack">{list.map((s, i) => <div key={s.id} id={daysId(s)} tabIndex={-1}><ScheduleBlock schedule={s} startOpen={i === 0} clashes={clashes} controls={controls(s)} /></div>)}</div>
  if (look === 'rows') return <ul className="tf-rows">{list.map((s, i) => <Row key={s.id} s={s} c={controls(s)} clashes={clashes} bad={broken(s)} first={i === 0 && list.length === 1} />)}</ul>
  if (look === 'todo') return <ul className="tf-rows todo">{list.map((s) => <Todo key={s.id} s={s} c={controls(s)} clashes={clashes} bad={broken(s)} />)}</ul>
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
    <ul className={look === 'rows' || look === 'full' || look === 'todo' || look === 'weeks' ? 'tf-off' : 'tf-off boxes'} data-look={look}>
      {list.map((b) => <li key={b.start}><span className="t"><b>{fmtRange(b)}</b><span className="dm-sub">{[long(b), b.reason].filter(Boolean).join(' · ')}</span></span>{acts(b)}</li>)}
    </ul>
  )
}

/** What has passed waits behind one click. */
export const Passed = ({ n, what, children }: { n: number; what: string; children: ReactNode }) => (n ? <More label={`Show ${n} passed ${what}`}>{children}</More> : null)
