// Account details drawer (MOVE-4455), Create / Edit drawer (MOVE-4450 / MOVE-4456) and the
// Suspend / Unsuspend modals (MOVE-4453 / MOVE-4457). Rules: ACCOUNT_MANAGEMENT_KNOWLEDGE.md §4–7, §13–16.

import { useState, type ReactNode } from 'react'
import { Button, Drawer, Dropdown, Input, Modal, Select, Space, Tooltip } from 'antd'
import { DownOutlined } from '@ant-design/icons'
import { THEME } from '../detailmix/theme'
import { DetailDrawer, DetailGrid, DetailSection, TwoLine } from '../uat'
import { ACCOUNT_TYPES, ROLES, ago, fmtDateTime, fullName, type Account, type AccountType } from './amData'
import { AccountStatusTag } from './AccountsTab'

const when = (s: { on: string }) => <TwoLine main={fmtDateTime(s.on)} sub={ago(s.on)} />
export type AccountAction = 'reset' | 'suspend' | 'unsuspend' | 'history'

export function AccountDetailDrawer({ account, open, onClose, onEdit, onAction }: {
  account?: Account; open: boolean; onClose: () => void; onEdit: () => void; onAction: (a: AccountAction) => void
}) {
  const { on } = THEME.use()
  const a = account
  const deact = a?.status === 'Deactivated'
  // MOVE-4455 action rules; disabled items carry a tooltip (copy master list: "Tooltip: disable … button").
  const item = (key: AccountAction, label: string, enabled: boolean, why: string) => ({
    key, disabled: !enabled, label: enabled ? label : <Tooltip title={why} placement="left"><span>{label}</span></Tooltip>,
  })
  const items = a ? [
    item('reset', 'Reset Password', !deact, 'Password cannot be reset for a deactivated account'),
    item('suspend', 'Suspend', a.status === 'Active', a.status === 'Suspended' ? 'This account is already suspended' : 'Only active accounts can be suspended'),
    item('unsuspend', 'Unsuspend', a.status === 'Suspended', 'Only suspended accounts can be unsuspended'),
    item('history', 'View Change History', true, ''),
  ] : []
  return (
    <DetailDrawer
      open={open} onClose={onClose} title={a && fullName(a)} status={a && <AccountStatusTag status={a.status} />}
      facts={a && [{ label: 'Account Type', value: a.type }, { label: 'Mobile Number', value: `${a.country} ${a.mobile.slice(0, 4)} ${a.mobile.slice(4)}` }]}
      actions={on ? { items, onClick: ({ key }) => onAction(key as AccountAction) } : undefined} onEdit={on ? onEdit : undefined} editOff={deact}
      extra={(
        <>
          <Dropdown trigger={['click']} placement="bottomRight" menu={{ items, onClick: ({ key }) => onAction(key as AccountAction) }}>
            <Button>Actions <DownOutlined /></Button>
          </Dropdown>
          <Tooltip title={deact ? 'A deactivated account cannot be edited' : undefined}>
            <Button type="primary" disabled={deact} onClick={onEdit}>Edit</Button>
          </Tooltip>
        </>
      )}
    >
      {a && (
        <>
          <DetailSection title="Basic Information">
            <DetailGrid items={[
              { label: 'Account Type', value: a.type },
              { label: 'Username', value: a.username },
              { label: 'Mobile Number', value: `${a.country} ${a.mobile.slice(0, 4)} ${a.mobile.slice(4)}` },
              { label: 'Work Email', value: a.email || '-' },
              { label: 'Access Roles', value: a.roles.join(', ') || '-', span: 2 },
            ]} />
          </DetailSection>
          <DetailSection title="Additional Information">
            <DetailGrid items={[
              { label: 'Created On', value: when(a.created) },
              { label: 'Created By', value: a.created.by },
              { label: 'Last Updated On', value: when(a.updated) },
              { label: 'Last Updated By', value: a.updated.by },
              ...(a.status === 'Suspended' && a.suspended ? [
                { label: 'Suspended On', value: when(a.suspended) },
                { label: 'Suspended By', value: a.suspended.by },
                { label: 'Reason for Suspension', value: a.suspended.reason, span: 2 as const },
              ] : []),
            ]} />
          </DetailSection>
        </>
      )}
    </DetailDrawer>
  )
}

