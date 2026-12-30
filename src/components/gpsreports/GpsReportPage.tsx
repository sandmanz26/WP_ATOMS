// GPS Report listing (GPS-01…GPS-04, sizes and columns from UAT_SPEC.md): Date range, Search Trip GPS Report, filter popover
// (GPS-02 / GPS-04), export button, then the trip table with a per-row download action.

import { useMemo, useState } from 'react'
import { Button, InputNumber, Select, Slider, Tag, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import type { MessageInstance } from 'antd/es/message/interface'
import { DownloadOutlined } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import { FilterButton, FilterField, ListPage, ListTable, ListToolbar, TwoLine } from '../uat'
import {
  DRIVER_START_OPTIONS, GPS_TRIPS, TODAY, TRIP_STATUSES, agoLabel, driverStart, fmtDate, fmtTime, uniq,
  type DriverStart, type GpsTrip,
} from './gpsReportsData'

export interface GpsFilters {
  customerCode: string | null
  fleetOwner: string | null
  vehicle: string | null
  driver: string | null
  driverStart: DriverStart
  status: string | null
  speed: [number, number]
}
const SPEED_MAX = 200
export const NO_FILTERS: GpsFilters = {
  customerCode: null, fleetOwner: null, vehicle: null, driver: null, driverStart: 'Any', status: null, speed: [0, SPEED_MAX],
}
const countFilters = (f: GpsFilters) =>
  (Object.keys(NO_FILTERS) as (keyof GpsFilters)[]).filter((k) => String(f[k]) !== String(NO_FILTERS[k])).length

const DEFAULT_RANGE: [Dayjs, Dayjs] = [dayjs(TODAY), dayjs(TODAY)]

const STATUS_COLOR: Record<GpsTrip['status'], string | undefined> = { Pending: 'processing', Confirmed: 'success', Cancelled: 'error', Replaced: undefined, Blackout: undefined }

function csv(rows: GpsTrip[]) {
  const head = ['Date', 'Planned Start Time', 'Actual Start Time', 'Customer Code', 'Route Code', 'First Point', 'Last Point', 'Vehicle', 'Driver', 'Fleet Owner', 'Average speed (km/h)', 'Status', 'Last Updated On']
  const q = (v: string) => `"${v.replace(/"/g, '""')}"`
  const lines = rows.map((t) => [fmtDate(t.date), fmtTime(t.plannedStart), fmtTime(t.actualStart), t.customerCode, t.routeCode, t.firstPoint, t.lastPoint, t.vehicle, t.driver, t.fleetOwner, t.avgSpeed === null ? '-' : String(t.avgSpeed), t.status, fmtDate(t.updatedOn)].map(q).join(','))
  return [head.map(q).join(','), ...lines].join('\n')
}

function download(name: string, rows: GpsTrip[]) {
  const url = URL.createObjectURL(new Blob([csv(rows)], { type: 'text/csv' }))
  const a = document.createElement('a')
  a.href = url
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export default function GpsReportPage({ toast }: { toast: MessageInstance }) {
  const [range, setRange] = useState<[Dayjs, Dayjs]>(DEFAULT_RANGE)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<GpsFilters>(NO_FILTERS)

  const patch = (p: Partial<GpsFilters>) => setFilters((f) => ({ ...f, ...p }))

  // GPS-01: nothing is listed until the user changes the date range, searches or filters.
  const searched = !range[0].isSame(DEFAULT_RANGE[0], 'day') || !range[1].isSame(DEFAULT_RANGE[1], 'day') || search.trim() !== '' || countFilters(filters) > 0

  const rows = useMemo(() => {
    if (!searched) return []
    const from = range[0].format('YYYY-MM-DD')
    const to = range[1].format('YYYY-MM-DD')
    const q = search.trim().toLowerCase()
    const f = filters
    return GPS_TRIPS
      .filter((t) => t.date >= from && t.date <= to)
      .filter((t) => !q || [t.customerCode, t.routeCode, t.firstPoint, t.lastPoint, t.vehicle, t.driver, t.fleetOwner].some((s) => s.toLowerCase().includes(q)))
      .filter((t) => !f.customerCode || t.customerCode === f.customerCode)
      .filter((t) => !f.fleetOwner || t.fleetOwner === f.fleetOwner)
      .filter((t) => !f.vehicle || t.vehicle === f.vehicle)
      .filter((t) => !f.driver || t.driver === f.driver)
      .filter((t) => f.driverStart === 'Any' || driverStart(t) === f.driverStart)
      .filter((t) => !f.status || t.status === f.status)
      // Trips without GPS data yet (no speed) only drop out once the speed range is narrowed.
      .filter((t) => (f.speed[0] === 0 && f.speed[1] === SPEED_MAX) || (t.avgSpeed !== null && t.avgSpeed >= f.speed[0] && t.avgSpeed <= f.speed[1]))
      // Newest trip first unless a column is sorted.
      .sort((a, b) => `${b.date} ${b.plannedStart}`.localeCompare(`${a.date} ${a.plannedStart}`))
  }, [searched, range, search, filters])

  const columns: ColumnsType<GpsTrip> = [
    { title: 'Date', width: 120, sorter: (a, b) => a.date.localeCompare(b.date), render: (_, t) => fmtDate(t.date) },
    { title: 'Planned Start Time', width: 160, sorter: (a, b) => a.plannedStart.localeCompare(b.plannedStart), render: (_, t) => fmtTime(t.plannedStart) },
    { title: 'Actual Start Time', width: 152, sorter: (a, b) => (a.actualStart ?? '').localeCompare(b.actualStart ?? ''), render: (_, t) => fmtTime(t.actualStart) },
    { title: 'Customer Code', width: 130, dataIndex: 'customerCode' },
    { title: 'Route Code', width: 110, dataIndex: 'routeCode' },
    { title: 'First Point', width: 220, dataIndex: 'firstPoint' },
    { title: 'Last Point', width: 220, dataIndex: 'lastPoint' },
    { title: 'Fleet Owner', width: 140, dataIndex: 'fleetOwner' },
    { title: 'Vehicle', width: 140, dataIndex: 'vehicle' },
    { title: 'Driver', width: 140, dataIndex: 'driver' },
    { title: 'Average Speed', width: 120, render: (_, t) => (t.avgSpeed === null ? '-' : `${t.avgSpeed} km/h`) },
    { title: 'Status', width: 120, render: (_, t) => <Tag color={STATUS_COLOR[t.status]}>{t.status}</Tag> },
    { title: 'Last Updated On', width: 160, sorter: (a, b) => a.updatedOn.localeCompare(b.updatedOn), render: (_, t) => <TwoLine main={fmtDate(t.updatedOn)} sub={agoLabel(t.updatedOn)} /> },
    {
      title: 'Action', width: 80, fixed: 'right', align: 'center',
      render: (_, t) => (
        <Tooltip title="Download GPS report">
          <Button
            type="text" size="small" aria-label={`Download GPS report ${t.routeCode} ${fmtDate(t.date)}`} icon={<DownloadOutlined />}
            onClick={() => {
              download(`GPS Report ${t.routeCode} ${t.date} ${t.plannedStart.replace(':', '')}.csv`, [t])
              toast.success('GPS report downloaded')
            }}
          />
        </Tooltip>
      ),
    },
  ]

  const opts = (values: string[]) => values.map((v) => ({ value: v, label: v }))
  const single = (label: string, key: 'customerCode' | 'fleetOwner' | 'vehicle' | 'driver' | 'status', values: string[]) => (
    <FilterField label={label}>
      <Select showSearch allowClear aria-label={label} options={opts(values)} value={filters[key]} onChange={(v) => patch({ [key]: v ?? null } as Partial<GpsFilters>)} />
    </FilterField>
  )

  return (
    <ListPage top={2}>
      <ListToolbar
        date={range} onDate={(r) => setRange(r?.[0] && r[1] ? [r[0], r[1]] : DEFAULT_RANGE)} dateLabel="Date :" dateWidth={260}
        search={search} onSearch={setSearch} searchPlaceholder="Search Trip GPS Report"
      >
        <FilterButton bare gap={8} count={countFilters(filters)} onClear={() => setFilters(NO_FILTERS)}>
          {single('Customer Code', 'customerCode', uniq(GPS_TRIPS.map((t) => t.customerCode)))}
          {single('Fleet Owner', 'fleetOwner', uniq(GPS_TRIPS.map((t) => t.fleetOwner)))}
          {single('Vehicle', 'vehicle', uniq(GPS_TRIPS.map((t) => t.vehicle)))}
          {single('Driver', 'driver', uniq(GPS_TRIPS.map((t) => t.driver)))}
          <FilterField label="Driver Start Time">
            <Select aria-label="Driver Start Time" options={opts([...DRIVER_START_OPTIONS])} value={filters.driverStart} onChange={(v) => patch({ driverStart: v as DriverStart })} />
          </FilterField>
          {single('Status', 'status', [...TRIP_STATUSES])}
          <FilterField label="Average speed (km/h)" span={2} on={filters.speed[0] > 0 || filters.speed[1] < SPEED_MAX} clear={() => patch({ speed: [0, SPEED_MAX] })}>
            <div className="gps-speed">
              <InputNumber aria-label="Average speed minimum" min={0} max={filters.speed[1]} value={filters.speed[0]} onChange={(v) => patch({ speed: [v ?? 0, filters.speed[1]] })} />
              <Slider range min={0} max={SPEED_MAX} value={filters.speed} onChange={(v) => patch({ speed: v as [number, number] })} />
              <InputNumber aria-label="Average speed maximum" min={filters.speed[0]} max={SPEED_MAX} value={filters.speed[1]} onChange={(v) => patch({ speed: [filters.speed[0], v ?? SPEED_MAX] })} />
            </div>
          </FilterField>
        </FilterButton>
        <Tooltip title={rows.length ? 'Export' : undefined}>
          <Button
            className="u-icon" aria-label="Export" icon={<DownloadOutlined />} disabled={!rows.length}
            onClick={() => {
              download(`GPS Trip Reports ${range[0].format('YYYY-MM-DD')} to ${range[1].format('YYYY-MM-DD')}.csv`, rows)
              toast.success(`${rows.length} GPS reports exported`)
            }}
          />
        </Tooltip>
      </ListToolbar>

      <ListTable<GpsTrip>
        noun="records" rowKey="id" columns={columns} dataSource={rows}
        locale={{ emptyText: <div className="gps-empty">{searched ? 'No trip GPS reports found.' : 'Please search or filter to view trip GPS reports.'}</div> }}
      />
    </ListPage>
  )
}
