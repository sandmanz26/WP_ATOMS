// Trips (Figma "🧩 Trips", section "Iteration 4.0"). Mock data and rules shared
// by the listing, the drawer and the details page. No Trips tickets are in the
// repo snapshot, so rules the design does not state are marked "Assumed".
// The trips themselves are the ones on UAT (./uatTrips.ts), with their real dates.

import dayjs, { type Dayjs } from 'dayjs'
import { sampleNow } from '../../sampleDay'
import relativeTime from 'dayjs/plugin/relativeTime'
import { CURRENT_USER } from '../leave/leaveData'
import { ROUTES_SEED, ROUTE_TYPES, type RouteStatus } from '../routes/routesData'
import { ALL, describe, everyLabel, slotOn, trimSlots, type Pattern } from './pattern'
import { UAT_ROUTE_ENDS, UAT_STOPS, UAT_TRIPS } from './uatTrips'

dayjs.extend(relativeTime)

export type TripStatus = 'Active' | 'Upcoming' | 'Inactive'
export type BookingType = 'Term' | 'Ad-hoc' | 'Not applicable'
export type TripType = 'Internal Ops' | 'Fixed' | 'Shuttle' | 'Disposal' | 'One-day'
export type RouteType = string
export type Period = 'Current' | 'Upcoming' | 'Passed'

export const BOOKING_TYPES: BookingType[] = ['Ad-hoc', 'Term', 'Not applicable']
export const TRIP_TYPES: TripType[] = ['Internal Ops', 'Fixed', 'One-day', 'Shuttle', 'Disposal']
export { ROUTE_TYPES }

export interface Range { start: string; end: string }
/** Stands in for "no end date", so ranges can always be compared. */
export const OPEN = '2099-12-31'

export interface DriverAssignment extends Range {
  id: string
  name: string
  phone: string
  vehicle: string
  owner: string
  ownerPhone: string
  /** Slots of the schedule's pattern this driver covers. */
  slots: string[]
}

export interface Schedule extends Range { id: string; pattern: Pattern; drivers: DriverAssignment[] }

/** `offset` is minutes after the trip starts. */
/** `pax` is left out when it is not known: UAT's trip pages do not list it. */
export interface RoutePoint { description: string; pax?: number; offset: number; waitMinutes?: number }

export interface Route {
  code: string
  busLabel: string
  type: RouteType
  status: RouteStatus | 'Removed'
  points: RoutePoint[]
  /** From the Routes module; left out for a route it does not have. */
  id?: string; customer?: string; overview?: string
}

export type EditableField = 'customerCode' | 'capacity' | 'startTime' | 'endTime' | 'instructions'
export const FIELD_LABEL: Record<EditableField, string> = {
  customerCode: 'Customer Code', capacity: 'Capacity', startTime: 'Start Time', endTime: 'End Time', instructions: 'Instructions to Driver',
}

export interface Blackout extends Range { reason?: string }

export interface FutureEdit { id: string; effectiveOn: string; field: EditableField; value: string | number; by: string; on: string }

export interface HistoryEntry { type: string; field: string; from: string; to: string; on: string; by: string }

export interface Trip extends Range {
  id: string
  customerCode?: string
  bookingType?: BookingType
  tripType: TripType
  contractId?: string
  capacity: number
  startTime: string
  endTime: string
  instructions?: string
  customerRequests?: string
  route?: Route
  schedules: Schedule[]
  blackouts: Blackout[]
  futureEdits: FutureEdit[]
  /** Edited and waiting for someone to review it. */
  needsReview?: boolean
  history: HistoryEntry[]
  created: { on: string; by: string }
  updated: { on: string; by: string }
}

let nextId = 0
export const newId = () => `n${++nextId}`

