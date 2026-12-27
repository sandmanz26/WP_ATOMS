// Inspection Checklist Details (INS-10..12) and Edit Inspection Checklist (INS-13..15).

import { useState, type ReactNode } from 'react'
import { Button, Input, Select, TimePicker, Upload } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import {
  CONDITION, OVERALL, VALIDITY, YES_NO, ago, customerName, fmtDate, fmtStamp, fmtTime,
  type Checklist, type Inspection, type LinkedSchedule,
} from './inspectionData'
import { Card, Field, InfoGrid, PageHead, ProgressTag, opts, type InfoItem } from './ui'

const d = (v?: string) => v || '-'

/** Basic Information + Schedule Detail cards (same on details and edit). */
function Header({ record, s }: { record: Inspection; s: LinkedSchedule }) {
  return (
    <>
      <Card title="Basic Information" section="basic">
        <InfoGrid cols={4} rows={[[
          { label: 'Inspection Progress', value: <ProgressTag progress={s.progress} /> },
          { label: 'Inspection Date', value: fmtDate(record.date) },
          { label: 'Inspector', value: record.inspector },
          { label: 'Remarks', value: record.remarks || '-' },
        ]]} />
      </Card>
      <Card title="Schedule Detail" section="schedule">
        <InfoGrid cols={4} rows={[
          [
            { label: 'Customer Code', value: customerName(record.customer) },
            { label: 'Route Type', value: s.routeType },
            { label: 'Route Code', value: s.routeCode },
            { label: 'Bus Label', value: s.busLabel },
          ],
          [
            { label: 'Start Time', value: fmtTime(s.startTime) },
            { label: 'Fleet Owner', value: d(s.fleetOwner) },
            { label: 'Vehicle', value: d(s.vehicle) },
            { label: 'Driver', value: d(s.driver) },
          ],
          [
            { label: 'First Point', value: s.firstPointFull },
            { label: 'Last Point', value: s.lastPointFull },
          ],
        ]} />
      </Card>
    </>
  )
}

function Section({ title, rows, last }: { title: string; rows: InfoItem[][]; last?: boolean }) {
  return (
    <div style={{ paddingBottom: last ? 0 : 24, borderBottom: last ? 'none' : '1px solid #f0f0f0', marginBottom: last ? 0 : 24 }}>
      <div className="insx-sub">{title}</div>
      <InfoGrid cols={3} rows={rows} />
    </div>
  )
}

export function ChecklistDetail({ record, s, onEdit }: { record: Inspection; s: LinkedSchedule; onEdit: () => void }) {
  const c = s.checklist
  return (
    <div className="insx">
      <PageHead title="Inspection Checklist Details" right={<Button type="primary" onClick={onEdit}>Edit</Button>} />
      <Header record={record} s={s} />
      <Card title="Checklist" section="checklist">
        <Section title="Trip" rows={[[
          { label: 'Arrival Time', value: fmtTime(c.arrivalTime) }, { label: 'Departure Time', value: fmtTime(c.departureTime) }, { label: 'Pax Boarded', value: d(c.paxBoarded) },
        ]]} />
        <Section title="Vehicle and Assignment Verification" rows={[
          [{ label: 'Logo Match', value: d(c.logoMatch) }, { label: 'Logo', value: d(c.logo) }, { label: 'License Plate Match', value: d(c.licensePlateMatch) }],
          [{ label: 'Driver Match', value: d(c.driverMatch) }, { label: 'Bus Capacity Match', value: d(c.busCapacityMatch) }, { label: 'Odometer Reading', value: d(c.odometer) }],
        ]} />
        <Section title="Safety and Compliance" rows={[
          [{ label: 'Seat Belt Check', value: d(c.seatBelt) }, { label: 'Cleaning Tools/Kits', value: d(c.cleaningTools) }, { label: 'Breakdown Triangle', value: d(c.breakdownTriangle) }],
          [{ label: 'First Aid Kit', value: d(c.firstAidKit) }, { label: 'Fire Extinguisher', value: d(c.fireExtinguisher) }, { label: 'Driver Attire', value: d(c.driverAttire) }],
        ]} />
        <Section title="Comfort" rows={[
          [{ label: 'Aircon', value: d(c.aircon) }, { label: 'Seats', value: d(c.seats) }, { label: 'Curtains', value: d(c.curtains) }],
          [{ label: 'Cleanliness', value: d(c.cleanliness) }, { label: 'Bus Exterior', value: d(c.busExterior) }],
        ]} />
        <Section last title="Overall Bus Condition" rows={[[
          { label: 'Overall Bus Condition', value: d(c.overallCondition) }, { label: 'Photo Attachments', value: d(c.photos) }, { label: 'Additional Remarks', value: d(c.additionalRemarks) },
        ]]} />
      </Card>
      <Card title="Additional Information" section="additional">
        <InfoGrid cols={4} rows={[[
          { label: 'Last Updated On', value: <>{fmtStamp(record.updated.on)}<div className="insx-ago">{ago(record.updated.on)}</div></> },
          { label: 'Last Updated By', value: record.updated.by },
          { label: 'Created On', value: <>{fmtStamp(record.created.on)}<div className="insx-ago">{ago(record.created.on)}</div></> },
          { label: 'Created By', value: record.created.by },
        ]]} />
      </Card>
    </div>
  )
}

