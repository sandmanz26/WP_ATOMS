// Assign Driver: the current dialog as Default, or a style the user mixes from parts (./mix.ts).
// One frame for every style: a dialog, a wide dialog or a panel on the right.
import { THEME, titleSizes } from '../../detailmix/theme'
import { type KeyboardEvent, useId, type ReactNode } from 'react'
import { Button, DatePicker, Form, Modal, Progress } from 'antd'
import dayjs from 'dayjs'
import { CalendarOutlined, CheckCircleFilled, ExclamationCircleFilled, TeamOutlined, UserOutlined, WarningFilled } from '@ant-design/icons'
import { ALL, describe, everyLabel, slotLabel } from '../pattern'
import { fmtRange, type DriverAssignment, type Schedule } from '../tripsData'
import { DATE_FORMAT, Item, ManageDriverModal, Tall, dayOf, isoOf } from '../TripModals'
import { Ava } from '../sets2/kit'
import { finish } from '../../detailmix/blocks'
import { DesignPanel } from '../../detailmix/MixPanel'
import { Actions, Days } from './days'
import { Person } from './people'
import { END_FIRST, NO_DAY, coverageOf, useAssignDriver, type Assign, type AssignDriverProps } from './useAssignDriver'
import { ASSIGN, assignAudit, type AssignMix } from './mix'
import './assign.css'

const daysText = (s: Schedule, slots: string[]) => describe(s.pattern, slots).join(' · ').replace(/ \| /g, ': ') || 'All active days'
const sameDates = (s: Schedule, d: DriverAssignment) => d.start === s.start && d.end === s.end

/** Esc closes an open date picker or dropdown first, not the whole dialog with what was filled in. */
const keepOnEsc = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && document.querySelector('.ant-picker-dropdown:not(.ant-picker-dropdown-hidden), .ant-select-dropdown:not(.ant-select-dropdown-hidden)')) e.stopPropagation()
}

/** The style switcher. On the Create and Edit Trip page it shows before the dialog is open too; a pick then opens it (`onPick`). */
export function AssignSwitch({ onPick }: { onPick?: () => void }) {
  const { mix } = ASSIGN.use()
  return (
    <div className={onPick ? 'ad-dock out' : 'ad-dock'}>
      <DesignPanel def={ASSIGN} floating what="Assign Driver" audit={assignAudit(mix)} onPick={onPick} store="trips.assign.panel" />
    </div>
  )
}

export function AssignDriver({ onClose, ...props }: AssignDriverProps & { onClose: () => void }) {
  // Kept here, so what is filled in survives a change of style.
  const a = useAssignDriver(props)
  const { on, mix } = ASSIGN.use()
  const switcher = <AssignSwitch />
  return on ? <Styled a={a} mix={mix} onClose={onClose} switcher={switcher} /> : <ManageDriverModal assign={a} onClose={onClose} switcher={switcher} />
}

function Dates({ a }: { a: Assign }) {
  const { form, patch, need, schedule } = a
  const outside = (d: dayjs.Dayjs, start: string) => d.isBefore(dayjs(start), 'day') || d.isAfter(dayjs(schedule.end), 'day')
  const reversed = a.tried && a.range && a.range.end < a.range.start ? END_FIRST : undefined
  return (
    <div className="ad-two">
      <Item label="Effective Date" required error={need(form.start, 'Effective Date')}>
        <DatePicker aria-label="Driver Effective Date" format={DATE_FORMAT} style={{ width: '100%' }} value={dayOf(form.start)} disabledDate={(d) => outside(d, schedule.start)} onChange={(d) => patch({ start: d ? isoOf(d) : undefined })} />
      </Item>
      <Item label="End Date" required error={need(form.end, 'End Date') ?? reversed}>
        <DatePicker aria-label="Driver End Date" format={DATE_FORMAT} style={{ width: '100%' }} value={dayOf(form.end)} disabledDate={(d) => outside(d, form.start ?? schedule.start)} onChange={(d) => patch({ end: d ? isoOf(d) : undefined })} />
      </Item>
    </div>
  )
}

/* ── Which days have no driver ── */

