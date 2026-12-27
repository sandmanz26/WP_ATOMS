// "Select Schedule" modal (APM-13). Empty until a trip date is picked; then lists that day's trips
// (mock) and a row click links the trip to the announcement.

import { useMemo, useState } from 'react'
import { DatePicker, Input, Modal } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import { SearchOutlined } from '@ant-design/icons'
import type { Dayjs } from 'dayjs'
import { fmtDate, tripsOn, type ScheduleTrip } from './announcementsData'

export const SCHEDULE_COLUMNS = [
  { title: 'Customer Code', key: 'customer', width: 210, render: (_: unknown, t: ScheduleTrip) => t.customer },
  { title: 'Route Code', key: 'route', width: 172, render: (_: unknown, t: ScheduleTrip) => t.route },
  { title: 'Date', key: 'date', width: 120, render: (_: unknown, t: ScheduleTrip) => fmtDate(t.date) },
  { title: 'Start Time', key: 'start', width: 157, render: (_: unknown, t: ScheduleTrip) => t.start },
  { title: 'Bus Label', key: 'bus', width: 153, render: (_: unknown, t: ScheduleTrip) => t.bus },
  { title: 'First Point', key: 'first', width: 153, render: (_: unknown, t: ScheduleTrip) => t.first },
  { title: 'Last Point', key: 'last', render: (_: unknown, t: ScheduleTrip) => t.last },
]

export default function SelectScheduleModal({ open, onCancel, onSelect }: {
  open: boolean
  onCancel: () => void
  onSelect: (t: ScheduleTrip) => void
}) {
  const [date, setDate] = useState<Dayjs | null>(null)
  const [q, setQ] = useState('')
  const rows = useMemo(() => {
    if (!date) return []
    const s = q.trim().toLowerCase()
    return tripsOn(date.format('YYYY-MM-DD')).filter((t) => !s || [t.route, t.bus, t.customer, t.first, t.last].some((v) => v.toLowerCase().includes(s)))
  }, [date, q])

  return (
    <Modal open={open} onCancel={onCancel} footer={null} width={1152} title="Select Schedule" destroyOnHidden
      style={{ top: 102 }} afterOpenChange={(o) => { if (!o) { setDate(null); setQ('') } }}>
      <div style={{ display: 'flex', gap: 16, marginTop: 6 }}>
        <DatePicker placeholder="Select trip date" style={{ width: 206 }} value={date} onChange={setDate} format="DD MMM YYYY" />
        <Input prefix={<SearchOutlined />} placeholder="Search by route code, bus label, customer code, pickup/dropoff" value={q} onChange={(e) => setQ(e.target.value)} allowClear />
      </div>
      <div className="an-modal-hint">{date ? `Showing schedule trips on ${fmtDate(date.format('YYYY-MM-DD'))}` : 'Please select a trip date to show schedule trips'}</div>
      <Table<ScheduleTrip>
        rowKey="id"
        size="small"
        columns={SCHEDULE_COLUMNS}
        dataSource={rows}
        pagination={false}
        locale={{ emptyText: <span>{date ? 'No schedules found' : 'Please select a trip date to view schedules'}</span> }}
        onRow={(t) => ({ onClick: () => onSelect(t), style: { cursor: 'pointer' } })}
      />
    </Modal>
  )
}
