// The Create and Edit Trip page in the shared theme. State, rules and dialogs are TripFormPage's; this only sets them out.
import { useEffect, useState, type ReactNode } from 'react'
import { Alert, Button, ConfigProvider, DatePicker, Dropdown, Form, Select, Tabs } from 'antd'
import dayjs from 'dayjs'
import { sampleNow } from '../../../sampleDay'
import { CalendarOutlined, CheckOutlined, DeleteOutlined, DownOutlined, EditOutlined, EnvironmentOutlined, ClockCircleOutlined, ExclamationCircleFilled, IdcardOutlined, InfoCircleOutlined, PlusOutlined, TeamOutlined } from '@ant-design/icons'
import { FormFrame, FormTheme, ToField, hint, type FormError, type FormSection } from '../../formmix/FormFrame'
import '../drawermix/drawermix.css'
import { FIELD_LABEL, OPEN, TRIPS, assignmentProblem, fieldText, fmtBlackout, fmtDate, fmtEnd, fmtRange, fmtTime, periodOf, type Blackout, type EditableField, type Period, type Range, type Schedule, type TripInput } from '../tripsData'
import { PreviewButton, type ScheduleControls } from '../TripParts'
import { DATE_FORMAT, dayOf } from '../TripModals'
import { days, gapsOf, patternText } from '../view'
import { ActiveDays, BlackoutDays, Passed, Weeks, daysId } from './schedule'
import { Month, Picks, When } from './when'
import { LinkedRoute } from './route'
import type { TRIP_FORM, TripFormMix } from './mix'
import './form.css'

/** The form's working copy: the same shape as a trip, with the required fields still allowed to be empty. */
export type Draft = Omit<TripInput, 'capacity' | 'startTime' | 'endTime' | 'start'> & Partial<Pick<TripInput, 'capacity' | 'startTime' | 'endTime' | 'start'>>
export const PERIODS: Period[] = ['Current', 'Upcoming', 'Passed']
type Wrong = Partial<Record<'capacity' | 'startTime' | 'endTime' | 'start' | 'end', string>>

export interface TripFormProps {
  title: string; editing: boolean; /** The trip has started: its Start Date is closed. */ running: boolean
  draft: Draft; patch: (p: Partial<Draft>) => void; setStart: (d?: string) => void
  /** The time that was just filled in from the linked route. */
  auto?: 'startTime' | 'endTime'
  /** Errors by field, shown at the field. */
  wrong: Wrong; tried: boolean; attempt: number
  /** What is wrong with the schedule as a whole, and per driver. */
  problems: string[]; clashes: Record<string, string>
  schedules: Schedule[]; period: Period; setPeriod: (p: Period) => void
  control: (field: EditableField, id: string) => ReactNode
  controls: (s: Schedule) => ScheduleControls
  /** Turns one day of the week on or off; without a schedule it adds the next one. */
  onDay: (slot: string, s?: Schedule) => void
  onAddDays: () => void; onAddBlackout: () => void; onEditBlackout: (b: Blackout) => void; onDeleteBlackout: (b: Blackout) => void
  onLinkRoute: () => void; onCancel: () => void; onSave: () => void
}

const FIELD_ID = { customerCode: 'trip-customer', capacity: 'trip-capacity', startTime: 'trip-start-time', endTime: 'trip-end-time', start: 'trip-start', end: 'trip-end', instructions: 'trip-instructions' } as const
/** Lists and tables keep normal buttons when the theme makes the input fields large or small. */
const Mid = ({ children }: { children: ReactNode }) => <ConfigProvider componentSize="middle">{children}</ConfigProvider>

/** "Takes 8 hr, ends the next day". */
function lengthOf({ startTime: a, endTime: b }: Draft) {
  if (!a || !b || a === b) return undefined
  const min = (dayjs(`2026-01-01T${b}`).diff(dayjs(`2026-01-01T${a}`), 'minute') + 1440) % 1440
  return `Takes ${[min >= 60 && `${Math.floor(min / 60)} hr`, min % 60 && `${min % 60} min`].filter(Boolean).join(' ')}${b < a ? ', ends the next day' : ''}`
}
/** The lists with the month at their right, below them when there is no room. */
const Beside = ({ node, wide, children }: { node: ReactNode; /** The lists need more room than usual. */ wide?: boolean; children: ReactNode }) => (node ? <div className={wide ? 'tf-withcal wide' : 'tf-withcal'}><div>{children}{node}</div></div> : <>{children}</>)
const datesOf = ({ start, end }: Draft) => (!start || end < start ? undefined : end === OPEN ? 'No end date' : `Trip period of ${days(dayjs(end).diff(dayjs(start), 'day') + 1)}`)

