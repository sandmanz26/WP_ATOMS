// Customer Notifications listing (CNO-01). Sizes and columns: UAT_SPEC.md; rules: the notification PRD.
import { useMemo, useState } from 'react'
import { DatePicker, Segmented, Select, Typography } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import type { AppPage } from '@/App'
import { FilterButton, FilterField, ListPage, ListTable, ListToolbar, StatCards, TwoLine, type DateRange } from '../uat'
import FilterPanel from '../employees/FilterPanel'
import { PageTitle } from '../customer/pageParts'
import { NOTIFICATIONS, type ContractStatus, type CustomerNotification, type NotificationStatus } from './notificationData'
import { ContractStatusBadge, NotificationStatusBadge, computeContractNotificationStatus } from './notificationStatusLogic'
import DriverLeaveApp from '../driverleave/DriverLeaveApp'
import PersonalDashboardLeaveTab from '../personaldashboard/PersonalDashboardLeaveTab'

dayjs.extend(relativeTime)

const CONTRACT_STATUSES: ContractStatus[] = ['Active', 'Upcoming', 'Ending', 'Ended', 'Voided']
const NOTIFICATION_STATUSES: NotificationStatus[] = ['Pending Assignment', 'Ready to Send', 'Partially Sent', 'Completed']

// A notification row + its computed (never stored) contract-level status
interface Row extends CustomerNotification { computedStatus: NotificationStatus }

interface Filters { customers: string[]; period: DateRange; contract: string[]; status: string[] }
const NO_FILTERS: Filters = { customers: [], period: null, contract: [], status: [] }

const opts = (v: string[]) => [...new Set(v)].map((x) => ({ value: x, label: x }))
const text = (f: (n: Row) => string) => (a: Row, b: Row) => f(a).localeCompare(f(b))
const sent = (n: Row) => n.trips.filter((t) => t.notificationStatus === 'Sent').length
const stamp = (n: Row) => dayjs(n.lastUpdatedOn).valueOf()
/** "18 Jun 2026 - 20 Jun 2026" overlaps the range. */
const inPeriod = (period: string, r: DateRange) => {
  const [from, to] = period.split(' - ').map((d) => dayjs(d))
  return !r || ((!r[1] || !from.isAfter(r[1], 'day')) && (!r[0] || !to.isBefore(r[0], 'day')))
}
const ACTIVE = ['Upcoming', 'Active']

type Surface = 'notifications' | 'driver-leave' | 'personal-dashboard'
const TITLE: Record<Surface, string> = {
  notifications: 'Customer Notifications', 'driver-leave': 'Driver App — Manage Leave', 'personal-dashboard': 'Personal Dashboard',
}

export default function CustomerNotificationPage({ onNavigate }: { onNavigate: (page: AppPage) => void }) {
  const [surface, setSurface] = useState<Surface>('notifications')
  return (
    <>
      {/* Parked here deliberately. The driver Leave prototype (epic MOVE-4113) has no menu of its own
          yet and is not meant to be found by accident, so it rides along behind this switch. */}
      <PageTitle title={TITLE[surface]} actions={(
        <Segmented<Surface>
          size="small" value={surface} onChange={setSurface}
          options={[
            { value: 'notifications', label: 'Customer Notifications' },
            { value: 'driver-leave', label: 'Driver Leave (mobile)' },
            { value: 'personal-dashboard', label: 'Personal Dashboard (web)' },
          ]}
        />
      )} />
      <ListPage>
        {surface === 'notifications' && <Listing onNavigate={onNavigate} />}
        {surface === 'driver-leave' && (
          <>
            <Typography.Paragraph type="secondary">MOVE-2481 · MOVE-4073 · MOVE-4074 · MOVE-4075 — epic MOVE-4113, Driver Accounts Tab.</Typography.Paragraph>
            <DriverLeaveApp />
          </>
        )}
        {surface === 'personal-dashboard' && (
          <>
            <Typography.Paragraph type="secondary">MOVE-3946 · MOVE-3947 · MOVE-3948 · MOVE-3950 · MOVE-3952 · MOVE-3956 · MOVE-3965 — epic MOVE-3412, Personal Dashboard.</Typography.Paragraph>
            <PersonalDashboardLeaveTab />
          </>
        )}
      </ListPage>
    </>
  )
}

