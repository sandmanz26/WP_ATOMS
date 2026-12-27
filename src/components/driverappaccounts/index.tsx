// Driver App Accounts (App Management), rebuilt from production screenshots APM-04 and
// DAA-01…DAA-07 (docs/screens). See knowledge/modules/DRIVER_APP_ACCOUNTS_CODE.md.

import { useState } from 'react'
import { message } from 'antd'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import { INITIAL_ACCOUNTS, NOW, OWN_DRIVERS, OWN_FLEET_OWNER, type DriverAppAccount } from './driverAppAccountsData'
import DaaListPage from './DaaListPage'
import DaaFormDrawer, { type DaaFormValues } from './DaaFormDrawer'
import './daa.css'

const CURRENT_USER = 'Daniel Roy'

export default function ModuleRoot({ module, onNavigate }: { module: ModuleKey; onNavigate: (page: AppPage) => void }) {
  const [msg, holder] = message.useMessage()
  const [accounts, setAccounts] = useState<DriverAppAccount[]>(INITIAL_ACCOUNTS)
  const [form, setForm] = useState<{ open: boolean; account: DriverAppAccount | null }>({ open: false, account: null })

  const toastError = (text: string) => msg.open({ type: 'error', content: text, key: text })

  const submit = (v: DaaFormValues) => {
    const on = NOW // the module's fixed "now", so relative times stay consistent
    if (form.account) {
      const id = form.account.id
      setAccounts((list) => list.map((a) => (a.id === id ? { ...a, updated: { on, by: CURRENT_USER } } : a)))
      msg.success('Driver app account updated successfully')
    } else {
      const phone = OWN_DRIVERS.find((d) => d.name === v.driver)?.phone ?? ''
      setAccounts((list) => [{
        id: `daa-${Date.now()}`, driver: v.driver, fleetOwners: [OWN_FLEET_OWNER], accountType: 'Own', phone,
        status: 'Active', updated: { on, by: CURRENT_USER }, created: { on, by: CURRENT_USER },
      }, ...list])
      msg.success('Driver app account created successfully')
    }
    setForm({ open: false, account: form.account })
  }

  return (
    <AppLayout activeKey={module} breadcrumbLabel="Driver App Accounts" pageTitle="Driver App Accounts" onNavigate={onNavigate}>
      {holder}
      <DaaListPage
        accounts={accounts}
        toastError={toastError}
        onCreate={() => setForm({ open: true, account: null })}
        onEdit={(a) => setForm({ open: true, account: a })}
      />
      <DaaFormDrawer
        open={form.open} account={form.account} takenDrivers={accounts.map((a) => a.driver)}
        onClose={() => setForm((f) => ({ ...f, open: false }))}
        onSubmit={submit} toastError={toastError}
      />
    </AppLayout>
  )
}
