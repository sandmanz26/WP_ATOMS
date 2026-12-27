// Drawer UX options A to C (22 Dec 2026). What the three share: the facts worked
// out from the trip (problems, route summary, future edit text) and the header
// with its actions. Labels are the Figma drawer's (14343:177242), word for word.

import { useState, type ReactNode } from 'react'
import { Button, Dropdown, Tag, message, type MenuProps } from 'antd'
import { HeadActs } from '../../detailmix/acts'
import { DownOutlined } from '@ant-design/icons'
import { ALL, describe, everyLabel, isEveryDate, sortSlots } from '../pattern'
import {
  FIELD_LABEL, assignmentProblem, clashElsewhere, fieldText, fmtDate, markReviewed, nextFutureEdit, overlaps, periodOf, pointTime, tripName, tripStatus, tripTitle,
  deleteTrip, type DriverAssignment, type EditableField, type Schedule, type Trip,
} from '../tripsData'
import { ConfirmDelete, RoutePointsModal, TripTag } from '../TripParts'
import { driversOn, place } from '../view'
import type { DrawerBodyProps } from '../figmaclean/F1'
import './drawerux.css'

/* ── Facts ── */

export interface Clash { schedule: Schedule; drivers: DriverAssignment[]; text: string }
export interface Gap { schedule: Schedule; /** Empty: no driver on any day. */ slots: string[] }

/** Days of a pattern as text; every-day patterns have no slots to name. */
export const slotsText = (s: Schedule, slots: string[]) => (slots.length && !slots.includes(ALL) ? describe(s.pattern, slots).join(' • ') : 'All active days')

/** The pattern's slots, one row each; every-day patterns are one row. */
export const slotsOf = (s: Schedule) => (isEveryDate(s.pattern) ? [ALL] : sortSlots(s.pattern.slots))

/** Figma's pattern chip: "Every 4 weeks — Week 1 | Mon, Sat • Week 2 | Tue, Fri". */
export const chipText = (s: Schedule) => {
  const days = describe(s.pattern, s.pattern.slots)
  return days.length ? `${everyLabel(s.pattern)} — ${days.join(' • ')}` : everyLabel(s.pattern)
}

/** Pattern days that share the same drivers, merged: "Mon to Tue" → Josh Lee. Keeps the pattern's order. */
export function slotGroups(s: Schedule) {
  const out: { key: string; slots: string[]; state: ReturnType<typeof slotState> }[] = []
  for (const slot of slotsOf(s)) {
    const state = slotState(s, slot)
    const key = `${state.drivers.map((d) => d.id).join()}|${state.clash}`
    const last = out[out.length - 1]
    if (last && last.key === key) last.slots.push(slot)
    else out.push({ key, slots: [slot], state })
  }
  return out.map((g) => ({ ...g, label: g.slots.includes(ALL) ? 'All active days' : describe(s.pattern, g.slots).join(' • ') }))
}

/** Problems in schedules that are not over yet: two drivers on the same day, or a driver busy on another trip. */
export function clashesOf(trip: Trip): Clash[] {
  const out: Clash[] = []
  for (const s of trip.schedules.filter((x) => periodOf(x) !== 'Passed')) {
    const seen = new Set<string>()
    for (const d of s.drivers) {
      const other = s.drivers.find((o) => o.id !== d.id && overlaps(o, d) && o.slots.some((x) => d.slots.includes(x)))
      if (other) {
        const key = [d.id, other.id].sort().join()
        if (seen.has(key)) continue
        seen.add(key)
        const shared = d.slots.filter((x) => other.slots.includes(x))
        out.push({ schedule: s, drivers: [d, other], text: `${d.name} and ${other.name} are both on ${slotsText(s, shared)}` })
        continue
      }
      const problem = assignmentProblem(s, d) ?? clashElsewhere(trip.id, trip, trip, d)
      if (problem) out.push({ schedule: s, drivers: [d], text: `${d.name}: ${problem}` })
    }
  }
  return out
}

/** Active days without a driver, in schedules that are not over yet. */
export function gapsOf(trip: Trip): Gap[] {
  return trip.schedules
    .filter((s) => periodOf(s) !== 'Passed')
    .flatMap((s): Gap[] => {
      if (!s.drivers.length) return [{ schedule: s, slots: [] }]
      if (isEveryDate(s.pattern)) return []
      const slots = sortSlots(s.pattern.slots.filter((slot) => !driversOn(s, slot).length))
      return slots.length ? [{ schedule: s, slots }] : []
    })
}

/** State of one pattern day: who drives, or which problem it has. */
export function slotState(s: Schedule, slot: string) {
  const drivers = slot === ALL ? s.drivers : driversOn(s, slot)
  const clash = drivers.length > 1 && drivers.some((a) => drivers.some((b) => a.id !== b.id && overlaps(a, b)))
  return { drivers, clash, empty: !drivers.length }
}

export const sortedSchedules = (trip: Trip) => [...trip.schedules].sort((a, b) => a.start.localeCompare(b.start))