function Listing({ onNavigate }: { onNavigate: (page: AppPage) => void }) {
  const [search, setSearch] = useState('')
  const [updated, setUpdated] = useState<DateRange>(null)
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [card, setCard] = useState<NotificationStatus | null>(null)

  // Contract-level status is always computed from trips (never read from a stored field), PRD §2.2.
  const all: Row[] = useMemo(
    () => NOTIFICATIONS.map((n) => ({ ...n, computedStatus: computeContractNotificationStatus(n.trips) })).sort((a, b) => stamp(b) - stamp(a)),
    [],
  )
  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return all.filter((n) =>
      (!q || n.contractNo.toLowerCase().includes(q) || n.contractTitle.toLowerCase().includes(q))
      && (!filters.customers.length || filters.customers.includes(n.customerCode))
      && inPeriod(n.contractPeriod, filters.period)
      && (!filters.contract.length || filters.contract.includes(n.contractStatus))
      && (!filters.status.length || filters.status.includes(n.computedStatus))
      && (!updated?.[0] || !dayjs(n.lastUpdatedOn).isBefore(updated[0], 'day'))
      && (!updated?.[1] || !dayjs(n.lastUpdatedOn).isAfter(updated[1], 'day')))
  }, [all, search, filters, updated])

  const patch = (p: Partial<Filters>) => { setFilters((f) => ({ ...f, ...p })); setCard(null) }
  const count = Object.values(filters).filter((v) => v && (v.length as number) > 0).length

  // Highlights only count contracts that are still upcoming/active (PRD §6.1). A click replaces
  // every search and filter in place (PRD §6.2); a second click clears it.
  const highlight = (label: string, status: NotificationStatus) => ({
    label, value: all.filter((n) => ACTIVE.includes(n.contractStatus) && n.computedStatus === status).length, active: card === status,
    onClick: () => {
      setSearch('')
      setUpdated(null)
      setFilters(card === status ? NO_FILTERS : { ...NO_FILTERS, contract: ACTIVE, status: [status] })
      setCard(card === status ? null : status)
    },
  })

  const multi = (label: string, value: string[], values: string[], onChange: (v: string[]) => void) => (
    <FilterField label={label}>
      <Select mode="multiple" allowClear maxTagCount="responsive" aria-label={label} placeholder="Select" value={value} onChange={onChange} options={opts(values)} />
    </FilterField>
  )

  const columns: ColumnsType<Row> = [
    { title: 'Contract No.', width: 160, sorter: text((n) => n.contractNo), dataIndex: 'contractNo' },
    { title: 'Customer Code', width: 150, sorter: text((n) => n.customerCode), dataIndex: 'customerCode' },
    { title: 'Contract Period', width: 210, dataIndex: 'contractPeriod' },
    { title: 'Contract Title', width: 280, sorter: text((n) => n.contractTitle), dataIndex: 'contractTitle' },
    { title: 'Contract Status', width: 150, sorter: text((n) => n.contractStatus), render: (_, n) => <ContractStatusBadge status={n.contractStatus} /> },
    { title: 'Notification Status', width: 180, sorter: text((n) => n.computedStatus), render: (_, n) => <NotificationStatusBadge status={n.computedStatus} /> },
    { title: 'Progress', width: 110, render: (_, n) => `${sent(n)}/${n.trips.length}` },
    { title: 'Last Updated On', width: 180, sorter: (a, b) => stamp(a) - stamp(b), render: (_, n) => <TwoLine main={dayjs(n.lastUpdatedOn).format('DD MMM YYYY')} sub={dayjs(n.lastUpdatedOn).fromNow()} /> },
  ]

  return (
    <>
      {/* UAT lays the cards on four columns and shows two. */}
      <div style={{ width: 'calc(50% - 8px)' }}>
        <StatCards fill items={[highlight('Pending Assignment', 'Pending Assignment'), highlight('To Send', 'Ready to Send')]} />
      </div>
      <ListToolbar
        date={updated} onDate={(r) => { setUpdated(r); setCard(null) }} dateLabel="Last updated on :" dateWidth={280}
        search={search} onSearch={(s) => { setSearch(s); setCard(null) }} searchPlaceholder="Search customer notifications" searchWidth={260}
      >
        <FilterButton width={600} count={count}>
          <FilterPanel heading="Filter" pad={8} headGap={16} rowGap={24} clearGap={36} onClear={() => patch(NO_FILTERS)}>
            {multi('Customer Code', filters.customers, all.map((n) => n.customerCode), (customers) => patch({ customers }))}
            <FilterField label="Contract Period"><DatePicker.RangePicker format="DD MMM YYYY" value={filters.period} onChange={(period) => patch({ period })} /></FilterField>
            {multi('Contract Status', filters.contract, CONTRACT_STATUSES, (contract) => patch({ contract }))}
            {multi('Notification Status', filters.status, NOTIFICATION_STATUSES, (status) => patch({ status }))}
          </FilterPanel>
        </FilterButton>
      </ListToolbar>
      <ListTable<Row>
        noun="customer notifications" rowKey="id" columns={columns} dataSource={rows}
        onRowClick={(n) => onNavigate({ type: 'customer-notification-detail', notificationId: n.id })}
      />
    </>
  )
}