export interface AccountForm { type?: AccountType; givenName: string; familyName: string; username: string; mobile: string; email: string; roles: string[] }
type Err = Partial<Record<keyof AccountForm, string>>

export function AccountFormDrawer({ open, account, others, onClose, onSave, toastError }: {
  open: boolean; account?: Account; others: Account[]; onClose: () => void; onSave: (v: AccountForm) => void; toastError: (t: string) => void
}) {
  const editing = !!account
  const init = (): AccountForm => account
    ? { type: account.type, givenName: account.givenName, familyName: account.familyName, username: account.username, mobile: account.mobile, email: account.email ?? '', roles: account.roles }
    : { givenName: '', familyName: '', username: '', mobile: '', email: '', roles: [] }
  const [v, setV] = useState<AccountForm>(init)
  const [touchedUser, setTouchedUser] = useState(editing)
  const [err, setErr] = useState<Err>({})
  const emp = v.type === 'Employee'
  const set = (p: Partial<AccountForm>) => {
    const next = { ...v, ...p }
    // Username is auto-filled from given + family name until the user edits it (MOVE-4450).
    if (!touchedUser && ('givenName' in p || 'familyName' in p)) next.username = `${next.givenName}${next.familyName}`.replace(/\s+/g, '').toLowerCase()
    setV(next)
    const cleared = { ...err }; (Object.keys(p) as (keyof AccountForm)[]).forEach((k) => delete cleared[k]); if ('givenName' in p || 'familyName' in p) delete cleared.username
    setErr(cleared)
  }
  const save = () => {
    const e: Err = {}
    if (!v.type) e.type = 'Please select an account type'
    if (!v.givenName.trim()) e.givenName = 'Please enter a given name'
    if (!v.familyName.trim()) e.familyName = 'Please enter a family name'
    if (!v.username.trim()) e.username = 'Please enter a username'
    else if (others.some((o) => o.id !== account?.id && o.username === v.username.trim())) e.username = 'This username is already taken'
    if (!/^\d{8}$/.test(v.mobile)) e.mobile = v.mobile ? 'Please enter an 8-digit mobile number' : 'Please enter a mobile number'
    if (emp && v.email && !/^\S+@\S+\.\S+$/.test(v.email)) e.email = 'Please enter a valid email'
    if (emp && !v.roles.length) e.roles = 'Please select at least one access role'
    setErr(e)
    if (Object.keys(e).length) return toastError(editing ? 'Unable to save account. Please check the highlighted fields.' : 'Unable to create account. Please check the highlighted fields.')
    onSave(v)
  }
  const field = (label: string, k: keyof AccountForm, node: ReactNode, req = true) => (
    <div className="amx-field">
      <div className="amx-field-label">{req && <span className="req">*</span>}{label}</div>
      {node}
      {err[k] && <div className="amx-err">{err[k]}</div>}
    </div>
  )
  return (
    <Drawer
      open={open} onClose={onClose} width={603} destroyOnHidden
      title={editing ? `Edit ${fullName(account!)}` : 'Create ATOMS Account'}
      footer={<div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}><Button onClick={onClose}>Cancel</Button><Button type="primary" onClick={save}>{editing ? 'Save' : 'Create'}</Button></div>}
    >
      {field('Account Type', 'type', <Select aria-label="Account Type" placeholder="Select account type" style={{ width: '100%' }} disabled={editing} value={v.type} status={err.type ? 'error' : undefined}
        onChange={(t) => set({ type: t })} options={ACCOUNT_TYPES.map((t) => ({ value: t, label: t }))} />)}
      <div className="amx-pair">
        {field('Given Name', 'givenName', <Input aria-label="Given Name" maxLength={50} value={v.givenName} status={err.givenName ? 'error' : undefined} onChange={(e) => set({ givenName: e.target.value })} />)}
        {field('Family Name', 'familyName', <Input aria-label="Family Name" maxLength={50} value={v.familyName} status={err.familyName ? 'error' : undefined} onChange={(e) => set({ familyName: e.target.value })} />)}
      </div>
      {field('Username', 'username', <Input aria-label="Username" maxLength={50} value={v.username} status={err.username ? 'error' : undefined} onChange={(e) => { setTouchedUser(true); set({ username: e.target.value }) }} />)}
      {field('Mobile Number', 'mobile', (
        <Space.Compact block>
          <Select aria-label="Country code" value="+65" style={{ width: 110 }} options={[{ value: '+65', label: '🇸🇬 +65' }, { value: '+60', label: '🇲🇾 +60' }]} />
          <Input aria-label="Mobile Number" value={v.mobile} maxLength={8} status={err.mobile ? 'error' : undefined} onChange={(e) => set({ mobile: e.target.value.replace(/\D/g, '') })} />
        </Space.Compact>
      ))}
      {emp && field('Work Email', 'email', <Input aria-label="Work Email" value={v.email} status={err.email ? 'error' : undefined} onChange={(e) => set({ email: e.target.value })} />, false)}
      {emp && field('Access Roles', 'roles', <Select mode="multiple" showSearch allowClear aria-label="Access Roles" placeholder="Select access roles" style={{ width: '100%' }} value={v.roles} status={err.roles ? 'error' : undefined}
        onChange={(r) => set({ roles: r })} options={ROLES.map((r) => ({ value: r, label: r }))} />)}
    </Drawer>
  )
}