export interface FleetOwner { name: string; phone: string; vehicles: string[]; drivers: { name: string; phone: string }[] }
/** Who can be assigned: the driver form offers a fleet owner's own vehicles and drivers. */
export const FLEET_OWNERS: FleetOwner[] = [
  { name: 'WP Digimon', phone: '+65 6000 1000', vehicles: ['PCX92412', 'PA3959A'], drivers: [{ name: 'Kim Siyeon', phone: '+65 8000 1021' }, { name: 'John Dee', phone: '+65 8000 1022' }] },
  { name: 'Digital Tester', phone: '+65 6000 0421', vehicles: ['PA777A'], drivers: [{ name: 'Test Driver', phone: '+65 8000 1023' }] },
  { name: 'Kaya Travel', phone: '+65 6000 3421', vehicles: ['PA345X', 'SUBCONA1'], drivers: [{ name: 'Monica Kim', phone: '+65 8000 1024' }, { name: 'Tony Goh', phone: '+65 8000 1026' }] },
  { name: 'Advan Transport & Trading Pte Ltd', phone: '+65 6000 5421', vehicles: ['PA0001D', 'PA3388G'], drivers: [{ name: 'Josh Lee', phone: '+65 8000 1025' }, { name: 'Tan Ah Seng', phone: '+65 8000 1027' }] },
  { name: 'Sava Leisure (Pte) Ltd', phone: '+65 6000 6421', vehicles: ['PA3388G', 'PA3959AZB'], drivers: [{ name: 'Tan Ah Seng', phone: '+65 8000 1027' }, { name: 'Lim Hock Lam', phone: '+65 8000 1028' }] },
  { name: 'S & G Transportation Services', phone: '+65 6000 7421', vehicles: ['PA001W'], drivers: [{ name: 'John Dee', phone: '+65 8000 1022' }] },
  { name: 'Gojek Indonesia', phone: '+65 6000 8421', vehicles: ['QATESTG01'], drivers: [{ name: 'QATEST DriverG1', phone: '+65 8000 1029' }] },
  { name: 'Kyz Corp', phone: '+65 6000 9421', vehicles: ['PA3959A'], drivers: [{ name: 'Lim Wei Jie', phone: '+65 8000 1030' }] },
]

type Person = Pick<DriverAssignment, 'name' | 'phone' | 'vehicle' | 'owner' | 'ownerPhone'>
export function toPerson(ownerName: string, vehicle: string, driver: string): Person {
  const owner = FLEET_OWNERS.find((o) => o.name === ownerName)
  return { name: driver, phone: owner?.drivers.find((d) => d.name === driver)?.phone ?? '', vehicle, owner: ownerName, ownerPhone: owner?.phone ?? '' }
}

const minutesBetween = (from: string, to: string) => (dayjs(`2026-01-01T${to}`).diff(dayjs(`2026-01-01T${from}`), 'minute') + 1440) % 1440

/** Not in the Routes module; read from UAT's "Select Route to Link to Trip" dialog (Screen Compare TRP-CRT-19). */
const LINK_ONLY: Record<string, { busLabel: string; routeType: string }> = { 'A&A East': { busLabel: 'A&A East', routeType: 'Office Out' } }

/** Bus label, type and status come from the Routes module; unless every stop is known, the points are the first and last one UAT lists for the trip. */
export const ROUTES: Route[] = Object.entries(UAT_ROUTE_ENDS).map(([code, ends]) => {
  const r = ROUTES_SEED.find((x) => x.code === code)
  const first = UAT_TRIPS.find((t) => t.route === code)!
  return {
    code, busLabel: (r ?? LINK_ONLY[code])?.busLabel ?? '-', type: (r ?? LINK_ONLY[code])?.routeType ?? '-', status: r?.status ?? 'Approved', id: r?.id, customer: r?.customer, overview: r?.overview,
    points: UAT_STOPS[code]?.map(([description, pax, offset, waitMinutes]) => ({ description, pax, offset, waitMinutes })) ?? ends.map((description, i) => ({ description, offset: i * minutesBetween(...first.time) })),
  }
})
export const routeMinutes = (r: Route) => r.points[r.points.length - 1].offset

const slotsOf = (days: number[] | ['all']) => days.map((d) => (d === ALL ? ALL : `1:${d}`))
const patternOf = (days: number[] | ['all']): Pattern => ({ unit: days[0] === ALL ? 'day' : 'week', every: 1, slots: slotsOf(days), holiday: 'None' })