/** What most trips have, most used first. */
const usual = (field: 'customerCode' | 'capacity', n: number) => {
  const count = new Map<string | number, number>()
  TRIPS.forEach((t) => { const v = t[field]; if (v !== undefined) count.set(v, (count.get(v) ?? 0) + 1) })
  return [...count].sort((a, b) => b[1] - a[1]).slice(0, n).sort((a, b) => (typeof a[0] === 'number' ? a[0] - Number(b[0]) : 0)).map(([value]) => ({ text: String(value), value }))
}

/** The fields as antd items: errors, hints, planned changes and quick values belong to the field, wherever it stands. */
function itemsOf(f: TripFormProps, m: TripFormMix) {
  const { draft: d, wrong } = f
  const item = (label: string, id: string, node: ReactNode, o: { required?: boolean; error?: string; tip?: string; field?: EditableField; className?: string } = {}) => {
    const planned = o.field && m.future === 'field' ? d.futureEdits.filter((e) => e.field === o.field) : []
    const tip = o.tip ? hint(m, o.tip) : {}
    const followed = !!o.field && o.field === f.auto
    const picks = !f.editing && ((o.field === 'customerCode' && m.often !== 'none') || (o.field === 'capacity' && m.often === 'both')) && o.field
    const note = [...planned.map((e) => <span key={e.id} className="tf-later">From {fmtDate(e.effectiveOn)}: {fieldText(e.field, e.value)}</span>),
      ...(picks ? [<Picks key="picks" label={`${label}, most used`} list={usual(picks, picks === 'capacity' ? 5 : 3)} value={d[picks]} onPick={(v) => f.patch({ [picks]: v })} />] : [])]
    return (
      <Form.Item key={id} label={label} htmlFor={id} required={o.required} validateStatus={o.error ? 'error' : followed ? 'warning' : undefined} help={o.error ?? (followed ? 'Updated from the duration of the linked route' : undefined)} className={o.className} {...tip} extra={'extra' in tip || note.length ? <>{'extra' in tip && tip.extra}{note}</> : undefined}>{node}</Form.Item>
    )
  }
  const own = (field: EditableField, o: Parameters<typeof item>[3] = {}) => item(FIELD_LABEL[field], FIELD_ID[field], f.control(field, FIELD_ID[field]), { ...o, field, error: field in wrong ? wrong[field as keyof Wrong] : undefined })
  return { item, own, customer: () => own('customerCode', { tip: 'Needed before a route can be linked' }) }
}
/** One link until there is something to write down. */
function Notes({ filled, className, children }: { filled: boolean; className: string; children: ReactNode }) {
  const [open, setOpen] = useState(filled)
  if (open || filled) return <>{children}</>
  return <div className={className}><Button type="link" className="tf-ask" icon={<PlusOutlined />} onClick={() => { setOpen(true); setTimeout(() => document.getElementById(FIELD_ID.instructions)?.focus(), 60) }}>Instructions to Driver</Button></div>
}

