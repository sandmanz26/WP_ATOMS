// Create Event drawer (OPC-03 empty, OPC-04 required errors + toast, OPC-05 driver/vehicle row).
// Title, Start/End Date, Start/End Time, Full day, Event Type, then "Impacted Drivers and
// Vehicles" with Check for Clashes (enabled once a row exists) and Add Driver / Vehicle
// (disabled while the last row is empty).

import { useState } from 'react'
import { Button, Checkbox, DatePicker, Form, Input, Select, TimePicker } from 'antd'
import type { MessageInstance } from 'antd/es/message/interface'
import { DeleteOutlined, FileSearchOutlined, PlusOutlined } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import { DetailDrawer } from '../uat'
import { DRIVERS, EVENT_TYPES, VEHICLES, type EventTypeKey, type Impacted, type OpsEvent } from './opsCalendarData'

interface FormValues {
  title?: string
  startDate?: Dayjs
  endDate?: Dayjs
  startTime?: Dayjs
  endTime?: Dayjs
  fullDay?: boolean
  type?: EventTypeKey
}

export const MISSING_FIELDS_TOAST = 'Some required fields are missing. Please check the fields and try again.'

const DRIVER_OPTIONS = DRIVERS.map((d) => ({ value: d.id, label: `${d.name} (${d.staffNo})` }))
const VEHICLE_OPTIONS = VEHICLES.map((v) => ({ value: v.id, label: `${v.plate} (${v.model})` }))

