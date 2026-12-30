// MOVE-605 / 797 (listing), MOVE-607 / 789 (highlights), MOVE-606 (drawer).
// Layout and sizes follow UAT (UAT_SPEC.md): seven highlight cards, toolbar, table.

import { useMemo, useRef, useState } from 'react'
import { useUrlDrawer } from '@/url'
import { Button, Dropdown, InputNumber, Select } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { EditOutlined, ExpandAltOutlined, PlusOutlined } from '@ant-design/icons'
import type { AppPage } from '@/App'
import { DetailDrawer, FilterButton, FilterField, ListPage, ListTable, ListToolbar, StatCards, TwoLine, type DateRange } from '../uat'
import {
  APPROVAL_STATUSES, FLEET, HIGHLIGHTS, VEHICLE_STATUSES, agoLabel, fmtDate,
  type ApprovalStatus, type HighlightKey, type Vehicle, type VehicleStatus,
  canEdit,
} from './fleetData'
import { DrawerPanel, FleetMixDrawer } from './fleetmix/FleetMix'
import { drawerMix } from './fleetmix/mix'
import { FLEET_SAMPLES } from './samples'
import { FleetStatusTag, VehicleSectionBlock, vehicleSections } from './VehicleFields'


interface Filters {
  owners: string[]
  drivers: string[]
  minCapacity: number | null
  maxCapacity: number | null
  vehicleStatuses: VehicleStatus[]
  approvalStatuses: ApprovalStatus[]
}
const NO_FILTERS: Filters = {
  owners: [], drivers: [], minCapacity: null, maxCapacity: null, vehicleStatuses: [], approvalStatuses: [],
}

const options = (values: string[]) => [...new Set(values)].sort().map((v) => ({ value: v, label: v }))