export const TRIPS: Trip[] = UAT_TRIPS.map((u, i) => {
  const by = 'Jasmine Tan'
  const created = { on: u.created, by }
  const route = ROUTES.find((r) => r.code === u.route)
  return {
    id: `t${i + 1}`, customerCode: u.customer, bookingType: u.booking ?? 'Not applicable', tripType: u.type ?? 'Internal Ops', contractId: u.contract,
    capacity: u.pax, startTime: u.time[0], endTime: u.time[1], start: u.dates[0], end: u.dates[1] ?? OPEN, instructions: u.instructions, customerRequests: u.requests,
    // The last stop is reached when this trip ends, whichever trip the route was read from.
    route: route && { ...route, points: route.points.map((p, n) => ({ ...p, offset: n === route.points.length - 1 ? minutesBetween(...u.time) : Math.min(p.offset, minutesBetween(...u.time)) })) },
    schedules: (u.schedules ?? []).map(([start, end, days, drivers = []]) => ({
      id: newId(), start, end: end ?? OPEN, pattern: patternOf(days),
      drivers: drivers.map(([name, vehicle, owner, from, to, on]) => ({ ...toPerson(owner, vehicle, name), id: newId(), start: from, end: to ?? OPEN, slots: slotsOf(on) })),
    })),
    blackouts: (u.blackouts ?? []).map(([start, end, reason]) => ({ start, end, reason })),
    futureEdits: (u.futureEdits ?? []).map(([effectiveOn, field, value, on]) => ({ id: newId(), effectiveOn, field, value, by, on })),
    created, updated: { on: u.updated, by }, history: [...(u.history ?? []).map(([on, field, from, to]) => ({ type: 'Edit', field, from, to, on, by })), { type: 'Create', field: 'Trip', from: '-', to: route?.code ?? '-', ...created }],
  }
})

export const CUSTOMERS = [...new Set(UAT_TRIPS.flatMap((t) => t.customer ?? []))].sort()

/** Sample of Singapore's public holidays for the schedule rules. */
export const PUBLIC_HOLIDAYS: Record<string, string> = {
  '2026-12-25': 'Christmas Day', '2027-01-01': 'New Year’s Day', '2027-02-06': 'Chinese New Year', '2027-02-07': 'Chinese New Year',
  '2027-03-26': 'Good Friday', '2027-05-01': 'Labour Day', '2027-08-09': 'National Day', '2027-12-25': 'Christmas Day',
}

export function deleteTrip(id: string) {
  const i = TRIPS.findIndex((t) => t.id === id)
  if (i >= 0) TRIPS.splice(i, 1)
}

/* ── Formatting ── */

export const fmtDate = (iso: string) => dayjs(iso).format('DD MMM YYYY')
export const fmtEnd = (iso: string) => (iso === OPEN ? 'Ongoing' : fmtDate(iso))
export const fmtRange = (r: Range) => `${fmtDate(r.start)} - ${fmtEnd(r.end)}`
export const fmtBlackout = (b: Blackout) => `${fmtRange(b)}${b.reason ? ` (${b.reason})` : ''}`
export const fmtTime = (hhmm: string) => dayjs(`2026-01-01T${hhmm}`).format('h:mm A')
export const agoLabel = (iso: string) => (dayjs(iso).isSame(sampleNow(), 'day') ? 'Today' : dayjs(iso).from(sampleNow()))
export const pointTime = (startTime: string, p: RoutePoint) => dayjs(`2026-01-01T${startTime}`).add(p.offset, 'minute').format('h:mm A')
export const tripName = (t: Pick<Trip, 'route' | 'customerCode'>) => t.route?.code ?? t.customerCode ?? 'Untitled trip'
/** UAT's title in the drawer and on the page: "WP1 (6:00 PM)", or "(4:00 AM)" without a linked route. */
/** The time never breaks over two lines, however long the route code is. */
export const tripTitle = (t: Trip) => `${t.route?.code ?? ''} (${fmtTime(t.startTime).replace(' ', '\u00a0')})`.trim()
export const fieldText = (field: EditableField, value: string | number | undefined) =>
  value === undefined || value === '' ? '-' : field === 'startTime' || field === 'endTime' ? fmtTime(String(value)) : String(value)

