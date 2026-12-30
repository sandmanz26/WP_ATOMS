// Epic MOVE-4021 — HR Claims listing. MOVE-3798 (listing, sort, search,
// filters) and MOVE-3797 (highlights as quick filters). Sizes and columns: UAT_SPEC.md /claims.

import { useMemo, useState } from 'react'
import { useUrlParam } from '@/url'
import { Button, DatePicker, message } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import { PlusOutlined } from '@ant-design/icons'
import { FilterButton, FilterField, ListPage, ListTable, ListToolbar, StatCards, TwoLine, type DateRange } from '../uat'
import FilterPanel, { MultiFilter } from '../employees/FilterPanel'
import { LEAVE_EMPLOYEES, isListedOnLeavePage } from '../leave/leaveData'
import {
  DEPARTMENTS,
  HR_CLAIMS,
  HR_CLAIM_STATUSES,
  HR_CLAIM_TYPES,
  employeeDepartment,
  employeeName,
  formatClaimAmount,
  fullName,
  hrClaimTypeLabel,
  remarksLines,
  type Department,
  type HrClaim,
  type HrClaimStatus,
  type HrClaimType,
} from './hrClaimsData'
import { HrClaimDetailsDrawer, HrClaimStatusTag, SubmitHrClaimDrawer } from './HrClaimDrawers'

dayjs.extend(relativeTime)

const fmtDate = (iso: string) => dayjs(iso).format('DD MMM YYYY')

const inRange = (iso: string, range: DateRange) =>
  !range || ((!range[0] || !dayjs(iso).isBefore(range[0], 'day')) && (!range[1] || !dayjs(iso).isAfter(range[1], 'day')))

/** MOVE-3797 — the two highlights, each a quick filter on one status. */
const HIGHLIGHTS: HrClaimStatus[] = ['Pending Approval', 'Pending Payment']

interface Filters { employees: string[]; departments: Department[]; types: HrClaimType[]; statuses: HrClaimStatus[]; submitted: DateRange }
const NO_FILTERS: Filters = { employees: [], departments: [], types: [], statuses: [], submitted: null }

const by = (val: (c: HrClaim) => string) => (a: HrClaim, b: HrClaim) => val(a).localeCompare(val(b))

/**
 * MOVE-3798 biz req 2 — alphabetical on Claim No., Claim Type, Employee,
 * Department, Status; chronological on Submission Date and Last Updated On.
 * Amount is in neither list, so it doesn't sort. (Remarks left the listing in
 * the 14 Oct 2026 edit, but search still covers it — biz req 3.)
 */
const COLUMNS: ColumnsType<HrClaim> = [
  { title: 'Claim No.', dataIndex: 'claimNo', width: 150, sorter: by((c) => c.claimNo) },
  { title: 'Submission Date', width: 150, sorter: by((c) => c.createdOn), render: (_, c) => fmtDate(c.createdOn) },
  { title: 'Claim Type', width: 200, sorter: by(hrClaimTypeLabel), render: (_, c) => hrClaimTypeLabel(c) },
  { title: 'Employee', width: 180, sorter: by((c) => employeeName(c.employeeId)), render: (_, c) => employeeName(c.employeeId) },
  { title: 'Department', width: 160, sorter: by((c) => employeeDepartment(c.employeeId)), render: (_, c) => employeeDepartment(c.employeeId) },
  { title: 'Amount', width: 130, render: (_, c) => formatClaimAmount(c.amount) },
  { title: 'Status', width: 160, sorter: by((c) => c.status), render: (_, c) => <HrClaimStatusTag status={c.status} /> },
  { title: 'Last Updated On', width: 150, sorter: by((c) => c.lastUpdatedOn), render: (_, c) => <TwoLine main={fmtDate(c.lastUpdatedOn)} sub={dayjs(c.lastUpdatedOn).fromNow()} /> },
]

