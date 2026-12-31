// "Add Trip" drawer of the create / edit form (QUO-16 empty, QUO-17 errors,
// QUO-18 trip types, QUO-19 One-day, QUO-20 time picker, QUO-21 complete).

import { useEffect, useState } from 'react'
import { Button, Checkbox, DatePicker, Drawer, Form, Input, Popover, Select, TimePicker } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import { TRIP_TYPES, fmtDate, type QuoTrip, type TripType } from './quotationData'

const ROUTES = ['R-101 Jurong East - Raffles Place', 'R-204 Tampines - Changi Business Park', 'R-310 Woodlands - One-north']
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export interface TripValues {
  tripType?: TripType
  capacity?: string
  startDate?: Dayjs
  endDate?: Dayjs
  time?: [Dayjs, Dayjs]
  description?: string
  customerRequest?: string
}

export interface TripDrawerInitial {
  values?: TripValues
  /** Run validation on open (QUO-17 state). */
  validate?: boolean
  open?: 'tripType' | 'time'
}

export default function AddTripDrawer({ open, contractStart, initial, onCancel, onSubmit }: {
  open: boolean
  /** Read when the drawer opens: the trip starts on the contract start date by default. */
  contractStart: () => Dayjs | undefined
  initial?: TripDrawerInitial
  onCancel: () => void
  onSubmit: (trip: QuoTrip) => void
}) {
  const [form] = Form.useForm<TripValues>()
  const tripType = Form.useWatch('tripType', form)
  const startDate = Form.useWatch('startDate', form)
  const time = Form.useWatch('time', form)
  const [typeOpen, setTypeOpen] = useState(initial?.open === 'tripType')
  const [timeOpen, setTimeOpen] = useState(initial?.open === 'time')
  const [days, setDays] = useState<string[]>([])
  const [route, setRoute] = useState<string | undefined>()

  useEffect(() => {
    if (!open) return
    setDays([])
    setRoute(undefined)
    // The form mounts with the drawer's content, a moment after `open` turns on.
    const t = setTimeout(() => {
      form.resetFields()
      form.setFieldsValue({ startDate: contractStart(), ...initial?.values })
      if (initial?.validate) form.validateFields().catch(() => undefined)
    }, 30)
    return () => clearTimeout(t)
  }, [open]) // eslint-disable-line react-hooks/exhaustive-deps

  // One-day trips end on their start date.
  useEffect(() => {
    if (tripType === 'One-day') form.setFieldValue('endDate', startDate)
  }, [tripType, startDate, form])

  const oneDay = tripType === 'One-day'

  const submit = async () => {
    const v = await form.validateFields().catch(() => null)
    if (!v || !v.tripType || !v.time || !v.startDate) return
    onSubmit({
      id: `trip-${Date.now()}`,
      tripType: v.tripType,
      capacity: Number(v.capacity),
      startDate: v.startDate.format('YYYY-MM-DD'),
      endDate: v.endDate?.format('YYYY-MM-DD'),
      startTime: v.time[0].format('HH:mm'),
      endTime: v.time[1].format('HH:mm'),
      activeDays: oneDay || !days.length || days.length === 7 ? 'Every 1 day' : `Every ${days.join(', ')}`,
      linkedRoute: route,
      description: v.description!.trim(),
      customerRequest: v.customerRequest?.trim() || undefined,
    })
  }

  return (
    <Drawer
      open={open}
      onClose={onCancel}
      width={680}
      title="Add Trip"
      destroyOnHidden
      styles={{ header: { padding: '15px 24px' }, body: { padding: '24px 24px' } }}
      extra={(
        <div style={{ display: 'flex', gap: 8 }}>
          <Button onClick={onCancel}>Cancel</Button>
          <Button type="primary" onClick={submit}>Submit</Button>
        </div>
      )}
    >
      <Form form={form} layout="vertical" requiredMark className="quo-form" style={{ marginTop: 0 }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 16 }}>
          <Form.Item name="tripType" label="Trip Type" rules={[{ required: true, message: 'Please select a trip type.' }]}>
            <Select open={typeOpen} onOpenChange={setTypeOpen} options={TRIP_TYPES.map((t) => ({ value: t, label: t }))} />
          </Form.Item>
          <Form.Item
            name="capacity" label="Capacity"
            rules={[{ required: true, whitespace: true, message: 'Please enter the capacity.' }, { pattern: /^\d+$/, message: 'Please enter a whole number.' }]}
          >
            <Input inputMode="numeric" />
          </Form.Item>
          <Form.Item name="startDate" label="Start Date" rules={[{ required: true, message: 'Please select a start date.' }]}>
            <DatePicker format="DD MMM YYYY" placeholder="" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="endDate" label="End Date" rules={[{ required: oneDay, message: 'Please select an end date.' }]}>
            <DatePicker format="DD MMM YYYY" placeholder="" style={{ width: '100%' }} disabled={oneDay} disabledDate={(d) => !!startDate && d.isBefore(startDate, 'day')} />
          </Form.Item>
          <Form.Item name="time" label="Time" rules={[{ required: true, message: 'Please select a start time.' }]}>
            <TimePicker.RangePicker
              use12Hours format="h:mm A" needConfirm={false} placeholder={['Start time', 'End time']} style={{ width: '100%' }}
              open={timeOpen} onOpenChange={setTimeOpen}
              renderExtraFooter={() => (
                <a onClick={() => { const now = dayjs(); form.setFieldValue('time', [now, form.getFieldValue('time')?.[1] ?? now]); setTimeOpen(false) }}>Now</a>
              )}
            />
          </Form.Item>
        </div>

        <div className="quo-sub-label" style={{ marginTop: -2 }}>Active Days</div>
        {oneDay && startDate ? (
          <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: '16px 16px 15px', marginBottom: 16 }}>
            <div style={{ fontSize: 16, lineHeight: '24px', fontWeight: 700, color: '#262626' }}>{fmtDate(startDate.format('YYYY-MM-DD'))} - {fmtDate(startDate.format('YYYY-MM-DD'))}</div>
            <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 8 }}>Public Holiday : None</div>
          </div>
        ) : (
          <Popover
            trigger="click" placement="bottomLeft" arrow={false}
            content={<Checkbox.Group options={WEEKDAYS} value={days} onChange={(v) => setDays(v as string[])} style={{ display: 'grid', gridTemplateColumns: 'repeat(4, auto)', gap: 8 }} />}
          >
            <Button style={{ marginBottom: 16 }}>{days.length ? `Every ${days.join(', ')}` : 'Add Active Days'}</Button>
          </Popover>
        )}

        <div className="quo-sub-label">Route Details</div>
        <Popover
          trigger="click" placement="bottomLeft" arrow={false}
          content={<Select style={{ width: 320 }} placeholder="Select a route" allowClear value={route} onChange={setRoute} options={ROUTES.map((r) => ({ value: r, label: r }))} />}
        >
          <Button disabled={!time} style={{ marginTop: 9 }}>{route ?? 'Select Linked Route'}</Button>
        </Popover>
        <div style={{ fontSize: 12, lineHeight: '20px', color: 'rgba(0,0,0,0.55)', marginTop: 0, marginBottom: 14 }}>Enter a time to select a linked route.</div>

        <Form.Item name="description" label="Trip Description" rules={[{ required: true, whitespace: true, message: 'Please enter a trip description.' }]}>
          <Input.TextArea showCount maxLength={200} allowClear style={{ height: 53 }} />
        </Form.Item>
        <Form.Item name="customerRequest" label="Customer Request">
          <Input.TextArea showCount maxLength={120} style={{ height: 53 }} />
        </Form.Item>
        <div style={{ fontSize: 12, lineHeight: '20px', color: 'rgba(0,0,0,0.55)', marginTop: 3 }}>
          Trips are saved with the quotation and only created in the trips module once the quotation is confirmed.
        </div>
      </Form>
    </Drawer>
  )
}