/* ── Rules ── */

const today = () => sampleNow().startOf('day')

export function periodOf(r: Range): Period {
  if (dayjs(r.end).isBefore(today())) return 'Passed'
  return dayjs(r.start).isAfter(today()) ? 'Upcoming' : 'Current'
}

export function tripStatus(t: Trip): TripStatus {
  const p = periodOf(t)
  if (p === 'Passed') return 'Inactive'
  if (p === 'Upcoming') return 'Upcoming'
  return 'Active'
}
/** Assumed: ends within 30 days. UAT keeps such a trip "Active", so this is a note, not a status. */
export const isEnding = (t: Trip) => tripStatus(t) === 'Active' && dayjs(t.end).diff(today(), 'day') <= 30

export const within = (r: Range, d: Dayjs) => !d.isBefore(dayjs(r.start), 'day') && !d.isAfter(dayjs(r.end), 'day')

export interface DayPlan { blackout: boolean; active: boolean; driver?: DriverAssignment; holiday?: string }
export type Plannable = Pick<Trip, 'schedules' | 'blackouts'>

/** What happens on one date. Assumed for holidays: None = no trip, All = always a trip, Active days only = as on any other day. */
export function planFor(t: Plannable, date: Dayjs): DayPlan {
  const d = date.startOf('day')
  const holiday = PUBLIC_HOLIDAYS[d.format('YYYY-MM-DD')]
  const s = t.schedules.find((x) => within(x, d))
  if (!s) return { blackout: false, active: false, holiday }
  const slot = slotOn(s.pattern, dayjs(s.start), d)
  const runs = holiday && s.pattern.holiday !== 'Active days only' ? s.pattern.holiday === 'All' : !!slot
  if (!runs) return { blackout: false, active: false, holiday }
  if (t.blackouts.some((b) => within(b, d))) return { blackout: true, active: false, holiday }
  const onDuty = s.drivers.filter((a) => within(a, d))
  // On an extra holiday run there is no slot to match, so whoever is on duty takes it.
  return { blackout: false, active: true, holiday, driver: slot ? onDuty.find((a) => a.slots.includes(slot)) : onDuty[0] }
}

export const overlaps = (a: Range, b: Range) => a.start <= b.end && b.start <= a.end
const dayAfter = (iso: string) => dayjs(iso).add(1, 'day').format('YYYY-MM-DD')

/** Active days must follow each other without gaps or overlaps, inside the trip's own dates (Figma 14713:276659). */
export function scheduleProblems(schedules: Schedule[], trip: Partial<Range>): string[] {
  const list = [...schedules].sort((a, b) => a.start.localeCompare(b.start))
  const out: string[] = []
  list.forEach((s, i) => {
    if ((trip.start && s.start < trip.start) || s.end > (trip.end ?? OPEN)) out.push(`Active days ${fmtRange(s)} are outside the trip dates.`)
    const next = list[i + 1]
    if (!next) return
    if (next.start <= s.end) out.push(`Active days ${fmtRange(s)} and ${fmtRange(next)} overlap.`)
    else if (next.start > dayAfter(s.end)) out.push(`There is a gap between ${fmtDate(s.end)} and ${fmtDate(next.start)}.`)
  })
  return out
}

/** Set when a schedule was edited and an assignment no longer fits it. */
export function assignmentProblem(s: Schedule, a: DriverAssignment): string | undefined {
  if (a.start < s.start || a.end > s.end) return 'Dates are outside the active days'
  const valid = trimSlots(s.pattern.unit, s.pattern.every, s.pattern.slots)
  if (a.slots.some((x) => !valid.includes(x))) return 'Some assigned days are no longer active'
  const clash = s.drivers.find((o) => o.id !== a.id && overlaps(o, a) && o.slots.some((x) => a.slots.includes(x)))
  return clash && `Overlaps with ${clash.name}`
}

