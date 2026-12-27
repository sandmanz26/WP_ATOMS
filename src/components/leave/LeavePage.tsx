// MOVE-1975 — Leave listing. One row = one employee. Sizes and columns: UAT_SPEC.md /leave.

import { useMemo, useState } from 'react'
import { Button, Tag, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import {
  DEPARTMENTS,
  HIRING_COMPANIES,
  LEAVE_EMPLOYEES,
  fullName,
  isListedOnLeavePage,
  type Department,
  type HiringCompany,
  type LeaveEmployee,
} from './leaveData'
import { listingBalance } from './leaveLogic'
import { FilterButton, ListPage, ListTable, ListToolbar, TwoLine, type DateRange } from '../uat'
import FilterPanel, { MultiFilter } from '../employees/FilterPanel'
import { WhatsNewBanner } from './WhatsNew'
import type { AppPage } from '@/App'

dayjs.extend(relativeTime)

/** MOVE-3494 biz req 2 row 6 — a null entitlement reads as a dash. */
const balanceCell = (days: number | null) => (days === null ? '-' : `${days} ${days === 1 ? 'day' : 'days'}`)

const COLUMNS: ColumnsType<LeaveEmployee> = [
  // Biz req 2 — alphabetical, and MOVE-3416 defines the name as given + family, so that is what sorts.
  { title: 'Employee', width: 199, sorter: (a, b) => fullName(a).localeCompare(fullName(b)), render: (_, rec) => fullName(rec) },
  {
    title: 'Hiring Company',
    width: 199,
    // Biz req 1 — the most recently created contract shows; the rest hide behind "+n", with the
    // full list on hover so nothing is lost. UAT has no sorter here; MOVE-1975 biz req 2 asks for one.
    sorter: (a, b) => a.hiringCompanies[0].localeCompare(b.hiringCompanies[0]),
    render: (_, rec) => {
      const [first, ...rest] = rec.hiringCompanies
      return (
        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
          {first}
          {rest.length > 0 && <Tooltip title={rest.join(', ')}><Tag>+{rest.length}</Tag></Tooltip>}
        </div>
      )
    },
  },
  { title: 'Department', width: 199, dataIndex: 'department', sorter: (a, b) => a.department.localeCompare(b.department) },
  // Biz req 2 / acceptance criteria — the two balance columns are the ones that deliberately do NOT
  // sort. "AL Balance" is the driver or non-driver annual leave type, whichever the employee is
  // actually eligible for, for the current year.
  { title: 'AL Balance', width: 199, render: (_, rec) => balanceCell(listingBalance(rec, 'AL', dayjs().year())) },
  { title: 'ML Balance', width: 199, render: (_, rec) => balanceCell(listingBalance(rec, 'ML', dayjs().year())) },
  {
    title: 'Last Updated On',
    width: 165,
    sorter: (a, b) => a.lastUpdatedOn.localeCompare(b.lastUpdatedOn),
    render: (_, rec) => <TwoLine main={dayjs(rec.lastUpdatedOn).format('DD MMM YYYY')} sub={dayjs(rec.lastUpdatedOn).fromNow()} />,
  },
]

export default function LeavePage({ onNavigate }: { onNavigate: (page: AppPage) => void }) {
  const [search, setSearch] = useState('')
  const [companies, setCompanies] = useState<HiringCompany[]>([])
  const [departments, setDepartments] = useState<Department[]>([])
  const [updated, setUpdated] = useState<DateRange>(null)

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return (
      LEAVE_EMPLOYEES
        // Biz req 1 — active contracts only. Terminated, resigned and future
        // employees are in the dataset but never reach the table.
        .filter(isListedOnLeavePage)
        // Biz req 3 — the search bar is a full-text match on Employee alone.
        .filter((e) => !q || fullName(e).toLowerCase().includes(q))
        .filter((e) => !companies.length || e.hiringCompanies.some((c) => companies.includes(c)))
        .filter((e) => !departments.length || departments.includes(e.department))
        .filter((e) => !updated || ((!updated[0] || !dayjs(e.lastUpdatedOn).isBefore(updated[0], 'day')) && (!updated[1] || !dayjs(e.lastUpdatedOn).isAfter(updated[1], 'day'))))
        // Biz req 2 — default sort is last updated, newest first. AntD's own
        // sorters take over from here once a column header is clicked.
        .sort((a, b) => b.lastUpdatedOn.localeCompare(a.lastUpdatedOn))
    )
  }, [search, companies, departments, updated])

  return (
    <ListPage top={2}>
      <ListToolbar date={updated} onDate={setUpdated} search={search} onSearch={setSearch} searchPlaceholder="Search Employees">
        <FilterButton width={656} count={[companies.length, departments.length].filter(Boolean).length}>
          <FilterPanel heading="Filter" pad={8} clearGap={38} onClear={() => { setCompanies([]); setDepartments([]) }}>
            <MultiFilter label="Hiring Company" value={companies} options={HIRING_COMPANIES} onChange={setCompanies} />
            <MultiFilter label="Department" value={departments} options={DEPARTMENTS} onChange={setDepartments} />
          </FilterPanel>
        </FilterButton>
        {/* Biz req 4 — the listing's primary CTA. */}
        <Button type="primary" onClick={() => onNavigate({ type: 'leave-types' })}>Manage Leave Types</Button>
      </ListToolbar>

      {/* Biz req 4 — a row opens the employee's leave profile (MOVE-3494). */}
      <ListTable<LeaveEmployee>
        noun="employees"
        rowKey="id"
        columns={COLUMNS}
        dataSource={rows}
        onRowClick={(rec) => onNavigate({ type: 'leave-profile', employeeId: rec.id })}
      />

      {/* Our own review aid, not in UAT: it sits under the table so the listing keeps UAT's positions. */}
      <WhatsNewBanner />
    </ListPage>
  )
}
