// Create / Edit Service & Maintenance (SM-CRT-01..04, SM-EDT-01/02).
// Save as Draft needs vehicle, driver and job type; Send for Review also needs end date,
// end time and at least one checklist item. Each tab shows how many errors it holds.

import { useEffect, useMemo, useState } from 'react'
import { App, Button, Checkbox, DatePicker, Empty, Input, Modal, Select, TimePicker, Tooltip, Upload } from 'antd'
import { HourglassOutlined, PlusOutlined, QuestionCircleOutlined, UploadOutlined } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import { BarCard, Field, PageTitle, PillTabs, selectOptions } from './ui'
import { ChecklistCard, TyreCard, subHeading, useSections } from './SmParts'
import { CHECKLIST, CHECKLIST_ITEMS, DRIVERS, JOB_TYPES, LOCATIONS, NOW, TYRES, VEHICLES, type SmRecord } from './smData'
import { smTitle } from './SmDetailPage'

export type SmSubmit = 'draft' | 'review'
export interface SmFormInitial { attempt?: SmSubmit; vehicleSearch?: string }

export interface SmFormValues {
  vehicle?: string; driver?: string; jobType?: string; startDate: string; startTime: string; location: string
  endDate?: string; endTime?: string; remarks: string; attachment?: string; checklist: Record<string, string[]>
}

const TABS = [
  { key: 'basic', label: 'Basic Information' },
  { key: 'preventive', label: 'Preventive & Inspection' },
  { key: 'damage', label: 'Damage & Replacement' },
]

function validate(v: SmFormValues, kind: SmSubmit) {
  const e: Record<string, string> = {}
  if (!v.vehicle) e.vehicle = 'Please select a vehicle'
  if (!v.driver) e.driver = 'Please select a driver'
  if (!v.jobType) e.jobType = 'Please select a job type'
  if (kind === 'review') {
    if (!v.endDate) e.endDate = 'End date is required when sending for review'
    if (!v.endTime) e.endTime = 'End time is required when sending for review'
    if (!Object.values(v.checklist).some((l) => l.length)) e.checklist = 'Please select at least one checklist item before sending for review'
  }
  return e
}

