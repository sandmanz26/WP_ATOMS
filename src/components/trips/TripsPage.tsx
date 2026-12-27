// Trips listing, filters, download and drawer. Figma "🧩 Trips", frames
// 15829:178166 (listing), 13288:54542 (filter), 13296:160716 (drawer),
// 15829:180812 (batch blackout).

import { useMemo, useRef, useState, type ReactNode } from 'react'
import { useUrlDrawer } from '@/url'
import { Button, Checkbox, DatePicker, Select, Tooltip, Typography, message } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs, { type Dayjs } from 'dayjs'
import type { AppPage } from '@/App'
import DataTable from '../common/DataTable'
import PaginationBar from '../leave/PaginationBar'
import {
  BOOKING_TYPES, HIGHLIGHTS, ROUTE_TYPES, TRIPS, TRIP_TYPES, addBlackouts, agoLabel, fmtDate, fmtTime, listedDrivers, nextFutureEdit, tripStatus,
  type HighlightKey, type Range, type Trip, tripTitle } from './tripsData'
import { TripTag } from './TripParts'
import TripDrawer from './TripDrawer'
import { BlackoutRangesModal } from './TripModals'
import { freezeEnd, LAYOUT_TABLE, TableFrame, TableSwitch, useTableMix } from './tables'
import { Cards } from './list/Cards'
import { emptyOf } from './list/Empty'
import { LIST } from './list/listMix'
import { Pager } from './list/Pager'
import { actionsColumn } from './list/RowActions'
import { Toolbar } from './list/Toolbar'
import type { DateRange, FilterField } from './list/types'
import { SOFT_SCROLL_X, StatusPill, softTripColumns } from './tables/cells'

const { Text } = Typography
const { RangePicker } = DatePicker

type SelectKey = 'customer' | 'booking' | 'tripType' | 'routeType' | 'owner' | 'vehicle' | 'driver' | 'status'

/** Every multi-select filter: its label and the values a trip has for it. */
const SELECTS: Record<SelectKey, { label: string; of: (t: Trip) => string[]; options?: string[] }> = {
  customer: { label: 'Customer Code', of: (t) => (t.customerCode ? [t.customerCode] : []) },
  booking: { label: 'Booking Type', of: (t) => (t.bookingType ? [t.bookingType] : []), options: BOOKING_TYPES },
  tripType: { label: 'Trip Type', of: (t) => [t.tripType], options: TRIP_TYPES },
  routeType: { label: 'Route Type', of: (t) => (t.route ? [t.route.type] : []), options: ROUTE_TYPES },
  owner: { label: 'Fleet Owner', of: (t) => listedDrivers(t).map((d) => d.owner) },
  vehicle: { label: 'Vehicle', of: (t) => listedDrivers(t).map((d) => d.vehicle) },
  driver: { label: 'Driver', of: (t) => listedDrivers(t).map((d) => d.name) },
  status: { label: 'Trip Status', of: (t) => [tripStatus(t)], options: ['Active', 'Ending', 'Inactive', 'Upcoming', 'Cancelled'] },
}
const SELECT_KEYS = Object.keys(SELECTS) as SelectKey[]

interface Filters { selects: Partial<Record<SelectKey, string[]>>; start: DateRange; futureEdit: DateRange }
const NO_FILTERS: Filters = { selects: {}, start: null, futureEdit: null }

const unique = (values: string[]) => [...new Set(values)]
const inRange = (iso: string | undefined, r: DateRange) => !r || (!!iso && !dayjs(iso).isBefore(r[0], 'day') && !dayjs(iso).isAfter(r[1], 'day'))
const rangeText = (r: [Dayjs, Dayjs]) => r.map((d) => d.format('DD MMM YYYY')).join(' - ')

type SortKey = 'startTime' | 'customerCode' | 'bookingType' | 'routeCode' | 'futureEdit' | 'status' | 'updated'
const SORT_VALUE: Record<SortKey, (t: Trip) => string> = {
  startTime: (t) => t.startTime,
  customerCode: (t) => t.customerCode ?? '',
  bookingType: (t) => t.bookingType ?? '',
  routeCode: (t) => t.route?.code ?? '',
  futureEdit: (t) => nextFutureEdit(t)?.effectiveOn ?? '9',
  status: tripStatus,
  updated: (t) => t.updated.on,
}

