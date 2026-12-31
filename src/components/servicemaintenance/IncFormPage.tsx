// Create / Edit Incident (INC-CRT-01..04). Create checks every required field and counts
// the errors per tab; the messages read "<Field> is required to save incident report".

import { useMemo, useRef, useState } from 'react'
import { App, Button, DatePicker, Input, Modal, Select, Space, TimePicker, Upload } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import {
  BoldOutlined, DeleteOutlined, HolderOutlined, ItalicOutlined, LinkOutlined, PlusOutlined, UnderlineOutlined, UnorderedListOutlined, UploadOutlined,
} from '@ant-design/icons'
import dayjs from 'dayjs'
import { BarCard, Field, PageTitle, PillTabs, selectOptions } from './ui'
import { useSections } from './SmParts'
import { ADJUSTMENTS, CATEGORIES, FINAL_ACTIONS, OFFENCES, PARTY_OPTIONS, PENDING, ROAD, SCHEDULES, VISIBILITY, WEATHER, isStaff, type Incident, type Schedule } from './incData'
import { NOW, fmtTime } from './smData'

export interface IncFormInitial { attempt?: boolean; section?: 'basic' | 'details' | 'penalties' }

export interface IncFormValues {
  reportedDate?: string; reportedTime?: string; reportedBy: string; incidentDate?: string; liableParty?: string; otherParties: string[]
  reason: string; remarks: string; categories: { category?: string; offence?: string }[]; schedule?: Schedule
  weather?: string; road?: string; visibility?: string; timeline: { date?: string; time?: string; description: string; attachment?: string }[]
  response: string; attachments: { label: string; file?: string }[]; penaltyAmount: string; finalActions: string[]; penaltyRemarks: string
  perfType: string; perfValue: string; perfUnit: string
}

const TABS = [
  { key: 'basic', label: 'Basic Information' },
  { key: 'details', label: 'Incident Details' },
  { key: 'penalties', label: 'Penalties' },
]
const req = (label: string) => `${label} is required to save incident report`

function validate(v: IncFormValues) {
  const e: Record<string, string> = {}
  if (!v.reportedDate) e.reportedDate = req('Reported Date')
  if (!v.reportedTime) e.reportedTime = req('Reported Time')
  if (!v.reportedBy.trim()) e.reportedBy = req('Reported By')
  if (!v.incidentDate) e.incidentDate = req('Incident Date')
  if (!v.liableParty) e.liableParty = req('Liable Party')
  v.categories.forEach((c, i) => {
    if (!c.category) e[`category${i}`] = req('Incident Category')
    if (!c.offence) e[`offence${i}`] = req('Offence Type')
  })
  v.timeline.forEach((t, i) => {
    if (!t.date) e[`tdate${i}`] = req('Date')
    if (!t.time) e[`ttime${i}`] = req('Time')
  })
  if (!v.finalActions.length) e.finalActions = req('Final Action(s)')
  return e
}
const tabOf = (k: string) => (k.startsWith('t') ? 'details' : k === 'finalActions' ? 'penalties' : 'basic')

type ScheduleFilter = Partial<Record<'customerCode' | 'routeType' | 'routeCode' | 'fleetOwner' | 'vehicle' | 'driver', string>>
const SCHEDULE_FILTERS: [keyof ScheduleFilter, string, string][] = [
  ['customerCode', 'Customer Code', 'Select customer'], ['routeType', 'Route Type', 'Select route type'], ['routeCode', 'Route Code', 'Select route'],
  ['fleetOwner', 'Fleet Owner', 'Select fleet owner'], ['vehicle', 'Vehicle', 'Select vehicle'], ['driver', 'Driver', 'Select driver'],
]
const START = { title: 'Start Time', render: (_: unknown, s: Schedule) => fmtTime(s.startTime) }
const col = (title: string, dataIndex: keyof Schedule) => ({ title, dataIndex })
const [CUSTOMER, TYPE, ROUTE, BUS] = [col('Customer Code', 'customerCode'), col('Route Type', 'routeType'), col('Route Code', 'routeCode'), col('Bus Label', 'busLabel')]
const [OWNER, VEHICLE, DRIVER, STATUS] = [col('Fleet Owner', 'fleetOwner'), col('Vehicle', 'vehicle'), col('Driver', 'driver'), col('Trip Status', 'tripStatus')]
const SCHEDULE_COLUMNS = [START, CUSTOMER, TYPE, ROUTE, BUS, DRIVER, OWNER, VEHICLE, STATUS]

