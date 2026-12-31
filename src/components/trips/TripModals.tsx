// Dialogs of the trip form. Figma "🧩 Trips": active days 13462:1364523,
// 13514:1413120, 13514:1454059, 13514:1459619, 13735:187592; drivers
// 13506:1383558, 13768:143071; route 13506:1392532; blackout 13650:146364,
// 15850:184173; field edits 13650:162748.

import { createContext, useContext, useMemo, useState, type ReactNode } from 'react'
import { Alert, Button, Collapse, ConfigProvider, DatePicker, Form, Input, InputNumber, Modal, Radio, Select, Tag, TimePicker, Tooltip, Typography, message } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import dayjs, { type Dayjs } from 'dayjs'
import { sampleNow } from '../../sampleDay'
import { CalendarOutlined, DeleteOutlined, DownOutlined, EditOutlined, UpOutlined, UserOutlined } from '@ant-design/icons'
import { ALL, HOLIDAY_RULES, NTH, WEEKDAYS, isEveryDate, slotLabel, slotWeekday, sortSlots, trimSlots, type HolidayRule, type Unit } from './pattern'
import {
  CUSTOMERS, FIELD_LABEL, FLEET_OWNERS, OPEN, ROUTES, ROUTE_TYPES, clashElsewhere, fieldText, fmtDate, fmtRange, newId, overlaps, toPerson,
  type Blackout, type DriverAssignment, type EditableField, type Plannable, type Range, type Route, type RouteType, type Schedule,
} from './tripsData'
import { DayChips, splitFooter } from './TripParts'
import type { Assign } from './assign/useAssignDriver'

const { Text } = Typography
const { RangePicker } = DatePicker
export const DATE_FORMAT = 'DD MMM YYYY'

export const isoOf = (d: Dayjs) => d.format('YYYY-MM-DD')
export const dayOf = (iso?: string) => (iso && iso !== OPEN ? dayjs(iso) : null)
const outside = (d: Dayjs, r: Partial<Range>) => (!!r.start && d.isBefore(dayjs(r.start), 'day')) || d.isAfter(dayjs(r.end ?? OPEN), 'day')

/** In the themed form the theme's "Input size" decides, see ./form. */
export const ThemeSize = createContext(false)
/** 40px controls with 14px text, as the design's form fields. */
export const Tall = ({ children }: { children: ReactNode }) => useContext(ThemeSize) ? <>{children}</> : <ConfigProvider componentSize="large" theme={{ token: { fontSizeLG: 14 } }}>{children}</ConfigProvider>

/** Label above a control, with the form's required mark and error text. */
export function Item({ label, required, error, children }: { label: string; required?: boolean; error?: string; children: ReactNode }) {
  return <Form.Item label={label} required={required} validateStatus={error ? 'error' : undefined} help={error} style={{ marginBottom: 12 }}>{children}</Form.Item>
}

/** Toggle button for one slot. */
const Slot = ({ label, on, disabled, onClick }: { label: string; on: boolean; disabled?: boolean; onClick: () => void }) => (
  <Button className="tr-slot" type={on ? 'primary' : 'default'} disabled={disabled} aria-pressed={on} onClick={onClick}>{label}</Button>
)

const count = (n: number) => Array.from({ length: n }, (_, i) => i + 1)

/* ── Active days ── */