const firstPoint = (t: Trip) => t.route?.points[0].description ?? '-'
const lastPoint = (t: Trip) => t.route?.points[t.route.points.length - 1].description ?? '-'

const cell = (v: ReactNode) => <Text style={{ fontSize: 14 }}>{v}</Text>
const sub = (v: ReactNode) => <Text style={{ fontSize: 12, color: '#8c8c8c', display: 'block' }}>{v}</Text>

/** "A, B, +2 more" with the full list on hover. */
function Several({ values, phones }: { values: string[]; phones?: string[] }) {
  if (!values.length) return cell('-')
  const short = (list: string[]) => (list.length > 2 ? `${list.slice(0, 2).join(', ')}, +${list.length - 2} more` : list.join(', '))
  return (
    <Tooltip title={values.length > 2 ? values.join(', ') : undefined}>
      <div>{cell(short(values))}{phones && sub(short(phones))}</div>
    </Tooltip>
  )
}

type Sort = { key: SortKey; order: 'ascend' | 'descend' } | null
/** Without `sort` the columns are plain; `first` replaces the Start Time cell. The batch blackout page uses both. */
function tripColumns(sort?: Sort, first = (t: Trip): ReactNode => cell(fmtTime(t.startTime))): ColumnsType<Trip> {
  const sortable = (key: SortKey) => (sort === undefined ? { key } : { key, sorter: true, sortOrder: sort?.key === key ? sort.order : null })
  return [
    { title: 'Start Time', width: 130, fixed: 'left', ...sortable('startTime'), render: (_, t) => first(t) },
    { title: 'Customer Code', width: 200, ...sortable('customerCode'), render: (_, t) => cell(t.customerCode ?? '-') },
    { title: 'Booking Type', width: 140, ...sortable('bookingType'), render: (_, t) => cell(t.bookingType ?? '-') },
    { title: 'Route Code', width: 160, ...sortable('routeCode'), render: (_, t) => <>{cell(t.route?.code ?? '-')}{t.route?.status === 'Removed' && <Text type="danger" style={{ display: 'block', fontSize: 12 }}>Removed from system</Text>}</> },
    { title: 'First Point', key: 'first', width: 300, render: (_, t) => <Text style={{ fontSize: 12 }}>{firstPoint(t)}</Text> },
    { title: 'Last Point', key: 'last', width: 300, render: (_, t) => <Text style={{ fontSize: 12 }}>{lastPoint(t)}</Text> },
    {
      title: 'Fleet Owner', key: 'owner', width: 240,
      render: (_, t) => <Several values={unique(listedDrivers(t).map((d) => d.owner))} phones={unique(listedDrivers(t).map((d) => d.ownerPhone))} />,
    },
    { title: 'Vehicle', key: 'vehicle', width: 220, render: (_, t) => <Several values={unique(listedDrivers(t).map((d) => d.vehicle))} /> },
    { title: 'Driver', key: 'driver', width: 260, render: (_, t) => <Several values={listedDrivers(t).map((d) => d.name)} phones={listedDrivers(t).map((d) => d.phone)} /> },
    {
      title: 'Next Future Edit', width: 170, ...sortable('futureEdit'),
      render: (_, t) => { const e = nextFutureEdit(t); return e ? <>{cell(fmtDate(e.effectiveOn))}{sub(agoLabel(e.effectiveOn))}</> : cell('-') },
    },
    { title: 'Status', width: 120, ...sortable('status'), render: (_, t) => <StatusPill t={t} own={<TripTag status={tripStatus(t)} />} /> },
    { title: 'Last Updated On', width: 170, ...sortable('updated'), render: (_, t) => <>{cell(fmtDate(t.updated.on))}{sub(agoLabel(t.updated.on))}</> },
  ]
}