/** "Penalty $50.00" or "Incentive 5%", as the form's three controls. */
function readPerformance(text = '') {
  const [, perfType = 'Penalty', perfValue = '', percent] = /^(\w+) \$?([\d.]+)(%?)$/.exec(text) ?? []
  return { perfType, perfValue, perfUnit: percent ? '%' : '$' }
}

export function fromIncident(i: Incident): IncFormValues {
  return {
    reportedDate: i.reportedDate, reportedTime: i.reportedTime, reportedBy: i.reportedBy, incidentDate: i.incidentDate, liableParty: i.liableParty,
    otherParties: i.otherParties, reason: i.reason, remarks: i.remarks, categories: i.categories, schedule: i.schedule, weather: i.weather,
    road: i.road, visibility: i.visibility, timeline: i.timeline.length ? i.timeline : [{ description: '' }], response: i.response,
    attachments: i.attachments.length ? i.attachments : [{ label: '' }], penaltyAmount: i.penaltyAmount ? i.penaltyAmount.toFixed(2) : '0.00',
    finalActions: i.finalActions, penaltyRemarks: i.penaltyRemarks, ...readPerformance(i.performance),
  }
}

export default function IncFormPage({ incident, onCancel, onSubmit, initial }: {
  incident?: Incident; onCancel: () => void; onSubmit: (v: IncFormValues) => void; initial?: IncFormInitial
}) {
  const { message } = App.useApp()
  const [v, setV] = useState<IncFormValues>(() => incident ? fromIncident(incident) : {
    reportedDate: dayjs(NOW).format('YYYY-MM-DD'), reportedBy: '', otherParties: [], reason: '', remarks: '', categories: [{}],
    timeline: [{ description: '' }], response: '', attachments: [{ label: '' }], penaltyAmount: '0.00', finalActions: [], penaltyRemarks: '',
    ...readPerformance(),
  })
  const [attempt, setAttempt] = useState(!!initial?.attempt)
  const [pickSchedule, setPickSchedule] = useState(false)
  const [filter, setFilter] = useState<ScheduleFilter>({})
  const [filtered, setFiltered] = useState<ScheduleFilter>({})
  const { active, scroller, jump, follow, release } = useSections(TABS.map((t) => t.key), initial?.section)
  const editor = useRef<HTMLDivElement>(null)

  const errors = useMemo(() => (attempt ? validate(v) : {}), [v, attempt])
  const counts: Record<string, number> = { basic: 0, details: 0, penalties: 0 }
  Object.keys(errors).forEach((k) => { counts[tabOf(k)] += 1 })
  const set = (p: Partial<IncFormValues>) => setV((x) => ({ ...x, ...p }))
  const st = (k: string) => (errors[k] ? 'error' as const : undefined)
  const day = (iso?: string) => (iso ? dayjs(iso) : null)
  const time = (hhmm?: string) => (hhmm ? dayjs(`2000-01-01T${hhmm}`) : null)

  const submit = () => {
    setAttempt(true)
    if (Object.keys(validate(v)).length) { message.error('Some required fields are missing. Please check the incident report and try again.'); return }
    onSubmit(v)
  }

  const counted = (value: string, onChange: (s: string) => void, label: string) => (
    <Input.TextArea aria-label={label} autoSize={{ minRows: 1, maxRows: 4 }} maxLength={1000} showCount value={value} onChange={(e) => onChange(e.target.value)} style={{ marginBottom: 0 }} />
  )
  const grayBox = { background: '#f5f5f5', borderRadius: 8, padding: 24 }
  const cmd = (c: string) => { editor.current?.focus(); document.execCommand(c) }

  return (
    <div className="smx-page">
      <header>
        <PageTitle>{incident ? `Edit ${incident.no}` : 'Create Incident'}</PageTitle>
        <div>
          <Button onClick={onCancel}>Cancel</Button>
          <Button type="primary" onClick={submit}>{incident ? 'Save' : 'Create'}</Button>
        </div>
      </header>
      <PillTabs items={TABS.map((t) => ({ ...t, errors: counts[t.key] }))} active={active} onSelect={(k) => jump(k)} />

      <div className="smx-scroll" ref={scroller} onScroll={follow} onWheel={release}>
        <BarCard section="basic" title="Basic Information">
          <div className="smx-grid3">
            <Field label="Reported Date" required error={errors.reportedDate}>
              <DatePicker aria-label="Reported Date" style={{ width: '100%' }} format="DD MMM YYYY" status={st('reportedDate')} value={day(v.reportedDate)} onChange={(d) => set({ reportedDate: d?.format('YYYY-MM-DD') })} />
            </Field>
            <Field label="Reported Time" required error={errors.reportedTime}>
              <TimePicker aria-label="Reported Time" style={{ width: '100%' }} placeholder="Select time" format="h:mm A" use12Hours status={st('reportedTime')} value={time(v.reportedTime)} onChange={(d) => set({ reportedTime: d?.format('HH:mm') })} />
            </Field>
            <Field label="Reported By" required error={errors.reportedBy}>
              <Input aria-label="Reported By" status={st('reportedBy')} value={v.reportedBy} onChange={(e) => set({ reportedBy: e.target.value })} />
            </Field>
            <Field label="Incident Date" required error={errors.incidentDate}>
              <DatePicker aria-label="Incident Date" style={{ width: '100%' }} placeholder="Select date" format="DD MMM YYYY" status={st('incidentDate')} value={day(v.incidentDate)} disabledDate={(d) => d.isAfter(NOW, 'day')} onChange={(d) => { const date = d?.format('YYYY-MM-DD'); set({ incidentDate: date, timeline: v.timeline.map((t) => (t.date ? t : { ...t, date })) }) }} />
            </Field>
            <Field label="Liable Party" required error={errors.liableParty}>
              <Select aria-label="Liable Party" showSearch style={{ width: '100%' }} status={st('liableParty')} value={v.liableParty} onChange={(x) => set({ liableParty: x, ...(isStaff(x) ? {} : { perfValue: '' }) })} options={PARTY_OPTIONS} />
            </Field>
            <Field label="Other Parties Involved">
              <Select aria-label="Other Parties Involved" mode="multiple" maxTagCount="responsive" style={{ width: '100%' }} value={v.otherParties} onChange={(x) => set({ otherParties: x })} options={PARTY_OPTIONS} />
            </Field>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 12 }}>
            <Field label="Reason Provided to Customer" style={{ marginBottom: 22 }}>{counted(v.reason, (s) => set({ reason: s }), 'Reason Provided to Customer')}</Field>
            <Field label="Remarks" style={{ marginBottom: 22 }}>{counted(v.remarks, (s) => set({ remarks: s }), 'Remarks')}</Field>
          </div>

          <h3 className="smx-h3">Incident category &amp; offence type</h3>
          <div style={grayBox}>
            {v.categories.map((c, i) => (
              <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                <Field label="Incident Category" required error={errors[`category${i}`]} style={{ flex: '1 1 0' }}>
                  <Select aria-label="Incident Category" style={{ width: '100%' }} status={st(`category${i}`)} value={c.category} options={selectOptions(CATEGORIES)}
                    onChange={(x) => set({ categories: v.categories.map((y, j) => (j === i ? { category: x, offence: undefined } : y)) })} />
                </Field>
                <Field label="Offence Type" required error={errors[`offence${i}`]} style={{ flex: '2 1 0' }}>
                  <Select aria-label="Offence Type" style={{ width: '100%' }} disabled={!c.category} status={st(`offence${i}`)} value={c.offence} options={selectOptions(c.category ? OFFENCES[c.category] : [])}
                    onChange={(x) => set({ categories: v.categories.map((y, j) => (j === i ? { ...y, offence: x } : y)) })} />
                </Field>
                {v.categories.length > 1 && (
                  <Button type="text" aria-label="Remove category" icon={<DeleteOutlined />} style={{ marginTop: 32 }} onClick={() => set({ categories: v.categories.filter((_, j) => j !== i) })} />
                )}
              </div>
            ))}
            <Button block icon={<PlusOutlined />} style={{ marginTop: 7 }} onClick={() => set({ categories: [...v.categories, {}] })}>Add Incident Category</Button>
          </div>

          <h3 className="smx-h3">Related Schedule</h3>
          {v.schedule ? (
            <Table<Schedule> className="smx-inner" bordered size="small" pagination={false} rowKey="id" dataSource={[v.schedule]} scroll={{ x: 1000 }}
              columns={[START, CUSTOMER, TYPE, ROUTE, BUS, OWNER, VEHICLE, DRIVER, STATUS, { title: 'Action', render: () => <Button type="text" danger aria-label="Remove related schedule" icon={<DeleteOutlined />} onClick={() => set({ schedule: undefined })} /> }]} />
          ) : <Button disabled={!v.incidentDate} onClick={() => setPickSchedule(true)}>Select Related Schedule</Button>}
        </BarCard>

        <BarCard section="details" title="Incident Details">
          <h3 className="smx-h3">Environmental Conditions</h3>
          <div className="smx-grid3">
            <Field label="Weather"><Select aria-label="Weather" allowClear style={{ width: '100%' }} value={v.weather} onChange={(x) => set({ weather: x })} options={selectOptions(WEATHER)} /></Field>
            <Field label="Road Condition"><Select aria-label="Road Condition" allowClear style={{ width: '100%' }} value={v.road} onChange={(x) => set({ road: x })} options={selectOptions(ROAD)} /></Field>
            <Field label="Visibility"><Select aria-label="Visibility" allowClear style={{ width: '100%' }} value={v.visibility} onChange={(x) => set({ visibility: x })} options={selectOptions(VISIBILITY)} /></Field>
          </div>
          <h3 className="smx-h3">Incident Timeline</h3>
          <div style={grayBox}>
            {v.timeline.map((t, i) => {
              const tl = (p: Partial<IncFormValues['timeline'][number]>) => set({ timeline: v.timeline.map((y, j) => (j === i ? { ...y, ...p } : y)) })
              return (
                <div key={i} style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <HolderOutlined style={{ marginTop: 41, color: '#8c8c8c', width: 32 }} />
                  <Field label="Date" required error={errors[`tdate${i}`]} style={{ width: 155 }}>
                    <DatePicker aria-label="Timeline Date" placeholder="Select date" format="DD MMM YYYY" style={{ width: '100%' }} status={st(`tdate${i}`)} value={day(t.date)} onChange={(d) => tl({ date: d?.format('YYYY-MM-DD') })} />
                  </Field>
                  <Field label="Time" required error={errors[`ttime${i}`]} style={{ width: 155 }}>
                    <TimePicker aria-label="Timeline Time" placeholder="Select time" format="h:mm A" use12Hours style={{ width: '100%' }} status={st(`ttime${i}`)} value={time(t.time)} onChange={(d) => tl({ time: d?.format('HH:mm') })} />
                  </Field>
                  <Field label="Description" style={{ flex: 1, marginBottom: 22 }}>{counted(t.description, (s) => tl({ description: s }), 'Timeline Description')}</Field>
                  <Field label="Upload File">
                    <Upload maxCount={1} beforeUpload={(f) => { tl({ attachment: f.name }); return false }}><Button icon={<UploadOutlined />}>Upload</Button></Upload>
                  </Field>
                  {v.timeline.length > 1 && <Button type="text" aria-label="Remove timeline item" icon={<DeleteOutlined />} style={{ marginTop: 32 }} onClick={() => set({ timeline: v.timeline.filter((_, j) => j !== i) })} />}
                </div>
              )
            })}
            <Button block icon={<PlusOutlined />} style={{ marginTop: 13 }} onClick={() => set({ timeline: [...v.timeline, { date: v.incidentDate, description: '' }] })}>Add Timeline Item</Button>
          </div>

          <h3 className="smx-h3">Response and Follow-up Actions</h3>
          <div style={{ border: '1px solid #d9d9d9', borderRadius: 6 }}>
            <div style={{ display: 'flex', gap: 4, padding: 10, background: '#fafafa', borderBottom: '1px solid #f0f0f0', borderRadius: '6px 6px 0 0' }}>
              {[['bold', <BoldOutlined />], ['italic', <ItalicOutlined />], ['underline', <UnderlineOutlined />], ['insertUnorderedList', <UnorderedListOutlined />], ['createLink', <LinkOutlined />]].map(([c, icon]) => (
                <Button key={c as string} type="text" aria-label={c as string} icon={icon} onClick={() => (c === 'createLink' ? undefined : cmd(c as string))} />
              ))}
            </div>
            <div
              ref={editor} contentEditable role="textbox" aria-label="Response and Follow-up Actions" suppressContentEditableWarning
              onInput={(e) => set({ response: (e.target as HTMLDivElement).innerText.slice(0, 1000) })}
              style={{ minHeight: 160, padding: 12, outline: 'none' }}
            />
          </div>
          <div style={{ textAlign: 'right', color: 'rgba(0,0,0,0.45)', fontSize: 14, marginTop: 2 }}>{v.response.length} / 1000</div>

          <h3 className="smx-h3">Attachments</h3>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {v.attachments.map((a, i) => (
              <div key={i} style={{ width: 266, border: '1px solid #f0f0f0', borderRadius: 8, padding: '12px 12px 14px' }}>
                <Field label="Label" style={{ marginBottom: 16 }}>
                  <Input aria-label="Attachment Label" value={a.label} onChange={(e) => set({ attachments: v.attachments.map((y, j) => (j === i ? { ...y, label: e.target.value } : y)) })} />
                </Field>
                <Upload maxCount={1} beforeUpload={(f) => { if (f.size > 10 * 1024 * 1024) { message.error('File size exceeds 10MB'); return Upload.LIST_IGNORE } set({ attachments: v.attachments.map((y, j) => (j === i ? { ...y, file: f.name } : y)) }); return false }} style={{ display: 'block' }}>
                  <Button block icon={<UploadOutlined />} style={{ width: 242 }}>Upload</Button>
                </Upload>
                <div className="smx-hint" style={{ marginTop: 4 }}>Max size: 10MB</div>
              </div>
            ))}
            <button type="button" onClick={() => set({ attachments: [...v.attachments, { label: '' }] })}
              style={{ width: 266, minHeight: 158, border: '1px solid #f0f0f0', borderRadius: 8, background: '#fff', cursor: 'pointer', font: 'inherit', fontSize: 14 }}>
              <PlusOutlined style={{ marginRight: 8 }} />Add Attachment
            </button>
          </div>
        </BarCard>

        <BarCard section="penalties" title="Penalties" extra={<a className="smx-link-u">View Incident History of Liable Party</a>}>
          <div style={{ display: 'grid', gridTemplateColumns: '359px minmax(0, 1fr)', columnGap: 12 }}>
            <Field label="Penalty Amount">
              <Input aria-label="Penalty Amount" prefix="$" value={v.penaltyAmount} onChange={(e) => set({ penaltyAmount: e.target.value.replace(/[^\d.]/g, '') })} />
            </Field>
            <Field label="Final Action(s)" required error={errors.finalActions}>
              <Select aria-label="Final Action(s)" mode="multiple" style={{ width: '100%' }} status={st('finalActions')} value={v.finalActions} onChange={(x: string[]) => set({ finalActions: x.includes(PENDING) ? [PENDING] : x })} options={selectOptions(FINAL_ACTIONS).map((o) => ({ ...o, disabled: o.value !== PENDING && v.finalActions.includes(PENDING) }))} />
            </Field>
            <Field label="Performance Adjustment" style={{ marginBottom: 0 }}>
              <Space.Compact style={{ width: '100%' }}>
                <Select aria-label="Adjustment Type" disabled={!isStaff(v.liableParty)} style={{ width: 104 }} value={v.perfType} onChange={(x) => set({ perfType: x })} options={selectOptions(ADJUSTMENTS)} />
                <Input aria-label="Adjustment Value" disabled={!isStaff(v.liableParty)} value={v.perfValue} onChange={(e) => set({ perfValue: e.target.value.replace(/[^\d.]/g, '') })} />
                <Select aria-label="Adjustment Unit" disabled={!isStaff(v.liableParty)} style={{ width: 52 }} value={v.perfUnit} onChange={(x) => set({ perfUnit: x })} options={selectOptions(['$', '%'])} />
              </Space.Compact>
            </Field>
            <Field label="Penalty Remarks" style={{ marginBottom: 0 }}>{counted(v.penaltyRemarks, (s) => set({ penaltyRemarks: s }), 'Penalty Remarks')}</Field>
          </div>
        </BarCard>
      </div>

      <Modal open={pickSchedule} title="Select Related Schedule" width={1200} footer={<Button onClick={() => setPickSchedule(false)}>Cancel</Button>} onCancel={() => setPickSchedule(false)}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0, 1fr)) auto', gap: 12, alignItems: 'end', marginBottom: 16 }}>
          {SCHEDULE_FILTERS.map(([key, label, placeholder]) => (
            <div key={key}>
              <div style={{ marginBottom: 8 }}>{label}</div>
              <Select aria-label={label} allowClear showSearch placeholder={placeholder} style={{ width: '100%' }} value={filter[key]} onChange={(x) => setFilter({ ...filter, [key]: x })}
                options={selectOptions([...new Set(SCHEDULES.map((s) => s[key]))].filter((x) => x !== '-'))} />
            </div>
          ))}
          <Button type="primary" onClick={() => setFiltered(filter)}>Filter</Button>
        </div>
        <Table<Schedule> size="small" pagination={{ pageSize: 10 }} rowKey="id" columns={SCHEDULE_COLUMNS}
          dataSource={SCHEDULES.filter((s) => SCHEDULE_FILTERS.every(([key]) => !filtered[key] || s[key] === filtered[key]))}
          onRow={(s) => ({ onClick: () => { set({ schedule: s }); setPickSchedule(false) }, style: { cursor: 'pointer' } })} />
      </Modal>
    </div>
  )
}