type Key = keyof Checklist
const REQUIRED: Partial<Record<Key, string>> = {
  arrivalTime: 'Select arrival time',
  departureTime: 'Select departure time',
  logoMatch: 'Select logo match',
  licensePlateMatch: 'Select license plate match',
  driverMatch: 'Select driver match',
  busCapacityMatch: 'Select bus capacity match',
  odometer: 'Enter odometer reading in KM',
  seatBelt: 'Select seat belt check',
  firstAidKit: 'Select first aid kit status',
  fireExtinguisher: 'Select fire extinguisher status',
}

export function ChecklistEdit({ record, s, onSave, toastError }: {
  record: Inspection; s: LinkedSchedule; onSave: (c: Checklist) => void; toastError: (t: string) => void
}) {
  const [v, setV] = useState<Checklist>(s.checklist)
  const [errors, setErrors] = useState<Partial<Record<Key, string>>>({})
  const set = (k: Key, val: string | undefined) => { setV((x) => ({ ...x, [k]: val || undefined })); setErrors((e) => ({ ...e, [k]: undefined })) }

  const field = (k: Key, label: string, control: ReactNode, help?: ReactNode) => (
    <Field label={label} required={k in REQUIRED} error={errors[k]} help={help}>{control}</Field>
  )
  const sel = (k: Key, label: string, options: string[]) => field(k, label, (
    <Select style={{ width: '100%' }} aria-label={label} allowClear value={v[k]} status={errors[k] ? 'error' : undefined} onChange={(x) => set(k, x)} options={opts(options)} />
  ))
  const time = (k: Key, label: string) => field(k, label, (
    <TimePicker
      style={{ width: '100%' }} use12Hours format="h:mm A" placeholder="Select time" aria-label={label} status={errors[k] ? 'error' : undefined}
      value={v[k] ? dayjs(`2000-01-01T${v[k]}`) : null} onChange={(t) => set(k, t ? t.format('HH:mm') : undefined)}
    />
  ))
  const text = (k: Key, label: string, placeholder: string) => field(k, label, (
    <Input aria-label={label} placeholder={placeholder} status={errors[k] ? 'error' : undefined} value={v[k] ?? ''} onChange={(e) => set(k, e.target.value.replace(k === 'additionalRemarks' ? /^$/ : /\D/g, ''))} />
  ))
  const upload = (k: Key, label: string) => field(k, label, (
    <Upload
      accept=".png,.jpg,.jpeg" maxCount={1} beforeUpload={(f) => { set(k, f.name); return false }} onRemove={() => set(k, undefined)}
      fileList={v[k] ? [{ uid: k, name: v[k]!, status: 'done' }] : []}
    >
      <Button icon={<UploadOutlined />}>Upload</Button>
    </Upload>
  ), <div className="insx-hint">Maximum image file size: 2MB<br />Accepted file types: .png, .jpg, .jpeg</div>)

  const save = () => {
    const e: Partial<Record<Key, string>> = {}
    ;(Object.keys(REQUIRED) as Key[]).forEach((k) => { if (!v[k]) e[k] = REQUIRED[k] })
    setErrors(e)
    if (Object.keys(e).length) { toastError('Some required fields are missing. Please check the inspection schedule and try again'); return }
    onSave(v)
  }

  const block = (title: string, children: ReactNode, last?: boolean) => (
    <div style={{ borderBottom: last ? 'none' : '1px solid #f0f0f0', marginBottom: last ? 0 : 24, paddingBottom: last ? 0 : 8 }}>
      <h3 className="insx-card-title">{title}</h3>
      <div className="insx-fields">{children}</div>
    </div>
  )

  return (
    <div className="insx">
      <PageHead title="Edit Inspection Checklist" right={<Button type="primary" onClick={save}>Save</Button>} />
      <Header record={record} s={s} />
      <Card section="edit">
        {block('Trip', <>
          {time('arrivalTime', 'Arrival Time')}
          {time('departureTime', 'Departure Time')}
          {text('paxBoarded', 'Pax Boarded', 'Enter number of passengers')}
        </>)}
        {block('Vehicle & Assignment Verification', <>
          {sel('logoMatch', 'Logo Match', YES_NO)}
          {upload('logo', 'Logo Image')}
          {sel('licensePlateMatch', 'License Plate Match', YES_NO)}
          {sel('driverMatch', 'Driver Match', YES_NO)}
          {sel('busCapacityMatch', 'Bus Capacity Match', YES_NO)}
          {text('odometer', 'Odometer Reading (KM)', 'Enter reading in KM')}
        </>)}
        {block('Safety & Compliance', <>
          {sel('seatBelt', 'Seat Belt Check', YES_NO)}
          {sel('cleaningTools', 'Cleaning Tools/Kits', YES_NO)}
          {sel('breakdownTriangle', 'Breakdown Triangle', YES_NO)}
          {sel('firstAidKit', 'First Aid Kit', VALIDITY)}
          {sel('fireExtinguisher', 'Fire Extinguisher', VALIDITY)}
          {sel('driverAttire', 'Driver Attire', YES_NO)}
        </>)}
        {block('Comfort', <>
          {sel('aircon', 'Aircon', CONDITION)}
          {sel('seats', 'Seats', CONDITION)}
          {sel('curtains', 'Curtains', CONDITION)}
          {sel('cleanliness', 'Cleanliness', CONDITION)}
          {sel('busExterior', 'Bus Exterior', CONDITION)}
        </>)}
        {block('Overall Bus Condition', <>
          {sel('overallCondition', 'Overall Bus Condition', OVERALL)}
          {upload('photos', 'Photo Attachments')}
          {text('additionalRemarks', 'Additional Remarks', 'Enter remarks')}
        </>, true)}
      </Card>
    </div>
  )
}