/** Assumed: the same driver or vehicle can't be on two trips at the same time. Looks one year ahead. */
export function clashElsewhere(tripId: string | undefined, times: { startTime?: string; endTime?: string }, plan: Plannable, a: DriverAssignment): string | undefined {
  if (!times.startTime || !times.endTime) return undefined
  const mine = [times.startTime, times.endTime < times.startTime ? '24:00' : times.endTime]
  const others = TRIPS.filter((t) => t.id !== tripId && t.startTime < mine[1] && mine[0] < (t.endTime < t.startTime ? '24:00' : t.endTime) && t.schedules.some((s) => s.drivers.some((d) => d.name === a.name || d.vehicle === a.vehicle)))
  if (!others.length) return undefined
  const first = dayjs(a.start).isBefore(today()) ? today() : dayjs(a.start)
  for (let i = 0; i < 366; i++) {
    const d = first.add(i, 'day')
    if (d.isAfter(dayjs(a.end), 'day')) return undefined
    if (planFor(plan, d).driver?.id !== a.id) continue
    for (const t of others) {
      const other = planFor(t, d).driver
      if (other?.name === a.name || other?.vehicle === a.vehicle) return `${other.name === a.name ? a.name : a.vehicle} is already on ${tripTitle(t)} on ${fmtDate(d.format('YYYY-MM-DD'))}.`
    }
  }
  return undefined
}

/** Assumed: "Unassigned" means an active day in the next 60 days has no driver, or nothing is scheduled at all. */
export function isUnassigned(t: Trip): boolean {
  if (tripStatus(t) === 'Inactive') return false
  if (!t.schedules.some((s) => periodOf(s) !== 'Passed')) return true
  return Array.from({ length: 60 }, (_, i) => planFor(t, today().add(i, 'day'))).some((p) => p.active && !p.driver)
}

/** Drivers on the current schedule, or on the next one when none is running. */
export function listedDrivers(t: Trip): DriverAssignment[] {
  const s = t.schedules.find((x) => periodOf(x) === 'Current') ?? t.schedules.find((x) => periodOf(x) === 'Upcoming') ?? t.schedules[t.schedules.length - 1]
  return s?.drivers ?? []
}

/** The planned edits that count, by effective date: one per field. A later edit to the same field replaces the one before
 *  (user, 29 Dec 2026: "tidak boleh mengulang data yang sejenis"), as in the trip form. */
export const plannedEdits = (t: Trip): FutureEdit[] => {
  const last = new Map<EditableField, FutureEdit>()
  t.futureEdits.forEach((e) => { const had = last.get(e.field); if (!had || e.on > had.on || (e.on === had.on && e.effectiveOn >= had.effectiveOn)) last.set(e.field, e) })
  return [...last.values()].sort((a, b) => a.effectiveOn.localeCompare(b.effectiveOn))
}
export const nextFutureEdit = (t: Trip): FutureEdit | undefined => plannedEdits(t)[0]

export type HighlightKey = 'unassigned' | 'review' | 'ending'
/** UAT's card (7 Dec 2026 screenshots): it counts the Upcoming trips without a driver on duty, never an Active trip. Active trips
 *  with driverless days still get the "No Driver Assigned" note (isUnassigned). */
const isUnassignedCard = (t: Trip) => tripStatus(t) === 'Upcoming' && !t.schedules.some((s) => periodOf(s) === 'Current' && s.drivers.length)
export const HIGHLIGHTS: { key: HighlightKey; label: string; match: (t: Trip) => boolean }[] = [
  { key: 'unassigned', label: 'Unassigned', match: isUnassignedCard },
  { key: 'review', label: 'Review Changes', match: (t) => !!t.needsReview },
  { key: 'ending', label: 'Trips Ending', match: isEnding },
]

/* ── Changes ── */

/** What the create and edit form produces. */
export type TripInput = Pick<
  Trip,
  'customerCode' | 'contractId' | 'bookingType' | 'tripType' | 'capacity' | 'startTime' | 'endTime' | 'start' | 'end' | 'instructions' | 'route' | 'schedules' | 'blackouts' | 'futureEdits'
