// Service & Maintenance listing (SM-LST-01..03, SM-CRT-05, SM-EDT-03, SM-DEL-02; sizes and columns from UAT_SPEC.md).

import { useMemo, useState } from 'react'
import { Button, DatePicker, Select } from 'antd'
import { EditOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { FilterButton, FilterField, ListPage, ListTable, ListToolbar, TwoLine, type DateRange } from '../uat'
import { StatusTag, by, selectOptions, within } from './ui'
import { DRIVERS, JOB_TYPES, NOW, SM_STATUSES, VEHICLES, ago, fmtDate, type SmRecord } from './smData'

interface Filters { job: string[]; driver: string[]; status: string[]; vehicle: string[]; start: DateRange }
const NO_FILTERS: Filters = { job: [], driver: [], status: [], vehicle: [], start: null }

export interface SmListInitial { search?: string }

export default function SmListPage({ records, onOpen, onCreate, onEdit, onDelete, initial }: {
  onEdit: (sno: string) => void; onDelete: (sno: string) => void
  records: SmRecord[]; onOpen: (sno: string) => void; onCreate: () => void; initial?: SmListInitial
}) {
  const [updated, setUpdated] = useState<DateRange>([dayjs('2026-01-01'), dayjs(NOW)])
  const [search, setSearch] = useState(initial?.search ?? '')
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    const has = (list: string[], v: string) => !list.length || list.includes(v)
    return records
      .filter((r) => within(r.updated.on, updated) && within(r.startDate, filters.start))
      .filter((r) => has(filters.job, r.jobType) && has(filters.driver, r.driver) && has(filters.status, r.status) && has(filters.vehicle, r.vehicle))
      .filter((r) => !q || [r.sno, r.jobType, r.vehicle, r.driver, r.remarks].some((s) => s.toLowerCase().includes(q)))
      // Newest update first unless a column is sorted.
      .sort((a, b) => b.updated.on.localeCompare(a.updated.on))
  }, [records, search, updated, filters])

  const columns: ColumnsType<SmRecord> = [
    { title: 'S/NO', width: 190, dataIndex: 'sno', sorter: by((r) => r.sno) },
    { title: 'Start Date', width: 133, sorter: by((r) => r.startDate + r.startTime), render: (_, r) => fmtDate(r.startDate) },
    { title: 'Job Type', width: 188, dataIndex: 'jobType', sorter: by((r) => r.jobType) },
    { title: 'Vehicle', width: 112, dataIndex: 'vehicle', sorter: by((r) => r.vehicle) },
    { title: 'Driver', width: 103, dataIndex: 'driver', sorter: by((r) => r.driver) },
    { title: 'Remarks', width: 124, sorter: by((r) => r.remarks), render: (_, r) => r.remarks || '-' },
    { title: 'Status', width: 126, render: (_, r) => <StatusTag status={r.status} /> },
    { title: 'Last Updated On', width: 181, sorter: by((r) => r.updated.on), render: (_, r) => <TwoLine main={fmtDate(r.updated.on)} sub={ago(r.updated.on)} /> },
  ]

  const patch = (f: Partial<Filters>) => setFilters((x) => ({ ...x, ...f }))
  const multi = (label: string, key: Exclude<keyof Filters, 'start'>, options: string[]) => (
    <FilterField label={label}>
      <Select mode="multiple" allowClear aria-label={label} maxTagCount="responsive" value={filters[key]} onChange={(v) => patch({ [key]: v })} options={selectOptions(options)} />
    </FilterField>
  )

  return (
    <ListPage top={2}>
      <ListToolbar date={updated} onDate={setUpdated} dateWidth={280} search={search} onSearch={setSearch} searchPlaceholder="Search Service & Maintenance Records" searchWidth={260}>
        <FilterButton count={Object.values(filters).filter((v) => v?.length).length}>
          {multi('Job Type', 'job', JOB_TYPES)}
          {multi('Driver', 'driver', DRIVERS)}
          {multi('Status', 'status', SM_STATUSES)}
          {multi('Vehicle', 'vehicle', VEHICLES)}
          <FilterField label="Start Date"><DatePicker.RangePicker aria-label="Start Date" format="DD MMM YYYY" value={filters.start} onChange={(start) => patch({ start })} /></FilterField>
        </FilterButton>
        <Button type="primary" onClick={onCreate}>Create Service and Maintenance</Button>
      </ListToolbar>
      <ListTable<SmRecord>
        rowActs={(r) => ({ name: r.sno, items: [{ key: 'edit', label: 'Edit', icon: <EditOutlined />, onClick: () => onEdit(r.sno) }], remove: { gone: 'This action cannot be undone.', run: () => onDelete(r.sno) } })}
        noun="records" rowKey="sno" columns={columns} dataSource={rows} onRowClick={(r) => onOpen(r.sno)} />
    </ListPage>
  )
}
