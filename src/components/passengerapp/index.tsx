// Passenger App Settings (App Management > Passenger User Account), rebuilt from the production
// screenshots APM-03 and PUA-01 … PUA-08 (Figma Screen Compare 144:199, 164:168).
// See knowledge/modules/PASSENGER_APP_SETTINGS_CODE.md.

import { useState } from 'react'
import { useUrlParam } from '@/url'
import { Button, message } from 'antd'
import { RollbackOutlined } from '@ant-design/icons'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import { CURRENT_USER, SEED, nowStamp, type PassengerAppSetting } from './passengerAppData'
import PassengerAppListPage from './PassengerAppListPage'
import PassengerAppDetailPage from './PassengerAppDetailPage'
import SettingsPage, { type SettingValues } from './SettingsPage'
import './passengerapp.css'

export default function ModuleRoot({ module, onNavigate }: { module: ModuleKey; onNavigate: (page: AppPage) => void }) {
  const [settings, setSettings] = useState<PassengerAppSetting[]>(SEED)
  const [openId, setOpenId] = useUrlParam('open')
  const [form, setForm] = useUrlParam<'create' | 'edit'>('form')
  const [msg, msgHolder] = message.useMessage()
  const current = settings.find((s) => s.id === openId)

  const patch = (id: string, f: (s: PassengerAppSetting) => PassengerAppSetting) => setSettings((list) => list.map((s) => (s.id === id ? f(s) : s)))

  const save = (v: SettingValues) => {
    const at = nowStamp()
    const values = {
      customerCode: v.customerCode!, registrationCode: v.registrationCode.trim(), companyDisplayName: v.companyDisplayName.trim(),
      subscription: v.subscription!, startDate: v.startDate, endDate: v.endDate, tripSettings: v.tripSettings ?? 'Enable', remarks: v.remarks.trim() || undefined,
    }
    if (form === 'edit' && current) {
      patch(current.id, (s) => ({
        ...s, ...values, updated: { on: at, by: CURRENT_USER },
        history: [{ at, by: CURRENT_USER, title: 'Updated Passenger App Settings', detail: values.companyDisplayName }, ...s.history],
      }))
      msg.success('Passenger app settings updated successfully')
    } else {
      const id = `s${Date.now()}`
      setSettings((list) => [{
        id, ...values, linkedTrips: 0, tripIds: [], accounts: [],
        updated: { on: at, by: CURRENT_USER }, created: { on: at, by: CURRENT_USER },
        history: [{ at, by: CURRENT_USER, title: 'Created Passenger App Settings', detail: values.companyDisplayName }],
      }, ...list])
      msg.success('Passenger app settings created successfully')
    }
    setForm(undefined)
  }

  const crumb = form ? `${form === 'edit' ? 'Edit' : 'Create'} Passenger App Settings` : current && 'Passenger App Settings Details'
  return (
    <AppLayout
      activeKey={module} onNavigate={onNavigate}
      breadcrumbItems={crumb ? ['Passenger App Settings', crumb] : ['Passenger App Settings']}
      pageTitle={crumb ? undefined : 'Passenger App Settings'}
      topBarRight={crumb && <Button icon={<RollbackOutlined />} onClick={() => { setForm(undefined); setOpenId(undefined) }}>Return to Listing</Button>}
    >
      {msgHolder}
      {form ? (
        <SettingsPage setting={form === 'edit' ? current : undefined} message={msg} onCancel={() => setForm(undefined)} onSave={save} />
      ) : current ? (
        <PassengerAppDetailPage
          key={current.id} setting={current} onEdit={() => setForm('edit')}
          onCreateAccount={(v) => {
            const at = nowStamp()
            patch(current.id, (s) => ({
              ...s,
              accounts: [...s.accounts, {
                id: `acc${Date.now()}`, type: v.type!, name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim() ? `+65${v.phone.replace(/\s/g, '')}` : undefined,
                status: 'Active', lastOnline: at, tripIds: v.tripIds,
              }],
              updated: { on: at, by: CURRENT_USER },
              history: [{ at, by: CURRENT_USER, title: 'Created Passenger Account', detail: v.name.trim() }, ...s.history],
            }))
            msg.success('Passenger account created successfully')
          }}
        />
      ) : (
        <PassengerAppListPage settings={settings} onOpen={setOpenId} onCreate={() => setForm('create')} />
      )}
    </AppLayout>
  )
}
