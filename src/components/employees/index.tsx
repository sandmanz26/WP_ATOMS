// Employees module (Human Resources), rebuilt from production screenshots EMP-01…EMP-04
// (docs/screens; Figma Screen Compare 162:82) and sized from UAT_SPEC.md: the listing, the quick-view
// drawer, the details page and the create / edit drawer. See knowledge/modules/EMPLOYEES_CODE.md.

import { useState } from 'react'
import { useUrlDrawer, useUrlFlag } from '@/url'
import { Button, message } from 'antd'
import dayjs from 'dayjs'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import { INITIAL_EMPLOYEES, fullName, type Employee } from './employeesData'
import EmployeeListPage from './EmployeeListPage'
import { EmployeeDetailPage, EmployeeDrawer, useEmployeeActions } from './EmployeeDetails'
import CreateEmployeeDrawer, { MISSING_TOAST, type EmployeeFormValues } from './CreateEmployeeDrawer'

export default function ModuleRoot({ module, onNavigate }: { module: ModuleKey; onNavigate: (page: AppPage) => void }) {
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES)
  // `n` gives every opening a fresh form.
  const [form, setForm] = useState<{ open: boolean; employee?: Employee; n: number }>({ open: false, n: 0 })
  const [selectedId, isOpen, open] = useUrlDrawer()
  const [full, setFull] = useUrlFlag('full')
  const view = !isOpen ? 'list' : full ? 'page' : 'drawer'
  const toList = () => { open(null); setFull(false) }
  const [msg, msgHolder] = message.useMessage()
  const remove = (e: Employee) => {
    toList()
    setEmployees((list) => list.filter((x) => x.id !== e.id))
    msg.success('Employee deleted')
  }
  const [menu, modalHolder] = useEmployeeActions(remove)

  const selected = employees.find((e) => e.id === selectedId)
  const openForm = (employee?: Employee) => setForm((f) => ({ open: true, employee, n: f.n + 1 }))

  const save = (v: EmployeeFormValues) => {
    const fields = {
      givenName: (v.givenName ?? '').trim(),
      familyName: (v.familyName ?? '').trim(),
      eligibility: v.eligibility!,
      driverProfileRequired: v.driverProfileRequired === 'Yes',
      mobile: v.mobile || undefined,
      email: v.email || undefined,
      updatedOn: dayjs().format('YYYY-MM-DDTHH:mm:ss'),
    }
    const id = form.employee?.id
    setEmployees((list) => (id
      ? list.map((e) => (e.id === id ? { ...e, ...fields } : e))
      : [{ id: `emp-${Date.now()}`, status: 'Draft', ...fields }, ...list]))
    setForm((f) => ({ ...f, open: false }))
    msg.destroy(MISSING_TOAST)
    msg.success(id ? 'Employee updated successfully' : 'Employee created successfully')
  }

  const page = view === 'page' && selected
  return (
    <AppLayout
      activeKey={module} onNavigate={onNavigate}
      breadcrumbItems={page ? ['Employees', fullName(selected)] : ['Employees']}
      pageTitle={page ? undefined : 'Employees'}
      topBarRight={page && <Button onClick={toList}>Return to Listing</Button>}
    >
      {msgHolder}{modalHolder}
      {/* Hidden, not removed, behind the details page: the listing keeps its search, filters and page. */}
      <div hidden={!!page}>
        <EmployeeListPage employees={employees} onCreate={() => openForm()} onOpen={(e) => { open(e.id) }} onEdit={openForm} onDelete={remove} />
      </div>
      {page && <EmployeeDetailPage employee={selected} menu={menu} onEdit={openForm} />}
      <EmployeeDrawer
        employee={selected} open={view === 'drawer' && !!selected} onClose={toList}
        onFull={() => setFull(true)} menu={menu} onEdit={openForm}
      />
      <CreateEmployeeDrawer
        key={form.n} open={form.open} employee={form.employee}
        onClose={() => setForm((f) => ({ ...f, open: false }))}
        toastError={(text) => msg.open({ type: 'error', content: text, key: text })}
        onSave={save}
      />
    </AppLayout>
  )
}
