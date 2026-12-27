// De-stiffened cells (22 Dec 2026, TRIPS_KNOWLEDGE "Tables de-stiffened").
// Same data as the original table, shown with hierarchy: the value you scan
// for is 14 px #1f1f1f, everything that qualifies it (point type, address,
// phones, "N days ago") is 12 px #595959, one line each, full text on hover.
// Used by the Clean columns (softTripColumns) and X1.

import { createContext, useContext, type ReactNode } from 'react'
import { Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { agoLabel, fmtDate, fmtTime, listedDrivers, nextFutureEdit, tripStatus, type RoutePoint, type Trip, type TripStatus } from '../tripsData'
import { place } from '../view'
import { TripTag } from '../TripParts'
import type { StatusStyleKey } from './mix'
import type { SortKey, TableSort } from './shared'
import './cells.css'

const unique = (v: string[]) => [...new Set(v)]
/** Same wording as the original table: "A, B, +2 more". */
const short = (list: string[]) => (list.length > 2 ? `${list.slice(0, 2).join(', ')}, +${list.length - 2} more` : list.join(', '))

export const Dash = () => <span className="sc-dash">-</span>

/** Main line + muted line under it. */
export const Two = ({ main, sub, strong }: { main: ReactNode; sub?: ReactNode; strong?: boolean }) => (
  <span className="sc-two"><span className={`sc-main${strong ? ' strong' : ''}`}>{main}</span>{sub && <span className="sc-sub">{sub}</span>}</span>
)

/** "(Bus stop) 01012 Hotel Grand Pacific, 249 Alexandra Rd, ..." → small "Bus stop" tag + stop name, address muted under it. */
export function PointCell({ p }: { p?: RoutePoint }) {
  if (!p) return <Dash />
  const { kind, name, address } = place(p)
  return (
    <Tooltip title={p.description} mouseEnterDelay={0.4}>
      <span className="sc-two sc-point">
        <span className="sc-main">{kind && <span className="sc-kind">{kind}</span>}{name}</span>
        {address && <span className="sc-sub">{address}</span>}
      </span>
    </Tooltip>
  )
}

/** Names (or vehicles) on one line, phones muted under them; full list on hover when cut. */
export function SeveralCell({ values, phones }: { values: string[]; phones?: string[] }) {
  if (!values.length) return <Dash />
  return (
    <Tooltip title={values.length > 2 ? values.join(', ') : undefined}>
      <span><Two main={short(values)} sub={phones && short(phones)} /></span>
    </Tooltip>
  )
}

export const DateCell = ({ iso }: { iso?: string }) => (iso ? <Two main={<span className="sc-num">{fmtDate(iso)}</span>} sub={agoLabel(iso)} /> : <Dash />)

const TONE: Record<TripStatus, string> = { Active: 'green', Upcoming: 'blue', Inactive: 'grey' }
/** How the user wants the status drawn (mix.ts); unset = as the columns draw it. */
export const StatusStyle = createContext<StatusStyleKey | undefined>(undefined)
/** The status in the chosen style; `own` is the columns' own look, the soft pill when not given. */
export function StatusPill({ t, own }: { t: Trip; own?: ReactNode }) {
  const style = useContext(StatusStyle)
  const s = tripStatus(t)
  if (!style && own) return <>{own}</>
  if (style === 'tag') return <TripTag status={s} />
  return <span className={`sc-pill ${TONE[s]}${style && style !== 'pill' ? ` ${style}` : ''}`}>{s}</span>
}

/** The original twelve columns, labels word for word, with the cells above. "Original" keeps tripColumns. */
export function softTripColumns(sort: TableSort): ColumnsType<Trip> {
  const sortable = (key: SortKey) => ({ key, sorter: true, sortOrder: sort?.key === key ? sort.order : null })
  const ds = (t: Trip) => listedDrivers(t)
  return [
    { title: 'Start Time', width: 120, fixed: 'left', ...sortable('startTime'), render: (_, t) => <span className="sc-main strong sc-num">{fmtTime(t.startTime)}</span> },
    { title: 'Customer Code', width: 180, ...sortable('customerCode'), render: (_, t) => (t.customerCode ? <span className="sc-main">{t.customerCode}</span> : <Dash />) },
    { title: 'Booking Type', width: 136, ...sortable('bookingType'), render: (_, t) => (t.bookingType ? <span className={`sc-bk${t.bookingType === 'Ad-hoc' ? ' adhoc' : ''}`}>{t.bookingType}</span> : <Dash />) },
    { title: 'Route Code', width: 170, ...sortable('routeCode'), render: (_, t) => (t.route ? <Two strong main={t.route.code} sub={t.route.status === 'Removed' ? <span className="sc-danger">Removed from system</span> : undefined} /> : <Dash />) },
    { title: 'First Point', key: 'first', width: 290, render: (_, t) => <PointCell p={t.route?.points[0]} /> },
    { title: 'Last Point', key: 'last', width: 290, render: (_, t) => <PointCell p={t.route?.points[t.route.points.length - 1]} /> },
    { title: 'Fleet Owner', key: 'owner', width: 210, render: (_, t) => <SeveralCell values={unique(ds(t).map((d) => d.owner))} phones={unique(ds(t).map((d) => d.ownerPhone))} /> },
    { title: 'Vehicle', key: 'vehicle', width: 170, render: (_, t) => <SeveralCell values={unique(ds(t).map((d) => d.vehicle))} /> },
    { title: 'Driver', key: 'driver', width: 220, render: (_, t) => <SeveralCell values={ds(t).map((d) => d.name)} phones={ds(t).map((d) => d.phone)} /> },
    { title: 'Next Future Edit', width: 160, ...sortable('futureEdit'), render: (_, t) => <DateCell iso={nextFutureEdit(t)?.effectiveOn} /> },
    { title: 'Status', width: 120, ...sortable('status'), render: (_, t) => <StatusPill t={t} /> },
    { title: 'Last Updated On', width: 160, ...sortable('updated'), render: (_, t) => <DateCell iso={t.updated.on} /> },
  ]
}
export const SOFT_SCROLL_X = 2226