export function ActiveDaysModal({ initial, trip, lockStart, onClose, onSave }: {
  initial: Schedule
  trip: Partial<Range>
  /** The first active days always start with the trip, and running ones can't move their start. */
  lockStart: boolean
  onClose: () => void
  onSave: (s: Schedule) => void
}) {
  const adding = !initial.pattern.slots.length
  const [start, setStart] = useState<string | undefined>(initial.start)
  const [end, setEnd] = useState<string>(initial.end)
  const [unit, setUnit] = useState<Unit>(initial.pattern.unit)
  const [every, setEvery] = useState(initial.pattern.every)
  const [slots, setSlots] = useState(initial.pattern.slots)
  const [holiday, setHoliday] = useState<HolidayRule>(initial.pattern.holiday)
  const [tried, setTried] = useState(false)
  const monthly = unit === 'month-date' || unit === 'month-day'

  const change = (u: Unit, n: number) => { setUnit(u); setEvery(n); setSlots(trimSlots(u, n, u === unit ? slots : [])) }
  const toggle = (slot: string) => setSlots(slots.includes(slot) ? slots.filter((s) => s !== slot) : [...slots, slot])
  const slotButton = (slot: string, label: string) => <Slot key={slot} label={label} on={slots.includes(slot)} onClick={() => toggle(slot)} />

  const chosen = trimSlots(unit, every, slots)
  const dateError = !start ? 'Effective Date is required' : end < start ? 'End Date must be on or after the Effective Date' : undefined
  const slotError = chosen.length ? undefined : 'Select at least one active day'
  const submit = () => {
    setTried(true)
    if (dateError || slotError) { message.error(dateError ?? slotError); return }
    onSave({ ...initial, start: start!, end, pattern: { unit, every: unit === 'none' ? 1 : every, slots: sortSlots(chosen), holiday } })
  }

  return (
    <Modal
      open onCancel={onClose} onOk={submit} okText={adding ? 'Add' : 'Save'} width={800} style={{ top: 40 }} footer={splitFooter}
      title={<span style={{ fontSize: 20, lineHeight: '28px' }}>{adding ? 'Add Active Days' : 'Edit Active Days'}</span>}
    >
      <Form layout="vertical" style={{ marginTop: 24 }}>
        <Tall>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 24 }}>
            <Item label="Effective Date" required error={tried && !start ? dateError : undefined}>
              <DatePicker aria-label="Effective Date" format={DATE_FORMAT} style={{ width: '100%' }} disabled={lockStart} value={dayOf(start)} disabledDate={(d) => outside(d, trip)} onChange={(d) => setStart(d ? isoOf(d) : undefined)} />
            </Item>
            <Item label="End Date" error={start && end < start ? dateError : undefined}>
              <DatePicker aria-label="End Date" format={DATE_FORMAT} placeholder="" style={{ width: '100%' }} value={dayOf(end)} disabledDate={(d) => outside(d, { ...trip, start })} onChange={(d) => setEnd(d ? isoOf(d) : trip.end ?? OPEN)} />
            </Item>
          </div>
        </Tall>
        <Text style={{ display: 'block', marginBottom: 8 }}>Select Repeating Pattern</Text>
        <div className="tr-pattern">
          <Text style={{ display: 'block', marginBottom: 8 }}>Repeat Every</Text>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 24, marginBottom: 20 }}>
            <InputNumber aria-label="Repeat Every" min={unit === 'none' ? 0 : 1} max={unit === 'day' ? 31 : 12} precision={0} disabled={unit === 'none'} style={{ width: '100%' }} value={unit === 'none' ? 0 : every} onChange={(n) => change(unit, n || 1)} />
            <Select
              aria-label="Repeat unit" value={monthly ? 'month-date' : unit} onChange={(u: Unit) => change(u, Math.min(every, u === 'day' ? 31 : 12))}
              options={[{ value: 'day', label: 'Day(s)' }, { value: 'week', label: 'Week(s)' }, { value: 'month-date', label: 'Month(s)' }, { value: 'none', label: 'No Repeat' }]}
            />
          </div>

          {unit === 'day' && every > 1 && (
            <div style={{ marginBottom: 20 }}>
              <Text style={{ display: 'block', marginBottom: 8 }}>Day</Text>
              <div className="tr-numbers">{count(every).map((n) => slotButton(String(n), String(n)))}</div>
            </div>
          )}
          {unit === 'week' && count(every).map((w) => (
            <div key={w} style={{ marginBottom: 12 }} role="group" aria-label={`Week ${w}`}>
              <Text style={{ display: 'block', marginBottom: 8 }}>Week {w}</Text>
              <div className="tr-days">{WEEKDAYS.map((d, i) => slotButton(`${w}:${i + 1}`, d))}</div>
            </div>
          ))}
          {monthly && (
            <Radio.Group
              value={unit} onChange={(e) => change(e.target.value, every)} style={{ marginBottom: 12 }}
              options={[{ value: 'month-date', label: 'Dates' }, { value: 'month-day', label: 'Days' }]}
            />
          )}
          {/* The design offers 1 to 28, the dates every month has. */}
          {unit === 'month-date' && (
            <Collapse
              className="tr-months" accordion expandIcon={({ isActive }) => (isActive ? <UpOutlined /> : <DownOutlined />)} defaultActiveKey="1" expandIconPosition="end"
              items={count(every).map((m) => ({
                key: String(m), label: <Text strong style={{ fontSize: 16 }}>Month {m}</Text>,
                children: <div className="tr-numbers">{count(28).map((d) => slotButton(`${m}:${d}`, String(d)))}</div>,
              }))}
            />
          )}
          {unit === 'month-day' && count(every).map((m) => <NthPicker key={m} month={m} slots={slots} onToggle={toggle} />)}

          {tried && slotError && <Text type="danger" style={{ display: 'block', marginBottom: 12 }}>{slotError}</Text>}
          <Text strong style={{ display: 'block', marginBottom: 8 }}>Public Holiday</Text>
          <Radio.Group value={holiday} onChange={(e) => setHoliday(e.target.value)} options={HOLIDAY_RULES} />
        </div>
      </Form>
    </Modal>
  )
}

