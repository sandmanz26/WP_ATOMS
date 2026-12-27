// Shared pieces of Subcontractor Payments (and the Sub-contractor Contracts listing):
// status tag, the voucher table columns and a single-select filter field.

import { Select, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { FilterField, TwoLine } from '../uat'
import { ago, fmtDate, fmtTrip, money, type PaymentStatus, type Voucher } from './paymentsData'
import './payments.css'

const STATUS_COLOR: Record<PaymentStatus, string> = { Unpaid: 'error', 'Partially Paid': 'warning', Paid: 'success' }
export const PaymentStatusTag = ({ status }: { status: PaymentStatus }) => <Tag color={STATUS_COLOR[status]} style={{ marginInlineEnd: 0 }}>{status}</Tag>

export const TripLines = ({ trips }: { trips: string[] }) => <>{trips.map((t) => <div key={t}>{fmtTrip(t)}</div>)}</>

/** The ten listing columns, shared by the listing and the Log Payment page. */
export const VOUCHER_COLUMNS: ColumnsType<Voucher> = [
  { title: 'Sub-contractor', width: 180, sorter: (a, b) => a.subcon.localeCompare(b.subcon), dataIndex: 'subcon' },
  { title: 'Billing Company', width: 180, sorter: (a, b) => (a.billingCompany ?? '').localeCompare(b.billingCompany ?? ''), render: (_, r) => r.billingCompany ?? '-' },
  { title: 'Contract ID', width: 150, sorter: (a, b) => a.contractId.localeCompare(b.contractId), dataIndex: 'contractId' },
  { title: 'Contract Type', width: 150, dataIndex: 'contractType' },
  { title: 'Customer Code', width: 150, dataIndex: 'customerCode' },
  { title: 'Trip', width: 150, render: (_, r) => <TripLines trips={r.trips} /> },
  { title: 'Amount Due', width: 150, render: (_, r) => money(r.amountDue) },
  { title: 'Status', width: 150, render: (_, r) => <PaymentStatusTag status={r.status} /> },
  { title: 'Created On', width: 150, render: (_, r) => <TwoLine main={fmtDate(r.createdOn)} sub={ago(r.createdOn)} /> },
  { title: 'Last Updated On', width: 156, sorter: (a, b) => a.updatedOn.localeCompare(b.updatedOn), render: (_, r) => <TwoLine main={fmtDate(r.updatedOn)} sub={ago(r.updatedOn)} /> },
]

export function SelectFilter<T extends string>({ label, options, value, onChange }: { label: string; options: T[]; value?: T; onChange: (v?: T) => void }) {
  return (
    <FilterField label={label}>
      <Select<T> aria-label={label} allowClear showSearch value={value} onChange={(v) => onChange(v ?? undefined)} options={options.map((o) => ({ value: o, label: o }))} />
    </FilterField>
  )
}

export const uniq = (xs: (string | undefined)[]) => [...new Set(xs.filter((x): x is string => !!x))].sort((a, b) => a.localeCompare(b))