function Basic({ f, m, route }: { f: TripFormProps; m: TripFormMix; /** Stands right after the customer it depends on. */ route?: ReactNode }) {
  const { draft: d, wrong } = f
  const { item, own, customer } = itemsOf(f, m)
  // Trip Type is fixed; the other two come from the customer's contract, so they stay closed for internal trips.
  const type = d.tripType === 'Internal Ops' ? 'Internal Operations' : d.tripType
  const shut = (label: string, value: string | undefined, tip: string) => {
    const id = `trip-${label.toLowerCase().replace(' ', '-')}`
    return item(label, id, m.closed === 'text' ? <div className="tf-plain">{value ?? '-'}</div> : <Select id={id} aria-label={label} disabled placeholder="Select" value={value} />, { className: 'tf-closed', tip })
  }
  const line = m.closed === 'line' || m.closed === 'filled'
  const said = (label: string, value?: string) => (m.closed === 'filled' && !value ? [] : [`${label}: ${value ?? '-'}`])

  const trip = [
    !line && shut('Trip Type', type, 'Trips made here are always internal operations'),
    m.order !== 'first' && customer(), own('capacity', { required: true }),
  ]
  const times = [own('startTime', { required: true }), own('endTime', { required: true, tip: 'With a linked route, changing one time updates the other' })]
  const dates = [
    item('Start Date', FIELD_ID.start, <DatePicker id={FIELD_ID.start} aria-label="Start Date" format={DATE_FORMAT} placeholder="" style={{ width: '100%' }} disabled={f.running} value={dayOf(d.start)} disabledDate={(x) => x.isBefore(sampleNow(), 'day')} onChange={(x) => f.setStart(x ? x.format('YYYY-MM-DD') : undefined)} />, { required: true, error: wrong.start, tip: f.running ? 'Closed, the trip has already started' : undefined }),
    item('End Date', FIELD_ID.end, <DatePicker id={FIELD_ID.end} aria-label="End Date" format={DATE_FORMAT} placeholder="" style={{ width: '100%' }} value={dayOf(d.end)} disabledDate={(x) => x.isBefore(sampleNow(), 'day') || (!!d.start && !x.isAfter(dayjs(d.start), 'day'))} onChange={(x) => f.patch({ end: x ? x.format('YYYY-MM-DD') : OPEN })} />, { error: wrong.end, tip: 'Empty means no end date' }),
  ]
  const write = own('instructions', { className: line ? 'tf-notes wide' : 'tf-notes' })
  const notes = [m.notes === 'ask' ? <Notes key="notes" filled={!!d.instructions} className={line ? 'tf-notes wide' : 'tf-notes'}>{write}</Notes> : write]
  const block = m.when !== 'fields' && <div key="when" className="wide"><When look={m.when} startTime={times[0]} endTime={times[1]} startDate={dates[0]} endDate={dates[1]} start={d.start} end={d.end} running={f.running} long={lengthOf(d)} period={datesOf(d)} setStart={f.setStart} setEnd={(end) => f.patch({ end })} /></div>
  const contract = line
    ? [<p key="closed" className="tf-line wide">{[...said('Trip Type', type), ...said('Contract ID', d.contractId), ...said('Booking Type', d.bookingType)].join(' · ')}</p>]
    : [shut('Contract ID', d.contractId, 'Comes from the customer’s contract'), shut('Booking Type', d.bookingType, 'Comes from the customer’s contract')]

  const topic = (title: string, node: ReactNode, className = '') => <section key={title} className={`tf-topic ${className}`}><h3>{title}</h3>{node}</section>
  const linked = route && topic('Route Details', route, 'wide')
  if (m.group === 'plain') return <div className="fx-grid tf-all">{[...trip, linked, ...(block ? [block] : [...times, ...dates]), ...notes, ...contract]}</div>
  const grid = (key: string, list: ReactNode[]) => <div key={key} className={`fx-grid tf-${key}`}>{list}</div>
  if (m.group === 'pairs') {
    const pair = (key: string, list: ReactNode[], note?: string) => <div key={key} className="tf-pair">{grid('two', list)}{note && <p className="dm-sub">{note}</p>}</div>
    return <div className="tf-groups pairs">{grid(line ? 'two' : 'trip', trip)}{linked}{block || <div className="tf-pairs">{pair('time', times, lengthOf(d))}{pair('dates', dates, datesOf(d))}</div>}{grid('rest', [...notes, ...contract])}</div>
  }
  if (m.group === 'must') {
    const long = lengthOf(d)
    return (
      <div className="tf-groups topics must">
        {topic('Required fields', block ? <div className="tf-stack">{grid('trip', [trip[2]])}{block}</div> : <>{grid('time', [trip[2], dates[0], ...times])}{long && <p className="dm-sub">{long}</p>}</>)}
        {topic('Other fields', <>{grid(line ? 'two' : 'trip', [trip[1], !block && dates[1], trip[0]])}{grid('rest', [...notes, ...contract])}</>, 'more')}
        {linked}
      </div>
    )
  }
  return (
    <div className={`tf-groups ${m.group}`}>
      {topic('Trip', grid(line ? 'two' : 'trip', trip))}{linked}{topic('Time and dates', block || grid('time', [...times, ...dates]))}{topic('Instructions and contract', grid('rest', [...notes, ...contract]))}
    </div>
  )
}

