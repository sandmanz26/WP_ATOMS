// Data layer for the table explorations X1–X5 (22 Dec 2026, TRIPS_KNOWLEDGE).
// The props the Trips page passes, the problem flags worked out from a trip,
// short cell texts, the empty result and the stored switcher choice. T1–T5,
// which used the AntD column helpers once here, were removed 22 Dec 2026.

import { useState } from 'react'
import { readStore, writeStore } from '@/url'
import { Button, Empty } from 'antd'
import {
  agoLabel, assignmentProblem, isUnassigned, listedDrivers, nextFutureEdit, periodOf, FIELD_LABEL, fieldText,
  type Trip,
} from '../tripsData'

/* ── What the Trips page hands every variation ── */

export type SortKey = 'startTime' | 'customerCode' | 'bookingType' | 'routeCode' | 'futureEdit' | 'status' | 'updated'
export type TableSort = { key: SortKey; order: 'ascend' | 'descend' } | null

export interface TripTableProps {
  /** The trips of the current page, already searched, filtered and sorted. */
  rows: Trip[]
  /** Every trip that passed the search and filters, in the table's order (for group counts). */
  all: Trip[]
  sort: TableSort
  onSort: (s: TableSort) => void
  /** Opens the trip drawer. */
  onOpen: (t: Trip) => void
  /** Opens the trip's edit page (quick action in X1–X5). */
  onEdit?: (t: Trip) => void
  /** The trip whose drawer is open, marked in the table. */
  activeId?: string
  /** Set when a search or filter is on, so the empty result can offer to clear it. */
  onClearFilters?: () => void
}

/* ── Problems a dispatcher acts on ── */

export type FlagKey = 'clash' | 'noDriver' | 'review' | 'removed'
export interface Flag { key: FlagKey; label: string; color: string; why: string }

/** Labels from Figma: "Schedule Clashed" and "No Driver Assigned" (drawer 13296:160716), "To Review" (13871:156150), "Removed from system" (listing). */
export function flagsOf(t: Trip): Flag[] {
  const out: Flag[] = []
  const shown = t.schedules.find((s) => periodOf(s) === 'Current') ?? t.schedules.find((s) => periodOf(s) === 'Upcoming')
  const clash = shown?.drivers.map((d) => assignmentProblem(shown, d)).find((p) => p?.startsWith('Overlaps'))
  if (clash) {
    const names = shown!.drivers.filter((d) => assignmentProblem(shown!, d)?.startsWith('Overlaps')).map((d) => d.name)
    out.push({ key: 'clash', label: 'Schedule Clashed', color: 'error', why: `${[...new Set(names)].join(' and ')} are on the same day` })
  }
  if (isUnassigned(t)) out.push({ key: 'noDriver', label: 'No Driver Assigned', color: 'error', why: t.schedules.some((s) => periodOf(s) !== 'Passed') ? 'A day in the next 60 days has no driver' : 'Nothing is scheduled' })
  if (t.needsReview) out.push({ key: 'review', label: 'To Review', color: 'warning', why: `Edited by ${t.updated.by}, ${agoLabel(t.updated.on).toLowerCase()}` })
  if (t.route?.status === 'Removed') out.push({ key: 'removed', label: 'Removed from system', color: 'error', why: `Route ${t.route.code} was removed` })
  return out
}

/* ── Short cell texts used by X2 / X5 ── */

const unique = (values: string[]) => [...new Set(values)]
export const drivers = (t: Trip) => listedDrivers(t)
export const ownersOf = (t: Trip) => unique(drivers(t).map((d) => d.owner))
export const vehiclesOf = (t: Trip) => unique(drivers(t).map((d) => d.vehicle))
/** "Capacity 40" — what the next future edit changes. */
export function editText(t: Trip) {
  const e = nextFutureEdit(t)
  return e && `${FIELD_LABEL[e.field]} ${fieldText(e.field, e.value)}`
}

/** No trip matches: say why and offer the way back. */
export function NoResult({ onClearFilters }: Pick<TripTableProps, 'onClearFilters'>) {
  return (
    <Empty
      image={Empty.PRESENTED_IMAGE_SIMPLE} style={{ margin: '24px 0' }}
      description={onClearFilters ? <>No trips match the search or filters.<br />Try other words or clear them.</> : 'There are no trips yet.'}
    >
      {onClearFilters && <Button onClick={onClearFilters}>Clear Filter</Button>}
    </Empty>
  )
}

/** A choice kept across visits. */
export function useStored<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => {
    try { const raw = readStore(key); return raw ? (JSON.parse(raw) as T) : initial } catch { return initial }
  })
  const set = (v: T) => { setValue(v); writeStore(key, JSON.stringify(v)) }
  return [value, set] as const
}
