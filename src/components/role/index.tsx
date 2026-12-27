// Roles and Permissions module, rebuilt from production screenshots ROL-01…ROL-05 (docs/screens,
// Figma Screen Compare 162:122). Tabs: Edit Permissions (roles list + overview / permission editor)
// and Role Table; Create Role modal. See knowledge/modules/ROLE_CODE.md.

import { useState } from 'react'
import { useUrlParam } from '@/url'
import { Button, Tabs, message } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import { ListPage } from '../uat'
import { INITIAL_ROLES, NOW, type Role } from './roleData'
import EditPermissionsTab from './EditPermissionsTab'
import RoleTableTab from './RoleTableTab'
import CreateRoleModal from './CreateRoleModal'
import './role.css'

const LAST_KEY = 'wp-role-last-opened'
const readLast = () => { try { return localStorage.getItem(LAST_KEY) } catch { return null } }
const writeLast = (id: string | null) => { try { id ? localStorage.setItem(LAST_KEY, id) : localStorage.removeItem(LAST_KEY) } catch { /* ignore */ } }

export default function ModuleRoot({ module, onNavigate }: { module: ModuleKey; onNavigate: (page: AppPage) => void }) {
  const [roles, setRoles] = useState<Role[]>(INITIAL_ROLES)
  const [tab, setTab] = useUrlParam<'edit' | 'table'>('tab', 'edit')
  // "Your last opened role is remembered on this device" (ROL-01).
  const [selectedId, setSelectedId] = useState<string | null>(() => {
    const id = readLast()
    return INITIAL_ROLES.some((r) => r.id === id) ? id : null
  })
  const [createOpen, setCreateOpen] = useState(false)
  const [msg, msgHolder] = message.useMessage()

  const select = (id: string | null) => { setSelectedId(id); writeLast(id) }

  return (
    <AppLayout activeKey={module} breadcrumbItems={['Roles & Permissions']} onNavigate={onNavigate} pageTitle="Roles and Permissions">
      {msgHolder}
      <ListPage top={2}>
        <Tabs
          activeKey={tab} onChange={(k) => setTab(k as 'edit' | 'table')} tabBarGutter={32} tabBarStyle={{ margin: '0 0 16px' }}
          tabBarExtraContent={<Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>Create Role</Button>}
          items={[{ key: 'edit', label: 'Edit Permissions' }, { key: 'table', label: 'Role Table' }]}
        />
        {tab === 'edit'
          ? (
            <EditPermissionsTab
              roles={roles} selectedId={selectedId} onSelect={select}
              onChangeGrants={(id, granted) => setRoles((rs) => rs.map((r) => (r.id === id ? { ...r, granted, updated: NOW } : r)))}
              onDelete={(id) => { setRoles((rs) => rs.filter((r) => r.id !== id)); select(null); msg.success('Role deleted') }}
            />
          )
          : <RoleTableTab roles={roles} onOpen={(id) => { select(id); setTab('edit') }} />}
      </ListPage>
      <CreateRoleModal
        open={createOpen} onCancel={() => setCreateOpen(false)}
        onCreate={(v, setPermissions) => {
          const role: Role = { id: `r-${Date.now()}`, title: v.title, group: v.group, granted: [], created: NOW, updated: NOW }
          setRoles((rs) => [...rs, role])
          setCreateOpen(false)
          msg.success('Role created successfully')
          if (setPermissions) { select(role.id); setTab('edit') }
        }}
      />
    </AppLayout>
  )
}
