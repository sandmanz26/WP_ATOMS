// Compact drawer rules (22 Dec 2026, TRIPS_KNOWLEDGE "Drawer v4 compact + UX roast").
// The drawer is a quick view; the details page holds everything. So in the drawer:
// a fact shown once (chip, tile, title or visual, never again in a grid), empty
// fields hidden, long text clamped to 2 lines, audit fields reduced to one line.
// Labels stay Figma's word for word. No imports from ./kit (kept cycle-free).

import type { ReactNode } from 'react'
import { Tooltip } from 'antd'
import { agoLabel, fmtDate, fmtEnd, fmtTime, nextFutureEdit, type Trip } from '../tripsData'
import { RouteSummary, editText } from '../drawerux/parts'

export type Item = [label: string, value: ReactNode]
const empty = (v: ReactNode) => v === undefined || v === null || v === ''
/** Free text that can run long: full width, clamped, full text on hover. */
const LONG = ['Instructions to Driver', 'Customer Requests']

/** Every Trips Detail field, Figma labels, in the order a quick check reads them. */
export function allFacts(trip: Trip): Item[] {
  const e = nextFutureEdit(trip)
  return [
    ['Start Time', fmtTime(trip.startTime)], ['End Time', fmtTime(trip.endTime)],
    ['Start Date', fmtDate(trip.start)], ['End Date', fmtEnd(trip.end)],
    ['Capacity', trip.capacity], ['Linked Route', trip.route && <RouteSummary trip={trip} oneLine />],
    ['Customer Code', trip.customerCode], ['Trip Type', trip.tripType],
    ['Contract ID', trip.contractId], ['Booking Type', trip.bookingType],
    ['Next Future Edit', e && <>{fmtDate(e.effectiveOn)}<small className="dz-next">{editText(trip)}</small></>],
    ['Instructions to Driver', trip.instructions], ['Customer Requests', trip.customerRequests],
  ]
}

/** The facts left for the drawer grid: minus those shown elsewhere, minus empty ones. */
export const compactFacts = (trip: Trip, skip: string[] = []) => allFacts(trip).filter(([l, v]) => !skip.includes(l) && !empty(v))

/** The pax chip already shows a capacity future edit ("→ 40 from 16 Jan"): then the grid drops Next Future Edit. */
export const capEditInChip = (trip: Trip) => (nextFutureEdit(trip)?.field === 'capacity' ? ['Next Future Edit'] : [])

export function CompactGrid({ items, cols = 2 }: { items: Item[]; cols?: 2 | 3 }) {
  return (
    <div className={`dz-grid cx-grid c${cols}`}>
      {items.map(([label, value]) => LONG.includes(label) ? (
        <div key={label} className="dz-pair wide cx-clamp"><span>{label}</span><Tooltip title={value} placement="topLeft"><div>{value}</div></Tooltip></div>
      ) : (
        <div key={label} className="dz-pair"><span>{label}</span><div>{value}</div></div>
      ))}
    </div>
  )
}

/** Additional Information in the drawer: one muted line. The four fields live on the page. */
export const UpdatedLine = ({ trip }: { trip: Trip }) => (
  <p className="cx-updated">Updated {agoLabel(trip.updated.on).toLowerCase()} by {trip.updated.by} · Created {fmtDate(trip.created.on)}</p>
)