function Coverage({ s, bar }: { s: Schedule; bar?: boolean }) {
  const c = coverageOf(s)
  const all = !c.none.length && !c.part.length
  const every = c.total === 1 && (c.full[0] ?? c.part[0] ?? c.none[0]) === ALL
  const text = all ? <span>All active days have a driver</span>
    : every ? <span><b>No Driver Assigned</b> {c.open.map(fmtRange).join(', ')}</span>
      : <span>{c.none.length > 0 && <><b>No Driver Assigned</b> {daysText(s, c.none)}</>}{c.none.length > 0 && c.part.length > 0 && '. '}{c.part.length > 0 && <><b>Only part of the dates</b> {daysText(s, c.part)}</>}</span>
  return (
    <div className="ad-coverage">
      {bar && !every && (
        <div className="ad-bar" aria-hidden>
          {[...c.full, ...c.part, ...c.none].sort((x, y) => s.pattern.slots.indexOf(x) - s.pattern.slots.indexOf(y)).map((x) => <i key={x} title={slotLabel(s.pattern, x)} className={c.full.includes(x) ? 'full' : c.part.includes(x) ? 'part' : ''} />)}
        </div>
      )}
      <p className={`ad-line ${all ? 'ok' : 'warn'}`}>{all ? <CheckCircleFilled /> : <WarningFilled />}{text}</p>
    </div>
  )
}

function Head({ s, look }: { s: Schedule; look: AssignMix['head'] }) {
  const c = coverageOf(s)
  const ring = look === 'ring' && c.total > 1
  const days = describe(s.pattern, s.pattern.slots)
  const pattern = days.length === 1 ? `${everyLabel(s.pattern)}, ${days[0].replace(' | ', ': ')}` : everyLabel(s.pattern)
  return (
    <div className="ad-title">
      {ring && <Progress type="circle" size={48} strokeWidth={9} percent={(c.full.length / c.total) * 100} strokeColor="#1677ff" format={() => <span className="ad-num">{c.full.length}/{c.total}</span>} aria-hidden />}
      <span><b>Assign Driver</b>{look !== 'plain' && <small>{ring ? `${c.full.length} of ${c.total} days have a driver · ` : ''}{fmtRange(s)}{!ring && ` · ${pattern}`}</small>}</span>
    </div>
  )
}

/* ── Who is assigned ── */

