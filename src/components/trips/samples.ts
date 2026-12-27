// Extreme trips for the design panel, see ../detailmix/samples.ts. Dates move with today, so they stay current.
import dayjs from 'dayjs'
import { LONG, PEOPLE, SHORT, defineSamples } from '../detailmix/samples'
import { TRIP_PAGES } from './drawermix/mix'
import type { Pattern } from './pattern'
import { ROUTES, type DriverAssignment, type Range, type Route, type Schedule, type Trip } from './tripsData'

const day = (n: number) => dayjs().add(n, 'day').format('YYYY-MM-DD')
const driver = (n: number, slots: string[], r: Range, owner = n % 3 ? 'Advan Transport & Trading Pte Ltd' : LONG.owner): DriverAssignment => ({
  id: `sd${n}-${r.start}`, name: PEOPLE[n % PEOPLE.length], phone: `+65 8000 2${String(n).padStart(3, '0')}`, vehicle: `PX${1000 + n * 37}Z`, owner, ownerPhone: '+65 6000 2000', slots, start: r.start, end: r.end,
})
const week = (every: number, days: number[]): Pattern => ({ unit: 'week', every, holiday: 'Active days only', slots: Array.from({ length: every }, (_, w) => days.map((d) => `${w + 1}:${d}`)).flat() })
const ALL_DAYS = [1, 2, 3, 4, 5, 6, 7]
/** Shares the pattern's slots among `n` drivers, leaving the last `gaps` slots open. */
const plan = (id: string, r: Range, pattern: Pattern, n: number, gaps = 0, from = 0): Schedule => {
  const covered = pattern.slots.slice(0, pattern.slots.length - gaps)
  return { id, ...r, pattern, drivers: Array.from({ length: n }, (_, i) => driver(from + i, covered.filter((_, x) => x % n === i), r)) }
}

const span: Range = { start: day(-120), end: day(400) }
const many = () => plan('s-many', span, week(4, ALL_DAYS), 14, 3)
const periods = (): Schedule[] => Array.from({ length: 12 }, (_, i) => {
  const r = { start: day(-120 + i * 40), end: day(-81 + i * 40) }
  return plan(`s-p${i}`, r, i % 4 === 3 ? { unit: 'day', every: 1, slots: ['all'], holiday: 'None' } : week(1 + (i % 3), i % 2 ? [6, 7] : [1, 2, 3, 4, 5]), i % 4 === 3 ? 1 : 2 + (i % 3), i % 3 === 1 ? 1 : 0, i)
})
/** Passed, current with one open day, upcoming with two drivers on one day. */
const usual = (): Schedule[] => {
  const next = { start: day(45), end: day(180) }
  const later = plan('s-u3', next, week(1, [1, 2, 3, 4, 5]), 2, 0, 4)
  return [
    plan('s-u1', { start: day(-150), end: day(-61) }, week(1, [1, 2, 3, 4, 5]), 1, 0, 2), plan('s-u2', { start: day(-60), end: day(44) }, week(2, [1, 2, 3, 4, 5]), 3, 1),
    { ...later, drivers: [later.drivers[0], { ...later.drivers[1], slots: [...later.drivers[1].slots, '1:1'] }] },
  ]
}
const blackouts = () => Array.from({ length: 9 }, (_, i) => ({ start: day(20 + i * 30), end: day(20 + i * 30 + (i % 3)), reason: i % 2 ? undefined : 'Customer site closed for the yearly maintenance' }))
const futureEdits = (): Trip['futureEdits'] => ([['capacity', 45], ['startTime', '05:45'], ['endTime', '08:10'], ['customerCode', LONG.customer], ['instructions', LONG.note], ['capacity', 60], ['startTime', '06:15'], ['capacity', 23]] as const)
  .map(([field, value], i) => ({ id: `se${i}`, effectiveOn: day(5 + i * 9), field, value, by: PEOPLE[i], on: `${day(-3)}T09:0${i}:00` }))
const stops = (n: number, long?: boolean) => Array.from({ length: n }, (_, i) => ({ description: long && i % 3 === 0 ? LONG.place : `(Bus Stop) Block ${100 + i * 7} , Sample Street ${i + 1}, Singapore`, pax: (i * 5) % 13, offset: i * 6, waitMinutes: i % 5 === 2 ? 5 : undefined }))
const route = (t: Trip, r: Partial<Route>): Route => ({ ...(t.route ?? ROUTES[0]), ...r })
/** Long enough to reach the last stop; from 10 PM it runs past midnight. */
const night = { startTime: '22:15', endTime: '01:21' }

const longest = (t: Trip, end: string) => (t.end > end ? t.end : end)
/** Long names for the drivers a trip has; three made-up ones when it has none. */
const LONG_PEOPLE = [LONG.person, PEOPLE[11], 'Alexandrina Montgomery-Featherstonehaugh Tan']
const renamed = (t: Trip): Schedule[] => {
  const names = [...new Set(t.schedules.flatMap((s) => s.drivers.map((d) => d.name)))].filter((n) => !LONG_PEOPLE.includes(n)).slice(0, 3)
  if (!t.schedules.some((s) => s.drivers.length)) return [{ ...plan('s-names', span, week(1, ALL_DAYS), 3, 1), drivers: LONG_PEOPLE.map((name, i) => ({ ...driver(i, [`1:${i + 1}`, `1:${i + 4}`], span, LONG.owner), name })) }]
  return t.schedules.map((s) => ({ ...s, drivers: s.drivers.map((d) => ({ ...d, owner: LONG.owner, name: LONG_PEOPLE[names.indexOf(d.name)] ?? d.name })) }))
}

