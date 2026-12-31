// Select Active Days in six looks. Each one says who already drives a day; a taken day can't be picked.
import { useState } from 'react'
import { Button, Checkbox, Tag, Tooltip } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import { sampleNow } from '../../../sampleDay'
import { CheckOutlined, DeleteOutlined, EditOutlined, LeftOutlined, PlusOutlined, RightOutlined, WarningFilled } from '@ant-design/icons'
import { NTH, WEEKDAYS, everyLabel, slotLabel, slotOn, type Pattern } from '../pattern'
import { fmtRange, planFor, within, type DriverAssignment } from '../tripsData'
import { Ava } from '../sets2/kit'
import { coverageOf, type Assign, type Quick } from './useAssignDriver'
import type { AssignMix } from './mix'

interface Group { key: string; label: string; slots: string[] }
/** One group per week or month of the cycle. */
function groupsOf(p: Pattern, slots: string[]): Group[] {
  if (p.unit === 'day') return [{ key: 'd', label: everyLabel(p), slots }]
  const word = p.unit === 'week' ? 'Week' : 'Month'
  return [...new Set(slots.map((s) => s.split(':')[0]))].map((n) => ({ key: n, label: p.every === 1 ? '' : `${word} ${n}`, slots: slots.filter((s) => s.split(':')[0] === n) }))
}
/** The day inside its group: "Mon", "15", "First Mon", "Day 2". */
function short(p: Pattern, slot: string) {
  const n = slot.split(':').map(Number)
  return p.unit === 'day' ? `Day ${n[0]}` : p.unit === 'week' ? WEEKDAYS[n[1] - 1] : p.unit === 'month-date' ? String(n[1]) : `${NTH[n[1] - 1]} ${WEEKDAYS[n[2] - 1]}`
}
const firstName = (n: string) => n.split(' ')[0]

/** What one day says: taken by someone, picked for the driver in the form, or open. */
function useDay(a: Assign) {
  return (slot: string) => {
    const taken = a.takenBy(slot)
    const on = a.slots.includes(slot)
    const text = slotLabel(a.schedule.pattern, slot)
    return { taken, on, label: `${text}, ${taken ? `assigned to ${taken.name}` : on ? 'selected' : 'no driver'}`, toggle: () => a.toggle(slot) }
  }
}
const Who = ({ d }: { d: DriverAssignment }) => <span className="ad-who" title={d.name}><Ava name={d.name} size={20} /><span>{d.name}</span></span>

function Grid({ a }: { a: Assign }) {
  const day = useDay(a)
  const p = a.schedule.pattern
  const week = p.unit === 'week'
  return (
    <div className="ad-weeks">
      {groupsOf(p, a.options).map((g) => (
        <div key={g.key} role="group" aria-label={g.label || 'Select Active Days'} className={`ad-week${g.label ? ' named' : ''}${week ? '' : ' free'}`}>
          {g.label && <span className="ad-gl">{g.label}</span>}
          {(week ? WEEKDAYS.map((_, i) => `${g.key}:${i + 1}`) : g.slots).map((slot) => {
            if (!g.slots.includes(slot)) return <span key={slot} className="ad-cell none"><b>{short(p, slot)}</b></span>
            const { taken, on, label, toggle } = day(slot)
            return (
              <button key={slot} type="button" className={`ad-cell${taken ? ' taken' : on ? ' on' : ''}`} disabled={!!taken} aria-pressed={on} aria-label={label} title={taken?.name} onClick={toggle}>
                <b>{short(p, slot)}</b>
                {taken ? <Ava name={taken.name} size={24} /> : on ? a.form.driver ? <Ava name={a.form.driver} size={24} /> : <i><CheckOutlined /></i> : <i><PlusOutlined /></i>}
                <small>{taken ? firstName(taken.name) : on ? a.form.driver ? firstName(a.form.driver) : 'Selected' : 'No driver'}</small>
              </button>
            )
          })}
        </div>
      ))}
    </div>
  )
}

function Buttons({ a }: { a: Assign }) {
  const day = useDay(a)
  return (
    <div className="ad-buttons">
      {a.options.map((slot) => {
        const { taken, on, label, toggle } = day(slot)
        return (
          <Tooltip key={slot} title={taken && `Assigned to ${taken.name}`}>
            <span><Button className="tr-slot" type={on ? 'primary' : 'default'} disabled={!!taken} aria-pressed={on} aria-label={label} onClick={toggle}><b>{slotLabel(a.schedule.pattern, slot)}</b>{taken && <small>{firstName(taken.name)}</small>}</Button></span>
          </Tooltip>
        )
      })}
    </div>
  )
}

