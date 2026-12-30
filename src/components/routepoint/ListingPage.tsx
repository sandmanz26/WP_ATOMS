// Route Point Manager listing (MOVE-737, MOVE-967). Search-first: nothing is listed
// until the user searches, filters or picks a date range (RPM-01); results show in a
// table with pagination (RPM-07). A row opens the drawer (RPM-08).

import { useEffect, useMemo, useState } from 'react'
import { Button, Select, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { PlusOutlined } from '@ant-design/icons'
import { FilterButton, FilterField, ListPage, ListTable, ListToolbar, TwoLine, type DateRange } from '../uat'
import type { RowActs } from '../listmix/types'
import { LANDMARK_TYPES, POINTS, agoLabel, fmtDate, type RoutePoint } from './routePointData'
import { LinkedRoutesModal } from './PointParts'

export interface ListFilters { landmark: string[]; linked: 'Yes' | 'No' | null }
const NO_FILTERS: ListFilters = { landmark: [], linked: null }

export interface ListingProps {
  version: number
  /** Show only these points (right after one is created, RPM-07). */
  only?: string[]
  initialSearch?: string
  initialFilters?: ListFilters
  onRow: (p: RoutePoint) => void
  rowActs?: (p: RoutePoint) => RowActs
  onCreate: () => void
  /** Search, dates and filters kept by the module while the user is on another page. */
  memory?: { current?: ListMemory }
}
export interface ListMemory { search: string; range: DateRange; filters: ListFilters; only?: string[] }

export default function ListingPage({ version, only: initialOnly, initialSearch = '', initialFilters = NO_FILTERS, onRow, onCreate, memory, rowActs }: ListingProps) {
  const kept = initialOnly ? undefined : memory?.current
  const [only, setOnly] = useState(initialOnly ?? kept?.only)
  const [search, setSearch] = useState(kept?.search ?? initialSearch)
  const [range, setRange] = useState<DateRange>(kept?.range ?? null)
  const [filters, setFilters] = useState<ListFilters>(kept?.filters ?? initialFilters)
  useEffect(() => { if (memory) memory.current = { search, range, filters, only } }, [search, range, filters, only])
  const [routesOf, setRoutesOf] = useState<RoutePoint | null>(null)

  const active = !!only || !!search.trim() || !!range || filters.landmark.length > 0 || !!filters.linked

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return POINTS
      .filter((p) => !only || only.includes(p.id))
      .filter((p) => !q || p.description.toLowerCase().includes(q))
      .filter((p) => !range || ((!range[0] || !dayjs(p.updated.on).isBefore(range[0], 'day')) && (!range[1] || !dayjs(p.updated.on).isAfter(range[1], 'day'))))
      .filter((p) => !filters.landmark.length || filters.landmark.includes(p.landmarkType))
      .filter((p) => !filters.linked || (filters.linked === 'Yes') === p.routes.length > 0)
      .sort((a, b) => b.updated.on.localeCompare(a.updated.on))
  }, [version, only, search, range, filters])

  const patch = (f: Partial<ListFilters>) => { setFilters((x) => ({ ...x, ...f })); setOnly(undefined) }

  const columns: ColumnsType<RoutePoint> = [
    { title: 'Point Description', width: 750, dataIndex: 'description' },
    {
      title: 'Linked Routes', width: 150,
      render: (_, p) => <Button type="link" size="small" style={{ padding: 0, fontSize: 12, textDecoration: 'underline' }} onClick={(e) => { e.stopPropagation(); setRoutesOf(p) }}>{p.routes.length}</Button>,
    },
    { title: 'Last Updated', width: 225, sorter: (a, b) => a.updated.on.localeCompare(b.updated.on), render: (_, p) => <TwoLine main={fmtDate(p.updated.on)} sub={agoLabel(p.updated.on)} /> },
  ]

  const tags: { text: string; clear: () => void }[] = [
    ...(filters.landmark.length ? [{ text: `Landmark Type: ${filters.landmark.join(', ')}`, clear: () => patch({ landmark: [] }) }] : []),
    ...(filters.linked ? [{ text: `Linked Routes: ${filters.linked}`, clear: () => patch({ linked: null }) }] : []),
  ]

  return (
    <ListPage>
      <ListToolbar
        date={range} onDate={(v) => { setRange(v); setOnly(undefined) }}
        search={search} onSearch={(v) => { setSearch(v); setOnly(undefined) }} searchPlaceholder="Search Route Point"
      >
        <FilterButton count={tags.length}>
          <FilterField label="Landmark Types">
            <Select mode="multiple" allowClear placeholder="All landmark types" aria-label="Landmark Types" value={filters.landmark}
              options={LANDMARK_TYPES.map((t) => ({ value: t, label: t }))} onChange={(v) => patch({ landmark: v })} />
          </FilterField>
          <FilterField label="Linked Routes">
            <Select allowClear placeholder="All" aria-label="Linked Routes" value={filters.linked ?? undefined}
              options={[{ value: 'Yes', label: 'Yes' }, { value: 'No', label: 'No' }]} onChange={(v) => patch({ linked: v ?? null })} />
          </FilterField>
        </FilterButton>
        <Button type="primary" icon={<PlusOutlined />} onClick={onCreate}>Create Route Point</Button>
      </ListToolbar>

      {tags.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <div style={{ flex: 1, display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            {tags.map((t) => <Tag key={t.text} closable onClose={(e) => { e.preventDefault(); t.clear() }} style={{ margin: 0 }}>{t.text}</Tag>)}
          </div>
          <Button type="link" onClick={() => patch(NO_FILTERS)}>Clear All</Button>
        </div>
      )}

      {active
        ? <ListTable<RoutePoint>
        rowActs={rowActs}
        noun="route points" rowKey="id" columns={columns} dataSource={rows} locale={{ emptyText: 'No route points found' }} onRowClick={onRow} />
        : <div className="rp-prompt">Please select or filter to view route points</div>}
      <LinkedRoutesModal point={routesOf} onClose={() => setRoutesOf(null)} />
    </ListPage>
  )
}
