// Change history of one trip. The Trips Figma page only has the menu item, so
// the columns follow the Fleet change history (MOVE-1700, Figma 12022:460291).

import { useMemo, useState } from 'react'
import { DatePicker, Input, Result, Select, Typography } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import DataTable from '../common/DataTable'
import PaginationBar from '../leave/PaginationBar'
import { TRIPS, fmtDate, tripTitle, type HistoryEntry } from './tripsData'
import './trips.css'

const { Text } = Typography
const unique = (list: string[]) => [...new Set(list)].sort().map((v) => ({ value: v, label: v }))

export default function TripHistoryPage({ tripId }: { tripId: string }) {
  const trip = TRIPS.find((t) => t.id === tripId)
  const [search, setSearch] = useState('')
  const [types, setTypes] = useState<string[]>([])
  const [users, setUsers] = useState<string[]>([])
  const [range, setRange] = useState<[Dayjs, Dayjs] | null>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const history = trip?.history ?? []

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return history
      .map((h, i) => ({ ...h, key: i }))
      .filter((h) => !q || [h.from, h.to].some((v) => v.toLowerCase().includes(q)))
      .filter((h) => !types.length || types.includes(h.type))
      .filter((h) => !users.length || users.includes(h.by))
      .filter((h) => !range || (!dayjs(h.on).isBefore(range[0], 'day') && !dayjs(h.on).isAfter(range[1], 'day')))
  }, [history, search, types, users, range])
  if (!trip) return <Result status="404" title="Trip not found" />

  const filter = (label: string, value: string[], options: { value: string; label: string }[], set: (v: string[]) => void) => (
    <Select mode="multiple" allowClear maxTagCount="responsive" aria-label={label} placeholder={label} style={{ width: 180 }} value={value} options={options} onChange={(v) => { set(v); setPage(1) }} />
  )
  return (
    <div style={{ padding: '8px 32px 24px' }}>
      <h1 className="tr-title" style={{ marginBottom: 16 }}>{tripTitle(trip)}</h1>
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <Text>Date of Change :</Text>
        <DatePicker.RangePicker value={range} onChange={(v) => { setRange(v as [Dayjs, Dayjs] | null); setPage(1) }} />
        <Input allowClear placeholder="Search previous or new input" style={{ width: 240 }} value={search} onChange={(e) => { setSearch(e.target.value); setPage(1) }} />
        {filter('Edit Type', types, unique(history.map((h) => h.type)), setTypes)}
        {filter('Updated By', users, unique(history.map((h) => h.by)), setUsers)}
      </div>
      <DataTable<HistoryEntry & { key: number }>
        pagination={false} scroll={{ x: 1000 }} dataSource={rows.slice((page - 1) * pageSize, page * pageSize)}
        columns={[
          { title: 'Edit Type', dataIndex: 'type', width: 180 },
          { title: 'Field Edited', dataIndex: 'field', width: 170 },
          { title: 'Previous Input', dataIndex: 'from' },
          { title: 'New Input', dataIndex: 'to' },
          { title: 'Updated On', width: 190, render: (_, h) => <>{fmtDate(h.on)}, {dayjs(h.on).format('h:mma')}<Text style={{ display: 'block', fontSize: 12, color: 'rgba(0,0,0,0.45)' }}>by {h.by}</Text></> },
        ]}
      />
      <PaginationBar noun="Change" page={page} pageSize={pageSize} total={rows.length} onPageChange={setPage} onPageSizeChange={(n) => { setPageSize(n); setPage(1) }} />
    </div>
  )
}