function downloadCsv(trips: Trip[]) {
  const head = ['Start Time', 'Customer Code', 'Booking Type', 'Route Code', 'First Point', 'Last Point', 'Fleet Owner', 'Vehicle', 'Driver', 'Next Future Edit', 'Status', 'Last Updated On']
  const rows = trips.map((t) => {
    const d = listedDrivers(t)
    const edit = nextFutureEdit(t)
    return [
      fmtTime(t.startTime), t.customerCode ?? '-', t.bookingType ?? '-', t.route?.code ?? '-', firstPoint(t), lastPoint(t),
      unique(d.map((x) => x.owner)).join('; '), unique(d.map((x) => x.vehicle)).join('; '), unique(d.map((x) => x.name)).join('; '),
      edit ? fmtDate(edit.effectiveOn) : '-', tripStatus(t), fmtDate(t.updated.on),
    ]
  })
  const csv = [head, ...rows].map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n')
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
  Object.assign(document.createElement('a'), { href: url, download: 'trips.csv' }).click()
  URL.revokeObjectURL(url)
}

/** "Set Blackout Day": tick trips, then give them all the same dates. */
export function TripBlackoutPage({ onNavigate }: { onNavigate: (page: AppPage) => void }) {
  const [picked, setPicked] = useState<string[]>([])
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [open, setOpen] = useState(false)
  // Trips that are over can't get new blackout days.
  const trips = TRIPS.filter((t) => tripStatus(t) !== 'Inactive').sort((a, b) => b.updated.on.localeCompare(a.updated.on))

  const save = (ranges: Range[]) => {
    const changed = addBlackouts(picked, ranges)
    if (!changed.length) { message.error('Date range is not valid, please check and try again'); return }
    const skipped = picked.length - changed.length
    message.success(`Blackout days added to ${changed.length} ${changed.length === 1 ? 'trip' : 'trips'}${skipped ? `, ${skipped} skipped because the dates don’t fit` : ''}`)
    onNavigate({ type: 'trips', only: changed.map((t) => t.id) })
  }
  return (
    <div style={{ padding: '0 16px 24px' }}>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginBottom: 12 }}>
        <Button onClick={() => onNavigate({ type: 'trips' })}>Cancel</Button>
        <Button type="primary" onClick={() => (picked.length ? setOpen(true) : message.error('Please select at least one trip'))}>Proceed</Button>
      </div>
      <DataTable<Trip>
        dataSource={trips.slice((page - 1) * pageSize, page * pageSize)} rowKey="id" pagination={false} scroll={{ x: 2400 }}
        columns={tripColumns(undefined, (t) => <Checkbox checked={picked.includes(t.id)} onChange={(e) => setPicked(e.target.checked ? [...picked, t.id] : picked.filter((id) => id !== t.id))}>{fmtTime(t.startTime)}</Checkbox>)}
      />
      <PaginationBar noun="Trip" page={page} pageSize={pageSize} total={trips.length} onPageChange={setPage} onPageSizeChange={(n) => { setPageSize(n); setPage(1) }} />
      {open && <BlackoutRangesModal onClose={() => setOpen(false)} onSave={save} />}
    </div>
  )
}

