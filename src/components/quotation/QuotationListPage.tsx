// Quotation listing (QUO-01), filter (QUO-02), create menu (QUO-06) and the row drawer
// (QUO-03/05/24) with its actions. Sizes: UAT_SPEC.md.

import { useMemo, useState } from 'react'
import { useUrlDrawer } from '@/url'
import { Button, DatePicker, Dropdown, Select, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { EditOutlined, ExpandAltOutlined, DownOutlined, QuestionCircleOutlined } from '@ant-design/icons'
import { FilterButton, FilterField, ListPage, ListTable, ListToolbar, TwoLine, type DateRange } from '../uat'
import FilterPanel from '../employees/FilterPanel'
import { StatusTag } from './QuoParts'
import QuotationDrawer, { PRICE_HINT } from './QuotationDrawer'
import {
  CUSTOMERS, STATUSES, agoLabel, contractPeriod, fmtDate, money,
  type Quotation, type QuotationKind, type QuotationStatus,
} from './quotationData'

interface Filters {
  customers: string[]
  booking: string[]
  contract: DateRange
  expiry: DateRange
  creators: string[]
  statuses: QuotationStatus[]
}
const NO_FILTERS: Filters = { customers: [], booking: [], contract: null, expiry: null, creators: [], statuses: [] }

/** Contract Period matches when it overlaps the range; other dates pass the same day twice. */
const overlaps = (start: string | undefined, end: string | undefined, r: DateRange) =>
  !r || (!!start && (!r[1] || !dayjs(start).isAfter(r[1], 'day')) && (!r[0] || !end || !dayjs(end).isBefore(r[0], 'day')))

const opts = (v: string[]) => [...new Set(v)].map((x) => ({ value: x, label: x }))
const text = (f: (q: Quotation) => string) => (a: Quotation, b: Quotation) => f(a).localeCompare(f(b))

export interface ListProps {
  quotations: Quotation[]
  onCreate: (kind: QuotationKind) => void
  onDetails: (id: string) => void
  onEdit: (id: string) => void
  onConfirm: (id: string) => void
  onDuplicate: (id: string) => void
  onDelete: (id: string) => void
  onDownload: (id: string) => void
}

export default function QuotationListPage(p: ListProps) {
  const [search, setSearch] = useState('')
  const [updated, setUpdated] = useState<DateRange>(null)
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [drawerId, drawerOpen, openDrawer] = useUrlDrawer()

  const patch = (f: Partial<Filters>) => setFilters((x) => ({ ...x, ...f }))
  const count = Object.values(filters).filter((v) => v && (v.length as number) > 0).length

  const rows = useMemo(() => {
    const s = search.trim().toLowerCase()
    return p.quotations
      .filter((q) => !s || [q.id, q.title, q.customerCode, q.companyName].some((t) => t.toLowerCase().includes(s)))
      .filter((q) => overlaps(q.updatedOn, q.updatedOn, updated))
      .filter((q) => !filters.customers.length || filters.customers.includes(q.customerCode))
      .filter((q) => !filters.booking.length || filters.booking.includes(q.bookingType ?? 'Others'))
      .filter((q) => overlaps(q.contractStart, q.contractEnd, filters.contract))
      .filter((q) => overlaps(q.expiryDate, q.expiryDate, filters.expiry))
      .filter((q) => !filters.creators.length || filters.creators.includes(q.createdBy))
      .filter((q) => !filters.statuses.length || filters.statuses.includes(q.status))
      .sort((a, b) => b.updatedOn.localeCompare(a.updatedOn))
  }, [p.quotations, search, updated, filters])

  const columns: ColumnsType<Quotation> = [
    { title: 'Quotation No.', width: 160, sorter: text((q) => q.id), dataIndex: 'id' },
    { title: 'Customer Code', width: 150, sorter: text((q) => q.customerCode), dataIndex: 'customerCode' },
    { title: 'Booking Type', width: 130, render: (_, q) => q.bookingType ?? '-' },
    { title: 'Quotation Title', width: 240, sorter: text((q) => q.title), dataIndex: 'title' },
    { title: 'Contract Period', width: 220, sorter: text((q) => q.contractStart), render: (_, q) => contractPeriod(q) },
    { title: <>Price <Tooltip title={PRICE_HINT}><QuestionCircleOutlined /></Tooltip></>, key: 'price', width: 130, render: (_, q) => money(q.price) },
    { title: 'Quotation Expiry Date', width: 180, sorter: text((q) => q.expiryDate ?? ''), render: (_, q) => fmtDate(q.expiryDate) },
    { title: 'Created By', width: 150, sorter: text((q) => q.createdBy), dataIndex: 'createdBy' },
    { title: 'Status', width: 130, sorter: text((q) => q.status), render: (_, q) => <StatusTag status={q.status} /> },
    { title: 'Last Updated On', width: 170, sorter: text((q) => q.updatedOn), render: (_, q) => <TwoLine main={fmtDate(q.updatedOn)} sub={agoLabel(q.updatedOn)} /> },
  ]

  const multi = (label: string, value: string[], options: { value: string; label: string }[], onChange: (v: string[]) => void) => (
    <FilterField label={label}>
      <Select mode="multiple" allowClear maxTagCount="responsive" aria-label={label} placeholder="Select" value={value} onChange={onChange} options={options} />
    </FilterField>
  )

  const selected = p.quotations.find((q) => q.id === drawerId) ?? null
  const act = (fn: (id: string) => void, close = true) => () => {
    if (!selected) return
    if (close) openDrawer(null)
    fn(selected.id)
  }

  return (
    <ListPage>
      <ListToolbar date={updated} onDate={setUpdated} search={search} onSearch={setSearch} searchPlaceholder="Search Quotation">
        <FilterButton width={600} count={count}>
          <FilterPanel heading="Filter" pad={8} headGap={16} rowGap={8} clearGap={40} onClear={() => setFilters(NO_FILTERS)}>
            {multi('Customer Code', filters.customers, opts(CUSTOMERS.map((c) => c.code)), (customers) => patch({ customers }))}
            {multi('Booking Type', filters.booking, opts(['Term', 'Ad-hoc', 'Others']), (booking) => patch({ booking }))}
            <div style={{ gridColumn: '1 / -1', height: 8 }} />{/* UAT: 24 under the first row, 8 under the second. */}
            <FilterField label="Contract Period"><DatePicker.RangePicker format="DD MMM YYYY" value={filters.contract} onChange={(contract) => patch({ contract })} /></FilterField>
            <FilterField label="Quotation Expiry Date"><DatePicker.RangePicker format="DD MMM YYYY" value={filters.expiry} onChange={(expiry) => patch({ expiry })} /></FilterField>
            {multi('Created By', filters.creators, opts(p.quotations.map((q) => q.createdBy)), (creators) => patch({ creators }))}
            {multi('Status', filters.statuses, opts(STATUSES), (statuses) => patch({ statuses: statuses as QuotationStatus[] }))}
          </FilterPanel>
        </FilterButton>
        <Dropdown
          trigger={['click']}
          placement="bottomRight"
          menu={{
            items: [{ key: 'term', label: 'Term Booking' }, { key: 'adhoc', label: 'Ad-hoc Booking' }, { key: 'others', label: 'Others' }],
            onClick: ({ key }) => p.onCreate(key as QuotationKind),
          }}
        >
          <Button type="primary">Create Quotation <DownOutlined /></Button>
        </Dropdown>
      </ListToolbar>

      <ListTable<Quotation>
        rowActs={(q) => ({
          name: q.id,
          items: [q.status === 'Confirmed' ? { key: 'open', label: 'See details', icon: <ExpandAltOutlined />, onClick: () => p.onDetails(q.id) } : { key: 'edit', label: 'Edit', icon: <EditOutlined />, onClick: () => p.onEdit(q.id) }],
          more: [{ key: 'copy', label: 'Duplicate', onClick: () => p.onDuplicate(q.id) }],
          remove: q.status === 'Confirmed' ? undefined : { gone: 'This quotation will be permanently deleted.', run: () => p.onDelete(q.id) },
        })}
        noun="quotations" rowKey="id" columns={columns} dataSource={rows} onRowClick={(q) => { openDrawer(q.id) }} />

      <QuotationDrawer
        quotation={selected}
        open={drawerOpen && !!selected}
        onClose={() => openDrawer(null)}
        onFullDetails={act(p.onDetails)}
        onEdit={act(p.onEdit)}
        onConfirm={act(p.onConfirm, false)}
        onDuplicate={act(p.onDuplicate)}
        onDelete={act(p.onDelete)}
        onDownload={act(p.onDownload, false)}
      />
    </ListPage>
  )
}