export default function CreateEventDrawer({ open, events, message, onClose, onCreate }: {
  open: boolean
  /** From message.useMessage() in the module root (themed toasts, no static-API warning). */
  message: MessageInstance
  events: OpsEvent[]
  onClose: () => void
  onCreate: (e: OpsEvent) => void
}) {
  const [form] = Form.useForm<FormValues>()
  const [rows, setRows] = useState<Impacted[]>([])
  const fullDay = Form.useWatch('fullDay', form)

  const reset = () => { form.resetFields(); setRows([]) }
  const close = () => { reset(); onClose() }

  const lastFilled = rows.length === 0 || !!(rows[rows.length - 1].driverId || rows[rows.length - 1].vehicleId)
  const setRow = (i: number, p: Partial<Impacted>) => setRows((r) => r.map((x, j) => (j === i ? { ...x, ...p } : x)))

  const save = async () => {
    try {
      const v = await form.validateFields()
      const ev: OpsEvent = {
        id: `e-${Date.now()}`,
        title: v.title!.trim(),
        type: v.type!,
        startDate: v.startDate!.format('YYYY-MM-DD'),
        endDate: v.endDate && !v.endDate.isSame(v.startDate, 'day') ? v.endDate.format('YYYY-MM-DD') : undefined,
        fullDay: !!v.fullDay,
        startTime: v.fullDay ? undefined : v.startTime?.format('HH:mm'),
        endTime: v.fullDay ? undefined : v.endTime?.format('HH:mm'),
        impacted: rows.filter((r) => r.driverId || r.vehicleId),
      }
      onCreate(ev)
      reset()
    } catch {
      message.error(MISSING_FIELDS_TOAST)
    }
  }

  // Assumption: a clash is another event on an overlapping date that names the same driver or vehicle.
  const checkClashes = () => {
    const v = form.getFieldsValue()
    if (!v.startDate) { message.warning('Select a Start Date to check for clashes.'); return }
    const from = v.startDate.format('YYYY-MM-DD')
    const to = (v.endDate ?? v.startDate).format('YYYY-MM-DD')
    const picked = rows.filter((r) => r.driverId || r.vehicleId)
    const clashes = events.filter((e) => e.startDate <= to && (e.endDate ?? e.startDate) >= from &&
      e.impacted.some((i) => picked.some((p) => (p.driverId && p.driverId === i.driverId) || (p.vehicleId && p.vehicleId === i.vehicleId))))
    if (clashes.length) message.warning(`Clash found with: ${clashes.map((c) => c.title).join(', ')}`)
    else message.success('No clashes found.')
  }

  const requiredUnlessFullDay = (msg: string) => ({
    validator: (_: unknown, value?: Dayjs) =>
      form.getFieldValue('fullDay') || value ? Promise.resolve() : Promise.reject(new Error(msg)),
  })

  return (
    <DetailDrawer plain open={open} onClose={close} title="Create Event" extra={<Button type="primary" onClick={save}>Save</Button>}>
      <Form<FormValues> form={form} layout="vertical" requiredMark={false} className="opc-form" initialValues={{ fullDay: false }}>
        <Form.Item name="title" label="Title" rules={[{ required: true, whitespace: true, message: 'Event Title is required to save event' }]}>
          <Input />
        </Form.Item>

        <div className="opc-pair">
          <Form.Item name="startDate" label="Start Date" rules={[{ required: true, message: 'Start Date is required to save event' }]}>
            <DatePicker
              style={{ width: '100%' }} format="DD MMM YYYY" placeholder="Select date"
              onChange={(d) => { const end = form.getFieldValue('endDate') as Dayjs | undefined; if (d && end && end.isBefore(d, 'day')) form.setFieldValue('endDate', undefined) }}
            />
          </Form.Item>
          <Form.Item name="endDate" label="End Date">
            <DatePicker
              style={{ width: '100%' }} format="DD MMM YYYY" placeholder="Select date"
              disabledDate={(d) => { const s = form.getFieldValue('startDate') as Dayjs | undefined; return !!s && d.isBefore(s, 'day') }}
            />
          </Form.Item>
        </div>

        <div className="opc-pair">
          <Form.Item name="startTime" label="Start Time" dependencies={['fullDay']} rules={[requiredUnlessFullDay('Start Time is required when not full day')]}>
            <TimePicker style={{ width: '100%' }} format="HH:mm" placeholder="Select time" disabled={!!fullDay} />
          </Form.Item>
          <Form.Item name="endTime" label="End Time" dependencies={['fullDay']} rules={[requiredUnlessFullDay('End Time is required when not full day')]}>
            <TimePicker style={{ width: '100%' }} format="HH:mm" placeholder="Select time" disabled={!!fullDay} />
          </Form.Item>
        </div>

        <Form.Item name="fullDay" valuePropName="checked" className="opc-fullday">
          <Checkbox onChange={(e) => { if (e.target.checked) form.setFieldsValue({ startTime: undefined, endTime: undefined }) }}>Full day</Checkbox>
        </Form.Item>

        <Form.Item name="type" label="Event Type" rules={[{ required: true, message: 'Event Type is required to save event' }]}>
          <Select options={EVENT_TYPES.map((t) => ({ value: t.key, label: t.label }))} />
        </Form.Item>
      </Form>

      <div className="opc-impacted-head">
        <span className="opc-impacted-title">Impacted Drivers and Vehicles</span>
        <Button icon={<FileSearchOutlined />} style={{ paddingInline: 11 }} disabled={rows.length === 0} onClick={checkClashes}>Check for Clashes</Button>
      </div>
      <div className="opc-impacted-box">
        {rows.length > 0 && (
          <div className="opc-impacted-rows">
            <div className="opc-impacted-labels"><div>Driver</div><div>Vehicle</div></div>
            {rows.map((r, i) => (
              <div className="opc-impacted-row" key={i}>
                <Select
                  aria-label="Driver" showSearch optionFilterProp="label" allowClear options={DRIVER_OPTIONS}
                  value={r.driverId} onChange={(v) => setRow(i, { driverId: v })}
                />
                <Select
                  aria-label="Vehicle" showSearch optionFilterProp="label" allowClear options={VEHICLE_OPTIONS}
                  value={r.vehicleId} onChange={(v) => setRow(i, { vehicleId: v })}
                />
                <span className="opc-impacted-del">
                  <Button
                    type="text" danger size="small" aria-label="Remove driver / vehicle" icon={<DeleteOutlined />}
                    onClick={() => setRows((x) => x.filter((_, j) => j !== i))}
                  />
                </span>
              </div>
            ))}
          </div>
        )}
        <div className="opc-impacted-add">
          <Button icon={<PlusOutlined />} style={{ width: 190 }} disabled={!lastFilled} onClick={() => setRows((r) => [...r, {}])}>
            Add Driver / Vehicle
          </Button>
        </div>
      </div>
    </DetailDrawer>
  )
}

export const fmtDate = (d: string) => dayjs(d).format('DD MMM YYYY')