/** "Capacity: 20 to 40" for the next future edit. */
export function editText(trip: Trip) {
  const e = nextFutureEdit(trip)
  return e && `${FIELD_LABEL[e.field]}: ${fieldText(e.field, trip[e.field])} to ${fieldText(e.field, e.value)}`
}
/** The next future edit of one field, for showing it next to that field. */
export function editOf(trip: Trip, field: EditableField) {
  const e = [...trip.futureEdits].filter((x) => x.field === field).sort((a, b) => a.effectiveOn.localeCompare(b.effectiveOn))[0]
  return e && { to: fieldText(field, e.value), on: fmtDate(e.effectiveOn) }
}

/** Linked Route: the code (opens the stops), then first stop → last stop with times and the stop count. */
export function RouteSummary({ trip, oneLine }: { trip: Trip; oneLine?: boolean }) {
  const [open, setOpen] = useState(false)
  const r = trip.route
  if (!r) return null
  const first = r.points[0]
  const last = r.points[r.points.length - 1]
  return (
    <span className="dx-route">
      <Button type="link" className="dx-link" onClick={(e) => { e.stopPropagation(); setOpen(true) }}>{r.code}</Button>
      {r.status === 'Removed' && <span className="dx-bad"> Removed from system</span>}
      {!oneLine && (
        <span className="dx-stops">
          {place(first).name} {pointTime(trip.startTime, first)} → {place(last).name} {pointTime(trip.startTime, last)} · {r.points.length} stops
        </span>
      )}
      <RoutePointsModal route={r} startTime={trip.startTime} open={open} onClose={() => setOpen(false)} />
    </span>
  )
}

/* ── Header and actions ── */

/** Rerenders the drawer after Set as Reviewed (the trip object is changed in place). */
export function useRefresh() {
  const [, set] = useState(0)
  return () => set((n) => n + 1)
}

export function setReviewed(trip: Trip, props: DrawerBodyProps, refresh: () => void) {
  markReviewed(trip)
  message.success(`Changes to ${tripName(trip)} have been reviewed`)
  props.onChanged?.()
  refresh()
}

/** Actions menu (Figma variants: Delete + View Change History; Set as Reviewed when To Review) and Edit. */
export function DrawerActions({ props, refresh, reviewButton, mixed }: { /** The theme decides how the buttons look. */ mixed?: boolean; props: DrawerBodyProps; refresh: () => void; reviewButton?: boolean }) {
  const { trip } = props
  const [confirming, setConfirming] = useState(false)
  const nav = props.onNavigate
  const menu: MenuProps = {
    items: [
      ...(trip.needsReview ? [{ key: 'review', label: 'Set as Reviewed' }, { type: 'divider' as const }] : []),
      { key: 'history', label: 'View Change History' },
      { key: 'delete', label: 'Delete', danger: true },
    ],
    onClick: ({ key }) => {
      if (key === 'delete') setConfirming(true)
      else if (key === 'history') nav?.({ type: 'trip-history', tripId: trip.id })
      else setReviewed(trip, props, refresh)
    },
  }
  const confirm = (
    <ConfirmDelete
      open={confirming} onCancel={() => setConfirming(false)} title={`Are you sure you want to delete ${tripName(trip)}?`}
      onOk={() => {
        deleteTrip(trip.id)
        setConfirming(false)
        message.success(`${tripName(trip)} has been deleted`)
        props.onDeleted?.()
      }}
    >
      <p style={{ marginTop: 0 }}>This trip will be permanently deleted. To proceed, please select Delete.</p>
      <p>Are you sure you want to continue?</p>
    </ConfirmDelete>
  )
  const edit = () => nav?.({ type: 'trip-edit', tripId: trip.id })
  if (mixed) return <><HeadActs menu={menu} edit={{ onClick: edit }} extra={reviewButton && trip.needsReview ? { label: 'Set as Reviewed', onClick: () => setReviewed(trip, props, refresh) } : undefined} />{confirm}</>
  return (
    <div className="dx-actions">
      {reviewButton && trip.needsReview && <Button onClick={() => setReviewed(trip, props, refresh)}>Set as Reviewed</Button>}
      <Dropdown
        trigger={['click']} placement="bottomRight"
        menu={menu}
      >
        <Button className="dx-menu">Actions <DownOutlined /></Button>
      </Dropdown>
      <Button type="primary" onClick={edit}>Edit</Button>
      {confirm}
    </div>
  )
}

/** Figma head: "See full details" and close, customer name with status tag, actions on the right. */
export function DrawerHead({ props, actions }: { props: DrawerBodyProps; actions: ReactNode }) {
  const { trip } = props
  return (
    <header className="dx-head">
      {props.bar}
      <div className="dx-title">
        <div>
          <h1>{tripTitle(trip)}</h1>
          <div className="dx-tags"><TripTag status={tripStatus(trip)} />{trip.needsReview && <Tag color="warning" style={{ margin: 0 }}>To Review</Tag>}</div>
        </div>
        {actions}
      </div>
    </header>
  )
}

/** A label/value pair; an empty value shows "-". */
export const Pair = ({ label, children, className }: { label: string; children?: ReactNode; className?: string }) => (
  <div className={`dx-pair${children ? '' : ' empty'}${className ? ` ${className}` : ''}`}><span>{label}</span><div>{children || '-'}</div></div>
)