export default function FleetPage({ onNavigate }: {
  onNavigate: (page: AppPage) => void
}) {
  const [search, setSearch] = useState('')
  const [updated, setUpdated] = useState<DateRange>(null)
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [highlight, setHighlight] = useState<HighlightKey | null>(null)
  const [drawerId, isOpen, openDrawer] = useUrlDrawer()
  const found = FLEET.find((v) => v.id === drawerId) ?? null
  // A deleted vehicle stays in the drawer while it slides out.
  const kept = useRef(found)
  if (found) kept.current = found
  const selected = FLEET_SAMPLES.useShown(kept.current)
  const mixed = drawerMix.use().on
  // An action changes the record itself; this shows it.
  const [version, changed] = useState(0)
  const drawerOpen = isOpen && !!found

  const patch = (p: Partial<Filters>) => { setFilters((f) => ({ ...f, ...p })) }

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const byHighlight = HIGHLIGHTS.find((h) => h.key === highlight)
    return FLEET
      .filter((v) => !byHighlight || byHighlight.match(v))
      // MOVE-797 — full-text search over licence plate and fleet owner.
      .filter((v) => !q || [v.licensePlate, ...v.owners.map((o) => o.name)].some((s) => s.toLowerCase().includes(q)))
      .filter((v) => !updated || ((!updated[0] || !dayjs(v.lastUpdated.on).isBefore(updated[0], 'day')) && (!updated[1] || !dayjs(v.lastUpdated.on).isAfter(updated[1], 'day'))))
      .filter((v) => !filters.owners.length || v.owners.some((o) => filters.owners.includes(o.name)))
      .filter((v) => !filters.drivers.length || (!!v.driver && filters.drivers.includes(v.driver.name)))
      .filter((v) => filters.minCapacity === null || v.passengerCapacity >= filters.minCapacity)
      .filter((v) => filters.maxCapacity === null || v.passengerCapacity <= filters.maxCapacity)
      .filter((v) => !filters.vehicleStatuses.length || filters.vehicleStatuses.includes(v.vehicleStatus))
      .filter((v) => !filters.approvalStatuses.length || filters.approvalStatuses.includes(v.approvalStatus))
      // MOVE-605 — newest update first unless a column is sorted.
      .sort((a, b) => b.lastUpdated.on.localeCompare(a.lastUpdated.on))
  }, [search, updated, filters, highlight, version])

  const filterCount = (Object.keys(NO_FILTERS) as (keyof Filters)[]).filter((k) => JSON.stringify(filters[k]) !== JSON.stringify(NO_FILTERS[k])).length

  /** MOVE-607 biz req 2 — a highlight overrides every search and filter; clicking it again clears it. */
  const toggleHighlight = (key: HighlightKey) => {
    setHighlight(highlight === key ? null : key)
    setSearch('')
    setUpdated(null)
    setFilters(NO_FILTERS)
  }

  const columns: ColumnsType<Vehicle> = [
    { title: 'License Plate', width: 150, fixed: 'left', sorter: (a, b) => a.licensePlate.localeCompare(b.licensePlate), dataIndex: 'licensePlate' },
    {
      title: 'Fleet Owners', width: 200,
      render: (_, v) => <TwoLine main={v.owners.map((o) => o.name).join(', ')} sub={v.owners.length === 1 ? v.owners[0].phone : undefined} />,
    },
    { title: 'Passenger Capacity', width: 172, sorter: (a, b) => a.passengerCapacity - b.passengerCapacity, dataIndex: 'passengerCapacity' },
    { title: 'Driver', width: 200, render: (_, v) => (v.driver ? <TwoLine main={v.driver.name} sub={v.driver.phone} /> : '-') },
    { title: 'Remarks', width: 150, sorter: (a, b) => (a.remarks ?? '').localeCompare(b.remarks ?? ''), render: (_, v) => v.remarks ?? '-' },
    { title: 'Vehicle Status', width: 150, sorter: (a, b) => a.vehicleStatus.localeCompare(b.vehicleStatus), render: (_, v) => <FleetStatusTag status={v.vehicleStatus} /> },
    { title: 'Approval Status', width: 156, sorter: (a, b) => a.approvalStatus.localeCompare(b.approvalStatus), render: (_, v) => <FleetStatusTag status={v.approvalStatus} /> },
    { title: 'Last Updated', width: 150, sorter: (a, b) => a.lastUpdated.on.localeCompare(b.lastUpdated.on), render: (_, v) => <TwoLine main={fmtDate(v.lastUpdated.on)} sub={agoLabel(v.lastUpdated.on)} /> },
  ]

  const multi = <T extends string>(title: string, value: T[], opts: { value: string; label: string }[], onChange: (v: T[]) => void) => (
    <FilterField label={title}>
      <Select<T[]> mode="multiple" allowClear maxTagCount="responsive" aria-label={title} value={value} onChange={onChange} options={opts as { value: T; label: string }[]} />
    </FilterField>
  )

  return (
    <ListPage>
      <StatCards total={FLEET.length} items={HIGHLIGHTS.map((h) => ({ label: h.label, value: FLEET.filter(h.match).length, active: highlight === h.key, onClick: () => toggleHighlight(h.key) }))} />

      <ListToolbar date={updated} onDate={setUpdated} search={search} onSearch={setSearch} searchPlaceholder="Search Fleet">
        <FilterButton bare gap={16} count={filterCount} onClear={() => setFilters(NO_FILTERS)}>
          {multi('Fleet Owner', filters.owners, options(FLEET.flatMap((v) => v.owners.map((o) => o.name))), (owners) => patch({ owners }))}
          {multi('Driver', filters.drivers, options(FLEET.flatMap((v) => (v.driver ? [v.driver.name] : []))), (drivers) => patch({ drivers }))}
          <FilterField label="Passenger Capacity" on={filters.minCapacity != null || filters.maxCapacity != null} clear={() => patch({ minCapacity: null, maxCapacity: null })}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <InputNumber aria-label="Minimum capacity" min={0} precision={0} style={{ flex: 1 }} value={filters.minCapacity} onChange={(minCapacity) => patch({ minCapacity })} />
              –
              <InputNumber aria-label="Maximum capacity" min={0} precision={0} style={{ flex: 1 }} value={filters.maxCapacity} onChange={(maxCapacity) => patch({ maxCapacity })} />
            </div>
          </FilterField>
          {multi('Vehicle Status', filters.vehicleStatuses, VEHICLE_STATUSES.map((s) => ({ value: s, label: s })), (vehicleStatuses) => patch({ vehicleStatuses }))}
          {multi('Approval Status', filters.approvalStatuses, APPROVAL_STATUSES.map((s) => ({ value: s, label: s })), (approvalStatuses) => patch({ approvalStatuses }))}
        </FilterButton>
        {/* MOVE-600 note 1 — own or sub-con is chosen up front, because the two forms differ. */}
        <Dropdown
          trigger={['click']}
          placement="bottomRight"
          menu={{
            items: [{ key: 'own', label: 'Create own vehicle' }, { key: 'subcon', label: 'Create sub-con vehicle' }],
            onClick: ({ key }) => onNavigate({ type: 'fleet-create', ownership: key as 'own' | 'subcon' }),
          }}
        >
          <Button type="primary" icon={<PlusOutlined />}>Create Vehicle</Button>
        </Dropdown>
      </ListToolbar>

      <ListTable<Vehicle>
        rowActs={(v) => ({ name: v.licensePlate, items: [canEdit(v) ? { key: 'edit', label: 'Edit', icon: <EditOutlined />, onClick: () => onNavigate({ type: 'fleet-edit', vehicleId: v.id }) } : { key: 'open', label: 'See details', icon: <ExpandAltOutlined />, onClick: () => onNavigate({ type: 'fleet-detail', vehicleId: v.id }) }] })}
        noun="vehicles" rowKey="id" columns={columns} dataSource={filtered} onRowClick={(v) => { openDrawer(v.id) }} />

      <DetailDrawer
        titleSize={22}
        open={drawerOpen}
        onClose={() => openDrawer(null)}
        onFull={() => selected && onNavigate({ type: 'fleet-detail', vehicleId: selected.id })}
        title={selected?.licensePlate}
        dock={selected ? <DrawerPanel v={selected} /> : null}
        body={mixed && selected ? (bar) => <FleetMixDrawer key={selected.id} v={selected} bar={bar} onNavigate={onNavigate} onChanged={() => changed((n) => n + 1)} /> : undefined}
      >
        <div style={{ display: 'grid', gap: 24 }}>
          {selected && vehicleSections(selected).map((s) => <VehicleSectionBlock key={s.key} section={s} columns={2} />)}
        </div>
      </DetailDrawer>
    </ListPage>
  )
}
