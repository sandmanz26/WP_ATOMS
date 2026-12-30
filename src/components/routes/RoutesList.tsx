// Routes listing (UAT /routes + RT-LST-01..15): highlight cards, toolbar, filter chips, table.
// Sizes and columns: UAT_SPEC.md, through the shared kit (../uat).

import { useMemo, useState, type Dispatch, type SetStateAction } from 'react'
import { Button, DatePicker, Select, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs, { type Dayjs } from 'dayjs'
import { DownloadOutlined, LinkOutlined, PlusOutlined } from '@ant-design/icons'
import { FilterButton, FilterField, ListPage, ListTable, ListToolbar, StatCards, TwoLine, type DateRange } from '../uat'
import type { RowActs } from '../listmix/types'
import { CARDS, CUSTOMERS, ROUTE_TYPES, ago, fmtDate, type Route, type RouteStatus } from './routesData'
import { StatusTag } from './ui'

export interface Filters { customer: string[]; routeType: string[]; linked?: 'With linked trips' | 'Without linked trips'; nextEdit: DateRange; status?: RouteStatus }
export const NO_FILTERS: Filters = { customer: [], routeType: [], nextEdit: null }

const within = (iso: string, r: DateRange) => !r || ((!r[0] || !dayjs(iso).isBefore(r[0], 'day')) && (!r[1] || !dayjs(iso).isAfter(r[1], 'day')))
const by = (f: (r: Route) => string) => (a: Route, b: Route) => f(a).localeCompare(f(b))
const day = (d: Dayjs | null) => d?.format('DD MMM YYYY') ?? ''

export default function RoutesList({ items, filters, setFilters, onOpen, onCreate, onTrips, onDownload, rowActs }: {
  rowActs?: (r: Route) => RowActs
  items: Route[]; filters: Filters; setFilters: Dispatch<SetStateAction<Filters>>
  onOpen: (id: string) => void; onCreate: () => void; onTrips: (id: string) => void; onDownload: (id: string) => void
}) {
  const [updated, setUpdated] = useState<DateRange>(null)
  const [search, setSearch] = useState('')

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items
      .filter((r) => within(r.updated.on, updated))
      .filter((r) => !filters.customer.length || filters.customer.includes(r.customer))
      .filter((r) => !filters.routeType.length || filters.routeType.includes(r.routeType))
      .filter((r) => !filters.linked || (filters.linked === 'With linked trips' ? r.trips.length > 0 : r.trips.length === 0))
      .filter((r) => !filters.status || r.status === filters.status)
      .filter((r) => !filters.nextEdit || r.futureEdits.some((f) => within(f.effective, filters.nextEdit)))
      .filter((r) => !q || [r.code, r.customer, r.busLabel, r.routeType, r.overview].some((t) => t.toLowerCase().includes(q)))
      // Newest update first unless a column is sorted.
      .sort((a, b) => b.updated.on.localeCompare(a.updated.on))
  }, [items, search, updated, filters])

  const columns: ColumnsType<Route> = [
    { title: 'Route Code', width: 150, fixed: 'left', dataIndex: 'code', sorter: by((r) => r.code.toLowerCase()) },
    { title: 'Customer Code', width: 143, dataIndex: 'customer', sorter: by((r) => r.customer.toLowerCase()) },
    { title: 'Bus Label', width: 168, dataIndex: 'busLabel', sorter: by((r) => r.busLabel.toLowerCase()) },
    { title: 'Route Type', width: 112, dataIndex: 'routeType', sorter: by((r) => r.routeType) },
    { title: 'Route Overview', width: 221, dataIndex: 'overview', sorter: by((r) => r.overview) },
    {
      title: 'Linked Trips', width: 102, render: (_, r) => (
        <>{r.trips.length}{r.trips.length > 0 && (
          <Button type="link" size="small" aria-label={`Linked trips of ${r.code}`} icon={<LinkOutlined />} onClick={(e) => { e.stopPropagation(); onTrips(r.id) }} />
        )}</>
      ),
    },
    { title: 'Route Status', width: 143, sorter: by((r) => r.status), render: (_, r) => <StatusTag status={r.status} /> },
    { title: 'Last Updated On', width: 145, sorter: by((r) => r.updated.on), render: (_, r) => <TwoLine main={fmtDate(r.updated.on)} sub={ago(r.updated.on)} /> },
    {
      title: 'Action', width: 80, fixed: 'right', align: 'center', render: (_, r) => (
        <Button type="text" size="small" aria-label={`Download ${r.code}`} icon={<DownloadOutlined />} onClick={(e) => { e.stopPropagation(); onDownload(r.id) }} />
      ),
    },
  ]

  const patch = (f: Partial<Filters>) => setFilters((x) => ({ ...x, ...f }))
  const chips: { text: string; clear: () => void }[] = [
    ...(filters.status ? [{ text: `Route Status: ${filters.status}`, clear: () => patch({ status: undefined }) }] : []),
    ...(filters.customer.length ? [{ text: `Customer Code: ${filters.customer.join(', ')}`, clear: () => patch({ customer: [] }) }] : []),
    ...(filters.routeType.length ? [{ text: `Route Type: ${filters.routeType.join(', ')}`, clear: () => patch({ routeType: [] }) }] : []),
    ...(filters.linked ? [{ text: `Linked Trips: ${filters.linked}`, clear: () => patch({ linked: undefined }) }] : []),
    ...(filters.nextEdit ? [{ text: `Next Future Edit: ${day(filters.nextEdit[0])} - ${day(filters.nextEdit[1])}`, clear: () => patch({ nextEdit: null }) }] : []),
  ]
  const opts = (values: string[]) => values.map((c) => ({ value: c, label: c }))

  return (
    <ListPage>
      <StatCards total={items.length} items={CARDS.map((c) => ({
        label: c.label, value: items.filter((r) => r.status === c.status).length, active: filters.status === c.status,
        onClick: () => patch({ status: filters.status === c.status ? undefined : c.status }),
      }))} />
      <ListToolbar date={updated} onDate={setUpdated} search={search} onSearch={setSearch} searchPlaceholder="Search Routes">
        <FilterButton bare gap={16} count={chips.length - (filters.status ? 1 : 0)} onClear={() => setFilters((x) => ({ ...NO_FILTERS, status: x.status }))}>
          <FilterField label="Customer Code"><Select mode="multiple" allowClear aria-label="Customer Code" maxTagCount="responsive" value={filters.customer} onChange={(customer) => patch({ customer })} options={opts(CUSTOMERS)} /></FilterField>
          <FilterField label="Route Type"><Select mode="multiple" allowClear aria-label="Route Type" maxTagCount="responsive" value={filters.routeType} onChange={(routeType) => patch({ routeType })} options={opts(ROUTE_TYPES)} /></FilterField>
          <FilterField label="Linked Trips"><Select allowClear aria-label="Linked Trips" value={filters.linked} onChange={(linked) => patch({ linked })} options={opts(['With linked trips', 'Without linked trips']) as { value: Filters['linked']; label: string }[]} /></FilterField>
          <FilterField label="Next Future Edit"><DatePicker.RangePicker format="DD MMM YYYY" value={filters.nextEdit} onChange={(nextEdit) => patch({ nextEdit })} /></FilterField>
        </FilterButton>
        <Button type="primary" icon={<PlusOutlined />} onClick={onCreate}>Create Route</Button>
      </ListToolbar>
      {chips.length > 0 && (
        <div className="rtx-chips">
          <div>{chips.map((c) => <Tag key={c.text} closable onClose={(e) => { e.preventDefault(); c.clear() }}>{c.text}</Tag>)}</div>
          <Button type="primary" onClick={() => setFilters(NO_FILTERS)}>Clear All</Button>
        </div>
      )}
      <ListTable<Route>
        rowActs={rowActs}
        noun="routes" rowKey="id" columns={columns} dataSource={rows} onRowClick={(r) => onOpen(r.id)} />
    </ListPage>
  )
}
