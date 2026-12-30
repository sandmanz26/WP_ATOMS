// Driver App Accounts listing (APM-04, DAA-01…DAA-03) and the details drawer (DAA-04 / DAA-05)
// opened from a row. Sizes: UAT_SPEC.md.

import { useEffect, useMemo, useState } from 'react'
import { useUrlDrawer } from '@/url'
import { Button, DatePicker, Select, Tag, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { EditOutlined, ExpandAltOutlined, PlusOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { FilterButton, FilterField, ListPage, ListTable, ListToolbar, TwoLine, type DateRange } from '../uat'
import FilterPanel from '../employees/FilterPanel'
import { FilterTags } from '../customer/pageParts'
import { agoLabel, fmtDate, fmtPhone, DEFAULT_FLEET_OWNER_FILTER, type AccountStatus, type DriverAppAccount } from './driverAppAccountsData'
import DaaDetailDrawer from './DaaDetailDrawer'

interface Filters { fleetOwners: string[]; drivers: string[]; statuses: string[]; online: DateRange }
const NO_FILTERS: Filters = { fleetOwners: [], drivers: [], statuses: [], online: null }
const LABEL = { fleetOwners: 'Fleet Owner', drivers: 'Driver', statuses: 'Account Status' }
type ListKey = keyof typeof LABEL
const KEYS = Object.keys(LABEL) as ListKey[]

export function DaaStatusTag({ status }: { status: AccountStatus }) {
  return <Tag color={status === 'Active' ? 'success' : 'error'} style={{ margin: 0 }}>{status}</Tag>
}

const text = (f: (a: DriverAppAccount) => string) => (a: DriverAppAccount, b: DriverAppAccount) => f(a).localeCompare(f(b))
const inRange = (on: string | undefined, r: DateRange) => !r || (!!on && (!r[0] || !dayjs(on).isBefore(r[0], 'day')) && (!r[1] || !dayjs(on).isAfter(r[1], 'day')))
const opts = (v: string[]) => [...new Set(v)].sort((a, b) => a.localeCompare(b)).map((x) => ({ value: x, label: x }))
const day = (on?: string) => (on ? <TwoLine main={fmtDate(on)} sub={agoLabel(on)} /> : '-')

export default function DaaListPage({ accounts, onCreate, onEdit, toastError }: {
  accounts: DriverAppAccount[]
  onCreate: () => void
  onEdit: (a: DriverAppAccount) => void
  toastError: (text: string) => void
}) {
  const [search, setSearch] = useState('')
  const [updated, setUpdated] = useState<DateRange>(null)
  const [filters, setFilters] = useState<Filters>({ ...NO_FILTERS, fleetOwners: DEFAULT_FLEET_OWNER_FILTER })
  // Production: the preapplied Fleet Owner query fails on open, so the table shows "No data"
  // with a database-error toast (DAA-01). Any later filter change reloads normally.
  const [loadFailed, setLoadFailed] = useState(true)
  const [drawerId, drawerOpen, openDrawer] = useUrlDrawer()

  useEffect(() => { toastError('A database error occurred. Please try again later.') }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const patch = (p: Partial<Filters>) => { setFilters((f) => ({ ...f, ...p })); setLoadFailed(false) }

  const rows = useMemo(() => {
    if (loadFailed) return []
    const q = search.trim().toLowerCase()
    return accounts
      .filter((a) => !q || [a.driver, ...a.fleetOwners, fmtPhone(a.phone), a.phone, a.status].some((s) => s.toLowerCase().includes(q)))
      .filter((a) => inRange(a.updated.on, updated) && inRange(a.lastOnline, filters.online))
      .filter((a) => !filters.fleetOwners.length || a.fleetOwners.some((f) => filters.fleetOwners.includes(f)))
      .filter((a) => !filters.drivers.length || filters.drivers.includes(a.driver))
      .filter((a) => !filters.statuses.length || filters.statuses.includes(a.status))
      .sort((a, b) => b.updated.on.localeCompare(a.updated.on))
  }, [accounts, search, updated, filters, loadFailed])

  const tags = KEYS.flatMap((k) => filters[k].map((v) => ({ label: `${LABEL[k]}: ${v}`, clear: () => patch({ [k]: filters[k].filter((x) => x !== v) }) })))
  if (filters.online) tags.push({ label: `Last Online On: ${filters.online.map((d) => d?.format('DD MMM YYYY')).join(' - ')}`, clear: () => patch({ online: null }) })

  const OPTIONS: Record<ListKey, { value: string; label: string }[]> = {
    fleetOwners: opts(accounts.flatMap((a) => a.fleetOwners)),
    drivers: opts(accounts.map((a) => a.driver)),
    statuses: opts(['Active', 'Deactivated']),
  }

  const columns: ColumnsType<DriverAppAccount> = [
    {
      title: 'Fleet Owner', width: 232, sorter: text((a) => a.fleetOwners[0]),
      render: (_, a) => (
        <>
          {a.fleetOwners[0]}
          {a.fleetOwners.length > 1 && <Tooltip title={a.fleetOwners.slice(1).join(', ')}><Tag style={{ marginInlineStart: 6 }}>+{a.fleetOwners.length - 1}</Tag></Tooltip>}
        </>
      ),
    },
    { title: 'Driver', width: 211, sorter: text((a) => a.driver), dataIndex: 'driver' },
    { title: 'Phone Number', width: 189, render: (_, a) => fmtPhone(a.phone) },
    { title: 'Account Status', width: 147, sorter: text((a) => a.status), render: (_, a) => <DaaStatusTag status={a.status} /> },
    { title: 'Last Online On', width: 189, sorter: text((a) => a.lastOnline ?? ''), render: (_, a) => day(a.lastOnline) },
    { title: 'Last Updated On', width: 190, sorter: text((a) => a.updated.on), render: (_, a) => day(a.updated.on) },
  ]

  return (
    <ListPage top={2}>
      <ListToolbar
        date={updated} onDate={(r) => { setUpdated(r); setLoadFailed(false) }}
        search={search} onSearch={(s) => { setSearch(s); setLoadFailed(false) }} searchPlaceholder="Search Driver App Accounts"
      >
        <FilterButton width={680} count={tags.length}>
          <FilterPanel heading="Filter" pad={8} rowGap={8} onClear={() => patch(NO_FILTERS)}>
            {KEYS.map((k) => (
              <FilterField key={k} label={LABEL[k]}>
                <Select mode="multiple" allowClear maxTagCount="responsive" aria-label={LABEL[k]} placeholder="Select" options={OPTIONS[k]} value={filters[k]} onChange={(v) => patch({ [k]: v })} />
              </FilterField>
            ))}
            <FilterField label="Last Online On"><DatePicker.RangePicker format="DD MMM YYYY" value={filters.online} onChange={(online) => patch({ online })} /></FilterField>
          </FilterPanel>
        </FilterButton>
        <Button type="primary" icon={<PlusOutlined />} onClick={onCreate}>Create Driver App Account</Button>
      </ListToolbar>
      <FilterTags tags={tags} onClear={() => patch(NO_FILTERS)} />

      <ListTable<DriverAppAccount>
        rowActs={(a) => ({ name: a.driver, items: [a.status === 'Active' ? { key: 'edit', label: 'Edit', icon: <EditOutlined />, onClick: () => onEdit(a) } : { key: 'open', label: 'See details', icon: <ExpandAltOutlined />, onClick: () => openDrawer(a.id) }] })}
        noun="records" rowKey="id" columns={columns} dataSource={rows} onRowClick={(a) => { openDrawer(a.id) }} />

      <DaaDetailDrawer
        account={accounts.find((a) => a.id === drawerId)} open={drawerOpen && accounts.some((a) => a.id === drawerId)} onClose={() => openDrawer(null)}
        onEdit={(a) => { openDrawer(null); onEdit(a) }}
      />
    </ListPage>
  )
}
