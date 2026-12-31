// What a trip has to say, decided once for drawer and page (23 Dec 2026: "kamu harus lebih cerdas lagi dalam
// memilah data mana yang mau di declutter"). The looks only arrange this.
//
// Shown now     what the user acts on: next run, time, pax, who drives, problems, what changes next
// Only when it  "days left" (ending or not started yet), notes that are filled in,
// matters       weekday pattern dates that differ from the trip's own dates
// Said once     repeat lives in the schedule, not in the key facts; a driver who covers every day is not
//               repeated on each day; blackout days stand in the schedule; next run is dropped where the schedule or headline already shows it
// On the page   Contract ID, Trip Type, bus label, all stops, other periods, record history

import dayjs, { type Dayjs } from 'dayjs'
import { sampleNow } from '../../../sampleDay'
import { ALL, slotOn } from '../pattern'
import { FIELD_LABEL, OPEN, fieldText, fmtDate, isEnding, periodOf, plannedEdits, tripStatus, within, type Schedule, type Trip } from '../tripsData'
import { away, days, driversOn, gapsOf, mainSchedule, nextRun } from '../view'
import type { Issue } from '../../detailmix/blocks'
import { nextEdit, problemsOf } from '../sets2/kit'

/** "12 days left", "Starts in 5 days", "Ended 3 days ago"; nothing while the trip simply runs. */
export function dateNote(t: Trip): string | undefined {
  const s = tripStatus(t)
  const today = sampleNow().startOf('day')
  if (s === 'Upcoming') return `Starts in ${days(dayjs(t.start).diff(today, 'day'))}`
  if (s === 'Inactive') return `Ended ${days(today.diff(dayjs(t.end), 'day'))} ago`
  if (!isEnding(t)) return undefined
  const left = dayjs(t.end).diff(today, 'day')
  return left ? `${days(left)} left` : 'Ends today'
}

/** The one driver who covers every active day, so the name is not repeated on each day. */
export function soloDriver(s: Schedule) {
  const names = [...new Set(s.drivers.map((d) => d.name))]
  return names.length === 1 && !gapsOf(s).length ? s.drivers[0] : undefined
}

/** Next run with everyone on it: two names mean a clash, none means nobody is assigned. */
export function upNext(t: Trip) {
  const run = nextRun(t)
  if (!run) return undefined
  return { date: run.date, when: away(run.date), drivers: driversAt(t, run.date) }
}

/** Everyone on duty on a date, each name once. */
export function driversAt(t: Trip, date: Dayjs) {
  const s = t.schedules.find((x) => within(x, date) && slotOn(x.pattern, dayjs(x.start), date))
  const slot = s && slotOn(s.pattern, dayjs(s.start), date)
  const on = s && slot ? (slot === ALL ? s.drivers : driversOn(s, slot)).filter((d) => within(d, date)) : []
  const seen = new Set<string>()
  return on.filter((d) => !seen.has(d.name) && seen.add(d.name))
}

/** What happens next, in date order. `run` false where the next run is already on screen. */
export function coming(t: Trip, run = true) {
  const r = run ? nextRun(t) : undefined
  const e = nextEdit(t)
  const b = t.blackouts.filter((x) => !dayjs(x.end).isBefore(sampleNow(), 'day')).sort((x, y) => x.start.localeCompare(y.start))[0]
  return [
    ...(r ? [{ at: r.date.valueOf(), label: 'Next run', date: r.date.format('ddd, DD MMM YYYY'), note: away(r.date) }] : []),
    ...(e ? [{ at: dayjs(e.date, 'DD MMM YYYY').valueOf(), label: 'Next Future Edit', date: e.date, note: e.what }] : []),
    ...(b ? [{ at: dayjs(b.start).valueOf(), label: 'Blackout Days', date: b.start === b.end ? fmtDate(b.start) : `${dayjs(b.start).format('DD MMM')} – ${fmtDate(b.end)}`, note: 'No trips' }] : []),
  ].sort((a, z) => a.at - z.at)
}

export const issuesOf = (t: Trip, onFix: () => void): Issue[] => problemsOf(t).map((p) => ({
  key: p.key, tone: p.tone, label: p.label, text: p.text,
  action: p.key === 'r' ? undefined : { label: p.label === 'Schedule Clashed' ? 'Manage Driver' : 'Assign Driver', onClick: onFix },
}))

const n = (count: number, one: string) => `${count} ${one}${count === 1 ? '' : 's'}`
/** What the drawer leaves out, named so nobody has to guess. Only things this trip has. */
export function onThePage(t: Trip, has: { /** Nothing left to add about this. A section the user turned off is not missing. */ schedules: boolean; stops: boolean; blackouts: boolean; edits: boolean; details: boolean; record: boolean }): string {
  const main = mainSchedule(t)
  const later = t.schedules.filter((s) => s !== main && periodOf(s) !== 'Passed').length
  return [
    !has.schedules && later && n(later, 'more schedule'), !has.stops && t.route && t.route.points.length > 2 && `all ${t.route.points.length} stops`,
    !has.edits && plannedEdits(t).length > 1 && n(plannedEdits(t).length, 'future edit'), !has.blackouts && t.blackouts.length > 1 && n(t.blackouts.length, 'blackout period'),
    !has.details && t.contractId && 'Contract ID', !has.details && 'Trip Type', !has.record && 'who created it',
  ].filter(Boolean).join(', ')
}

export const editRows = (t: Trip) => plannedEdits(t)
  .map((e) => ({ id: e.id, date: fmtDate(e.effectiveOn), when: away(dayjs(e.effectiveOn)), field: FIELD_LABEL[e.field], from: fieldText(e.field, t[e.field]), to: fieldText(e.field, e.value), by: e.by, on: fmtDate(e.on) }))
/** The schedule runs for all of the trip's dates, so its own dates add nothing. */
export const sameDates = (t: Trip, s: Schedule) => s.start === t.start && (s.end === t.end || (s.end === OPEN && t.end === OPEN))