export default function HrClaimsPage() {
  // Bumped after any mutation of HR_CLAIMS so the derived lists recompute.
  const [version, setVersion] = useState(0)
  const [search, setSearch] = useState('')
  const [updated, setUpdated] = useState<DateRange>(null)
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [submitOpen, setSubmitOpen] = useState(false)
  const [selectedId, setSelectedId] = useUrlParam('open')
  const [messageApi, messageHolder] = message.useMessage()
  const patch = (p: Partial<Filters>) => setFilters((f) => ({ ...f, ...p }))

  // MOVE-3798 biz req 3 / MOVE-3799 biz req 2 — "active employees" is
  // Active + Suspended, the same rule Leave's listing applies.
  const activeEmployees = useMemo(() => LEAVE_EMPLOYEES.filter(isListedOnLeavePage), [])

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (
      HR_CLAIMS
        // Biz req 3 — full-text search over Claim No., Claim Type and Remarks.
        .filter((c) => !q || [c.claimNo, hrClaimTypeLabel(c), ...remarksLines(c)].some((s) => s.toLowerCase().includes(q)))
        .filter((c) => !filters.employees.length || filters.employees.includes(c.employeeId))
        .filter((c) => !filters.departments.length || filters.departments.includes(employeeDepartment(c.employeeId) as Department))
        .filter((c) => !filters.types.length || filters.types.includes(c.type))
        .filter((c) => !filters.statuses.length || filters.statuses.includes(c.status))
        .filter((c) => inRange(c.createdOn, filters.submitted) && inRange(c.lastUpdatedOn, updated))
        // Biz req 2 — default sort is last updated, newest first.
        .sort((a, b) => b.lastUpdatedOn.localeCompare(a.lastUpdatedOn))
    )
  }, [search, updated, filters, version])

  const count = [filters.employees.length, filters.departments.length, filters.types.length, filters.statuses.length, filters.submitted].filter(Boolean).length
  const activeHighlight = count === 1 && filters.statuses.length === 1 && !search && !updated ? filters.statuses[0] : null

  /** MOVE-3797 biz req 2 — a highlight overrides every search/filter already applied; clicking it again clears it. */
  const toggleHighlight = (status: HrClaimStatus) => {
    setSearch('')
    setUpdated(null)
    setFilters(activeHighlight === status ? NO_FILTERS : { ...NO_FILTERS, statuses: [status] })
  }

  const changed = (msg: string) => {
    messageApi.success(msg)
    setVersion((v) => v + 1)
  }

  return (
    <ListPage>
      {messageHolder}
      <StatCards total={HR_CLAIMS.length} items={HIGHLIGHTS.map((status) => ({
        label: status, value: HR_CLAIMS.filter((c) => c.status === status).length,
        active: activeHighlight === status, onClick: () => toggleHighlight(status),
      }))} />

      <ListToolbar date={updated} onDate={setUpdated} search={search} onSearch={setSearch} searchPlaceholder="Search Claims">
        <FilterButton count={count}>
          <FilterPanel onClear={() => setFilters(NO_FILTERS)}>
            <MultiFilter label="Employee" value={filters.employees} options={activeEmployees.map((e) => ({ value: e.id, label: fullName(e) }))} onChange={(employees) => patch({ employees })} />
            <MultiFilter label="Department" value={filters.departments} options={DEPARTMENTS} onChange={(departments) => patch({ departments })} />
            <MultiFilter label="Claim Type" value={filters.types} options={HR_CLAIM_TYPES} onChange={(types) => patch({ types })} />
            <MultiFilter label="Status" value={filters.statuses} options={HR_CLAIM_STATUSES} onChange={(statuses) => patch({ statuses })} />
            <FilterField label="Submitted On"><DatePicker.RangePicker format="DD MMM YYYY" value={filters.submitted} onChange={(submitted) => patch({ submitted })} /></FilterField>
          </FilterPanel>
        </FilterButton>
        {/* Biz req 4 — the listing's primary CTA. */}
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setSubmitOpen(true)}>Submit Claim</Button>
      </ListToolbar>

      <ListTable<HrClaim> noun="claims" rowKey="id" columns={COLUMNS} dataSource={rows} onRowClick={(c) => setSelectedId(c.id)} />

      <SubmitHrClaimDrawer
        open={submitOpen}
        employees={activeEmployees}
        onClose={() => setSubmitOpen(false)}
        onSubmitted={(msg) => {
          setSubmitOpen(false)
          changed(msg)
        }}
      />

      <HrClaimDetailsDrawer claim={HR_CLAIMS.find((c) => c.id === selectedId) ?? null} onClose={() => setSelectedId(null)} onChanged={changed} />
    </ListPage>
  )
}
