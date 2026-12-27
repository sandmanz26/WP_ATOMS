// Linked Trips modal (PUA-06), Create Account modal (PUA-07, PUA-08) and the change history
// drawer (PUA-05) of the Passenger App Settings details page.

import { useState } from 'react'
import { Badge, Button, DatePicker, Drawer, Input, Modal, Popover, Select, Space, Tag } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import type { TableProps } from 'antd'
import { CloseOutlined, FilterOutlined, SearchOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import type { DateRange } from '../uat'
import { Field } from '../customer/pageParts'
import { fmtHistory, TRIPS, type AccountType, type HistoryItem, type Trip } from './passengerAppData'

export const StatusTag = ({ status }: { status: 'Active' | 'Inactive' }) => <Tag color={status === 'Active' ? 'success' : 'error'}>{status}</Tag>

const tripsOf = (ids: string[]) => TRIPS.filter((t) => ids.includes(t.id))

function TripsTable({ noun, tripIds, ...props }: { noun: string; tripIds: string[] } & TableProps<Trip>) {
  return (
    <Table<Trip>
      className="pua-trips" size="small" rowKey="id" tableLayout="fixed" dataSource={tripsOf(tripIds)} {...props}
      pagination={{ defaultPageSize: 10, showSizeChanger: true, pageSizeOptions: [10, 20, 50], showTotal: (n, [a, b]) => `You are now viewing ${n ? a : 0}-${b} of ${n} ${noun}` }}
      columns={[
        { title: 'Start Time', dataIndex: 'startTime', width: '10%' },
        { title: 'Route Code', dataIndex: 'routeCode', width: '13%' },
        { title: 'Bus Label', dataIndex: 'busLabel', width: '13%' },
        { title: 'First Point', dataIndex: 'firstPoint' },
        { title: 'Last Point', dataIndex: 'lastPoint' },
        { title: 'Trip Status', dataIndex: 'status', width: '12%', render: (s: Trip['status']) => <StatusTag status={s} /> },
      ]}
    />
  )
}

export function LinkedTripsModal({ open, tripIds, onClose }: { open: boolean; tripIds: string[]; onClose: () => void }) {
  return <Modal open={open} onCancel={onClose} title="Linked Trips" footer={null} width="85%" style={{ top: 102, maxWidth: 1240 }} destroyOnHidden><TripsTable noun="records" tripIds={tripIds} /></Modal>
}

export interface AccountValues { type?: AccountType; name: string; phone: string; email: string; password: string; tripIds: string[] }
const REQUIRED: [keyof AccountValues, string][] = [
  ['type', 'Account type is required to save passenger app settings'],
  ['name', 'Name is required to save passenger app settings'],
  ['email', 'Email is required to save passenger app settings'],
  ['password', 'Password is required to save passenger app settings'],
]

export function CreateAccountModal({ open, tripIds, onClose, onCreate }: {
  open: boolean; tripIds: string[]; onClose: () => void; onCreate: (v: AccountValues) => void
}) {
  const empty: AccountValues = { type: undefined, name: '', phone: '', email: '', password: '', tripIds: [] }
  const [v, setV] = useState<AccountValues>(empty)
  const [errors, setErrors] = useState<Partial<Record<keyof AccountValues, string>>>({})
  const set = <K extends keyof AccountValues>(k: K, val: AccountValues[K]) => {
    setV((o) => ({ ...o, [k]: val }))
    setErrors((e) => ({ ...e, [k]: undefined }))
  }
  const submit = () => {
    const errs: typeof errors = {}
    REQUIRED.forEach(([k, m]) => { if (!v[k] || (typeof v[k] === 'string' && !(v[k] as string).trim())) errs[k] = m })
    setErrors(errs)
    if (Object.keys(errs).length) return
    onCreate(v)
  }
  const field = (label: string, key: keyof AccountValues, control: React.ReactNode, required = true) => (
    <Field label={label} required={required}>{control}{errors[key] && <span className="pua-error">{errors[key]}</span>}</Field>
  )
  const status = (k: keyof AccountValues) => (errors[k] ? 'error' as const : undefined)

  return (
    <Modal
      open={open} onCancel={onClose} title="Create Account" width="85%" style={{ top: 102, maxWidth: 1240 }} destroyOnHidden
      afterOpenChange={(o) => { if (!o) { setV(empty); setErrors({}) } }}
      footer={<Space><Button onClick={onClose}>Cancel</Button><Button type="primary" onClick={submit}>Create</Button></Space>}
    >
      <div className="pg-grid">
        {field('Account Type', 'type',
          <Select<AccountType> value={v.type} status={status('type')} style={{ width: '100%' }} onChange={(x) => set('type', x)}
            options={[{ value: 'Individual', label: 'Individual' }, { value: 'Admin', label: 'Admin' }]} />)}
        {field('Name', 'name', <Input value={v.name} status={status('name')} onChange={(e) => set('name', e.target.value)} />)}
        {field('Phone Number', 'phone',
          <Space.Compact style={{ width: '100%' }}>
            <Select value="SG" style={{ width: 104 }} options={[{ value: 'SG', label: <><span className="pua-flag" />SG</> }]} />
            <Input prefix="+65" value={v.phone} onChange={(e) => set('phone', e.target.value.replace(/[^\d ]/g, ''))} />
          </Space.Compact>, false)}
        {field('Email', 'email', <Input value={v.email} status={status('email')} onChange={(e) => set('email', e.target.value)} />)}
        {field('Password', 'password', <Input.Password value={v.password} status={status('password')} visibilityToggle={false} onChange={(e) => set('password', e.target.value)} />)}
      </div>
      <h4 style={{ margin: '24px 0 16px', fontSize: 16, fontWeight: 600 }}>Linked Trips</h4>
      <TripsTable noun="trips" tripIds={tripIds} rowSelection={{ selectedRowKeys: v.tripIds, onChange: (keys) => set('tripIds', keys as string[]), columnWidth: 48 }} />
    </Modal>
  )
}

export function ChangeHistoryDrawer({ open, title, items, onClose }: { open: boolean; title: string; items: HistoryItem[]; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [range, setRange] = useState<DateRange>(null)
  const [people, setPeople] = useState<string[]>([])
  const shown = items.filter((h) => (!q.trim() || `${h.title} ${h.detail} ${h.by}`.toLowerCase().includes(q.trim().toLowerCase()))
    && (!people.length || people.includes(h.by))
    && (!range?.[0] || !dayjs(h.at).isBefore(range[0], 'day')) && (!range?.[1] || !dayjs(h.at).isAfter(range[1], 'day')))
  return (
    <Drawer open={open} onClose={onClose} width={655} closable={false} destroyOnHidden styles={{ body: { padding: '22px 24px 24px' } }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <span style={{ fontSize: 24, lineHeight: '32px', fontWeight: 600 }}>{title}</span>
        <Button type="text" aria-label="Close" onClick={onClose} icon={<CloseOutlined style={{ fontSize: 16 }} />} />
      </div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 10 }}>
        <Input prefix={<SearchOutlined />} placeholder="Search for changes" value={q} onChange={(e) => setQ(e.target.value)} style={{ width: 264 }} />
        <DatePicker.RangePicker placeholder={['Start Date', 'End Date']} format="DD MMM YYYY" value={range} onChange={setRange} style={{ flex: 1 }} />
        <Popover trigger="click" placement="bottomRight" content={(
          <Select mode="multiple" allowClear aria-label="Updated By" placeholder="Updated By" style={{ width: 240 }} value={people} onChange={setPeople}
            options={[...new Set(items.map((h) => h.by))].map((x) => ({ value: x, label: x }))} />
        )}>
          <Badge dot={people.length > 0}><Button icon={<FilterOutlined />} aria-label="Filter changes" /></Badge>
        </Popover>
      </div>
      {shown.map((h, i) => (
        <div key={i} className="pua-history">
          <div style={{ textAlign: 'right', fontSize: 13, lineHeight: '18px', color: '#8c8c8c' }}>
            {fmtHistory(h.at)}
            <div style={{ fontWeight: 700, color: 'rgba(0,0,0,0.85)' }}>{h.by}</div>
          </div>
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
            {i < shown.length - 1 && <span style={{ position: 'absolute', top: 6, bottom: -6, width: 1, background: '#e8e8e8' }} />}
            <span style={{ width: 11, height: 11, borderRadius: 6, border: '2px solid #52c41a', background: '#fff', marginTop: 5, position: 'relative' }} />
          </div>
          <div>
            <div style={{ fontSize: 15, lineHeight: '22px', fontWeight: 700, color: 'rgba(0,0,0,0.75)', marginBottom: 4 }}>{h.title}</div>
            <div style={{ fontSize: 13, lineHeight: '18px', color: 'rgba(0,0,0,0.85)' }}>{h.detail}</div>
          </div>
        </div>
      ))}
    </Drawer>
  )
}
