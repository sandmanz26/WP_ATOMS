// What every trip details design shares: values worked out from the trip, and
// the few controls that behave the same everywhere. No looks in here.

import { useState } from 'react'
import { Button } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import { sampleNow } from '../../sampleDay'
import { describe, everyLabel, isEveryDate, sortSlots } from './pattern'
import {
  OPEN, agoLabel, periodOf, planFor, within,
  type DayPlan, type DriverAssignment, type Range, type RoutePoint, type Schedule, type Trip,
  type Period,
} from './tripsData'
import { RoutePointsModal } from './TripParts'

/* ── Time ── */

const today = () => sampleNow().startOf('day')
export const days = (n: number) => `${n} day${n === 1 ? '' : 's'}`

export function duration(t: Trip) {
  const min = (dayjs(`2026-01-01T${t.endTime}`).diff(dayjs(`2026-01-01T${t.startTime}`), 'minute') + 1440) % 1440
  return min < 60 ? `${min} min` : `${Math.floor(min / 60)} hr${min % 60 ? ` ${min % 60} min` : ''}`
}

export function away(date: Dayjs) {
  const n = date.startOf('day').diff(today(), 'day')
  return n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : `In ${n} days`
}

/** `share` is how much of the trip's dates has passed, 0 to 1. */
export function progress(t: Trip): { headline: string; share: number; open: boolean } {
  const start = dayjs(t.start)
  const open = t.end === OPEN
  const total = dayjs(t.end).diff(start, 'day') + 1
  const left = dayjs(t.end).diff(today(), 'day')
  const headline = today().isBefore(start) ? `Starts in ${days(start.diff(today(), 'day'))}` : open ? 'Running' : left < 0 ? `Ended ${days(-left)} ago` : left === 0 ? 'Ends today' : `${days(left)} left`
  return { headline, open, share: Math.max(0, Math.min(1, (today().diff(start, 'day') + 1) / total)) }
}

export interface Run { date: Dayjs; plan: DayPlan; blackout?: Range }

/** The next days the trip runs. With `blackouts`, a blackout range that cancels runs is one entry. Looks a year ahead. */
export function comingRuns(t: Trip, count: number, blackouts = false): Run[] {
  const now = sampleNow()
  const from = dayjs(t.start).isAfter(now) ? dayjs(t.start) : now.format('HH:mm') < t.startTime ? now : now.add(1, 'day')
  const out: Run[] = []
  for (let i = 0; i < 366 && out.length < count; i++) {
    const date = from.add(i, 'day')
    if (date.isAfter(dayjs(t.end), 'day')) break
    const plan = planFor(t, date)
    if (plan.active) out.push({ date, plan })
    else if (plan.blackout && blackouts) {
      const blackout = t.blackouts.find((b) => within(b, date))
      if (!out.some((r) => r.blackout === blackout)) out.push({ date, plan, blackout })
    }
  }
  return out
}
export const nextRun = (t: Trip): Run | undefined => comingRuns(t, 1)[0]

/* ── Schedule ── */

/** The schedule a short view shows: the current one, else the nearest upcoming one, else the latest passed one. */
export const mainSchedule = (t: Trip): Trip['schedules'][number] | undefined => {
  const by = (p: Period) => t.schedules.filter((s) => periodOf(s) === p).sort((a, b) => a.start.localeCompare(b.start))
  return by('Current')[0] ?? by('Upcoming')[0] ?? by('Passed').pop()
}

/** Two drivers can share a day of the pattern, one after the other. */
export const driversOn = (s: Schedule, slot: string): DriverAssignment[] => s.drivers.filter((d) => d.slots.includes(slot))
/** Active days of the pattern that no driver covers. */
export const gapsOf = (s: Schedule) => (isEveryDate(s.pattern) ? [] : sortSlots(s.pattern.slots.filter((slot) => !driversOn(s, slot).length)))
export const daysText = (s: Schedule, slots: string[]) => describe(s.pattern, slots).join(', ').replace(/ \| /g, ' ') || 'All active days'
export const patternText = (s: Schedule) => [everyLabel(s.pattern), ...describe(s.pattern, s.pattern.slots)].join(' • ')
export const ownDates = (s: Schedule, d: DriverAssignment) => d.start !== s.start || d.end !== s.end

/* ── Route and record ── */

/** "(Bus stop) 01012 Hotel Grand Pacific, 249 Alexandra Rd, ..." as kind, name and address. */
export function place(p: RoutePoint) {
  const [, kind, rest] = p.description.match(/^\((.+?)\)\s*(.+)$/) ?? [undefined, '', p.description]
  const comma = rest.indexOf(',')
  return { kind, name: (comma < 0 ? rest : rest.slice(0, comma)).trim(), address: comma < 0 ? '' : rest.slice(comma + 1).trim() }
}

/** The route code; opens the same stops dialog as on the Figma page. */
export function RouteLink({ trip }: { trip: Trip }) {
  const [open, setOpen] = useState(false)
  if (!trip.route) return null
  return (
    <>
      <Button type="link" className="r-link" onClick={() => setOpen(true)}>{trip.route.code}</Button>
      <RoutePointsModal route={trip.route} startTime={trip.startTime} open={open} onClose={() => setOpen(false)} />
    </>
  )
}

export const stampText = (r: Trip['created'], ago = true) => `${dayjs(r.on).format('DD MMM YYYY, h:mma')}${ago ? `, ${agoLabel(r.on).toLowerCase()}` : ''}`