function Assigned({ a, look, dates }: { a: Assign; look: AssignMix['assigned']; dates: boolean }) {
  const s = a.schedule
  const own = (d: DriverAssignment) => (dates || !sameDates(s, d) ? fmtRange(d) : undefined)
  const editing = (d: DriverAssignment) => (a.form.id === d.id ? 'editing' : undefined)
  if (look === 'table') return (
    <div className="ad-x">
      <table className="ad-table">
        <colgroup>{['22%', '13%', '21%', '15%', undefined, '80px'].map((w, i) => <col key={i} style={{ width: w }} />)}</colgroup>
        <thead><tr>{['Driver', 'Vehicle', 'Fleet Owner', 'Active Days', 'Dates'].map((h) => <th key={h} scope="col">{h}</th>)}<th scope="col" className="act"><span className="ad-sr">Action</span></th></tr></thead>
        <tbody>
          {s.drivers.map((d) => (
            <tr key={d.id} className={editing(d)}>
              <td><span className="ad-name"><Ava name={d.name} size={24} /><b>{d.name}</b></span></td><td>{d.vehicle}</td><td>{d.owner}</td><td>{daysText(s, d.slots)}</td><td className="nw">{fmtRange(d)}</td><td className="act"><Actions a={a} d={d} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
  return (
    <ul className={`ad-list ${look === 'line' || look === 'cards' ? look : 'rows'}`}>
      {s.drivers.map((d) => (
        <li key={d.id} className={editing(d)}>
          <Ava name={d.name} size={look === 'line' ? 24 : 32} />
          {look === 'line'
            ? <span className="t"><b>{d.name}</b><span>{daysText(s, d.slots)}</span><small>{d.vehicle}{own(d) && ` · ${own(d)}`}</small></span>
            : <span className="t"><b>{d.name}</b><span>{daysText(s, d.slots)}</span><small>{d.vehicle} · {d.owner}</small>{d.phone && <small>{d.phone}</small>}{own(d) && <small>{own(d)}</small>}</span>}
          <Actions a={a} d={d} />
        </li>
      ))}
    </ul>
  )
}

/* ── The frame ── */

const Section = ({ title, icon, step, className = '', children }: { title?: string; icon?: ReactNode; step?: number; className?: string; children: ReactNode }) => {
  const id = useId()
  return (
    <section className={`ad-sec ${className}`} aria-labelledby={title ? id : undefined}>
      {step && <span className="ad-step" aria-hidden>{step}</span>}
      <div>{title && <h3 id={id}><i aria-hidden>{icon}</i>{title}</h3>}{children}</div>
    </section>
  )
}

function Styled({ a, mix: m, onClose, switcher }: { a: Assign; mix: AssignMix; onClose: () => void; switcher: ReactNode }) {
  const s = a.schedule
  const steps = m.layout === 'steps'
  // A mix by hand can ask for what does not fit; these keep every fact on screen.
  const inRows = m.days === 'rows' && !a.everyDate
  const showList = s.drivers.length > 0 && !(m.assigned === 'days' && inRows)
  const beside = showList && (m.place === 'left' || m.place === 'right')
  const list: AssignMix['assigned'] = m.assigned === 'days' || (beside && m.assigned === 'table') ? 'rows' : m.assigned
  const order = m.order === 'days' ? ['days', 'dates', 'who'] : m.order === 'driver' ? ['who', 'dates', 'days'] : ['dates', 'who', 'days']
  const showCoverage = m.coverage !== 'off'
  const part = (key: string): ReactNode => {
    const step = steps ? order.indexOf(key) + 1 : undefined
    if (key === 'dates') return <Section key={key} step={step} title={steps ? 'Dates' : undefined} icon={<CalendarOutlined />}><Dates a={a} /></Section>
    if (key === 'who') return <Section key={key} step={step} title={steps ? 'Vehicle and driver' : undefined} icon={<UserOutlined />}><Person a={a} look={m.driver} /></Section>
    return (
      <Section key={key} step={step} title={a.everyDate ? everyLabel(s.pattern) : 'Select Active Days'} icon={<CalendarOutlined />} className="days">
        <Days a={a} look={m.days} coverage={showCoverage} />
        {a.tried && !a.everyDate && !a.slots.length && a.free.length > 0 && <p className="ad-err">{NO_DAY}</p>}
      </Section>
    )
  }
  const assigned = showList && <Section key="assigned" title="Driver Assigned" icon={<TeamOutlined />} className={`assigned ${m.place}`}><Assigned a={a} look={list} dates={m.head === 'plain'} /></Section>
  const coverage = showCoverage && <Coverage s={s} bar={m.coverage === 'bar'} />
  // Two columns: the list fills the shorter one. A table needs the full width.
  const inColumn = m.layout === 'split' && showList && m.place === 'below' && list !== 'table' ? (m.driver === 'selects' ? 'who' : 'days') : undefined
  const columns = m.order === 'dates' ? [['dates', 'who'], ['days']] : m.order === 'days' ? (m.driver === 'selects' ? [['days'], ['dates', 'who']] : [['days', 'dates'], ['who']]) : [['who'], ['dates', 'days']]
  const form = m.layout === 'split'
    ? <div className="ad-split">{columns.map((k) => <div key={k.join()} className="ad-col">{k.map(part)}{inColumn && k.includes(inColumn) && assigned}</div>)}</div>
    : <div className="ad-col">{order.map(part)}</div>
  const width = m.box === 'wide' ? 1120 : m.box === 'side' ? (beside || m.layout === 'split' ? 880 : 600) : beside && m.layout === 'split' ? 1040 : beside || m.layout === 'split' ? 920 : m.days === 'rows' ? 760 : 640
  return (
    <Modal
      open onCancel={onClose} width={width} className={`ad ${m.box}`} title={<Head s={s} look={m.head} />}
      modalRender={(node) => <div className="ad-root" {...finish(m)} {...titleSizes(THEME.get().mix)}>{node}{switcher}</div>}
      footer={(
        <div className="ad-foot">
          <span role="status">{a.problem && <><ExclamationCircleFilled /> {a.problem}</>}</span>
          {a.form.id && <Button onClick={a.reset}>Cancel</Button>}
          <Button type="primary" onClick={a.save}>Save</Button>
        </div>
      )}
    >
      <Form layout="vertical" className="ad-body" onKeyDown={keepOnEsc}>
        <Tall>
          {coverage}
          {showList && m.place === 'above' && assigned}
          {beside ? <div className={`ad-beside ${m.place}`}>{form}{assigned}</div> : form}
          {showList && m.place === 'below' && !inColumn && assigned}
        </Tall>
      </Form>
    </Modal>
  )
}
