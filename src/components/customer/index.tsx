// Customer module (Sales), rebuilt from production screenshots CUS-01…CUS-19 (docs/screens).
// Keeps its own page state: listing (with drawer), create, edit. See knowledge/modules/CUSTOMER_CODE.md.

import { useState } from 'react'
import { useUrlPage } from '@/url'
import { Button, message } from 'antd'
import { RollbackOutlined } from '@ant-design/icons'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import { INITIAL_CUSTOMERS, SYSTEM_USER, type Customer, type Pic } from './customerData'
import CustomerListPage from './CustomerListPage'
import CustomerFormPage, { type CustomerFormValues, type ShellProps } from './CustomerFormPage'
import { PageTitle } from './pageParts'
import dayjs from 'dayjs'

export type CustomerPage = { type: 'listing' } | { type: 'create' } | { type: 'edit'; id: string }

export default function ModuleRoot({ module, onNavigate }: {
  module: ModuleKey
  onNavigate: (page: AppPage) => void
}) {
  const [customers, setCustomers] = useState<Customer[]>(INITIAL_CUSTOMERS)
  const [page, setPage] = useUrlPage<CustomerPage>({ type: 'listing' }, (p) => !('id' in p) || customers.some((c) => c.id === p.id))

  const toast = (type: 'success' | 'error', text: string) =>
    message.open({ type, content: text, key: text })

  const go = (p: CustomerPage) => { setPage(p); window.scrollTo?.(0, 0) }

  const shell = ({ title, actions, children }: ShellProps, crumb: string) => (
    <AppLayout
      activeKey={module}
      breadcrumbItems={['Customer', crumb]}
      onNavigate={onNavigate}
      topBarRight={<Button icon={<RollbackOutlined />} onClick={() => go({ type: 'listing' })}>Return to Listing</Button>}
    >
      <PageTitle title={title} actions={actions} />
      {children}
    </AppLayout>
  )

  const toCustomer = (v: CustomerFormValues, pics: Pic[], base?: Customer): Customer => {
    const on = dayjs().format('YYYY-MM-DDTHH:mm:ss')
    const stamp = { on, by: SYSTEM_USER }
    return {
      id: base?.id ?? `cus-${Date.now()}`,
      code: (v.code ?? '').trim(),
      companyName: (v.companyName ?? '').trim(),
      country: v.country,
      uen: v.uen || undefined,
      officePhone: v.officePhone?.replace(/\s/g, '') || undefined,
      officeExt: v.officeExt || undefined,
      fax: v.fax || undefined,
      address: { postal: v.postal, street: v.street, unitNo: v.unitNo, building: v.building },
      gst: v.gst,
      gstNumber: v.gstNumber,
      logo: base?.logo,
      remarks: v.remarks?.trim() || undefined,
      status: base?.status ?? 'Pending Information',
      pics,
      billing: {
        address: { postal: v.billingPostal, street: v.billingStreet, unitNo: v.billingUnit, building: v.billingBuilding },
        attention: v.attention || undefined,
        email: v.billingEmail || undefined,
        emailCc: v.emailCc ?? [],
        billingCompany: v.billingCompany || undefined,
        accountPayable: v.accountPayable || undefined,
        payNow: v.payNow || undefined,
      },
      created: base?.created ?? stamp,
      updated: stamp,
    }
  }

  if (page.type === 'create') {
    return (
      <CustomerFormPage
        key="create" mode="create" others={customers} toast={toast}
        shell={(p) => shell(p, 'Create Customer')}
        onCancel={() => go({ type: 'listing' })}
        onSubmit={(v, pics) => {
          setCustomers((list) => [toCustomer(v, pics), ...list])
          toast('success', 'Customer created successfully')
          go({ type: 'listing' })
        }}
      />
    )
  }

  if (page.type === 'edit') {
    const customer = customers.find((c) => c.id === page.id)
    if (customer) {
      return (
        <CustomerFormPage
          key={`edit-${customer.id}`} mode="edit" customer={customer} others={customers.filter((c) => c.id !== customer.id)}
          toast={toast}
          shell={(p) => shell(p, 'Edit Customer')}
          onCancel={() => go({ type: 'listing' })}
          onSubmit={(v, pics) => {
            setCustomers((list) => list.map((c) => (c.id === customer.id ? toCustomer(v, pics, c) : c)))
            toast('success', 'Customer updated successfully')
            go({ type: 'listing' })
          }}
        />
      )
    }
  }

  return (
    <AppLayout activeKey={module} breadcrumbLabel="Customer" pageTitle="Customers" onNavigate={onNavigate}>
      <CustomerListPage
        customers={customers}
        onCreate={() => go({ type: 'create' })}
        onEdit={(c) => go({ type: 'edit', id: c.id })}
      />
    </AppLayout>
  )
}