const FULL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']

/** "First Monday" and so on, added one at a time. */
function NthPicker({ month, slots, onToggle }: { month: number; slots: string[]; onToggle: (slot: string) => void }) {
  const [nth, setNth] = useState(1)
  const [day, setDay] = useState(1)
  const slot = `${month}:${nth}:${day}`
  return (
    <div style={{ marginBottom: 16 }} role="group" aria-label={`Month ${month}`}>
      <Text style={{ display: 'block', marginBottom: 8 }}>Month {month}</Text>
      <Tall>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12, marginBottom: 12 }}>
          <Select aria-label={`Month ${month} position`} value={nth} onChange={setNth} options={NTH.map((n, i) => ({ value: i + 1, label: n }))} />
          <Select aria-label={`Month ${month} weekday`} value={day} onChange={setDay} options={FULL_DAYS.map((d, i) => ({ value: i + 1, label: d }))} />
        </div>
      </Tall>
      <Button block disabled={slots.includes(slot)} onClick={() => onToggle(slot)}>Add more</Button>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 12 }}>
        {sortSlots(slots.filter((s) => s.startsWith(`${month}:`))).map((s) => {
          const [, n, d] = s.split(':').map(Number)
          return <Tag key={s} icon={<CalendarOutlined />} closable onClose={(e) => { e.preventDefault(); onToggle(s) }} style={{ margin: 0, padding: '1px 12px', background: '#fff', fontSize: 14 }}>{NTH[n - 1]} {FULL_DAYS[d - 1]}</Tag>
        })}
      </div>
    </div>
  )
}

/* ── Drivers ── */