export const TRIP_SAMPLES = defineSamples<Trip>({
  // User, 28 Dec 2026: a trip always opens with everything at once, without long names and the one long word.
  url: TRIP_PAGES, start: 'all',
  cases: {
    // The usual cases (user, 24 Dec 2026: "case multi schedule"): the current one and what follows, then one of each period.
    two: { label: '2 schedules', group: 'many', not: ['three', 'schedules'], make: (t) => ({ ...t, start: day(-60), end: day(180), schedules: usual().slice(1) }) },
    three: { label: '3 schedules', group: 'many', not: ['schedules'], make: (t) => ({ ...t, start: day(-150), end: day(180), schedules: usual() }) },
    schedules: { label: '12 schedules', group: 'many', make: (t) => ({ ...t, start: day(-120), end: day(359), schedules: periods() }) },
    drivers: {
      label: '14 drivers', group: 'many',
      make: (t, on) => (on('schedules') || on('two') || on('three') ? { ...t, schedules: t.schedules.map((s) => (s.start <= day(0) && s.end >= day(0) ? plan(s.id, s, week(4, ALL_DAYS), 14, 3) : s)) } : { ...t, ...span, schedules: [many()] }),
    },
    one: { label: '1 driver', group: 'also', not: ['drivers', 'noDrivers', 'names'], make: (t) => ({ ...t, ...(t.schedules.length ? {} : span), schedules: t.schedules.length ? t.schedules.map((s, i) => ({ ...s, drivers: [driver(i, s.pattern.slots, s)] })) : [plan('s-one', span, week(1, [1, 2, 3, 4, 5]), 1)] }) },
    stops: { label: '32 stops', group: 'many', make: (t) => ({ ...t, ...night, route: route(t, { points: stops(32) }) }) },
    edits: { label: '8 future edits', group: 'many', make: (t) => ({ ...t, end: longest(t, day(120)), futureEdits: futureEdits() }) },
    blackouts: { label: '9 blackout periods', group: 'many', make: (t) => ({ ...t, end: longest(t, day(300)), blackouts: blackouts() }) },
    names: {
      label: 'Names', group: 'long',
      make: (t) => ({ ...t, customerCode: LONG.customer, contractId: 'CC-2026-240092549', bookingType: 'Term', tripType: t.tripType === 'Internal Ops' ? 'Fixed' : t.tripType, schedules: renamed(t), route: route(t, { code: LONG.route, busLabel: LONG.route, customer: LONG.customer, overview: 'Harbourfront-Queenstown-Bukit Timah-Clementi New Town-Upper Thomson-Bishan-Ang Mo Kio-Yishun-Jurong', points: (t.route?.points.length ? t.route.points : stops(2)).map((p, i) => (i % 3 ? p : { ...p, description: LONG.place })) }) }),
    },
    word: { label: 'One word without spaces', group: 'long', make: (t) => ({ ...t, route: route(t, { code: LONG.oneWord, busLabel: LONG.oneWord }) }) },
    short: { label: 'Short notes', group: 'also', not: ['notes', 'noNotes'], make: (t) => ({ ...t, instructions: t.instructions || SHORT.note, customerRequests: t.customerRequests || SHORT.request }) },
    notes: { label: 'Notes', group: 'long', off: 'short', make: (t) => ({ ...t, instructions: LONG.note, customerRequests: LONG.request }) },
    big: { label: '99 pax', group: 'also', make: (t) => ({ ...t, capacity: 99 }) },
    review: { label: 'Needs review', group: 'also', make: (t) => ({ ...t, needsReview: true }) },
    clash: {
      label: 'Two drivers on one day', group: 'also', not: ['noDrivers', 'one', 'noSchedule'],
      make: (t) => ({ ...t, schedules: t.schedules.map((s) => { const [a, b = driver(9, [], s)] = s.drivers.length ? s.drivers : [driver(8, s.pattern.slots, s)]; return { ...s, drivers: [a, { ...b, slots: [...new Set([...b.slots, ...a.slots])] }, ...s.drivers.slice(2)] } }) }),
    },
    noCustomer: { label: 'Customer', group: 'none', make: (t) => ({ ...t, customerCode: undefined }) },
    noContract: { label: 'Contract ID', group: 'none', make: (t) => ({ ...t, contractId: undefined, bookingType: 'Not applicable', tripType: 'Internal Ops' }) },
    noRoute: { label: 'Route', group: 'none', not: ['stops', 'word'], make: (t) => ({ ...t, route: undefined }) },
    noDrivers: { label: 'Drivers', group: 'none', not: ['drivers'], make: (t) => ({ ...t, schedules: t.schedules.map((s) => ({ ...s, drivers: [] })) }) },
    noSchedule: { label: 'Schedule', group: 'none', not: ['two', 'three', 'schedules', 'drivers', 'noDrivers', 'one'], make: (t) => ({ ...t, schedules: [] }) },
    noNotes: { label: 'Notes', group: 'none', not: ['notes'], off: 'short', make: (t) => ({ ...t, instructions: undefined, customerRequests: undefined }) },
    noEdits: { label: 'Edits and blackouts', group: 'none', not: ['edits', 'blackouts'], make: (t) => ({ ...t, futureEdits: [], blackouts: [] }) },
  },
  sets: {
    empty: { label: 'Almost empty', cases: ['noCustomer', 'noContract', 'noRoute', 'noSchedule', 'noNotes', 'noEdits'] },
    all: { label: 'Everything at once', cases: ['schedules', 'drivers', 'stops', 'edits', 'blackouts', 'notes', 'big', 'review'] },
  },
})
