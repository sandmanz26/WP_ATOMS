// Accounts tab (UAT_SPEC.md /account-management + MOVE-4452): toolbar, filter popover, table.

import { useMemo, useState } from 'react'
import { DatePicker, Select, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { FilterButton, FilterField, ListTable, ListToolbar, TwoLine, type DateRange } from '../uat'
import FilterPanel, { MultiFilter } from '../employees/FilterPanel'
import { ACCOUNT_STATUSES, ACCOUNT_TYPES, ROLES, ago, fmtDateTime, fullName, type Account, type AccountStatus } from './amData'

interface Filters { names: string[]; roles: string[]; type?: string; status: AccountStatus[]; login: DateRange }
const NONE: Filters = { names: [], roles: [], status: [], login: null }

export function AccountStatusTag({ status }: { status: AccountStatus }) {
  return <Tag color={status === 'Active' ? 'success' : status === 'Suspended' ? 'warning' : 'error'}>{status}</Tag>
}

export const inRange = (iso: string | undefined, r: DateRange) =>
  !r || (!!iso && (!r[0] || !dayjs(iso).isBefore(r[0], 'day')) && (!r[1] || !dayjs(iso).isAfter(r[1], 'day')))

export default function AccountsTab({ items, onOpen }: { items: Account[]; onOpen: (id: string) => void }) {
  const [updated, setUpdated] = useState<DateRange>(null)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<Filters>(NONE)
  const patch = (f: Partial<Filters>) => setFilters((x) => ({ ...x, ...f }))

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return items
      .filter((a) => inRange(a.updated.on, updated) && inRange(a.lastLogin, filters.login))
      .filter((a) => !filters.names.length || filters.names.includes(a.id))
      .filter((a) => !filters.roles.length || a.roles.some((r) => filters.roles.includes(r)))
      .filter((a) => !filters.type || a.type === filters.type)
      .filter((a) => !filters.status.length || filters.status.includes(a.status))
      .filter((a) => !q || fullName(a).toLowerCase().includes(q) || a.roles.some((r) => r.toLowerCase().includes(q)))
      // MOVE-4452 — newest update first unless a column is sorted.
      .sort((a, b) => dayjs(b.updated.on).valueOf() - dayjs(a.updated.on).valueOf())
  }, [items, search, updated, filters])

  const columns: ColumnsType<Account> = [
    { title: 'Full Name', width: 200, sorter: (a, b) => fullName(a).localeCompare(fullName(b)), render: (_, a) => fullName(a) },
    { title: 'Account Type', width: 180, sorter: (a, b) => a.type.localeCompare(b.type), dataIndex: 'type' },
    { title: 'Access Roles', width: 320, render: (_, a) => a.roles.join(', ') || '-' },
    { title: 'Last Login', width: 170, render: (_, a) => (a.lastLogin ? fmtDateTime(a.lastLogin) : '-') },
    { title: 'Account Status', width: 140, render: (_, a) => <AccountStatusTag status={a.status} /> },
    { title: 'Last Updated', width: 170, sorter: (a, b) => dayjs(a.updated.on).valueOf() - dayjs(b.updated.on).valueOf(), render: (_, a) => <TwoLine main={fmtDateTime(a.updated.on)} sub={ago(a.updated.on)} /> },
  ]

  const count = [filters.names.length, filters.roles.length, filters.type, filters.status.length, filters.login].filter(Boolean).length

  return (
    <>
      {/* UAT leaves 16 between the toolbar and the table on this page. */}
      <div style={{ paddingBottom: 8 }}>
        <ListToolbar date={updated} onDate={setUpdated} dateWidth={236} search={search} onSearch={setSearch} searchPlaceholder="Search Accounts" searchWidth={170}>
          <FilterButton width={600} count={count}>
            <FilterPanel heading="Filter" pad={12} headGap={24} onClear={() => setFilters(NONE)}>
              <MultiFilter label="Full Name" value={filters.names} options={items.map((a) => ({ value: a.id, label: fullName(a) }))} onChange={(names) => patch({ names })} />
              <MultiFilter label="Access Roles" value={filters.roles} options={ROLES} onChange={(roles) => patch({ roles })} />
              <FilterField label="Account Type"><Select allowClear aria-label="Account Type" value={filters.type} onChange={(type) => patch({ type })} options={ACCOUNT_TYPES.map((r) => ({ value: r, label: r }))} /></FilterField>
              <MultiFilter label="Account Status" value={filters.status} options={ACCOUNT_STATUSES} onChange={(status) => patch({ status })} />
              <FilterField label="Last Login"><DatePicker.RangePicker format="DD MMM YYYY" value={filters.login} onChange={(login) => patch({ login })} /></FilterField>
            </FilterPanel>
          </FilterButton>
        </ListToolbar>
      </div>
      <ListTable<Account> noun="accounts" rowKey="id" columns={columns} dataSource={rows} onRowClick={(a) => onOpen(a.id)} />
    </>
  )
}
