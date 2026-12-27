// Account Management (top-level, after Staff). Listing sizes from UAT (/account-management, 22 Dec 2026);
// drawers and modals from Jira MOVE-4449 (no Figma frame in Screen Compare). See
// knowledge/modules/ACCOUNT_MANAGEMENT_CODE.md.

import { useState } from 'react'
import { useUrlParam } from '@/url'
import { Button, Tabs, message } from 'antd'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import { ListPage } from '../uat'
import { ACCOUNTS_SEED, ACTIVITIES_SEED, CURRENT_USER, fullName, nowIso, type Account } from './amData'
import AccountsTab from './AccountsTab'
import ActivityTab from './ActivityTab'
import { AccountDetailDrawer, AccountFormDrawer, SuspendModal, UnsuspendModal, type AccountAction, type AccountForm } from './AccountDrawers'
import './am.css'

export default function ModuleRoot({ module, onNavigate }: { module: ModuleKey; onNavigate: (page: AppPage) => void }) {
  const [items, setItems] = useState<Account[]>(ACCOUNTS_SEED)
  const [tab, setTab] = useUrlParam<string>('tab', 'accounts')
  const [openId, setOpenId] = useUrlParam('open')
  const [form, setForm] = useState<null | { id?: string }>(null)
  const [modal, setModal] = useState<null | 'suspend' | 'unsuspend'>(null)
  const [msg, holder] = message.useMessage()
  const open = items.find((a) => a.id === openId)
  const editing = form?.id ? items.find((a) => a.id === form.id) : undefined
  const stamp = () => ({ on: nowIso(), by: CURRENT_USER })
  const patch = (id: string, p: Partial<Account>) => setItems((l) => l.map((a) => (a.id === id ? { ...a, ...p, updated: stamp() } : a)))

  const save = (v: AccountForm) => {
    const emp = v.type === 'Employee'
    const fields = { givenName: v.givenName.trim(), familyName: v.familyName.trim(), username: v.username.trim(), mobile: v.mobile, email: emp ? v.email.trim() || undefined : undefined, roles: emp ? v.roles : [] }
    if (editing) {
      patch(editing.id, fields)
      msg.success('Account edits saved successfully.')
      setOpenId(null) // MOVE-4456: back to the listing after Save
    } else {
      const n = Math.max(...items.map((a) => Number(a.id.slice(3)))) + 1
      setItems((l) => [{ id: `AC-${String(n).padStart(3, '0')}`, type: v.type!, country: '+65', status: 'Active', created: stamp(), updated: stamp(), ...fields }, ...l])
      msg.success('Account created successfully.')
      setTab('accounts')
    }
    setForm(null)
  }

  const onAction = (a: AccountAction) => {
    if (a === 'suspend' || a === 'unsuspend') setModal(a)
    else if (a === 'reset') msg.info(`Reset password link sent to ${open ? fullName(open) : 'the account'}. (KIV MOVE-4460)`)
    else msg.info('View Change History is not available yet. (KIV MOVE-4465)')
  }

  return (
    <AppLayout activeKey={module} breadcrumbItems={['Account Management']} onNavigate={onNavigate} pageTitle="Account Management">
      {holder}
      <ListPage top={2}>
        <Tabs
          activeKey={tab} onChange={setTab} tabBarGutter={32} tabBarStyle={{ margin: '0 0 16px' }}
          tabBarExtraContent={tab === 'accounts' ? <Button type="primary" onClick={() => setForm({})}>Create Account</Button> : null}
          items={[
            { key: 'accounts', label: 'Accounts', children: <AccountsTab items={items} onOpen={setOpenId} /> },
            { key: 'activity', label: 'Activity', children: <ActivityTab accounts={items} activities={ACTIVITIES_SEED} /> },
          ]}
        />
      </ListPage>
      <AccountDetailDrawer account={open} open={!!open && !form} onClose={() => setOpenId(null)} onEdit={() => open && setForm({ id: open.id })} onAction={onAction} />
      {form && (
        <AccountFormDrawer
          open account={editing} others={items} onClose={() => setForm(null)} onSave={save}
          toastError={(t) => msg.error(t)}
        />
      )}
      <SuspendModal
        account={open} open={modal === 'suspend'} onCancel={() => setModal(null)} toastError={(t) => msg.error(t)}
        onConfirm={(reason) => { patch(open!.id, { status: 'Suspended', suspended: { on: nowIso(), by: CURRENT_USER, reason } }); setModal(null); msg.success(`${fullName(open!)} has been suspended.`) }}
      />
      <UnsuspendModal
        account={open} open={modal === 'unsuspend'} onCancel={() => setModal(null)}
        onConfirm={() => { patch(open!.id, { status: 'Active', suspended: undefined }); setModal(null); msg.success(`${fullName(open!)} has been unsuspended.`) }}
      />
    </AppLayout>
  )
}
