// Passenger App Settings listing (APM-03, PUA-01). Row click opens the details page. Sizes: UAT_SPEC.md.

import { useMemo, useState } from 'react'
import { Button, Select } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { FilterButton, FilterField, ListPage, ListTable, ListToolbar, TwoLine, type DateRange } from '../uat'
import FilterPanel from '../employees/FilterPanel'
import { ago, fmtDate, type PassengerAppSetting } from './passengerAppData'

const text = (f: (r: PassengerAppSetting) => string) => (a: PassengerAppSetting, b: PassengerAppSetting) => f(a).localeCompare(f(b))
const opts = (v: string[]) => [...new Set(v)].map((x) => ({ value: x, label: x }))

export default function PassengerAppListPage({ settings, onOpen, onCreate }: {
  settings: PassengerAppSetting[]; onOpen: (id: string) => void; onCreate: () => void
}) {
  const [updated, setUpdated] = useState<DateRange>(null)
  const [search, setSearch] = useState('')
  const [codes, setCodes] = useState<string[]>([])
  const [subs, setSubs] = useState<string[]>([])

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return settings
      .filter((s) => (!q || [s.customerCode, s.registrationCode, s.companyDisplayName, s.remarks ?? ''].some((v) => v.toLowerCase().includes(q)))
        && (!codes.length || codes.includes(s.customerCode)) && (!subs.length || subs.includes(s.subscription))
        && (!updated?.[0] || !dayjs(s.updated.on).isBefore(updated[0], 'day')) && (!updated?.[1] || !dayjs(s.updated.on).isAfter(updated[1], 'day')))
      .sort((a, b) => b.updated.on.localeCompare(a.updated.on))
  }, [settings, search, codes, subs, updated])

  // Three columns are wider than UAT, where these headers wrap: ours stay on one line.
  const columns: ColumnsType<PassengerAppSetting> = [
    { title: 'Customer Code', dataIndex: 'customerCode', width: 200, sorter: text((r) => r.customerCode) },
    { title: 'Registration Code', dataIndex: 'registrationCode', width: 170, sorter: text((r) => r.registrationCode) },
    { title: 'Company Display Name', dataIndex: 'companyDisplayName', width: 200, sorter: text((r) => r.companyDisplayName) },
    { title: 'Subscription', dataIndex: 'subscription', width: 150, sorter: text((r) => r.subscription) },
    { title: 'Linked Trips', dataIndex: 'linkedTrips', width: 130, sorter: (a, b) => a.linkedTrips - b.linkedTrips },
    { title: 'No. of Accounts', width: 160, sorter: (a, b) => a.accounts.length - b.accounts.length, render: (_, r) => r.accounts.length },
    { title: 'Remarks', width: 150, sorter: text((r) => r.remarks ?? ''), render: (_, r) => r.remarks || '-' },
    { title: 'Last Updated On', width: 160, sorter: text((r) => r.updated.on), render: (_, r) => <TwoLine main={fmtDate(r.updated.on)} sub={ago(r.updated.on)} /> },
  ]

  const multi = (label: string, value: string[], options: string[], onChange: (v: string[]) => void) => (
    <FilterField label={label}>
      <Select mode="multiple" allowClear maxTagCount="responsive" aria-label={label} placeholder="Select" value={value} onChange={onChange} options={opts(options)} />
    </FilterField>
  )

  return (
    <ListPage top={2}>
      <ListToolbar date={updated} onDate={setUpdated} search={search} onSearch={setSearch} searchPlaceholder="Search Passenger App Settings">
        <FilterButton width={656} count={+!!codes.length + +!!subs.length}>
          <FilterPanel heading="Filter" pad={8} clearGap={38} onClear={() => { setCodes([]); setSubs([]) }}>
            {multi('Customer Code', codes, settings.map((s) => s.customerCode), setCodes)}
            {multi('Subscription', subs, ['Paid', 'Not Applicable'], setSubs)}
          </FilterPanel>
        </FilterButton>
        <Button type="primary" onClick={onCreate}>Create Passenger App Settings</Button>
      </ListToolbar>
      <ListTable<PassengerAppSetting> noun="records" rowKey="id" columns={columns} dataSource={rows} onRowClick={(r) => onOpen(r.id)} />
    </ListPage>
  )
}
