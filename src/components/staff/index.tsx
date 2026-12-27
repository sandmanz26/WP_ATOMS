// Staff module, rebuilt from production screenshots STF-01…STF-05 (Figma Screen Compare 162:60)
// and sized from UAT_SPEC.md. One page with two tabs (Staff, Staff Activity), the staff drawer and
// the "Create new staff" modal. See knowledge/modules/STAFF_CODE.md.

import { useState } from 'react'
import { useUrlDrawer, useUrlParam } from '@/url'
import { Button, Modal, Tabs, message } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import { ListPage } from '../uat'
import { INITIAL_STAFF, fullName, type Staff } from './staffData'
import StaffListPage from './StaffListPage'
import StaffActivityTab from './StaffActivityTab'
import StaffDrawer from './StaffDrawer'
import CreateStaffModal, { type CreateStaffValues } from './CreateStaffModal'

const now = () => dayjs().format('YYYY-MM-DDTHH:mm:ss')

export default function ModuleRoot({ module, onNavigate }: { module: ModuleKey; onNavigate: (page: AppPage) => void }) {
  const [staff, setStaff] = useState<Staff[]>(INITIAL_STAFF)
  const [tab, setTab] = useUrlParam<string>('tab', 'staff')
  // `n` gives every opening a fresh form.
  const [form, setForm] = useState<{ open: boolean; staff?: Staff; n: number }>({ open: false, n: 0 })
  const [selectedId, drawerOpen, openDrawer] = useUrlDrawer()
  const [msg, msgHolder] = message.useMessage()
  const [modal, modalHolder] = Modal.useModal()

  const openForm = (s?: Staff) => setForm((f) => ({ open: true, staff: s, n: f.n + 1 }))
  const patch = (id: string, p: Partial<Staff>) => setStaff((list) => list.map((s) => (s.id === id ? { ...s, ...p, updatedOn: now() } : s)))

  const save = (v: CreateStaffValues) => {
    const fields = {
      username: v.username.trim(),
      givenName: v.givenName.trim(),
      familyName: v.familyName.trim(),
      email: v.email.trim(),
      departments: v.departments,
      jobTitle: v.jobTitle.trim(),
      phone: v.phone,
      employmentDate: v.employmentDate.format('YYYY-MM-DD'),
      roles: v.roles,
    }
    if (form.staff) {
      patch(form.staff.id, fields)
      msg.success('Staff updated successfully')
    } else {
      setStaff((list) => [{ id: `stf-${Date.now()}`, ...fields, status: 'Active', updatedOn: now() }, ...list])
      setTab('staff')
      msg.success('Staff created successfully')
    }
    setForm((f) => ({ ...f, open: false }))
  }

  const remove = (s: Staff) => modal.confirm({
    title: `Delete ${fullName(s)}?`, content: 'This staff will be removed. This cannot be undone.',
    okText: 'Delete', okButtonProps: { danger: true },
    onOk: () => { setStaff((list) => list.filter((x) => x.id !== s.id)); msg.success('Staff deleted') },
  })

  const suspend = (s: Staff) => {
    const back = s.status === 'Suspended'
    modal.confirm({
      title: `${back ? 'Unsuspend' : 'Suspend'} ${fullName(s)}?`,
      content: back ? 'This staff will be able to log in again.' : 'This staff will not be able to log in until unsuspended.',
      okText: 'Confirm', okButtonProps: { danger: !back },
      onOk: () => { patch(s.id, { status: back ? 'Active' : 'Suspended' }); msg.success(`${fullName(s)} has been ${back ? 'unsuspended' : 'suspended'}`) },
    })
  }

  const resetPassword = (s: Staff) => modal.confirm({
    title: `Reset password for ${fullName(s)}?`, content: `A reset password link will be sent to ${s.email}.`,
    okText: 'Confirm', onOk: () => { msg.success(`Reset password link sent to ${s.email}`) },
  })

  return (
    <AppLayout activeKey={module} breadcrumbItems={['Staff']} onNavigate={onNavigate} pageTitle="Staff">
      {msgHolder}{modalHolder}
      <ListPage top={2}>
        <Tabs
          activeKey={tab} onChange={setTab} tabBarGutter={32} tabBarStyle={{ margin: '0 0 16px' }}
          tabBarExtraContent={<Button type="primary" icon={<PlusOutlined />} onClick={() => openForm()}>Create Staff</Button>}
          items={[
            { key: 'staff', label: 'Staff', children: <StaffListPage staff={staff} onOpen={(s) => { openDrawer(s.id) }} onEdit={openForm} onDelete={remove} /> },
            { key: 'activity', label: 'Staff Activity', children: <StaffActivityTab staff={staff} /> },
          ]}
        />
      </ListPage>
      <StaffDrawer staff={staff.find((s) => s.id === selectedId)} open={drawerOpen && staff.some((s) => s.id === selectedId)} onClose={() => openDrawer(null)} onSuspend={suspend} onResetPassword={resetPassword} />
      <CreateStaffModal key={form.n} open={form.open} staff={form.staff} others={staff} onCancel={() => setForm((f) => ({ ...f, open: false }))} onSave={save} />
    </AppLayout>
  )
}