export function TripForm({ f, mix: m }: { f: TripFormProps; mix: ReturnType<typeof TRIP_FORM.use>['mix'] }) {
  const { draft: d, editing, schedules, period, tried } = f
  const bad = (s: Schedule) => s.drivers.some((x) => assignmentProblem(s, x) || f.clashes[x.id])
  // The first wrong schedule may stand in another tab; an error link has to find it.
  useEffect(() => { const s = f.attempt && editing && schedules.find(bad); if (s) f.setPeriod(periodOf(s)) }, [f.attempt])

  /* ── Schedule ── */
  const tabs = editing && m.period !== 'list'
  const now = <T extends Range>(l: T[]) => (!editing ? l : l.filter((x) => (tabs ? periodOf(x) === period : periodOf(x) !== 'Passed')))
  const past = <T extends Range>(l: T[]) => (editing && !tabs ? l.filter((x) => periodOf(x) === 'Passed') : [])
  const isPast = (x: Range) => editing && periodOf(x) === 'Passed'
  const look = { look: m.days, clashes: f.clashes, onDay: f.onDay, controls: (s: Schedule) => (isPast(s) ? undefined : f.controls(s)) }
  const active = (list: Schedule[]) => <ActiveDays list={list} {...look} />
  const black = (list: Blackout[]) => <BlackoutDays list={list} look={m.days} passed={isPast} onEdit={f.onEditBlackout} onDelete={f.onDeleteBlackout} />
  const shown = now(schedules), off = now(d.blackouts)
  const nothing = !schedules.length && !d.blackouts.length
  const closedTab = tabs && period === 'Passed'
  const path = m.empty === 'path', boxed = m.empty === 'box' || path
  // In a box, and below the steps, the button stands inside it, once.
  const weeks = m.days === 'weeks'
  const boxDays = boxed && !weeks && !shown.length && !closedTab, boxOff = boxed && !off.length && !closedTab
  /** Straight to the field, also when its step or section is closed. */
  const goTo = (id: string, label: string) => <ToField section={m.order === 'first' && id === FIELD_ID.customerCode ? 'route' : 'basic'} field={id}>{label}</ToField>
  const needStart = !d.start && <>Fill in {goTo(FIELD_ID.start, 'Start Date')} first.</>
  const add = {
    days: (text = false) => <Button type={text ? 'dashed' : 'primary'} block={text} icon={text ? <PlusOutlined /> : undefined} onClick={f.onAddDays}>Add Active Days</Button>,
    off: (text = false) => <Button type={text ? 'dashed' : 'primary'} block={text} icon={text ? <PlusOutlined /> : undefined} onClick={f.onAddBlackout}>Add Blackout Days</Button>,
  }
  /** Where the next active days go: from the start, or right after the last ones as long as the trip still runs. */
  const last = schedules[schedules.length - 1]
  const next = !d.start || (last && last.end >= d.end) ? undefined : { start: last ? dayjs(last.end).add(1, 'day').format('YYYY-MM-DD') : d.start, end: d.end }
  /** What to do in order; the first one that is not done is the one to do now. */
  const way = (list: { label: ReactNode; done?: ReactNode }[], button: ReactNode) => {
    const now = list.findIndex((x) => !x.done)
    return <div className="tf-way"><ol>{list.map((x, n) => <li key={n} aria-current={n === now ? 'step' : undefined}><i aria-hidden>{x.done ? <CheckOutlined /> : n + 1}</i><span>{x.label}{x.done && <span className="dm-sub">{x.done}</span>}</span></li>)}</ol>{button}</div>
  }
  const startStep = { label: d.start ? 'Start Date' : goTo(FIELD_ID.start, 'Start Date'), done: d.start && fmtDate(d.start) }
  const none = (what: 'days' | 'off') => {
    const text = what === 'days' ? 'No Active Day' : 'No Blackout Day'
    const first = needStart || (what === 'days' && !schedules.length ? <>The first active days start with the trip, on {fmtDate(d.start!)}.</> : null)
    if (what === 'days' && weeks && !closedTab && (next || !d.start)) return <>{!schedules.length && <p className="tf-none">{needStart || <>Click the days the trip runs, from {fmtDate(d.start!)}.</>}</p>}<Weeks list={[]} {...look} next={next} /></>
    if (m.empty === 'text' || closedTab) return <p className="tf-none">{text}</p>
    if (!boxed) return <p className="tf-none">{text}{first && <>. {first}</>}</p>
    if (path) return <><p className="tf-none">{text}</p>{way(what === 'days' ? [startStep, { label: 'Active Days' }, { label: 'Manage Driver' }] : [startStep, { label: 'Blackout Days' }], add[what]())}</>
    return <div className="tf-box"><b>{text}</b>{first && <span className="dm-sub">{first}</span>}{add[what]()}</div>
  }
  const part = (label: string, what: 'days' | 'off', count: number, list: ReactNode, passed: ReactNode, inBox: boolean) => (
    <div className="tf-part">
      <div className="tf-label"><h3>{label}</h3>{m.add === 'label' && !inBox && add[what]()}</div>
      {count ? list : none(what)}
      {m.add === 'below' && !inBox && add[what](true)}
      {passed}
    </div>
  )
  const oldDays = past(schedules), oldOff = past(d.blackouts)
  const missing = [!boxDays && 'days', !boxOff && 'off'].filter(Boolean) as ('days' | 'off')[]
  const schedule = (
    <Mid>
      <div className="tf-schedule">
        {f.problems.length > 0 && <Alert type="error" showIcon message="Please check the schedule" description={f.problems.map((p) => <div key={p}>{p}</div>)} />}
        {tabs && <Tabs className="tr-tabs" activeKey={period} onChange={(k) => f.setPeriod(k as Period)} items={PERIODS.map((p) => ({
          key: p, label: m.period === 'count'
            ? <>{p} ({[...schedules, ...d.blackouts].filter((x) => periodOf(x) === p).length}){schedules.some((s) => periodOf(s) === p && bad(s)) && <ExclamationCircleFilled className="tf-err" style={{ marginInline: '6px 0' }} aria-label="Has a problem" />}</>
            : p,
        }))} />}
        <Beside wide={weeks || m.days === 'table'} node={m.cal === 'month' && <Month start={d.start} end={d.end} plan={d} />}><div className={boxDays && boxOff ? 'tf-parts empty' : 'tf-parts'}>
          {part('Active Days', 'days', shown.length, active(shown), <Passed n={oldDays.length} what={`schedule${oldDays.length === 1 ? '' : 's'}`}>{active(oldDays)}</Passed>, boxDays)}
          {part('Blackout Days', 'off', off.length, black(off), <Passed n={oldOff.length} what={`blackout period${oldOff.length === 1 ? '' : 's'}`}>{black(oldOff)}</Passed>, boxOff)}
        </div></Beside>
      </div>
    </Mid>
  )
  const extra = (
    <Mid>
      <span className="tf-acts">
        {(editing || !nothing) && <PreviewButton plan={d} range={d.start ? { start: d.start, end: d.end } : undefined} />}
        {m.add === 'title' && missing.map((k) => <span key={k}>{add[k]()}</span>)}
        {m.add === 'menu' && (missing.length > 1
          ? <Dropdown trigger={['click']} menu={{ items: [{ key: 'days', label: 'Add Active Days' }, { key: 'off', label: 'Add Blackout Days' }], onClick: ({ key }) => (key === 'days' ? f.onAddDays() : f.onAddBlackout()) }}><Button type="primary">Add <DownOutlined /></Button></Dropdown>
          : missing.map((k) => <span key={k}>{add[k]()}</span>))}
      </span>
    </Mid>
  )

  /* ── Route and future edits ── */
  const link = <Button type="primary" onClick={f.onLinkRoute}>Link Route</Button>
  const needCustomer = !d.customerCode && <>Fill in {goTo(FIELD_ID.customerCode, 'Customer Code')} first.</>
  const route = (
    <Mid>
      {d.route
        ? <LinkedRoute route={d.route} startTime={d.startTime} look={m.route} onUnlink={() => f.patch({ route: undefined })} />
        : m.empty === 'text' ? link
          : path ? way([{ label: d.customerCode ? 'Customer Code' : goTo(FIELD_ID.customerCode, 'Customer Code'), done: d.customerCode }, { label: <>Link Route<span className="dm-sub">Also sets the End Time</span></> }], link)
          : boxed ? <div className="tf-box"><b>No route linked</b><span className="dm-sub">{needCustomer || 'Linking a route also sets the End Time.'}</span>{link}</div>
            : <div className="tf-inline">{link}<span className="dm-sub">{needCustomer || 'Linking a route also sets the End Time.'}</span></div>}
    </Mid>
  )
  const edits = (
    <Mid>
      <div className="tf-x">
        <table className="dm-table tf-edits">
          <thead><tr>{['Edit Effective Date', 'Field Edited', 'Edit Made', 'Added By', 'Action'].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{d.futureEdits.map((e) => <tr key={e.id}><td>{fmtDate(e.effectiveOn)}</td><td>{FIELD_LABEL[e.field]}</td><td>{fieldText(e.field, e.value)}</td><td>{e.by}<span className="dm-sub">{fmtDate(e.on)}</span></td><td><Button aria-label={`Delete future edit to ${FIELD_LABEL[e.field]}`} icon={<DeleteOutlined />} onClick={() => f.patch({ futureEdits: d.futureEdits.filter((x) => x !== e) })} /></td></tr>)}</tbody>
        </table>
      </div>
    </Mid>
  )

  /* ── The page ── */
  const need = (['capacity', 'startTime', 'endTime', 'start'] as const).map((k) => ({ field: FIELD_ID[k], text: k === 'start' ? 'Start Date' : FIELD_LABEL[k], empty: d[k] === undefined }))
  const inside = m.order === 'inside', ahead = m.order === 'first'
  const errors = (Object.keys(f.wrong) as (keyof Wrong)[]).filter((k) => f.wrong[k]).map((k): FormError => ({ field: FIELD_ID[k], text: f.wrong[k]! }))
  const faults = schedules.flatMap((s) => s.drivers.flatMap((x): FormError[] => { const p = assignmentProblem(s, x) ?? f.clashes[x.id]; return p ? [{ field: daysId(s), text: `${x.name}: ${p}` }] : [] }))
  const drivers = new Set(schedules.flatMap((s) => s.drivers.map((x) => x.name))).size
  const some = (l: Range[], text: (x: Range) => string) => l.length > 0 && <>{l.slice(0, 3).map((x) => <div key={x.start}>{text(x)}</div>)}{l.length > 3 && `and ${l.length - 3} more`}</>
  const routeSection: FormSection = { key: 'route', title: 'Route Details', icon: <EnvironmentOutlined />, done: !!d.route,
    node: ahead ? <div className="tf-stack"><div className="fx-grid">{itemsOf(f, m).customer()}</div>{route}</div> : route,
    summary: [...(ahead ? [['Customer Code', d.customerCode] as [string, ReactNode]] : []), ['Route Code', d.route?.code]] }
  /** Allowed to be saved, but the trip is not ready to run yet. */
  const bare = schedules.filter((s) => (!editing || periodOf(s) !== 'Passed') && (!s.drivers.length || gapsOf(s).length))
  const open: { text: ReactNode; go: ReactNode }[] = [
    ...(schedules.length ? [] : [{ text: 'No active days, so the trip does not run yet', go: <ToField section="schedule">Schedule</ToField> }]),
    ...(bare.length ? [{ text: 'Active days without a driver', go: <>{bare.slice(0, 3).map((s, n) => <span key={s.id}>{n > 0 && ', '}<ToField section="schedule" field={daysId(s)} first={() => { if (editing) f.setPeriod(periodOf(s)) }}>{fmtRange(s)}</ToField></span>)}{bare.length > 3 && ` and ${bare.length - 3} more`}</> }] : []),
    ...(d.route ? [] : [{ text: 'No route linked', go: <ToField section={inside ? 'basic' : 'route'}>{inside ? 'Basic Information' : 'Route Details'}</ToField> }]),
  ]
  const points = m.open !== 'none' && open.length > 0 && (m.open === 'top'
    ? <p className="tf-openline"><InfoCircleOutlined aria-hidden /> {open.map((x, n) => <span key={n}>{x.text}: {x.go}</span>)}</p>
    : <section className="dz-sec dm-sec dm-box tf-openlist"><div className="dz-sec-head"><h2>Still open</h2></div><p className="dm-sub">You can save now and add these later.</p><ul>{open.map((x, n) => <li key={n}><span>{x.text}</span><span>{x.go}</span></li>)}</ul></section>)
  /** The trip in a few lines, the way it would be told; what is required and empty is asked for at the end. */
  const lines: [ReactNode, ReactNode, ReactNode][] = [
    ...(d.customerCode || d.capacity ? [[<TeamOutlined />, d.customerCode ?? 'No customer', d.capacity && `Capacity ${d.capacity}`] as [ReactNode, ReactNode, ReactNode]] : []),
    ...(d.startTime || d.endTime ? [[<ClockCircleOutlined />, [d.startTime, d.endTime].map((t) => (t ? fmtTime(t) : '…')).join(' to '), lengthOf(d)] as [ReactNode, ReactNode, ReactNode]] : []),
    ...(d.start ? [[<CalendarOutlined />, d.end === OPEN ? `From ${fmtDate(d.start)}` : `${fmtDate(d.start)} to ${fmtDate(d.end)}`, datesOf(d)] as [ReactNode, ReactNode, ReactNode]] : []),
    ...schedules.filter((s) => !isPast(s)).slice(0, 3).map((s): [ReactNode, ReactNode, ReactNode] => [<CalendarOutlined />, patternText(s), <>{schedules.length > 1 && <>{fmtRange(s)}<br /></>}{s.drivers.length ? `${s.drivers.length} driver${s.drivers.length === 1 ? '' : 's'}` : 'No Driver Assigned'}</>]),
    ...(d.route ? [[<EnvironmentOutlined />, d.route.code, `${d.route.points.length} stops`] as [ReactNode, ReactNode, ReactNode]] : []),
  ]
  const more = schedules.filter((s) => !isPast(s)).length - 3
  const told = (
    <div className="tf-told">
      {lines.length ? <ul>{lines.map(([icon, text, sub], n) => <li key={n}><span aria-hidden>{icon}</span><span><b>{text}</b>{sub && <span className="dm-sub">{sub}</span>}</span></li>)}</ul> : <p>Nothing filled in yet.</p>}
      {more > 0 && <p>and {more} more schedule{more === 1 ? '' : 's'}</p>}
      {need.some((x) => x.empty) && <p>Still needed: {need.filter((x) => x.empty).map((x, n) => <span key={x.field}>{n > 0 && ', '}{goTo(x.field, x.text)}</span>)}</p>}
    </div>
  )
  const aside = m.sum === 'text' ? { all: told } : m.sum === 'month' ? { lead: <Month start={d.start} end={d.end} plan={d} /> } : undefined
  const sections: FormSection[] = [
    ...(ahead ? [routeSection] : []),
    {
      key: 'basic', title: 'Basic Information', icon: <IdcardOutlined />, side: true, node: <Basic f={f} m={m} route={inside && route} />, errors: tried ? errors : [], need: { done: need.filter((x) => !x.empty).length, total: need.length, missing: need.filter((x) => x.empty) },
      summary: [...(ahead ? [] : [['Customer Code', d.customerCode] as [string, ReactNode]]), ['Capacity', d.capacity], ['Start Time', d.startTime && fmtTime(d.startTime)], ['End Time', d.endTime && fmtTime(d.endTime)], ['Start Date', d.start && fmtDate(d.start)], ['End Date', fmtEnd(d.end)], ...(inside ? [['Route Code', d.route?.code] as [string, ReactNode]] : [])],
    },
    ...(m.order === 'second' ? [routeSection] : []),
    {
      key: 'schedule', title: 'Schedule', icon: <CalendarOutlined />, node: schedule, done: schedules.length > 0 && !bare.length, extra, errors: tried ? [...f.problems.map((text) => ({ text })), ...faults] : [],
      summary: [['Active Days', some(schedules, fmtRange)], ['Drivers', drivers], ['Blackout Days', d.blackouts.length ? some(d.blackouts, fmtBlackout) : 'None']],
    },
    ...(m.order === 'last' ? [routeSection] : []),
    ...(d.futureEdits.length ? [{ key: 'future', title: 'Future Edits', icon: <EditOutlined />, node: edits, done: true, summary: [['Future Edits', d.futureEdits.length]] as [string, ReactNode][] }] : []),
  ]
  return (
    <FormTheme mix={m}>
      <Form layout="vertical">
        <FormFrame
          mix={m} title={f.title} sections={sections} attempt={f.attempt} note={m.open === 'top' && points} tail={m.open === 'end' && points} aside={aside}
          actions={<><Button onClick={f.onCancel}>Cancel</Button><Button type="primary" onClick={f.onSave}>{editing ? 'Save' : 'Create'}</Button></>}
        />
      </Form>
    </FormTheme>
  )
}
