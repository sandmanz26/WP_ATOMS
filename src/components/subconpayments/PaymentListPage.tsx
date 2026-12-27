// Subcontractor Payments listing (ACC-01, SPY-01, SPY-10): Unpaid / Partially Paid cards, toolbar
// (Created On month stepper + month picker, search, filter popover, export, Log Payment), table.

import { useMemo, useState } from 'react'
import { Button, DatePicker } from 'antd'
import { CalendarOutlined, DownloadOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import { FilterTitle } from '../subcontractors/ui'
import { FilterButton, ListPage, ListTable, ListToolbar, StatCards } from '../uat'
import { HIGHLIGHTS, PAYMENT_STATUSES, SEED_VOUCHERS, fmtDate, fmtTrip, type PaymentStatus, type Voucher } from './paymentsData'
import { SelectFilter, VOUCHER_COLUMNS, uniq } from './ui'

export interface Filters { subcon?: string; billing?: string; customer?: string; type?: string; status?: PaymentStatus }

export function downloadCsv(name: string, rows: Voucher[]) {
  const head = ['Sub-contractor', 'Billing Company', 'Contract ID', 'Contract Type', 'Customer Code', 'Trip', 'Amount Due', 'Status', 'Created On', 'Last Updated On']
  const q = (s: string | number) => `"${String(s).replace(/"/g, '""')}"`
  const body = rows.map((r) => [r.subcon, r.billingCompany ?? '-', r.contractId, r.contractType, r.customerCode, r.trips.map(fmtTrip).join('; '), r.amountDue.toFixed(2), r.status, fmtDate(r.createdOn), fmtDate(r.updatedOn)].map(q).join(','))
  const url = URL.createObjectURL(new Blob([[head.map(q).join(','), ...body].join('\n')], { type: 'text/csv' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function PaymentListPage({ vouchers, month, onMonth, onOpen, onLogPayment }: {
  vouchers: Voucher[]
  month: Dayjs
  onMonth: (m: Dayjs) => void
  onOpen: (v: Voucher) => void
  onLogPayment: () => void
}) {
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<Filters>({})
  const [calOpen, setCalOpen] = useState(false)

  const patch = (p: Partial<Filters>) => setFilters((f) => ({ ...f, ...p }))
  const count = (list: Voucher[], s: PaymentStatus) => list.filter((v) => v.status === s).length

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return vouchers
      .filter((v) => dayjs(v.createdOn).isSame(month, 'month'))
      .filter((v) => !q || [v.subcon, v.billingCompany ?? '', v.contractId, v.customerCode].some((s) => s.toLowerCase().includes(q)))
      .filter((v) => !filters.subcon || v.subcon === filters.subcon)
      .filter((v) => !filters.billing || v.billingCompany === filters.billing)
      .filter((v) => !filters.customer || v.customerCode === filters.customer)
      .filter((v) => !filters.type || v.contractType === filters.type)
      .filter((v) => !filters.status || v.status === filters.status)
  }, [vouchers, month, search, filters])

  const step = (n: number) => onMonth(month.add(n, 'month'))

  return (
    <ListPage top={2}>
      <StatCards items={HIGHLIGHTS.map((h) => ({
        label: h.label,
        value: h.count + count(vouchers, h.key) - count(SEED_VOUCHERS, h.key),
        active: filters.status === h.key,
        onClick: () => patch({ status: filters.status === h.key ? undefined : h.key }),
      }))} />

      <ListToolbar
        search={search} onSearch={setSearch} searchPlaceholder="Search for Sub Con Payments" searchWidth={200}
        before={(
          <div className="spy-stepper">
            <span>Created On :</span>
            <Button aria-label="Previous month" icon={<LeftOutlined />} onClick={() => step(-1)} />
            <b>{month.format('MMMM YYYY')}</b>
            <Button aria-label="Next month" icon={<RightOutlined />} onClick={() => step(1)} />
            <span className="spy-cal-box">
              <Button className="spy-cal" aria-label="Pick month" icon={<CalendarOutlined />} onClick={() => setCalOpen((o) => !o)} />
              <DatePicker
                picker="month" className="spy-month-picker" tabIndex={-1} open={calOpen} value={month} allowClear={false} placement="bottomLeft"
                onOpenChange={(o) => { if (!o) setCalOpen(false) }}
                onChange={(m) => { if (m) onMonth(m.startOf('month')); setCalOpen(false) }}
              />
            </span>
          </div>
        )}
      >
        <FilterButton width={740} count={Object.values(filters).filter(Boolean).length} onClear={() => setFilters({})}>
          <FilterTitle space={22} />
          <SelectFilter label="Sub-contractor" options={uniq(vouchers.map((v) => v.subcon))} value={filters.subcon} onChange={(subcon) => patch({ subcon })} />
          <SelectFilter label="Billing Company" options={uniq(vouchers.map((v) => v.billingCompany))} value={filters.billing} onChange={(billing) => patch({ billing })} />
          <SelectFilter label="Customer Code" options={uniq(vouchers.map((v) => v.customerCode))} value={filters.customer} onChange={(customer) => patch({ customer })} />
          <SelectFilter label="Contract Type" options={uniq(vouchers.map((v) => v.contractType))} value={filters.type} onChange={(type) => patch({ type })} />
          <SelectFilter label="Status" options={PAYMENT_STATUSES} value={filters.status} onChange={(status) => patch({ status })} />
        </FilterButton>
        <Button className="u-icon" aria-label="Export" icon={<DownloadOutlined />} onClick={() => downloadCsv(`subcontractor-payments-${month.format('YYYY-MM')}.csv`, rows)} />
        <Button type="primary" onClick={onLogPayment}>Log Payment</Button>
      </ListToolbar>

      <ListTable<Voucher> noun="records" rowKey="id" columns={VOUCHER_COLUMNS} dataSource={rows} onRowClick={onOpen} />
    </ListPage>
  )
}
