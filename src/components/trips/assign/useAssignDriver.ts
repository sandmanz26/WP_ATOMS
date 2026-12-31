// The rules of Assign Driver, once: the current dialog (TripModals) and every style in this folder use them.
import { useState } from 'react'
import { message } from 'antd'
import dayjs from 'dayjs'
import { sampleNow } from '../../../sampleDay'
import { ALL, isEveryDate, slotOn, slotWeekday, sortSlots, trimSlots } from '../pattern'
import { FLEET_OWNERS, OPEN, clashElsewhere, newId, overlaps, toPerson, type DriverAssignment, type Plannable, type Range, type Schedule } from '../tripsData'

export interface AssignDriverProps {
  schedule: Schedule
  tripId?: string
  times: { startTime?: string; endTime?: string }
  /** The rest of the trip, to find clashes with other trips. */
  plan: Plannable
  onChange: (drivers: DriverAssignment[]) => void
}
export interface DriverForm { id?: string; start?: string; end?: string; owner?: string; vehicle?: string; driver?: string; slots: string[] }
export type Quick = 'all' | 'weekdays' | 'weekends' | 'none'

export const NO_DAY = 'Select at least one active day'
export const END_FIRST = 'End Date must be on or after the Effective Date'
const OVERLAP = 'You’re unable to assign driver with overlapping time, please check your other schedule'

export function useAssignDriver({ schedule, tripId, times, plan, onChange }: AssignDriverProps) {
  const everyDate = isEveryDate(schedule.pattern)
  // Both dates start as the active days' own dates.
  const fresh = (): DriverForm => ({ start: schedule.start, end: schedule.end === OPEN ? undefined : schedule.end, slots: everyDate ? [ALL] : [] })
  const [form, setForm] = useState<DriverForm>(fresh)
  const [tried, setTried] = useState(false)
  /** The last thing Save refused, until something changes. */
  const [problem, setProblem] = useState<string>()
  const fill = (f: DriverForm) => { setForm(f); setTried(false); setProblem(undefined) }
  const reset = () => fill(fresh())
  const patch = (p: Partial<DriverForm>) => { setForm((f) => ({ ...f, ...p })); setProblem(undefined) }
  const edit = (d: DriverAssignment) => fill({ id: d.id, start: d.start, end: d.end, owner: d.owner, vehicle: d.vehicle, driver: d.name, slots: d.slots })
  const remove = (d: DriverAssignment) => { setProblem(undefined); onChange(schedule.drivers.filter((x) => x.id !== d.id)) }

  const owner = FLEET_OWNERS.find((o) => o.name === form.owner)
  const range = form.start && form.end ? { start: form.start, end: form.end } : undefined
  const others = schedule.drivers.filter((d) => d.id !== form.id)
  /** Days someone else already covers in the same dates can't be picked again. */
  const takenBy = (slot: string) => (range ? others.find((d) => overlaps(d, range) && d.slots.includes(slot)) : undefined)
  const options = trimSlots(schedule.pattern.unit, schedule.pattern.every, schedule.pattern.slots)
  const free = options.filter((s) => !takenBy(s))
  const byWeekday = options.some((s) => slotWeekday(schedule.pattern, s))
  const slots = form.slots.filter((s) => free.includes(s))
  const pick = (q: Quick) => patch({
    slots: q === 'all' ? free : q === 'none' ? [] : free.filter((s) => { const day = slotWeekday(schedule.pattern, s) ?? 0; return q === 'weekdays' ? day <= 5 : day >= 6 }),
  })
  const toggle = (slot: string) => patch({ slots: slots.includes(slot) ? slots.filter((x) => x !== slot) : [...slots, slot] })
  const need = (v: unknown, label: string) => (tried && !v ? `${label} is required` : undefined)

  const clashFor = (next: DriverAssignment) => {
    const drivers = [...others, next].sort((a, b) => a.start.localeCompare(b.start))
    return { drivers, clash: clashElsewhere(tripId, times, { ...plan, schedules: plan.schedules.map((s) => (s.id === schedule.id ? { ...schedule, drivers } : s)) }, next) }
  }
  /** Why a driver can't take the chosen days: another trip at the same time. Nothing to say until days are chosen. */
  const busy = (driver: string): string | undefined => {
    if (!range || range.end < range.start || !slots.length) return undefined
    return clashFor({ ...toPerson('', '\0', driver), id: '\0', ...range, slots }).clash?.replace(`${driver} is already`, 'Already')
  }

  const save = () => {
    setTried(true)
    const fail = (text: string) => { setProblem(text); message.error(text) }
    if (!range || !form.owner || !form.vehicle || !form.driver) { fail('Please fill in all required fields'); return }
    if (range.end < range.start) { fail(END_FIRST); return }
    if (!slots.length) { fail(free.length ? NO_DAY : OVERLAP); return }
    const next: DriverAssignment = { ...toPerson(form.owner, form.vehicle, form.driver), id: form.id ?? newId(), ...range, slots: sortSlots(slots) }
    const { drivers, clash } = clashFor(next)
    if (clash) { fail(`${OVERLAP}. ${clash}`); return }
    onChange(drivers)
    reset()
  }

  return { schedule, plan, form, patch, reset, edit, remove, save, need, tried, problem, everyDate, byWeekday, owner, range, options, free, slots, takenBy, pick, toggle, busy }
}
export type Assign = ReturnType<typeof useAssignDriver>

/* ── Which days still need a driver ── */

const before = (iso: string) => dayjs(iso).subtract(1, 'day').format('YYYY-MM-DD')
const after = (iso: string) => dayjs(iso).add(1, 'day').format('YYYY-MM-DD')

/** Dates of the schedule, from today on, on which nobody has this day. Stretches without such a day are left out. */
export function openDates(s: Schedule, slot: string): Range[] {
  const today = sampleNow().format('YYYY-MM-DD')
  let from = s.start < today && s.end >= today ? today : s.start
  const out: Range[] = []
  for (const d of s.drivers.filter((x) => x.slots.includes(slot)).sort((a, b) => a.start.localeCompare(b.start))) {
    if (d.end < from) continue
    if (d.start > from) out.push({ start: from, end: before(d.start) })
    from = after(d.end)
  }
  if (from <= s.end) out.push({ start: from, end: s.end })
  if (slot === ALL) return out
  return out.filter((r) => {
    for (let i = 0; i < 1200; i++) {
      const day = dayjs(r.start).add(i, 'day')
      if (day.isAfter(dayjs(r.end), 'day')) return false
      if (slotOn(s.pattern, dayjs(s.start), day) === slot) return true
    }
    return false
  })
}

export interface Coverage { total: number; full: string[]; part: string[]; none: string[]; open: Range[] }
export function coverageOf(s: Schedule): Coverage {
  const all = trimSlots(s.pattern.unit, s.pattern.every, s.pattern.slots)
  const out: Coverage = { total: all.length, full: [], part: [], none: [], open: [] }
  const today = sampleNow().format('YYYY-MM-DD')
  for (const slot of all) {
    const open = openDates(s, slot)
    const anyone = s.drivers.some((d) => d.slots.includes(slot) && (d.end >= today || s.end < today))
    out[!open.length ? 'full' : anyone ? 'part' : 'none'].push(slot)
    if (slot === ALL) out.open = open
  }
  return out
}