function Circles({ a }: { a: Assign }) {
  const day = useDay(a)
  const p = a.schedule.pattern
  return (
    <div className="ad-rounds">
      {groupsOf(p, a.options).map((g) => (
        <div key={g.key} role="group" aria-label={g.label || 'Select Active Days'}>
          {g.label && <span className="ad-gl">{g.label}</span>}
          <div>
            {g.slots.map((slot) => {
              const { taken, on, label, toggle } = day(slot)
              return (
                <Tooltip key={slot} title={taken && `Assigned to ${taken.name}`}>
                  <span><button type="button" className={`ad-round${taken ? ' taken' : on ? ' on' : ''}`} disabled={!!taken} aria-pressed={on} aria-label={label} onClick={toggle}>
                    <i>{taken ? <Ava name={taken.name} size={36} /> : on ? <CheckOutlined /> : null}</i>
                    <span>{short(p, slot)}</span>
                  </button></span>
                </Tooltip>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}

function Checks({ a }: { a: Assign }) {
  const day = useDay(a)
  return (
    <ul className={`ad-checks${a.options.length > 8 ? ' many' : ''}`}>
      {a.options.map((slot) => {
        const { taken, on, label, toggle } = day(slot)
        return (
          <li key={slot} className={taken ? 'taken' : on ? 'on' : ''}>
            <Checkbox checked={on || !!taken} disabled={!!taken} aria-label={label} onChange={toggle}><span className="ad-day">{slotLabel(a.schedule.pattern, slot)}</span></Checkbox>
            {taken ? <Who d={taken} /> : on && a.form.driver ? <span className="ad-who"><Ava name={a.form.driver} size={20} /><span>{a.form.driver}</span></span> : !on && <span className="ad-open">No driver</span>}
          </li>
        )
      })}
    </ul>
  )
}

/** Drivers down, days across. The last row is the driver being added. */
function Rows({ a }: { a: Assign }) {
  const day = useDay(a)
  const p = a.schedule.pattern
  const groups = groupsOf(p, a.options)
  // All seven weekdays when there are more weeks, so the columns line up.
  const cols = (g: Group) => (p.unit === 'week' && p.every > 1 ? WEEKDAYS.map((_, i) => `${g.key}:${i + 1}`) : g.slots)
  // Each week lists only its own drivers; one whose days no longer exist stays reachable in the first.
  const inGroup = (g: Group, n: number) => a.schedule.drivers.filter((d) => d.id !== a.form.id && (d.slots.some((x) => g.slots.includes(x)) || (n === 0 && !d.slots.some((x) => a.options.includes(x)))))
  return (
    <div className="ad-board">
      {groups.map((g, n) => (
        <div key={g.key} className="ad-x">
          <table>
            <thead><tr><th scope="col">{g.label || 'Driver'}</th>{cols(g).map((s) => <th key={s} scope="col" className="d">{short(p, s)}</th>)}<th scope="col" className="act"><span className="ad-sr">Action</span></th></tr></thead>
            <tbody>
              {inGroup(g, n).map((d) => (
                <tr key={d.id}>
                  <th scope="row"><span className="ad-name"><Ava name={d.name} size={28} /><span><b>{d.name}</b><small>{d.vehicle} · {d.owner}{(d.start !== a.schedule.start || d.end !== a.schedule.end) && ` · ${fmtRange(d)}`}</small></span></span></th>
                  {cols(g).map((s) => <td key={s}>{d.slots.includes(s) ? <span className="ad-tick"><CheckOutlined /><span className="ad-sr">Yes</span></span> : <span className="ad-sr">No</span>}</td>)}
                  <td className="act"><Actions a={a} d={d} /></td>
                </tr>
              ))}
              {(a.form.id || g.slots.some((x) => !a.takenBy(x))) && <tr className="new">
                <th scope="row"><span className="ad-name">{a.form.driver ? <Ava name={a.form.driver} size={28} /> : <i className="ad-plus"><PlusOutlined /></i>}<span><b>{a.form.driver ?? 'New driver'}</b>{n === 0 && a.form.vehicle && <small>{a.form.vehicle}</small>}</span>{a.form.id && n === 0 && <Editing />}</span></th>
                {cols(g).map((s) => {
                  if (!g.slots.includes(s)) return <td key={s} />
                  const { taken, on, label, toggle } = day(s)
                  return <td key={s}>{taken ? <span className="ad-sr">{label}</span> : <button type="button" className={`ad-pick${on ? ' on' : ''}`} aria-pressed={on} aria-label={label} onClick={toggle}>{on && <CheckOutlined />}</button>}</td>
                })}
                <td className="act" />
              </tr>}
            </tbody>
          </table>
        </div>
      ))}
    </div>
  )
}

/** Real dates. A click picks that day of the cycle, so every date that repeats it is picked with it. */
function Calendar({ a }: { a: Assign }) {
  const s = a.schedule
  const today = sampleNow().startOf('day')
  const first = [dayjs(s.start), today].reduce((x, y) => (y.isAfter(x) && !y.isAfter(dayjs(s.end)) ? y : x))
  const [month, setMonth] = useState<Dayjs>(first.startOf('month'))
  const grid = month.subtract((month.day() + 6) % 7, 'day')
  const weeks = Math.ceil(((month.day() + 6) % 7 + month.daysInMonth()) / 7)
  const day = useDay(a)
  const plan = { schedules: [s], blackouts: a.plan.blackouts }
  return (
    <div className="ad-cal">
      <div className="bar">
        <Button size="small" type="text" aria-label="Previous month" icon={<LeftOutlined />} disabled={!month.isAfter(dayjs(s.start), 'month')} onClick={() => setMonth(month.subtract(1, 'month'))} />
        <b aria-live="polite">{month.format('MMMM YYYY')}</b>
        <Button size="small" type="text" aria-label="Next month" icon={<RightOutlined />} disabled={!month.isBefore(dayjs(s.end), 'month')} onClick={() => setMonth(month.add(1, 'month'))} />
      </div>
      <div className="days head" aria-hidden>{WEEKDAYS.map((d) => <span key={d}>{d}</span>)}</div>
      <div className="days">
        {Array.from({ length: weeks * 7 }, (_, i) => grid.add(i, 'day')).map((d) => {
          const key = d.format('YYYY-MM-DD')
          if (!d.isSame(month, 'month')) return <span key={key} />
          const p = planFor(plan, d)
          const slot = slotOn(s.pattern, dayjs(s.start), d)
          const now = d.isSame(today, 'day') ? ' now' : ''
          if (p.blackout) return <span key={key} className={`x${now}`} title="Blackout Days"><b>{d.date()}</b><small>Blackout</small></span>
          if (!p.active || !slot) return <span key={key} className={`x${now}`}><b>{d.date()}</b></span>
          const { taken, on, label, toggle } = day(slot)
          const inRange = !!a.range && within(a.range, d)
          const name = p.driver && p.driver.id !== a.form.id ? p.driver.name : on && inRange ? a.form.driver : undefined
          // Every date is picked for you, so it only counts once there is a driver to put on it.
          const mine = on && inRange && (!a.everyDate || !!a.form.driver) && !(p.driver && p.driver.id !== a.form.id)
          return (
            <button key={key} type="button" className={`${mine ? 'on' : name ? 'taken' : 'open'}${now}`} disabled={!!taken || a.everyDate} aria-pressed={on} aria-label={`${d.format('D MMMM')}, ${name ? `assigned to ${name}` : label}`} title={name} onClick={toggle}>
              <b>{d.date()}</b>{name ? <Ava name={name} size={20} /> : mine ? <CheckOutlined /> : null}
            </button>
          )
        })}
      </div>
      <p className="ad-key"><span><i className="open" />No driver</span><span><i className="on" />Selected</span></p>
    </div>
  )
}

const LOOK = { grid: Grid, buttons: Buttons, circles: Circles, checks: Checks, rows: Rows, calendar: Calendar }
const QUICK: [Quick, string, boolean][] = [['all', 'All Active Days', false], ['weekdays', 'Weekdays', true], ['weekends', 'Weekends', true], ['none', 'Clear Selected', false]]

export function Days({ a, look, coverage }: { a: Assign; look: AssignMix['days']; coverage: boolean }) {
  if (a.everyDate) return <EveryDate a={a} look={look} coverage={coverage} />
  const Look = LOOK[look]
  return (
    <>
      <div className="ad-quick">
        {QUICK.filter(([, , week]) => !week || a.byWeekday).map(([k, text]) => <Button key={k} size="small" shape="round" onClick={() => a.pick(k)}>{text}</Button>)}
      </div>
      <div className={look === 'rows' || look === 'calendar' || a.options.length <= 31 ? '' : 'ad-scroll'}><Look a={a} /></div>
    </>
  )
}

/** Runs on every date: nothing to pick, so it only says which dates are open and who has the chosen ones. */
function EveryDate({ a, look, coverage }: { a: Assign; look: AssignMix['days']; coverage: boolean }) {
  const taken = a.takenBy(a.options[0])
  const { open } = coverageOf(a.schedule)
  return (
    <>
      {taken ? <p className="ad-line warn"><WarningFilled /><span>These dates are assigned to {taken.name}.</span></p>
        : !coverage && open.length > 0 ? <p className="ad-line warn"><WarningFilled /><span><b>No Driver Assigned</b> {open.map(fmtRange).join(', ')}</span></p>
          : <p className="ad-line"><span>No days to select.</span></p>}
      {look === 'calendar' && <Calendar a={a} />}
    </>
  )
}

export const Editing = () => <Tag color="geekblue" style={{ margin: 0 }}>Editing</Tag>
export function Actions({ a, d }: { a: Assign; d: DriverAssignment }) {
  if (a.form.id === d.id) return <Editing />
  return (
    <span className="ad-acts">
      <Button size="small" type="text" aria-label={`Edit ${d.name}`} icon={<EditOutlined />} onClick={() => a.edit(d)} />
      <Button size="small" type="text" aria-label={`Remove ${d.name}`} icon={<DeleteOutlined />} onClick={() => a.remove(d)} />
    </span>
  )
}
