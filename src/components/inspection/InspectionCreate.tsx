// Create Inspection (INS-02..07): Basic Information + Linked Schedule filter.

import { useMemo, useState } from 'react'
import { Button, DatePicker, Input, Select, Tag, TimePicker } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import type { ColumnsType } from 'antd/es/table'
import type { Dayjs } from 'dayjs'
import { CUSTOMERS, INHOUSE_FLEET, INSPECTORS, SCHEDULES, SUBCON_FLEET, fmtTime, uniq, type Schedule } from './inspectionData'
import { Card, Field, PageHead, opts } from './ui'

export interface CreateValues {
  date: string; time: string; inspector: string; remarks: string; customer: string; schedules: Schedule[]
}

type Errors = Partial<Record<'date' | 'time' | 'inspector' | 'customer', string>>
const MSG = {
  date: 'Inspection date is required to save inspection schedule',
  time: 'Inspection time is required to save inspection schedule',
  inspector: 'Assigned inspector is required to save inspection schedule',
  customer: 'Customer code is required to save inspection schedule',
}

interface Link { customer?: string; routeType?: string; routeCode?: string; fleetOwner?: string; vehicle?: string; driver?: string }

export default function InspectionCreate({ onCancel, onCreate, toastError }: {
  onCancel: () => void; onCreate: (v: CreateValues) => void; toastError: (text: string) => void
}) {
  const [date, setDate] = useState<Dayjs | null>(null)
  const [time, setTime] = useState<Dayjs | null>(null)
  const [inspector, setInspector] = useState<string>()
  const [remarks, setRemarks] = useState('')
  const [link, setLink] = useState<Link>({})
  const [errors, setErrors] = useState<Errors>({})
  const [result, setResult] = useState<Schedule[] | null>(null)
  const [picked, setPicked] = useState<string[]>([])

  const clear = (k: keyof Errors) => setErrors((e) => ({ ...e, [k]: undefined }))
  const pool = useMemo(() => SCHEDULES.filter((s) => !link.customer || s.customer === link.customer), [link.customer])
  const setL = (p: Partial<Link>) => setLink((l) => ({ ...l, ...p }))

  const filter = () => {
    if (!date || !link.customer) {
      toastError('The request contains invalid parameters. Please review and correct them.')
      setResult([])
      return
    }
    const m = (v: string | undefined, f?: string) => !f || v === f
    setResult(pool.filter((s) => m(s.routeType, link.routeType) && m(s.routeCode, link.routeCode) && m(s.fleetOwner, link.fleetOwner) && m(s.vehicle, link.vehicle) && m(s.driver, link.driver)))
    setPicked([])
  }

  const create = () => {
    const e: Errors = {
      date: date ? undefined : MSG.date, time: time ? undefined : MSG.time,
      inspector: inspector ? undefined : MSG.inspector, customer: link.customer ? undefined : MSG.customer,
    }
    setErrors(e)
    if (Object.values(e).some(Boolean)) {
      toastError('Some required fields are missing. Please check the inspection schedule and try again.')
      return
    }
    onCreate({
      date: date!.format('YYYY-MM-DD'), time: time!.format('HH:mm'), inspector: inspector!, remarks, customer: link.customer!,
      schedules: (result ?? []).filter((s) => picked.includes(s.id)),
    })
  }

  const fleetOptions = [
    ...INHOUSE_FLEET.map((f) => ({ value: f, label: f })),
    {
      label: 'Sub Contractor', title: 'Sub Contractor',
      options: SUBCON_FLEET.map((f) => ({
        value: f,
        label: <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>{f}<Tag color="success" style={{ margin: 0, fontSize: 12 }}>Active</Tag></span>,
      })),
    },
  ]
  const err = (k: keyof Errors) => (errors[k] ? 'error' as const : undefined)
  const pickCols: ColumnsType<Schedule> = [
    { title: 'Route Code', dataIndex: 'routeCode' },
    { title: 'Route Type', dataIndex: 'routeType' },
    { title: 'Fleet Owner', render: (_, s) => s.fleetOwner ?? '-' },
    { title: 'Vehicle', render: (_, s) => s.vehicle ?? '-' },
    { title: 'Driver', render: (_, s) => s.driver ?? '-' },
    { title: 'Start Time', render: (_, s) => fmtTime(s.startTime) },
    { title: 'Bus Label', dataIndex: 'busLabel' },
  ]

  return (
    <div className="insx">
      <PageHead
        title="Create Inspection"
        right={<><Button onClick={onCancel}>Cancel</Button><Button type="primary" onClick={create}>Create</Button></>}
      />
      <Card title="Basic Information" section="basic">
        <div className="insx-fields">
          <Field label="Inspection Date" required error={errors.date}>
            <DatePicker style={{ width: '100%' }} placeholder="Select date" format="DD MMM YYYY" status={err('date')} value={date} onChange={(v) => { setDate(v); clear('date') }} />
          </Field>
          <Field label="Inspection Time" required error={errors.time}>
            <TimePicker style={{ width: '100%' }} placeholder="Select time" use12Hours format="h:mm A" status={err('time')} value={time} onChange={(v) => { setTime(v); clear('time') }} />
          </Field>
          <Field label="Assigned Inspector" required error={errors.inspector}>
            <Select
              style={{ width: '100%' }} showSearch placeholder="Select an inspector" status={err('inspector')} aria-label="Assigned Inspector"
              value={inspector} onChange={(v) => { setInspector(v); clear('inspector') }} options={opts(INSPECTORS)}
            />
          </Field>
        </div>
        <Field label="Remarks">
          <Input showCount maxLength={120} value={remarks} onChange={(e) => setRemarks(e.target.value)} aria-label="Remarks" />
        </Field>
      </Card>

      <Card title="Linked Schedule" section="linked">
        <div className="insx-fields">
          <Field label="Customer Code" required error={errors.customer}>
            <Select
              style={{ width: '100%' }} showSearch status={err('customer')} aria-label="Customer Code" value={link.customer}
              onChange={(v) => { setLink({ customer: v }); clear('customer') }} options={CUSTOMERS.map((c) => ({ value: c.code, label: c.code }))}
            />
          </Field>
          <Field label="Route Type">
            <Select style={{ width: '100%' }} showSearch allowClear aria-label="Route Type" value={link.routeType} onChange={(v) => setL({ routeType: v })} options={opts(uniq(pool.map((s) => s.routeType)))} />
          </Field>
          <Field label="Route Code">
            <Select style={{ width: '100%' }} showSearch allowClear aria-label="Route Code" value={link.routeCode} onChange={(v) => setL({ routeCode: v })} options={opts(uniq(pool.map((s) => s.routeCode)))} />
          </Field>
          <Field label="Fleet Owner">
            <Select style={{ width: '100%' }} showSearch allowClear aria-label="Fleet Owner" value={link.fleetOwner} onChange={(v) => setL({ fleetOwner: v })} options={fleetOptions} optionFilterProp="value" />
          </Field>
          <Field label="Vehicle">
            <Select style={{ width: '100%' }} showSearch allowClear aria-label="Vehicle" value={link.vehicle} onChange={(v) => setL({ vehicle: v })} options={opts(uniq(pool.map((s) => s.vehicle)))} />
          </Field>
          <Field label="Driver">
            <Select style={{ width: '100%' }} showSearch allowClear aria-label="Driver" value={link.driver} onChange={(v) => setL({ driver: v })} options={opts(uniq(pool.map((s) => s.driver)))} />
          </Field>
        </div>
        {result === null ? (
          <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
            <Button type="primary" onClick={filter}>Filter Schedule</Button>
          </div>
        ) : (
          <>
            <Button type="link" style={{ padding: 0, height: 22, fontSize: 13 }} onClick={() => { setResult(null); setPicked([]); setLink((l) => ({ customer: l.customer })) }}>
              Reset All Filters
            </Button>
            {result.length ? (
              <Table<Schedule>
                className="insx-inner pick" style={{ marginTop: 16 }} rowKey="id" size="small" pagination={false} columns={pickCols} dataSource={result}
                rowSelection={{ selectedRowKeys: picked, onChange: (k) => setPicked(k as string[]) }}
              />
            ) : (
              <div style={{ textAlign: 'center', fontSize: 14, lineHeight: '22px', color: '#3a3c3b', margin: '22px 0 4px' }}>
                No active schedules found for the Inspection date and filters.
              </div>
            )}
          </>
        )}
      </Card>
    </div>
  )
}
