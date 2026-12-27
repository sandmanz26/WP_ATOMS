// Staff tab (STF-01, STF-05; UAT_SPEC.md /staff): search, filter popover and the staff table.

import { useMemo, useState } from 'react'
import { Avatar, Button, Tag, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { DeleteOutlined, EditOutlined } from '@ant-design/icons'
import { FilterButton, ListTable, ListToolbar, TwoLine } from '../uat'
import FilterPanel, { MultiFilter } from '../employees/FilterPanel'
import { ALL_ROLES, DEPARTMENTS, STAFF_STATUSES, formatDate, fullName, initials, type Staff, type StaffStatus } from './staffData'
import './staff.css'

interface StaffFilters { departments: string[]; jobTitles: string[]; roles: string[]; statuses: StaffStatus[] }
const NO_FILTERS: StaffFilters = { departments: [], jobTitles: [], roles: [], statuses: [] }

const STATUS_COLOR: Record<StaffStatus, string> = { Active: 'success', Suspended: 'warning', Inactive: 'default' }
export const StaffStatusTag = ({ status }: { status: StaffStatus }) => <Tag color={STATUS_COLOR[status]}>{status}</Tag>

const by = (val: (s: Staff) => string) => (a: Staff, b: Staff) => val(a).localeCompare(val(b))

export default function StaffListPage({ staff, onOpen, onEdit, onDelete }: {
  staff: Staff[]
  onOpen: (s: Staff) => void
  onEdit: (s: Staff) => void
  onDelete: (s: Staff) => void
}) {
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<StaffFilters>(NO_FILTERS)
  const patch = (p: Partial<StaffFilters>) => setFilters((f) => ({ ...f, ...p }))

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return staff
      .filter((s) => !q || [fullName(s), s.email, s.username, s.jobTitle ?? '', `+65 ${s.phone}`].some((v) => v.toLowerCase().includes(q)))
      .filter((s) => !filters.departments.length || s.departments.some((d) => filters.departments.includes(d)))
      .filter((s) => !filters.jobTitles.length || filters.jobTitles.includes(s.jobTitle ?? ''))
      .filter((s) => !filters.roles.length || s.roles.some((r) => filters.roles.includes(r)))
      .filter((s) => !filters.statuses.length || filters.statuses.includes(s.status))
  }, [staff, search, filters])

  const columns: ColumnsType<Staff> = [
    // The photo column; UAT shows it empty for everybody (STF-01).
    { key: 'photo', width: 92, fixed: 'left', render: () => null },
    {
      title: 'Staff', width: 218, fixed: 'left', sorter: by(fullName),
      render: (_, s) => (
        <div className="stf-staff">
          <Avatar size={32} className="stf-avatar">{initials(s)}</Avatar>
          <div title={`${fullName(s)}\n${s.email}`}><TwoLine main={fullName(s)} sub={s.email} /></div>
        </div>
      ),
    },
    { title: 'Departments', width: 150, render: (_, s) => s.departments.join(', ') || '-' },
    { title: 'Job Title', width: 150, sorter: by((s) => s.jobTitle ?? ''), render: (_, s) => s.jobTitle || '-' },
    { title: 'Contact Number', width: 150, render: (_, s) => `+65 ${s.phone}` },
    { title: 'Employment Date', width: 150, sorter: by((s) => s.employmentDate ?? ''), render: (_, s) => (s.employmentDate ? formatDate(s.employmentDate) : '-') },
    { title: 'Last Login', width: 150, render: (_, s) => (s.lastLogin ? <TwoLine main={formatDate(s.lastLogin)} sub={dayjs(s.lastLogin).fromNow()} /> : '-') },
    { title: 'Access Roles', width: 150, render: (_, s) => s.roles.join(', ') || '-' },
    { title: 'Last Update', width: 150, sorter: by((s) => s.updatedOn), render: (_, s) => <TwoLine main={formatDate(s.updatedOn)} sub={dayjs(s.updatedOn).fromNow()} /> },
    { title: 'Status', width: 152, sorter: by((s) => s.status), render: (_, s) => <StaffStatusTag status={s.status} /> },
    {
      title: 'Action', width: 119, onCell: () => ({ onClick: (e) => e.stopPropagation(), style: { cursor: 'default' } }),
      render: (_, s) => (
        <div style={{ display: 'flex', gap: 4 }}>
          <Tooltip title="Edit"><Button type="text" size="small" aria-label={`Edit ${fullName(s)}`} icon={<EditOutlined />} onClick={() => onEdit(s)} /></Tooltip>
          <Tooltip title="Delete"><Button type="text" size="small" danger aria-label={`Delete ${fullName(s)}`} icon={<DeleteOutlined />} onClick={() => onDelete(s)} /></Tooltip>
        </div>
      ),
    },
  ]

  const jobTitles = [...new Set(staff.flatMap((s) => (s.jobTitle ? [s.jobTitle] : [])))].sort()

  return (
    <>
      <ListToolbar search={search} onSearch={setSearch} searchPlaceholder="Search for staff" searchWidth={300}>
        <FilterButton width={656} count={Object.values(filters).filter((v) => v.length > 0).length}>
          <FilterPanel heading="Filter" pad={8} rowGap={48} clearGap={48} onClear={() => setFilters(NO_FILTERS)}>
            <MultiFilter label="Department" value={filters.departments} options={DEPARTMENTS} onChange={(departments) => patch({ departments })} />
            <MultiFilter label="Job Title" value={filters.jobTitles} options={jobTitles} onChange={(v) => patch({ jobTitles: v })} />
            <MultiFilter label="Access Role" value={filters.roles} options={ALL_ROLES} onChange={(roles) => patch({ roles })} />
            <MultiFilter label="Status" value={filters.statuses} options={STAFF_STATUSES} onChange={(statuses) => patch({ statuses })} />
          </FilterPanel>
        </FilterButton>
      </ListToolbar>
      <ListTable<Staff> noun="staff" rowKey="id" columns={columns} dataSource={rows} onRowClick={onOpen} />
    </>
  )
}