export default function SmFormPage({ record, onCancel, onSubmit, initial }: {
  /** Absent when creating. */
  record?: SmRecord
  onCancel: () => void
  onSubmit: (values: SmFormValues, kind: SmSubmit) => void
  initial?: SmFormInitial
}) {
  const { message } = App.useApp()
  const [v, setV] = useState<SmFormValues>(() => record ? {
    vehicle: record.vehicle, driver: record.driver, jobType: record.jobType, startDate: record.startDate, startTime: record.startTime,
    location: record.location, endDate: record.endDate, endTime: record.endTime, remarks: record.remarks, attachment: record.attachment,
    checklist: record.checklist,
  } : {
    startDate: dayjs(NOW).format('YYYY-MM-DD'), startTime: dayjs(NOW).subtract(1, 'minute').format('HH:mm'), location: 'Workshop', remarks: '', checklist: {},
  })
  const [attempt, setAttempt] = useState<SmSubmit | undefined>(initial?.attempt)
  const [vehicleSearch, setVehicleSearch] = useState(initial?.vehicleSearch ?? '')
  const [vehicleOpen, setVehicleOpen] = useState(!!initial?.vehicleSearch)
  const [editing, setEditing] = useState<string | null>(null)
  const [picked, setPicked] = useState<string[]>([])
  const [damage, setDamage] = useState<string[]>([])
  const [replacement, setReplacement] = useState<string[]>([])
  const { active, scroller, jump, follow, release } = useSections(TABS.map((t) => t.key))

  const errors = useMemo(() => (attempt ? validate(v, attempt) : {}), [v, attempt])
  const counts = { basic: Object.keys(errors).filter((k) => k !== 'checklist').length, preventive: errors.checklist ? 1 : 0, damage: 0 }
  const set = (p: Partial<SmFormValues>) => setV((x) => ({ ...x, ...p }))

  const submit = (kind: SmSubmit) => {
    setAttempt(kind)
    if (Object.keys(validate(v, kind)).length) {
      message.error(kind === 'draft'
        ? 'Some required fields are missing. Please complete the form before saving as draft.'
        : 'Some required fields are missing. Please check the form and try again.')
      return
    }
    onSubmit(v, kind)
  }

  // Story states open with the errors already shown, as after the click.
  useEffect(() => { if (initial?.attempt) setAttempt(initial.attempt) }, [initial?.attempt])

  const day = (iso?: string) => (iso ? dayjs(iso) : null)
  const time = (hhmm?: string) => (hhmm ? dayjs(`2000-01-01T${hhmm}`) : null)
  const help = <Tooltip title="Required when sending for review"><QuestionCircleOutlined style={{ color: '#8c8c8c', fontSize: 14 }} /></Tooltip>
  const status = (k: string) => (errors[k] ? 'error' as const : undefined)

  const vehicle = (
    <Field label="Vehicle" required error={vehicleOpen ? undefined : errors.vehicle}>
      <Select
        aria-label="Vehicle" showSearch allowClear style={{ width: '100%' }} status={status('vehicle')} value={v.vehicle}
        options={selectOptions(VEHICLES)} onChange={(x) => set({ vehicle: x })}
        autoFocus={!!initial?.vehicleSearch} searchValue={vehicleSearch} onSearch={setVehicleSearch} open={vehicleOpen} onOpenChange={setVehicleOpen}
        notFoundContent={<Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No data" />}
      />
    </Field>
  )
  const driver = (
    <Field label="Driver" required error={errors.driver}>
      <Select aria-label="Driver" showSearch style={{ width: '100%' }} status={status('driver')} value={v.driver} options={selectOptions(DRIVERS)} onChange={(x) => set({ driver: x })} />
    </Field>
  )
  const jobType = (
    <Field label="Job Type" required error={errors.jobType}>
      <Select aria-label="Job Type" style={{ width: '100%' }} status={status('jobType')} value={v.jobType} options={selectOptions(JOB_TYPES)} onChange={(x) => set({ jobType: x })} />
    </Field>
  )
  const startDate = (
    <Field label="Start Date" required>
      <DatePicker aria-label="Start Date" style={{ width: '100%' }} format="DD MMM YYYY" disabled={!!record} allowClear={false} value={day(v.startDate)} onChange={(d: Dayjs) => d && set({ startDate: d.format('YYYY-MM-DD') })} />
    </Field>
  )
  const startTime = (
    <Field label="Start Time" required>
      <TimePicker aria-label="Start Time" style={{ width: '100%' }} format="h:mm A" use12Hours suffixIcon={<HourglassOutlined />} disabled={!!record} allowClear={false} value={time(v.startTime)} onChange={(d) => d && set({ startTime: d.format('HH:mm') })} />
    </Field>
  )
  const location = (
    <Field label="Location" required>
      <Select aria-label="Location" style={{ width: '100%' }} value={v.location} options={selectOptions(LOCATIONS)} onChange={(x) => set({ location: x })} />
    </Field>
  )
  const endDate = (
    <Field label="End Date" help={help} error={errors.endDate}>
      <DatePicker aria-label="End Date" style={{ width: '100%' }} placeholder="" format="DD MMM YYYY" status={status('endDate')} value={day(v.endDate)} onChange={(d) => set({ endDate: d ? d.format('YYYY-MM-DD') : undefined })} />
    </Field>
  )
  const endTime = (
    <Field label="End Time" help={help} error={errors.endTime}>
      <TimePicker aria-label="End Time" style={{ width: '100%' }} placeholder="" format="h:mm A" use12Hours suffixIcon={<HourglassOutlined />} status={status('endTime')} value={time(v.endTime)} onChange={(d) => set({ endTime: d ? d.format('HH:mm') : undefined })} />
    </Field>
  )
  const remark = (
    <Field label="Remark">
      <Input aria-label="Remark" value={v.remarks} onChange={(e) => set({ remarks: e.target.value })} />
    </Field>
  )
  const attachment = (
    <Field label="Attachment" style={{ gridColumn: '1 / span 1' }}>
      <Upload
        accept=".jpg,.jpeg,.png" maxCount={1}
        beforeUpload={(f) => { if (f.size > 2 * 1024 * 1024) { message.error('File size exceeds 2MB'); return Upload.LIST_IGNORE } set({ attachment: f.name }); return false }}
        onRemove={() => set({ attachment: undefined })}
      >
        <Button icon={<UploadOutlined />}>Upload</Button>
      </Upload>
      <div className="smx-hint" style={{ marginTop: 4 }}>Maximum file size: 2MB</div>
      <div className="smx-hint">Accepted file formats: .jpg,.jpeg,.png</div>
    </Field>
  )

  const addRow = (label: string, rows: string[], setRows: (r: string[]) => void) => (
    <>
      {rows.map((x, i) => <Input key={i} style={{ marginBottom: 8 }} placeholder={`${label} description`} value={x} onChange={(e) => setRows(rows.map((y, j) => (j === i ? e.target.value : y)))} />)}
      <Button type="dashed" block icon={<PlusOutlined />} onClick={() => setRows([...rows, ''])}>Add {label}</Button>
    </>
  )

  return (
    <div className="smx-page">
      <header>
        <PageTitle>{record ? `Edit ${smTitle(record)}` : 'Create Service and Maintenance'}</PageTitle>
        <div>
          <Button onClick={onCancel}>Cancel</Button>
          <Button onClick={() => submit('draft')}>Save as Draft</Button>
          <Button type="primary" onClick={() => submit('review')}>Send for Review</Button>
        </div>
      </header>
      <PillTabs items={TABS.map((t) => ({ ...t, errors: counts[t.key as keyof typeof counts] }))} active={active} onSelect={(k) => jump(k)} />

      <div className="smx-scroll" ref={scroller} onScroll={follow} onWheel={release}>
        <BarCard section="basic" title="Basic Information">
          {record ? (
            <div className="smx-grid3">
              <Field label="S/No."><Input aria-label="S/No." disabled value={record.sno} /></Field>
              {vehicle}{driver}{jobType}{startDate}{startTime}{location}{endDate}{endTime}{remark}{attachment}
            </div>
          ) : (
            <div className="smx-grid3">{vehicle}{driver}{jobType}{startDate}{startTime}{location}{endDate}{endTime}{remark}{attachment}</div>
          )}
        </BarCard>

        <BarCard section="preventive" title="Preventive & Inspection">
          {subHeading('Preventive Maintenance Checklist')}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 12 }}>
            {CHECKLIST.map((c) => (
              <ChecklistCard key={c} name={c} count={v.checklist[c]?.length ?? 0} mode="edit" onClick={() => { setEditing(c); setPicked(v.checklist[c] ?? []) }} />
            ))}
          </div>
          {subHeading('Tyre Check')}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
            {TYRES.map((t) => (
              <TyreCard key={t} name={t}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <Input aria-label={`${t} tread depth`} placeholder="Tread Depth (mm)" />
                  <Select aria-label={`${t} condition`} placeholder="Condition" options={selectOptions(['Good', 'Worn', 'Replace'])} />
                </div>
              </TyreCard>
            ))}
          </div>
        </BarCard>

        <BarCard section="damage" title="Damage & Replacement">
          {subHeading('Damage')}
          {addRow('Damage', damage, setDamage)}
          {subHeading('Replacement')}
          {addRow('Replacement', replacement, setReplacement)}
        </BarCard>
      </div>

      <Modal
        open={!!editing} title={editing} okText="Save" width={420}
        onCancel={() => setEditing(null)}
        onOk={() => { if (editing) set({ checklist: { ...v.checklist, [editing]: picked } }); setEditing(null) }}
      >
        <Checkbox.Group value={picked} onChange={(x) => setPicked(x as string[])} style={{ display: 'grid', gap: 8 }} options={CHECKLIST_ITEMS} />
      </Modal>
    </div>
  )
}
