// Role Table tab (ROL-02): search by role name, role-group filter, sortable table.

import { useMemo, useState } from 'react'
import type { ColumnsType } from 'antd/es/table'
import { FilterButton, ListTable, ListToolbar, TwoLine } from '../uat'
import FilterPanel, { MultiFilter } from '../employees/FilterPanel'
import { ROLE_GROUPS, fmtDate, fromNow, type Role, type RoleGroup } from './roleData'

const by = (key: 'title' | 'group' | 'created' | 'updated') => (a: Role, b: Role) => a[key].localeCompare(b[key])

const COLUMNS: ColumnsType<Role> = [
  // UAT starts with an empty column (ROL-02).
  { key: 'lead', width: 140, render: () => null },
  { title: 'Role Title', width: 324, sorter: by('title'), dataIndex: 'title' },
  { title: 'Role Group', width: 348, sorter: by('group'), dataIndex: 'group' },
  { title: 'Date Created', width: 174, sorter: by('created'), render: (_, r) => fmtDate(r.created) },
  { title: 'Date Last Updated', width: 172, sorter: by('updated'), render: (_, r) => <TwoLine main={fmtDate(r.updated)} sub={fromNow(r.updated)} /> },
]

export default function RoleTableTab({ roles, onOpen }: { roles: Role[]; onOpen: (id: string) => void }) {
  const [q, setQ] = useState('')
  const [groups, setGroups] = useState<RoleGroup[]>([])

  const rows = useMemo(() => roles
    .filter((r) => r.title.toLowerCase().includes(q.trim().toLowerCase()))
    .filter((r) => !groups.length || groups.includes(r.group)), [roles, q, groups])

  return (
    <>
      {/* UAT leaves 16 between the toolbar and the table on this page (ROL-02). */}
      <div style={{ paddingBottom: 8 }}>
        <ListToolbar search={q} onSearch={setQ} searchPlaceholder="Search by role name" searchWidth={300}>
          <FilterButton count={groups.length ? 1 : 0}>
            <FilterPanel onClear={() => setGroups([])}>
              <MultiFilter label="Role Group" value={groups} options={ROLE_GROUPS} onChange={setGroups} />
            </FilterPanel>
          </FilterButton>
        </ListToolbar>
      </div>
      <ListTable<Role> noun="roles" rowKey="id" columns={COLUMNS} dataSource={rows} onRowClick={(r) => onOpen(r.id)} />
    </>
  )
}
