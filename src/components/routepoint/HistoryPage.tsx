// Route Point Change History (MOVE-739). Not in the screenshots; columns, search and
// filters follow the ticket.

import { useMemo, useState } from 'react'
import { DatePicker, Input, Result, Select } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import { ListTable } from '../uat'
import { fmtDateTime, type HistoryEntry, type RoutePoint } from './routePointData'

const opts = (list: string[]) => [...new Set(list)].sort().map((v) => ({ value: v, label: v }))

export default function HistoryPage({ point }: { point?: RoutePoint }) {
  const [search, setSearch] = useState('')
  const [users, setUsers] = useState<string[]>([])
  const [types, setTypes] = useState<string[]>([])
  const [fields, setFields] = useState<string[]>([])
  const [range, setRange] = useState<[Dayjs, Dayjs] | null>(null)
  const history = point?.history ?? []

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return history
      .map((h, i) => ({ ...h, key: i }))
      .filter((h) => !q || [h.from, h.to].some((v) => v.toLowerCase().includes(q)))
      .filter((h) => (!users.length || users.includes(h.by)) && (!types.length || types.includes(h.type)) && (!fields.length || fields.includes(h.field)))
      .filter((h) => !range || (!dayjs(h.on).isBefore(range[0], 'day') && !dayjs(h.on).isAfter(range[1], 'day')))
  }, [history, search, users, types, fields, range])
  if (!point) return <Result status="404" title="Route point not found" />

  const multi = (label: string, value: string[], set: (v: string[]) => void, list: string[]) => (
    <Select mode="multiple" allowClear showSearch maxTagCount="responsive" placeholder={label} aria-label={label} style={{ width: 170 }} value={value} options={opts(list)} onChange={(v) => set(v)} />
  )
  return (
    <div className="rp-page">
      <div className="rp-head"><h1>{point.description}</h1></div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 12, flexWrap: 'wrap', marginBottom: 12 }}>
        <span>Updated On :</span>
        <DatePicker.RangePicker placeholder={['Start date', 'End date']} value={range} onChange={(v) => setRange(v as [Dayjs, Dayjs] | null)} />
        <Input allowClear placeholder="Search previous or new input" style={{ width: 240 }} value={search} onChange={(e) => setSearch(e.target.value)} />
        {multi('User', users, setUsers, history.map((h) => h.by))}
        {multi('Edit Type', types, setTypes, history.map((h) => h.type))}
        {multi('Field Edited', fields, setFields, history.map((h) => h.field))}
      </div>
      <ListTable<HistoryEntry & { key: number }>
        noun="changes" rowKey="key" dataSource={rows}
        columns={[
          { title: 'Updated On', width: 200, render: (_, h) => fmtDateTime(h.on) },
          { title: 'Updated By', dataIndex: 'by', width: 150 },
          { title: 'Edit Type', dataIndex: 'type', width: 190 },
          { title: 'Field Edited', dataIndex: 'field', width: 160 },
          { title: 'Previous Input', dataIndex: 'from', width: 229 },
          { title: 'New Input', dataIndex: 'to', width: 229 },
        ]}
      />
    </div>
  )
}