>
const now = () => ({ on: sampleNow().format('YYYY-MM-DDTHH:mm:ss'), by: CURRENT_USER })
const scheduleText = (s: Schedule) => `${fmtRange(s)}, ${[everyLabel(s.pattern), ...describe(s.pattern, s.pattern.slots)].join(', ')}, public holiday: ${s.pattern.holiday.toLowerCase()}`
const driverText = (s: Schedule, d: DriverAssignment) => `${d.name}, ${d.vehicle}, ${fmtRange(d)}${d.slots.includes(ALL) ? '' : `, ${describe(s.pattern, d.slots).join(', ')}`}`

/** Added, removed and changed items of two lists, matched by id. */
function listChanges<T>(field: string, before: T[], after: T[], id: (x: T) => string, text: (x: T) => string) {
  return [
    ...before.filter((b) => !after.some((a) => id(a) === id(b))).map((b) => ({ type: `Remove ${field.toLowerCase()}`, field, from: text(b), to: '-' })),
    ...after.flatMap((a) => {
      const b = before.find((x) => id(x) === id(a))
      if (!b) return [{ type: `Add ${field.toLowerCase()}`, field, from: '-', to: text(a) }]
      return text(a) === text(b) ? [] : [{ type: `Edit ${field.toLowerCase()}`, field, from: text(b), to: text(a) }]
    }),
  ]
}

function changes(before: TripInput, after: TripInput): Omit<HistoryEntry, 'on' | 'by'>[] {
  const field = (label: string, from: string, to: string) => (from === to ? [] : [{ type: `Edit ${label.toLowerCase()}`, field: label, from, to }])
  const drivers = (t: TripInput) => t.schedules.flatMap((s) => s.drivers.map((d) => ({ id: d.id, text: driverText(s, d) })))
  return [
    ...(Object.keys(FIELD_LABEL) as EditableField[]).flatMap((k) => field(FIELD_LABEL[k], fieldText(k, before[k]), fieldText(k, after[k]))),
    ...field('Start Date', fmtDate(before.start), fmtDate(after.start)),
    ...field('End Date', fmtEnd(before.end), fmtEnd(after.end)),
    ...field('Linked Route', before.route?.code ?? '-', after.route?.code ?? '-'),
    ...listChanges('Active Days', before.schedules, after.schedules, (s) => s.id, scheduleText),
    ...listChanges('Driver', drivers(before), drivers(after), (d) => d.id, (d) => d.text),
    ...listChanges('Blackout Days', before.blackouts, after.blackouts, (b) => b.start + b.end, fmtRange),
    ...listChanges('Future Edit', before.futureEdits, after.futureEdits, (e) => e.id, (e) => `${FIELD_LABEL[e.field]}: ${fieldText(e.field, e.value)} from ${fmtDate(e.effectiveOn)}`),
  ]
}

export function createTrip(input: TripInput): Trip {
  const stampNow = now()
  const trip: Trip = { ...input, id: newId(), created: stampNow, updated: stampNow, history: [{ type: 'Create', field: 'Trip', from: '-', to: tripName(input), ...stampNow }] }
  TRIPS.push(trip)
  return trip
}

/** Assumed: any saved edit puts the trip under Review Changes. Returns false when nothing changed. */
export function updateTrip(trip: Trip, input: TripInput): boolean {
  const list = changes(trip, input)
  if (!list.length) return false
  const stampNow = now()
  Object.assign(trip, input, { updated: stampNow, needsReview: true })
  trip.history.unshift(...list.map((c) => ({ ...c, ...stampNow })))
  return true
}

export function markReviewed(trip: Trip) {
  const stampNow = now()
  trip.needsReview = false
  trip.updated = stampNow
  trip.history.unshift({ type: 'Review', field: 'Changes', from: 'Waiting for review', to: 'Reviewed', ...stampNow })
}

/** Batch blackout. Each trip only takes the ranges that touch its own dates; returns the trips that changed. */
export function addBlackouts(ids: string[], ranges: Range[]): Trip[] {
  return TRIPS.filter((t) => ids.includes(t.id)).filter((t) => {
    const added = ranges.filter((r) => overlaps(r, t) && !t.blackouts.some((b) => overlaps(b, r)))
    if (!added.length) return false
    return updateTrip(t, { ...t, blackouts: [...t.blackouts, ...added].sort((a, b) => a.start.localeCompare(b.start)) })
  })
}
