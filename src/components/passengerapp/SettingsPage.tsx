// Create / Edit Passenger App Settings page. Fields, order and required marks as on UAT (23 Dec 2026).

import { useState } from 'react'
import { Button, DatePicker, Input, Select } from 'antd'
import type { MessageInstance } from 'antd/es/message/interface'
import dayjs from 'dayjs'
import { Card, Field, PageTitle } from '../customer/pageParts'
import { CUSTOMER_CODES, type PassengerAppSetting, type Subscription, type TripSetting } from './passengerAppData'

export interface SettingValues {
  customerCode?: string; registrationCode: string; companyDisplayName: string; subscription?: Subscription
  startDate?: string; endDate?: string; tripSettings?: TripSetting; remarks: string
}

const REQUIRED: [keyof SettingValues, string][] = [
  ['customerCode', 'Customer code is required to save passenger app settings'],
  ['registrationCode', 'Registration code is required to save passenger app settings'],
  ['companyDisplayName', 'Company display name is required to save passenger app settings'],
  ['subscription', 'Subscription is required to save passenger app settings'],
  ['startDate', 'Start date is required to save passenger app settings'],
  ['tripSettings', 'Trip settings is required to save passenger app settings'],
]
const opts = (v: string[]) => v.map((x) => ({ value: x, label: x }))

export default function SettingsPage({ setting: s, message, onCancel, onSave }: {
  setting?: PassengerAppSetting; message: MessageInstance; onCancel: () => void; onSave: (v: SettingValues) => void
}) {
  const [v, setV] = useState<SettingValues>({
    customerCode: s?.customerCode, registrationCode: s?.registrationCode ?? '', companyDisplayName: s?.companyDisplayName ?? '',
    subscription: s?.subscription, startDate: s?.startDate, endDate: s?.endDate, tripSettings: s?.tripSettings ?? 'Enable', remarks: s?.remarks ?? '',
  })
  const [errors, setErrors] = useState<Partial<Record<keyof SettingValues, string>>>({})
  const set = (p: Partial<SettingValues>) => {
    setV((o) => ({ ...o, ...p }))
    setErrors((e) => Object.fromEntries(Object.entries(e).filter(([k]) => !(k in p))))
  }

  const save = () => {
    const errs = Object.fromEntries(REQUIRED.filter(([k]) => !v[k]?.trim()))
    setErrors(errs)
    if (Object.keys(errs).length) message.error('Some required fields are missing. Please check the fields and try again.')
    else onSave(v)
  }

  const status = (k: keyof SettingValues) => (errors[k] ? 'error' as const : undefined)
  const field = (label: string, k: keyof SettingValues, control: React.ReactNode) => (
    <Field label={label} required={REQUIRED.some(([r]) => r === k)}>{control}{errors[k] && <span className="pua-error">{errors[k]}</span>}</Field>
  )
  const title = `${s ? 'Edit' : 'Create'} Passenger App Settings`

  return (
    <>
      <PageTitle title={title} actions={<><Button onClick={onCancel}>Cancel</Button><Button type="primary" onClick={save}>{s ? 'Save' : 'Create'}</Button></>} />
      <div className="pg">
        <Card title="Basic Information">
          <div className="pg-grid">
            {field('Customer Code', 'customerCode', (
              <Select showSearch aria-label="Customer Code" placeholder="Select" value={v.customerCode} status={status('customerCode')} options={opts(CUSTOMER_CODES)}
                onChange={(c) => set({ customerCode: c, ...(v.companyDisplayName ? {} : { companyDisplayName: c }) })} />
            ))}
            {field('Company Display Name', 'companyDisplayName', <Input value={v.companyDisplayName} status={status('companyDisplayName')} onChange={(e) => set({ companyDisplayName: e.target.value })} />)}
            {field('Registration Code', 'registrationCode', <Input value={v.registrationCode} status={status('registrationCode')} onChange={(e) => set({ registrationCode: e.target.value })} />)}
            {field('Subscription', 'subscription', <Select aria-label="Subscription" placeholder="Select" value={v.subscription} status={status('subscription')} options={opts(['Paid', 'Not Applicable'])} onChange={(subscription) => set({ subscription })} />)}
            {field('Start Date', 'startDate', (
              <DatePicker format="DD MMM YYYY" value={v.startDate ? dayjs(v.startDate) : null} status={status('startDate')}
                onChange={(d) => set({ startDate: d?.format('YYYY-MM-DD'), ...(d && v.endDate && dayjs(v.endDate).isBefore(d) ? { endDate: undefined } : {}) })} />
            ))}
            {field('End Date', 'endDate', (
              <DatePicker format="DD MMM YYYY" value={v.endDate ? dayjs(v.endDate) : null} disabledDate={(d) => !!v.startDate && d.isBefore(dayjs(v.startDate), 'day')}
                onChange={(d) => set({ endDate: d?.format('YYYY-MM-DD') })} />
            ))}
            {field('Trip Settings', 'tripSettings', <Select aria-label="Trip Settings" value={v.tripSettings} options={opts(['Enable', 'Disable'])} onChange={(tripSettings) => set({ tripSettings })} />)}
            <div style={{ gridColumn: 'span 2' }}>{field('Remarks', 'remarks', <Input value={v.remarks} onChange={(e) => set({ remarks: e.target.value })} />)}</div>
          </div>
        </Card>
      </div>
    </>
  )
}
