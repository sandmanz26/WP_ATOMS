// Employees listing (EMP-01; UAT_SPEC.md /employees): three count cards, toolbar, table.

import { useMemo, useState } from 'react'
import { Button } from 'antd'
import { EditOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { FilterButton, ListPage, ListTable, ListToolbar, StatCards, TwoLine, type DateRange } from '../uat'
import FilterPanel, { MultiFilter } from './FilterPanel'
import { EmployeeStatusTag } from './EmployeeDetails'
import {
  ELIGIBILITY_OPTIONS, EMPLOYMENT_STATUSES, HIGHLIGHTS, fmtDate, fromNow, fullName,
  type Eligibility, type Employee, type EmploymentStatus, type HighlightKey,
} from './employeesData'

interface Filters { eligibility: Eligibility[]; company: string[]; department: string[]; role: string[]; status: EmploymentStatus[] }
const NO_FILTERS: Filters = { eligibility: [], company: [], department: [], role: [], status: [] }

const has = <T,>(picked: T[], v?: T) => !picked.length || (v !== undefined && picked.includes(v))
const by = (val: (e: Employee) => string | undefined) => (a: Employee, b: Employee) => (val(a) ?? '').localeCompare(val(b) ?? '')

export default function EmployeeListPage({ employees, onCreate, onOpen, onEdit, onDelete }: { onEdit: (e: Employee) => void; onDelete: (e: Employee) => void; employees: Employee[]; onCreate: () => void; onOpen: (e: Employee) => void }) {
  const [search, setSearch] = useState('')
  const [updated, setUpdated] = useState<DateRange>(null)
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [highlight, setHighlight] = useState<HighlightKey | null>(null)
  const patch = (p: Partial<Filters>) => setFilters((f) => ({ ...f, ...p }))

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    const card = HIGHLIGHTS.find((h) => h.key === highlight)
    return employees
      .filter((e) => !card || card.match(e))
      .filter((e) => !q || [fullName(e), e.eligibility, e.hiringCompany, e.department, e.jobTitle, e.accessRole].some((s) => s?.toLowerCase().includes(q)))
      .filter((e) => !updated || ((!updated[0] || !dayjs(e.updatedOn).isBefore(updated[0], 'day')) && (!updated[1] || !dayjs(e.updatedOn).isAfter(updated[1], 'day'))))
      .filter((e) => has(filters.eligibility, e.eligibility) && has(filters.company, e.hiringCompany) && has(filters.department, e.department)
        && has(filters.role, e.accessRole) && has(filters.status, e.status))
      // Newest update first unless a column is sorted.
      .sort((a, b) => b.updatedOn.localeCompare(a.updatedOn))
  }, [employees, search, updated, filters, highlight])

  const columns: ColumnsType<Employee> = [
    { title: 'Full Name', width: 200, sorter: by(fullName), render: (_, e) => fullName(e) },
    { title: 'Employment Eligibility', width: 200, sorter: by((e) => e.eligibility), dataIndex: 'eligibility' },
    { title: 'Hiring Company', width: 180, sorter: by((e) => e.hiringCompany), render: (_, e) => e.hiringCompany || '-' },
    { title: 'Department', width: 160, sorter: by((e) => e.department), render: (_, e) => e.department || '-' },
    { title: 'Job Title', width: 180, sorter: by((e) => e.jobTitle), render: (_, e) => e.jobTitle || '-' },
    { title: 'Access Role', width: 180, render: (_, e) => e.accessRole || '-' },
    { title: 'Employee Status', width: 160, sorter: by((e) => e.status), render: (_, e) => <EmployeeStatusTag status={e.status} /> },
    { title: 'Last Login', width: 200, render: (_, e) => (e.lastLogin ? <TwoLine main={fmtDate(e.lastLogin)} sub={fromNow(e.lastLogin)} /> : '-') },
    { title: 'Last Updated On', width: 200, sorter: by((e) => e.updatedOn), render: (_, e) => <TwoLine main={fmtDate(e.updatedOn)} sub={fromNow(e.updatedOn)} /> },
  ]

  const values = (val: (e: Employee) => string | undefined) => [...new Set(employees.map(val))].filter((v): v is string => !!v).sort()

  return (
    <ListPage>
      <StatCards total={employees.length} items={HIGHLIGHTS.map((h) => ({
        label: h.label, value: employees.filter(h.match).length, active: highlight === h.key,
        onClick: () => setHighlight(highlight === h.key ? null : h.key),
      }))} />
      <ListToolbar date={updated} onDate={setUpdated} search={search} onSearch={setSearch} searchPlaceholder="Search Employees">
        <FilterButton count={Object.values(filters).filter((v) => v.length > 0).length}>
          <FilterPanel onClear={() => setFilters(NO_FILTERS)}>
            <MultiFilter label="Employment Eligibility" value={filters.eligibility} options={ELIGIBILITY_OPTIONS} onChange={(eligibility) => patch({ eligibility })} />
            <MultiFilter label="Hiring Company" value={filters.company} options={values((e) => e.hiringCompany)} onChange={(company) => patch({ company })} />
            <MultiFilter label="Department" value={filters.department} options={values((e) => e.department)} onChange={(department) => patch({ department })} />
            <MultiFilter label="Access Role" value={filters.role} options={values((e) => e.accessRole)} onChange={(role) => patch({ role })} />
            <MultiFilter label="Employee Status" value={filters.status} options={EMPLOYMENT_STATUSES} onChange={(status) => patch({ status })} />
          </FilterPanel>
        </FilterButton>
        <Button type="primary" onClick={onCreate}>Create Employee</Button>
      </ListToolbar>
      <ListTable<Employee>
        rowActs={(e) => ({ name: fullName(e), items: [{ key: 'edit', label: 'Edit', icon: <EditOutlined />, onClick: () => onEdit(e) }], remove: e.status === 'Draft' ? { gone: 'This draft employee will be removed.', run: () => onDelete(e) } : undefined })}
        noun="employees" rowKey="id" columns={columns} dataSource={rows} onRowClick={onOpen} />
    </ListPage>
  )
}
