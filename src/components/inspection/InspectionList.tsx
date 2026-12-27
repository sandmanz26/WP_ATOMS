// Inspection listing (INS-01; sizes and columns from UAT_SPEC.md). Default order = production's
// (not by date: production bug kept on purpose).

import { useMemo, useState } from 'react'
import { Button, DatePicker, Select } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { FilterButton, FilterField, ListPage, ListTable, ListToolbar, StatCards, TwoLine, type DateRange } from '../uat'
import { CUSTOMERS, HIGHLIGHTS, INSPECTION_STATUSES, INSPECTORS, SCHEDULES, ago, customerName, fmtDate, fmtTimePad, uniq, type Inspection } from './inspectionData'
import { FirstPlus, StatusTag, opts } from './ui'

interface Filters { date: DateRange; customer: string[]; routeType: string[]; routeCode: string[]; inspector: string[]; status: string[] }
const NO_FILTERS: Filters = { date: null, customer: [], routeType: [], routeCode: [], inspector: [], status: [] }

const within = (iso: string, r: DateRange) => !r || ((!r[0] || !dayjs(iso).isBefore(r[0], 'day')) && (!r[1] || !dayjs(iso).isAfter(r[1], 'day')))
const has = (list: string[], v: string[]) => !list.length || v.some((x) => list.includes(x))
const by = (f: (r: Inspection) => string) => (a: Inspection, b: Inspection) => f(a).localeCompare(f(b))
const routeTypes = (r: Inspection) => uniq(r.schedules.map((x) => x.routeType))
const routeCodes = (r: Inspection) => uniq(r.schedules.map((x) => x.routeCode))

export default function InspectionList({ items, onOpen, onCreate }: { items: Inspection[]; onOpen: (id: string) => void; onCreate: () => void }) {
  const [updated, setUpdated] = useState<DateRange>(null)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [highlight, setHighlight] = useState<string | null>(null)

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    const card = HIGHLIGHTS.find((h) => h.key === highlight)
    return items
      .filter((r) => (!card || card.match(r)) && within(r.updated.on, updated) && within(r.date, filters.date))
      .filter((r) => has(filters.customer, [r.customer]) && has(filters.inspector, [r.inspector]) && has(filters.status, [r.status]))
      .filter((r) => has(filters.routeType, routeTypes(r)) && has(filters.routeCode, routeCodes(r)))
      .filter((r) => !q || [customerName(r.customer), r.inspector, r.remarks, fmtDate(r.date), ...routeTypes(r), ...routeCodes(r)].some((t) => t.toLowerCase().includes(q)))
  }, [items, search, updated, filters, highlight])

  const columns: ColumnsType<Inspection> = [
    { title: 'Inspection Date', width: 150, sorter: by((r) => r.date + r.time), render: (_, r) => fmtDate(r.date) },
    { title: 'Inspection Time', width: 150, sorter: by((r) => r.time), render: (_, r) => fmtTimePad(r.time) },
    { title: 'Customer Code', width: 150, sorter: by((r) => customerName(r.customer)), render: (_, r) => customerName(r.customer) },
    { title: 'Route Type', width: 150, render: (_, r) => <FirstPlus values={routeTypes(r)} /> },
    { title: 'Route Code', width: 150, render: (_, r) => <FirstPlus values={routeCodes(r)} /> },
    { title: 'Inspector', width: 150, dataIndex: 'inspector', sorter: by((r) => r.inspector) },
    { title: 'Remarks', width: 150, render: (_, r) => r.remarks || '-' },
    { title: 'Inspection Status', width: 150, sorter: by((r) => r.status), render: (_, r) => <StatusTag status={r.status} /> },
    { title: 'Last Updated On', width: 150, sorter: by((r) => r.updated.on), render: (_, r) => <TwoLine main={fmtDate(r.updated.on)} sub={ago(r.updated.on)} /> },
  ]

  const patch = (f: Partial<Filters>) => setFilters((x) => ({ ...x, ...f }))
  const multi = (label: string, key: Exclude<keyof Filters, 'date'>, options: { value: string; label: string }[]) => (
    <FilterField label={label}>
      <Select mode="multiple" allowClear aria-label={label} maxTagCount="responsive" value={filters[key]} onChange={(v) => patch({ [key]: v })} options={options} />
    </FilterField>
  )
  const count = Object.values(filters).filter((v) => v?.length).length

  return (
    <ListPage top={2}>
      <StatCards items={HIGHLIGHTS.map((h) => ({
        label: h.label, value: h.count(items), active: highlight === h.key, onClick: () => setHighlight(highlight === h.key ? null : h.key),
      }))} />
      <ListToolbar date={updated} onDate={setUpdated} search={search} onSearch={setSearch} searchPlaceholder="Search Inspection Schedules">
        <FilterButton bare gap={16} count={count} onClear={() => setFilters(NO_FILTERS)}>
          <FilterField label="Inspection Date"><DatePicker.RangePicker aria-label="Inspection Date" format="DD MMM YYYY" value={filters.date} onChange={(date) => patch({ date })} /></FilterField>
          {multi('Customer Code', 'customer', CUSTOMERS.map((c) => ({ value: c.code, label: c.code })))}
          {multi('Route Type', 'routeType', opts(['Office In', 'Office Out']))}
          {multi('Route Code', 'routeCode', opts(uniq(SCHEDULES.map((s) => s.routeCode))))}
          {multi('Inspector', 'inspector', opts(INSPECTORS))}
          {multi('Inspection Status', 'status', opts(INSPECTION_STATUSES))}
        </FilterButton>
        <Button type="primary" onClick={onCreate}>Create</Button>
      </ListToolbar>
      <ListTable<Inspection> noun="records" rowKey="id" columns={columns} dataSource={rows} onRowClick={(r) => onOpen(r.id)} />
    </ListPage>
  )
}
