// Customers listing (CUS-01…CUS-05, CUS-13, CUS-18/19): toolbar, filter popover, filter tags with
// Clear All, table, and the details drawer (CUS-14/15) opened from a row. Sizes: UAT_SPEC.md.

import { useMemo, useState } from 'react'
import { useUrlDrawer } from '@/url'
import { Button, Select, Tag } from 'antd'
import { EditOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { FilterButton, FilterField, ListPage, ListTable, ListToolbar, TwoLine, type DateRange } from '../uat'
import { CUSTOMER_STATUSES, agoLabel, fmtDate, mainPic, type Customer, type CustomerStatus } from './customerData'
import CustomerDrawer from './CustomerDrawer'
import { FilterTags } from './pageParts'

interface Filters {
  companies: string[]
  codes: string[]
  pics: string[]
  statuses: CustomerStatus[]
}
const NO_FILTERS: Filters = { companies: [], codes: [], pics: [], statuses: [] }
const FILTER_LABEL: Record<keyof Filters, string> = {
  companies: 'Company Name', codes: 'Customer Code', pics: 'PIC Name', statuses: 'Status',
}
const KEYS = Object.keys(FILTER_LABEL) as (keyof Filters)[]

const options = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b)).map((v) => ({ value: v, label: v }))

export default function CustomerListPage({ customers, onCreate, onEdit }: {
  customers: Customer[]
  onCreate: () => void
  onEdit: (c: Customer) => void
}) {
  const [search, setSearch] = useState('')
  const [updated, setUpdated] = useState<DateRange>(null)
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [drawerId, drawerOpen, openDrawer] = useUrlDrawer()

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return customers
      .filter((c) => !q || [c.code, c.companyName, ...c.pics.flatMap((p) => [p.name, `+65${p.phone}`]), c.remarks ?? ''].some((s) => s.toLowerCase().includes(q)))
      .filter((c) => !updated?.[0] || !dayjs(c.updated.on).isBefore(updated[0], 'day'))
      .filter((c) => !updated?.[1] || !dayjs(c.updated.on).isAfter(updated[1], 'day'))
      .filter((c) => !filters.companies.length || filters.companies.includes(c.companyName))
      .filter((c) => !filters.codes.length || filters.codes.includes(c.code))
      .filter((c) => !filters.pics.length || c.pics.some((p) => filters.pics.includes(p.name)))
      .filter((c) => !filters.statuses.length || filters.statuses.includes(c.status))
      .sort((a, b) => b.updated.on.localeCompare(a.updated.on))
  }, [customers, search, updated, filters])

  const tags = KEYS.flatMap((k) => (filters[k] as string[]).map((v) => ({
    label: `${FILTER_LABEL[k]}: ${v}`,
    clear: () => setFilters((f) => ({ ...f, [k]: (f[k] as string[]).filter((x) => x !== v) })),
  })))

  const OPTIONS: Record<keyof Filters, { value: string; label: string }[]> = {
    companies: options(customers.map((c) => c.companyName)),
    codes: options(customers.map((c) => c.code)),
    pics: options(customers.flatMap((c) => c.pics.map((p) => p.name))),
    statuses: CUSTOMER_STATUSES.map((s) => ({ value: s, label: s })),
  }

  const columns: ColumnsType<Customer> = [
    { title: 'Customer Code', width: 200, sorter: (a, b) => a.code.localeCompare(b.code), dataIndex: 'code' },
    { title: 'Company Name', width: 200, dataIndex: 'companyName' },
    { title: 'PIC Name', width: 200, sorter: (a, b) => mainPic(a).name.localeCompare(mainPic(b).name), render: (_, c) => `${mainPic(c).name} (${mainPic(c).role})` },
    { title: 'PIC Contact Number', width: 200, render: (_, c) => `+65${mainPic(c).phone}` },
    { title: 'Remarks', width: 200, dataIndex: 'remarks' },
    { title: 'Customer Status', width: 200, render: (_, c) => <CustomerStatusTag status={c.status} /> },
    { title: 'Last Updated On', width: 200, sorter: (a, b) => a.updated.on.localeCompare(b.updated.on), render: (_, c) => <TwoLine main={fmtDate(c.updated.on)} sub={agoLabel(c.updated.on)} /> },
  ]

  return (
    <ListPage top={2}>
      <ListToolbar date={updated} onDate={setUpdated} search={search} onSearch={setSearch} searchPlaceholder="Search Customers">
        <FilterButton bare gap={16} count={tags.length} onClear={() => setFilters(NO_FILTERS)}>
          {KEYS.map((k) => (
            <FilterField key={k} label={FILTER_LABEL[k]}>
              <Select
                mode="multiple" allowClear maxTagCount="responsive" aria-label={FILTER_LABEL[k]} options={OPTIONS[k]}
                value={filters[k] as string[]} onChange={(v) => setFilters((f) => ({ ...f, [k]: v }))}
              />
            </FilterField>
          ))}
        </FilterButton>
        <Button type="primary" onClick={onCreate}>Create Customer</Button>
      </ListToolbar>
      <FilterTags tags={tags} onClear={() => setFilters(NO_FILTERS)} />

      <ListTable<Customer>
        rowActs={(c) => ({ name: c.code, items: [{ key: 'edit', label: 'Edit', icon: <EditOutlined />, onClick: () => onEdit(c) }] })}
        noun="customers" rowKey="id" columns={columns} dataSource={rows} onRowClick={(c) => { openDrawer(c.id) }} />

      <CustomerDrawer customer={customers.find((c) => c.id === drawerId)} open={drawerOpen && customers.some((c) => c.id === drawerId)} onClose={() => openDrawer(null)} onEdit={onEdit} />
    </ListPage>
  )
}

export function CustomerStatusTag({ status }: { status: CustomerStatus }) {
  return <Tag color={status === 'Inactive' ? 'error' : status === 'Active' ? 'success' : undefined} style={{ margin: 0 }}>{status}</Tag>
}
