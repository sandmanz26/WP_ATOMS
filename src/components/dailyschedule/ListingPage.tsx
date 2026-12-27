// Daily Schedule listing (DSC-01, 02, 04, 05, 06): date switcher, Search Schedule, filter popover,
// Confirm All, Edit Assignment, then the timeline grid with pin buttons per driver.

import { useMemo, useState } from 'react'
import { Badge, Button, DatePicker, Input, InputNumber, Popover, Select, Space } from 'antd'
import { CalendarOutlined, FilterOutlined, LeftOutlined, RightOutlined, SearchOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import ScheduleGrid from './ScheduleGrid'
import {
  BOOKING_TYPES, CUSTOMER_CODES, DRIVERS, FLEET_OWNERS, ROUTE_TYPES, TRIP_STATUSES, TRIP_TYPES,
  fmtDate, type Driver, type ScheduleTrip,
} from './dailyScheduleData'

export interface ScheduleFilters {
  customerCodes: string[]
  drivers: string[]
  vehicles: string[]
  capMin: number | null
  capMax: number | null
  fleetOwners: string[]
  bookingTypes: string[]
  tripTypes: string[]
  routeTypes: string[]
  statuses: string[]
}
export const NO_FILTERS: ScheduleFilters = {
  customerCodes: [], drivers: [], vehicles: [], capMin: null, capMax: null, fleetOwners: [], bookingTypes: [], tripTypes: [], routeTypes: [], statuses: [],
}

const active = (f: ScheduleFilters) => Object.values(f).some((v) => (Array.isArray(v) ? v.length > 0 : v !== null))

/** Drivers left after search + driver-side filters. */
export function visibleDrivers(drivers: Driver[], search: string, f: ScheduleFilters) {
  const q = search.trim().toLowerCase()
  return drivers
    .filter((d) => !q || [d.name, d.phone, d.vehicle ?? '', d.fleetOwner].some((s) => s.toLowerCase().includes(q)))
    .filter((d) => !f.drivers.length || f.drivers.includes(d.id))
    .filter((d) => !f.vehicles.length || (!!d.vehicle && f.vehicles.includes(d.vehicle)))
    .filter((d) => f.capMin === null || (d.capacity ?? 0) >= f.capMin)
    .filter((d) => f.capMax === null || (d.capacity ?? 0) <= f.capMax)
    .filter((d) => !f.fleetOwners.length || f.fleetOwners.includes(d.fleetOwner))
}

/** Trips left after the trip-side filters. */
export function visibleTrips(trips: ScheduleTrip[], f: ScheduleFilters) {
  return trips
    .filter((x) => !f.customerCodes.length || f.customerCodes.includes(x.customerCode ?? 'N/A'))
    .filter((x) => !f.bookingTypes.length || f.bookingTypes.includes(x.bookingType))
    .filter((x) => !f.tripTypes.length || f.tripTypes.includes(x.tripType))
    .filter((x) => !f.routeTypes.length || f.routeTypes.includes(x.routeType))
    .filter((x) => !f.statuses.length || f.statuses.includes(x.status))
}

export default function ListingPage({ date, onDate, trips, pinned, onTogglePin, onConfirmAll, onEditAssignment }: {
  date: string
  onDate: (iso: string) => void
  trips: ScheduleTrip[]
  pinned: string[]
  onTogglePin: (id: string) => void
  onConfirmAll: () => void
  onEditAssignment: () => void
}) {
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<ScheduleFilters>(NO_FILTERS)
  const [filterOpen, setFilterOpen] = useState(false)
  const [calOpen, setCalOpen] = useState(false)
  const [unassignedOpen, setUnassignedOpen] = useState(false)

  const patch = (p: Partial<ScheduleFilters>) => setFilters((f) => ({ ...f, ...p }))
  const drivers = useMemo(() => visibleDrivers(DRIVERS, search, filters), [search, filters])
  const shown = useMemo(() => visibleTrips(trips, filters), [trips, filters])

  const opts = (values: string[]) => values.map((v) => ({ value: v, label: v }))
  const multi = (label: string, key: keyof ScheduleFilters, options: { value: string; label: string }[]) => (
    <div>
      <div className="dsc-filter-label">{label}</div>
      <Select
        mode="multiple" allowClear showSearch optionFilterProp="label" maxTagCount="responsive" style={{ width: '100%' }}
        aria-label={label} options={options} value={filters[key] as string[]}
        onChange={(v) => patch({ [key]: v } as Partial<ScheduleFilters>)}
      />
    </div>
  )

  const filterContent = (
    <div className="dsc-filter">
      {multi('Customer Code', 'customerCodes', opts(CUSTOMER_CODES))}
      {multi('Driver', 'drivers', DRIVERS.map((d) => ({ value: d.id, label: d.name })))}
      {multi('Vehicle', 'vehicles', opts(DRIVERS.flatMap((d) => (d.vehicle ? [d.vehicle] : [])).sort()))}
      <div>
        <div className="dsc-filter-label">Vehicle Capacity</div>
        <Space.Compact style={{ width: '100%' }}>
          <InputNumber aria-label="Vehicle Capacity Min" placeholder="Min" min={0} style={{ width: '50%' }} value={filters.capMin} onChange={(v) => patch({ capMin: v })} />
          <InputNumber aria-label="Vehicle Capacity Max" placeholder="Max" min={0} style={{ width: '50%' }} value={filters.capMax} onChange={(v) => patch({ capMax: v })} />
        </Space.Compact>
      </div>
      {multi('Fleet Owner', 'fleetOwners', opts(FLEET_OWNERS))}
      {multi('Booking Type', 'bookingTypes', opts(BOOKING_TYPES))}
      {multi('Trip Type', 'tripTypes', opts(TRIP_TYPES))}
      {multi('Route Type', 'routeTypes', opts(ROUTE_TYPES))}
      {multi('Status', 'statuses', opts(TRIP_STATUSES))}
      <Button style={{ gridColumn: '1 / -1', justifySelf: 'start' }} onClick={() => setFilters(NO_FILTERS)}>Clear All Filters</Button>
    </div>
  )

  const shift = (days: number) => onDate(dayjs(date).add(days, 'day').format('YYYY-MM-DD'))

  return (
    <div style={{ padding: '18px 32px 24px' }}>
      <div className="dsc-bar">
        <div className="dsc-bar-left">
          <Button aria-label="Previous day" icon={<LeftOutlined />} onClick={() => shift(-1)} />
          <span className="dsc-date">{fmtDate(date)}</span>
          <Button aria-label="Next day" icon={<RightOutlined />} onClick={() => shift(1)} />
          <span style={{ position: 'relative' }}>
            <Button aria-label="Pick a date" className="dsc-cal-btn" icon={<CalendarOutlined />} onClick={() => setCalOpen(true)} />
            <DatePicker
              className="dsc-cal-picker" open={calOpen} value={dayjs(date)} allowClear={false} placement="bottomLeft"
              onOpenChange={setCalOpen}
              onChange={(d) => { if (d) onDate(d.format('YYYY-MM-DD')); setCalOpen(false) }}
            />
          </span>
        </div>
        <div className="dsc-bar-right">
          <Input
            placeholder="Search Schedule" allowClear prefix={<SearchOutlined style={{ color: 'rgba(0,0,0,0.45)' }} />} style={{ width: 256 }}
            value={search} onChange={(e) => setSearch(e.target.value)}
          />
          <Popover
            content={filterContent} trigger="click" open={filterOpen} placement="bottomRight" arrow={false} align={{ offset: [0, 12] }}
            onOpenChange={setFilterOpen} overlayClassName="dsc-filter-pop" styles={{ body: { padding: 12 } }}
          >
            <Badge dot={active(filters)} offset={[-1, 1]}>
              <Button aria-label="Filter" icon={<FilterOutlined />} style={filterOpen ? { borderColor: '#1677ff', color: '#1677ff' } : undefined} />
            </Badge>
          </Popover>
          <Button onClick={onConfirmAll}>Confirm All</Button>
          <Button type="primary" onClick={onEditAssignment}>Edit Assignment</Button>
        </div>
      </div>

      <ScheduleGrid
        date={date} drivers={drivers} trips={shown}
        unassignedCount={trips.filter((x) => !x.driverId).length}
        pinned={pinned} onTogglePin={onTogglePin}
        unassignedOpen={unassignedOpen} onToggleUnassigned={() => setUnassignedOpen((o) => !o)}
      />
    </div>
  )
}