/** The current dialog. The rules live in useAssignDriver, shared with the styles in ./assign. */
export function ManageDriverModal({ assign, switcher, onClose }: {
  assign: Assign
  onClose: () => void
  /** The style switcher, inside the dialog so it stays usable while the dialog is open. */
  switcher?: ReactNode
}) {
  const { schedule, form, patch, reset, edit, remove, save, need, everyDate, byWeekday, owner, options, slots, takenBy, pick, toggle } = assign

  return (
    <Modal open onCancel={onClose} footer={null} width={960} title="Assign Driver" modalRender={(node) => <>{node}{switcher}</>}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 340px), 1fr))', gap: 32, marginTop: 8 }}>
        <Form layout="vertical">
          <Tall>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 12 }}>
              <Item label="Effective Date" required error={need(form.start, 'Effective Date')}>
                <DatePicker aria-label="Driver Effective Date" format={DATE_FORMAT} style={{ width: '100%' }} value={dayOf(form.start)} disabledDate={(d) => outside(d, schedule)} onChange={(d) => patch({ start: d ? isoOf(d) : undefined })} />
              </Item>
              <Item label="End Date" required error={need(form.end, 'End Date')}>
                <DatePicker aria-label="Driver End Date" format={DATE_FORMAT} style={{ width: '100%' }} value={dayOf(form.end)} disabledDate={(d) => outside(d, { start: form.start ?? schedule.start, end: schedule.end })} onChange={(d) => patch({ end: d ? isoOf(d) : undefined })} />
              </Item>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
              <Item label="Fleet Owner" error={need(form.owner, 'Fleet Owner')}>
                <Select aria-label="Fleet Owner" showSearch value={form.owner} onChange={(v) => patch({ owner: v, vehicle: undefined, driver: undefined })} options={FLEET_OWNERS.map((o) => ({ value: o.name, label: o.name }))} />
              </Item>
              <Item label="Vehicle" error={need(form.vehicle, 'Vehicle')}>
                <Select aria-label="Vehicle" showSearch disabled={!owner} value={form.vehicle} onChange={(v) => patch({ vehicle: v })} options={owner?.vehicles.map((v) => ({ value: v, label: v }))} />
              </Item>
              <Item label="Driver" error={need(form.driver, 'Driver')}>
                <Select aria-label="Driver" showSearch disabled={!owner} value={form.driver} onChange={(v) => patch({ driver: v })} options={owner?.drivers.map((d) => ({ value: d.name, label: d.name }))} />
              </Item>
            </div>
          </Tall>
          {!everyDate && (
            <>
              <Text style={{ display: 'block', marginBottom: 12 }}>Select Active Days</Text>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                <Button size="small" shape="round" onClick={() => pick('all')}>All Active Days</Button>
                {byWeekday && <Button size="small" shape="round" onClick={() => pick('weekdays')}>Weekdays</Button>}
                {byWeekday && <Button size="small" shape="round" onClick={() => pick('weekends')}>Weekends</Button>}
                <Button size="small" shape="round" onClick={() => pick('none')}>Clear Selected</Button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 16, background: '#f5f5f5', border: '1px solid #d9d9d9', borderRadius: 8, padding: 16, maxHeight: 300, overflowY: 'auto' }}>
                {options.map((s) => {
                  const taken = takenBy(s)
                  return (
                    <Tooltip key={s} title={taken && `Assigned to ${taken.name}`}>
                      <span><Slot label={slotLabel(schedule.pattern, s)} on={slots.includes(s)} disabled={!!taken} onClick={() => toggle(s)} /></span>
                    </Tooltip>
                  )
                })}
              </div>
            </>
          )}
          <div style={{ display: 'flex', justifyContent: form.id ? 'space-between' : 'flex-end', gap: 12, margin: '20px 0 16px' }}>
            {form.id && <Button style={{ width: 163 }} onClick={reset}>Cancel</Button>}
            <Button type="primary" style={{ width: 163 }} onClick={save}>Save</Button>
          </div>
        </Form>

        {/* Scrolls once the list is long; the design asks for no pagination here. */}
        <div style={{ maxHeight: 460, overflowY: 'auto' }} data-assigned>
          {schedule.drivers.map((d) => (
            <div key={d.id} className={`tr-driver tr-assignment${form.id === d.id ? ' editing' : ''}`}>
              <span className="who"><UserOutlined /></span>
              <div className="body">
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span className="name" style={{ flex: 1 }}>{d.name}</span>
                  {form.id === d.id ? <Tag color="geekblue" style={{ margin: 0 }}>Editing</Tag> : <>
                  <Button size="small" aria-label={`Edit ${d.name}`} icon={<EditOutlined />} onClick={() => edit(d)} />
                  <Button size="small" aria-label={`Remove ${d.name}`} icon={<DeleteOutlined />} onClick={() => remove(d)} />
                  </>}
                </div>
                <div className="line"><span>{d.vehicle}</span><span>{fmtRange(d)}</span></div>
                <div className="owner">{d.owner}</div>
                <DayChips schedule={schedule} slots={d.slots} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Modal>
  )
}

/* ── Blackout days ── */

const INVALID_RANGE = 'Date range is not valid, please check and try again'

/** One range, for a single trip. */
export function BlackoutModal({ initial, trip, existing, onClose, onSave }: { initial?: Blackout; trip: Partial<Range>; existing: Range[]; onClose: () => void; onSave: (r: Blackout) => void }) {
  const [range, setRange] = useState<Range | undefined>(initial)
  const [reason, setReason] = useState(initial?.reason ?? '')
  const [tried, setTried] = useState(false)
  const invalid = range ? existing.some((b) => overlaps(b, range)) : tried
  return (
    <Modal
      open onCancel={onClose} width={480} footer={splitFooter} title={initial ? 'Edit Blackout Days' : 'Add Blackout Days'} okText={initial ? 'Save' : 'Add'}
      onOk={() => { setTried(true); if (range && !invalid) onSave({ start: range.start, end: range.end, reason: reason.trim() || undefined }) }}
    >
      <Form layout="vertical" style={{ marginTop: 24 }}>
        <Tall>
          <Item label="Effective Date Range" error={invalid ? INVALID_RANGE : undefined}>
            <RangePicker
              aria-label="Blackout range" format={DATE_FORMAT} placeholder={['', '']} style={{ width: '100%' }} value={range ? [dayjs(range.start), dayjs(range.end)] : null} disabledDate={(d) => outside(d, trip)}
              onChange={(v) => setRange(v?.[0] && v[1] ? { start: isoOf(v[0]), end: isoOf(v[1]) } : undefined)}
            />
          </Item>
          <Item label="Reason for blackout days"><Input aria-label="Reason for blackout days" placeholder="e.g. Office closure" maxLength={50} value={reason} onChange={(e) => setReason(e.target.value)} /></Item>
        </Tall>
      </Form>
    </Modal>
  )
}

/** Several ranges at once, for the batch flow. */
export function BlackoutRangesModal({ onClose, onSave }: { onClose: () => void; onSave: (r: Range[]) => void }) {
  const [draft, setDraft] = useState<[Dayjs, Dayjs] | null>(null)
  const [ranges, setRanges] = useState<Range[]>([])
  const [error, setError] = useState<string>()
  const add = (): Range[] | undefined => {
    if (!draft) return ranges
    const picked = { start: isoOf(draft[0]), end: isoOf(draft[1]) }
    if (ranges.some((r) => overlaps(r, picked))) { setError(INVALID_RANGE); return undefined }
    const next = [...ranges, picked].sort((a, b) => a.start.localeCompare(b.start))
    setRanges(next)
    setDraft(null)
    return next
  }
  const save = () => {
    // A range still in the picker counts, so nobody loses it by skipping "Add Date Range".
    const all = add()
    if (all?.length) onSave(all)
    else if (all) setError(INVALID_RANGE)
  }
  return (
    <Modal open onCancel={onClose} width={480} title="Add Blackout Days" okText="Save" onOk={save} footer={splitFooter}>
      <Form layout="vertical" style={{ marginTop: 24 }}>
        <Tall>
          <Item label="Effective Date Range" error={error}>
            <RangePicker aria-label="Blackout range" format={DATE_FORMAT} placeholder={['', '']} style={{ width: '100%' }} value={draft} disabledDate={(d) => d.isBefore(sampleNow(), 'day')} onChange={(v) => { setDraft(v as [Dayjs, Dayjs] | null); setError(undefined) }} />
          </Item>
          <Button block onClick={() => (draft ? add() : setError(INVALID_RANGE))}>Add Date Range</Button>
        </Tall>
        <div style={{ display: 'grid', gap: 8, margin: '16px 0' }}>
          {ranges.map((r) => (
            <div key={r.start} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', border: '1px solid #d9d9d9', borderRadius: 6, padding: '2px 4px 2px 12px' }}>
              <span>{fmtDate(r.start)} <span style={{ color: '#bfbfbf', margin: '0 8px' }}>→</span> {fmtDate(r.end)}</span>
              <Button type="text" aria-label={`Remove ${fmtRange(r)}`} icon={<DeleteOutlined />} onClick={() => setRanges(ranges.filter((x) => x !== r))} />
            </div>
          ))}
        </div>
      </Form>
    </Modal>
  )
}

/* ── Route ── */

export function LinkRouteModal({ onClose, onPick }: { onClose: () => void; onPick: (r: Route) => void }) {
  const [search, setSearch] = useState('')
  const [type, setType] = useState<RouteType>()
  const routes = useMemo(() => {
    const q = search.trim().toLowerCase()
    return ROUTES.filter((r) => r.status !== 'Removed' && (!type || r.type === type) && (!q || [r.code, r.busLabel, ...r.points.map((p) => p.description)].some((s) => s.toLowerCase().includes(q))))
  }, [search, type])
  return (
    <Modal open onCancel={onClose} footer={null} width={1056} title="Link Route" style={{ top: 40 }}>
      <Tall>
        <div style={{ display: 'flex', gap: 16, margin: '24px 0 16px' }}>
          <Input allowClear placeholder="Input route code, bus label, point name, route overview" value={search} onChange={(e) => setSearch(e.target.value)} />
          <Select allowClear aria-label="Route type" placeholder="Select route type" style={{ width: 200 }} value={type} onChange={setType} options={ROUTE_TYPES.map((t) => ({ value: t, label: t }))} />
        </div>
      </Tall>
      <Text strong style={{ display: 'block', marginBottom: 8 }}>Click to choose route</Text>
      <Table<Route>
        rowKey="code" size="middle" dataSource={routes} scroll={{ x: 1000, y: 'min(420px, 45vh)' }} pagination={{ defaultPageSize: 10, showSizeChanger: true, position: ['bottomRight'] }}
        onRow={(r) => ({ onClick: () => onPick(r), style: { cursor: 'pointer' } })}
        columns={[
          { title: 'Route Code', dataIndex: 'code', width: 154, fixed: 'left' },
          { title: 'Bus Label', dataIndex: 'busLabel', width: 160 },
          { title: 'First Point', width: 221, render: (_, r) => <Text style={{ fontSize: 12 }}>{r.points[0].description}</Text> },
          { title: 'Last Point', width: 221, render: (_, r) => <Text style={{ fontSize: 12 }}>{r.points[r.points.length - 1].description}</Text> },
          { title: 'Route Type', dataIndex: 'type', width: 116 },
          { title: 'Route Status', dataIndex: 'status', width: 146 },
        ]}
      />
    </Modal>
  )
}

/* ── One field, now or later ── */

/** The control for a field, shared by the create form and the edit dialog. */
export function FieldInput({ field, value, onChange, id }: { id?: string; field: EditableField; value?: string | number; onChange: (v: string | number | undefined) => void }) {
  const label = FIELD_LABEL[field]
  if (field === 'customerCode') return <Select id={id} aria-label={label} showSearch allowClear value={value} onChange={onChange} options={CUSTOMERS.map((c) => ({ value: c, label: c }))} />
  if (field === 'capacity') return <InputNumber id={id} aria-label={label} min={1} max={99} precision={0} style={{ width: '100%' }} value={value as number | undefined} onChange={(v) => onChange(v ?? undefined)} />
  if (field === 'instructions') return <Input.TextArea id={id} aria-label={label} rows={2} maxLength={120} showCount={{ formatter: ({ count: n, maxLength }) => `${n} / ${maxLength}` }} value={value} onChange={(e) => onChange(e.target.value || undefined)} />
  return <TimePicker id={id} aria-label={label} use12Hours format="h:mm A" placeholder="" needConfirm={false} style={{ width: '100%' }} value={value ? dayjs(`2026-01-01T${value}`) : null} onChange={(d) => onChange(d ? d.format('HH:mm') : undefined)} />
}

export function EditFieldModal({ field, value, trip, planned, onClose, onSave }: {
  field: EditableField
  value?: string | number
  trip: Range
  /** A future edit already waiting for this field. */
  planned?: { effectiveOn: string; value: string | number }
  onClose: () => void
  /** `futureOn` is set when the change should wait for a later date. */
  onSave: (value: string | number | undefined, futureOn?: string) => void
}) {
  /** A trip that hasn't started yet changes from its first day. */
  const now = isoOf(sampleNow())
  const earliest = trip.start > now ? trip.start : now
  const [next, setNext] = useState(value)
  const [effective, setEffective] = useState<string | undefined>(earliest)
  const future = !!effective && effective > earliest
  const optional = field === 'customerCode' || field === 'instructions'
  const save = () => {
    if (!effective) { message.error('Effective Date is required'); return }
    if (next === undefined && (!optional || future)) { message.error(`${FIELD_LABEL[field]} is required`); return }
    if (next === value) onClose()
    else onSave(next, future ? effective : undefined)
  }
  return (
    <Modal open onCancel={onClose} onOk={save} okText="Save" width={406} title={`Edit ${FIELD_LABEL[field]}`} footer={splitFooter}>
      <Form layout="vertical" style={{ marginTop: 24 }}>
        <Tall>
          <Item label={FIELD_LABEL[field]}><FieldInput field={field} value={next} onChange={setNext} /></Item>
          <Item label="Effective Date">
            <DatePicker aria-label="Field Effective Date" format={DATE_FORMAT} style={{ width: '100%' }} value={dayOf(effective)} disabledDate={(d) => outside(d, { start: earliest, end: trip.end })} onChange={(d) => setEffective(d ? isoOf(d) : undefined)} />
          </Item>
        </Tall>
        {future && planned && (
          <Alert style={{ marginBottom: 12 }} type="warning" showIcon message={`This replaces the future edit to ${fieldText(field, planned.value)} on ${fmtDate(planned.effectiveOn)}.`} />
        )}
      </Form>
    </Modal>
  )
}