export function SuspendModal({ account, open, onCancel, onConfirm, toastError }: { account?: Account; open: boolean; onCancel: () => void; onConfirm: (reason: string) => void; toastError: (t: string) => void }) {
  const [reason, setReason] = useState('')
  const [err, setErr] = useState(false)
  const close = () => { setReason(''); setErr(false); onCancel() }
  return (
    <Modal open={open} onCancel={close} width={480} title={account ? `Suspend ${fullName(account)}?` : ''} destroyOnHidden
      footer={[<Button key="c" onClick={close}>Cancel</Button>, <Button key="o" type="primary" danger onClick={() => {
        if (!reason.trim()) { setErr(true); return toastError('Unable to suspend account. Please enter a reason for suspension.') }
        onConfirm(reason.trim()); setReason(''); setErr(false)
      }}>Confirm</Button>]}>
      <p style={{ margin: '0 0 16px' }}>The account will be logged out and will not be able to log in until it is unsuspended.</p>
      <div className="amx-field-label"><span className="req">*</span>Reason for Suspension</div>
      <Input.TextArea aria-label="Reason for Suspension" rows={3} maxLength={120} showCount value={reason} status={err ? 'error' : undefined} onChange={(e) => { setReason(e.target.value); setErr(false) }} />
      {err && <div className="amx-err">Please enter a reason for suspension</div>}
    </Modal>
  )
}

export function UnsuspendModal({ account, open, onCancel, onConfirm }: { account?: Account; open: boolean; onCancel: () => void; onConfirm: () => void }) {
  return (
    <Modal open={open} onCancel={onCancel} width={480} title={account ? `Unsuspend ${fullName(account)}?` : ''} destroyOnHidden
      footer={[<Button key="c" onClick={onCancel}>Cancel</Button>, <Button key="o" type="primary" onClick={onConfirm}>Confirm</Button>]}>
      <p style={{ margin: '0 0 16px' }}>The account will be able to log in again.</p>
    </Modal>
  )
}