export default function TripsPage({ onNavigate, only: initialOnly }: {
  onNavigate: (page: AppPage) => void
  /** Shows only these trips, after a batch change. */
  only?: string[]
}) {
  const [version, setVersion] = useState(0)
  const [search, setSearch] = useState('')
  const [updated, setUpdated] = useState<DateRange>(null)
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [highlight, setHighlight] = useState<HighlightKey | null>(null)
  const [sort, setSort] = useState<Sort>(null)
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [drawerId, isOpen, openDrawer] = useUrlDrawer()
  const found = TRIPS.find((t) => t.id === drawerId) ?? null
  // A deleted trip stays in the drawer while it slides out.
  const kept = useRef(found)
  if (found) kept.current = found
  const selected = kept.current
  const drawerOpen = isOpen && !!found
  const [only, setOnly] = useState(initialOnly)
  // Table style (22 Dec 2026): columns + look, mixed by the user in the floating panel (tables/mix.ts).
  const [mix, setMix] = useTableMix()
  const LayoutTable = LAYOUT_TABLE[mix.layout]
  const clean = mix.layout === 'clean'
  // Everything around the table (24 Dec 2026), mixed in the same panel (list/listMix.ts).
  const list = LIST.use()

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    const byHighlight = HIGHLIGHTS.find((h) => h.key === highlight)
    return TRIPS
      .filter((t) => (!only || only.includes(t.id)) && (!byHighlight || byHighlight.match(t)))
      .filter((t) => !q || [t.customerCode ?? '', t.route?.code ?? '', ...listedDrivers(t).flatMap((d) => [d.name, d.vehicle, d.owner])].some((s) => s.toLowerCase().includes(q)))
      .filter((t) => inRange(t.updated.on, updated) && inRange(t.start, filters.start) && inRange(nextFutureEdit(t)?.effectiveOn, filters.futureEdit))
      .filter((t) => SELECT_KEYS.every((k) => !filters.selects[k]?.length || SELECTS[k].of(t).some((v) => filters.selects[k]!.includes(v))))
      .sort((a, b) => {
        const value = SORT_VALUE[sort?.key ?? 'updated']
        const d = value(a).localeCompare(value(b))
        return sort?.order === 'ascend' ? d : -d
      })
  }, [search, updated, filters, highlight, sort, only, version])

  const patch = (f: Partial<Filters>) => { setFilters((x) => ({ ...x, ...f })); setPage(1) }
  const setSelect = (k: SelectKey, v: string[]) => patch({ selects: { ...filters.selects, [k]: v } })

  const tags: { text: string; clear: () => void }[] = [
    ...(highlight ? [{ text: HIGHLIGHTS.find((h) => h.key === highlight)!.label, clear: () => { setHighlight(null); setPage(1) } }] : []),
    ...SELECT_KEYS.flatMap((k) => (filters.selects[k]?.length ? [{ text: `${SELECTS[k].label}: ${filters.selects[k]!.join(', ')}`, clear: () => setSelect(k, []) }] : [])),
    ...(filters.start ? [{ text: `Start Date: ${rangeText(filters.start)}`, clear: () => patch({ start: null }) }] : []),
    ...(filters.futureEdit ? [{ text: `Next Future Edit: ${rangeText(filters.futureEdit)}`, clear: () => patch({ futureEdit: null }) }] : []),
  ]
  const clearAll = () => { setOnly(undefined); setHighlight(null); patch(NO_FILTERS) }

  /** Same rule as the other modules: a highlight replaces every search and filter; clicking it again clears it. */
  const toggleHighlight = (key: HighlightKey) => {
    setHighlight(highlight === key ? null : key)
    setSearch('')
    setUpdated(null)
    setOnly(undefined)
    patch(NO_FILTERS)
  }

  const onSort = (s: Sort) => { setSort(s); setPage(1) }
  const own = [...freezeEnd(clean ? softTripColumns(sort) : tripColumns(sort), mix.freeze, { sort, onSort }, clean ? undefined : (t) => <StatusPill t={t} own={<TripTag status={tripStatus(t)} />} />)]
  const actions = actionsColumn(list.actions, { onNavigate, confirm: list.confirm, onChanged: () => setVersion((n) => n + 1), onDeleted: () => { setVersion((n) => n + 1); setPage(1) } })
  const columns = list.actions === 'front' ? [...actions, ...own] : [...own, ...actions]
  const listed = list.try === 'none' ? [] : list.try === 'few' ? filtered.slice(0, 3) : filtered
  const pageRows = listed.slice(list.pager === 'more' ? 0 : (page - 1) * pageSize, page * pageSize)
  const anyFilter = !!(search || updated || tags.length || only)

  const fields: FilterField[] = (['customer', 'booking', 'start', 'tripType', 'routeType', 'futureEdit', 'owner', 'vehicle', 'driver', 'status'] as const).map((k) => (k === 'start' || k === 'futureEdit'
    ? { key: k, label: k === 'start' ? 'Start Date' : 'Next Future Edit', date: true, on: !!filters[k], control: <RangePicker aria-label={k === 'start' ? 'Start Date' : 'Next Future Edit'} style={{ width: '100%' }} placeholder={['', '']} value={filters[k]} onChange={(v) => patch({ [k]: v as DateRange })} /> }
    : { key: k, label: SELECTS[k].label, on: !!filters.selects[k]?.length, control: (
      <Select
        mode="multiple" allowClear maxTagCount="responsive" style={{ width: '100%' }} aria-label={SELECTS[k].label}
        value={filters.selects[k] ?? []} onChange={(v) => setSelect(k, v)}
        options={(SELECTS[k].options ?? unique(TRIPS.flatMap(SELECTS[k].of)).sort()).map((v) => ({ value: v, label: v }))}
      />
    ) }))
  const clearSearch = () => { setSearch(''); setUpdated(null); clearAll() }
  const deleted = () => { openDrawer(null); setVersion((n) => n + 1); setPage(1) }
  const create = () => onNavigate({ type: 'trip-create' })
  const empty = emptyOf({
    look: list.empty, onCreate: create, onClearAll: anyFilter ? clearSearch : undefined,
    tags: [...(search ? [{ text: `Search: ${search}`, clear: () => setSearch('') }] : []), ...(updated ? [{ text: `Last Updated: ${rangeText(updated)}`, clear: () => setUpdated(null) }] : []), ...tags],
  })
  const pager = <Pager look={list.pager} page={page} pageSize={pageSize} total={listed.length} onPage={setPage} onPageSize={(n) => { setPageSize(n); setPage(1) }} />
  const cards = <Cards look={list.cards} hover={list.hover} items={HIGHLIGHTS.map((h) => ({ key: h.key, label: h.label, count: TRIPS.filter(h.match).length, first: ((t) => t && tripTitle(t))(TRIPS.find(h.match)) }))} total={TRIPS.length} active={highlight} onPick={toggleHighlight} />

  return (
    <div className="tl" data-cards={list.cards} data-bar={list.bar} data-pager={list.pager} style={{ padding: '0 16px 24px' }}>
      {list.cards !== 'bar' && cards}
      <TableSwitch mix={mix} onChange={setMix} />
      <Toolbar
        look={list.bar} filter={list.filter} buttons={list.buttons} lead={list.cards === 'bar' ? cards : undefined} total={listed.length}
        updated={updated} onUpdated={(r) => { setUpdated(r); setPage(1) }} search={search} onSearch={(q) => { setSearch(q); setPage(1) }}
        fields={fields} onClearFields={() => patch(NO_FILTERS)} tags={tags} only={!!only} onClearAll={clearAll}
        canDownload={!!filtered.length} onDownload={() => downloadCsv(filtered)} onBlackout={() => onNavigate({ type: 'trips-blackout' })} onCreate={create}
      />

      {list.pager === 'top' && pager}
      <TableFrame mix={mix}>{LayoutTable ? (
        <LayoutTable
          rows={pageRows} all={listed} sort={sort} onSort={onSort}
          onOpen={(t) => { openDrawer(t.id) }} onEdit={(t) => onNavigate({ type: 'trip-edit', tripId: t.id })} activeId={drawerOpen ? selected?.id : undefined}
          onClearFilters={anyFilter ? clearSearch : undefined}
        />
      ) : <DataTable<Trip>
        locale={empty ? { emptyText: empty } : undefined}
        columns={columns} dataSource={pageRows} rowKey="id" pagination={false} scroll={{ x: clean ? SOFT_SCROLL_X : 2400 }}
        onChange={(_, __, sorter) => {
          const s = Array.isArray(sorter) ? sorter[0] : sorter
          setSort(s?.order ? { key: s.columnKey as SortKey, order: s.order } : null)
          setPage(1)
        }}
        onRow={(t) => ({ onClick: () => { openDrawer(t.id) }, style: { cursor: 'pointer' } })}
      />}</TableFrame>
      {list.pager !== 'top' && pager}

      <TripDrawer
        trip={selected} open={drawerOpen} onClose={() => openDrawer(null)} onNavigate={onNavigate} onChanged={() => setVersion((n) => n + 1)}
        onDeleted={deleted}
      />
    </div>
  )
}
