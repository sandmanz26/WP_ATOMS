// Extreme trips for the design panel, see ../detailmix/samples.ts. Dates move with today, so they stay current.
import { sampleNow } from '../../sampleDay'
import { LONG, PEOPLE, SHORT, defineSamples } from '../detailmix/samples'
import { TRIP_PAGES } from './drawermix/mix'
import type { Pattern } from './pattern'
import { ROUTES, type DriverAssignment, type Range, type Route, type Schedule, type Trip } from './tripsData'

const day = (n: number) => sampleNow().add(n, 'day').format('YYYY-MM-DD')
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
/** At most 50 characters, as the form allows. */
const OFF_REASONS = ['Customer site closed for the yearly maintenance', 'Chinese New Year', 'Company retreat', 'Road closed for works', 'Factory shutdown', 'Office moving to a new building', 'Stocktake at the warehouse', 'National Day', 'Customer site closed for the yearly maintenance']
const blackouts = () => Array.from({ length: 9 }, (_, i) => ({ start: day(20 + i * 30), end: day(20 + i * 30 + (i % 3)), reason: OFF_REASONS[i] }))
/** User, 29 Dec 2026: "harus ada sample case untuk passed blackout date". */
const oldBlackouts = () => [[-96, -95, 'Company retreat'], [-61, -61, undefined], [-24, -20, 'Factory shutdown'], [-4, -4, 'Stocktake at the warehouse']].map(([a, b, reason]) => ({ start: day(a as number), end: day(b as number), reason: reason as string | undefined }))
const futureEdits = (): Trip['futureEdits'] => ([['capacity', 45], ['startTime', '05:45'], ['endTime', '08:10'], ['customerCode', LONG.customer], ['instructions', LONG.note], ['capacity', 60], ['startTime', '06:15'], ['capacity', 23]] as const)
  .map(([field, value], i) => ({ id: `se${i}`, effectiveOn: day(5 + i * 9), field, value, by: PEOPLE[i], on: `${day(-3)}T09:0${i}:00` }))
/** Start, end and the first stops are points of the Route Point menu (user, 29 Dec 2026: "start end nya kurang realistis coba
 *  cek di menu route point"); the others are written the same way. From Raffles Place to Marine Parade. */
const STOPS = [
  '(Bus Stop) Raffles Pl Stn Exit B , Raffles Quay', '(Bus Stop) Lau Pa Sat , Robinson Rd', '(Bus Stop) Telok Ayer Stn Exit A , Cross St', '(Outside gate) Far East Square, 18 Cross St, Singapore 048423',
  '(Taxi Stand) Taxi Stand T12 Tanjong Pagar Centre , Wallich St', '(Bus Bay) Maxwell Bus Bay, Maxwell Food Centre, 1 Kadayanallur St, Singapore 069184', '(Bus Stop) Opp Maxwell Food Ctr , South Bridge Rd',
  '(Taxi Stand) Taxi Stand C25 Chinatown Point , New Bridge Rd', '(Roadside) Opposite Clarke Quay Central, 3 River Valley Rd, Singapore 179024', '(Bus Stop) City Hall Stn Exit B , North Bridge Rd', '(Bus Stop) Esplanade Stn Exit A , Bras Basah Rd',
  '(Bus Stop) Bugis Stn Exit A , Victoria St', '(Bus Stop) Lavender Stn Exit B , Kallang Rd', '(Bus Stop) Kallang Stn Exit A , Sims Ave', '(Bus Stop) Stadium Stn Exit A , Stadium Blvd', '(Bus Stop) Mountbatten Stn Exit A , Mountbatten Rd',
  '(Bus Stop) Dakota Stn Exit A , Old Airport Rd', '(Bus Stop) Old Airport Rd Food Ctr , Old Airport Rd', '(Bus Stop) Aljunied Stn Exit A , Sims Ave', '(Bus Stop) Paya Lebar Stn Exit B , Paya Lebar Rd', '(Bus Stop) Eunos Stn Exit B , Sims Ave',
  '(Bus Stop) Kembangan Stn Exit A , Sims Ave East', '(Bus Stop) Bedok Stn Exit B , New Upp Changi Rd', '(Bus Stop) Bedok Mall , New Upp Changi Rd', '(Bus Stop) Siglap Ctr , Upp East Coast Rd', '(Bus Stop) Opp Siglap Ctr , Upp East Coast Rd',
  '(Bus Stop) Roxy Sq , East Coast Rd', '(Bus Stop) Katong Shop Ctr , Mountbatten Rd', '(Bus Stop) Parkway Parade , Marine Parade Rd', '(Bus Stop) Opp Parkway Parade , Marine Parade Rd', '(Bus Stop) Marine Parade Stn Exit 1 , Marine Parade Rd',
  '(Outside gate) The Seaview, 41 Amber Rd, Singapore 439886',
]
/** The first ones and always the end. Nobody gets on at the last stop. */
const stops = (n: number) => [...STOPS.slice(0, n - 1), STOPS[STOPS.length - 1]].map((description, i) => ({ description, pax: i === n - 1 ? 0 : 1 + ((i * 5) % 12), offset: i * 6, waitMinutes: i % 5 === 2 ? 5 : undefined }))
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
    // For "Repeat and active days": the other samples have the same days in every week.
    weeks: { label: '4 weeks with other days', group: 'also', not: ['drivers', 'noSchedule'], make: (t) => { const s = t.schedules.find((x) => x.start <= day(0) && x.end >= day(0)); const w = plan(s?.id ?? 's-weeks', s ?? span, { unit: 'week', every: 4, holiday: 'None', slots: ['1:1', '1:2', '1:3', '1:4', '1:5', '2:1', '2:3', '2:5', '3:1', '3:2', '3:3', '3:4', '3:5', '4:6', '4:7'] }, 3); return { ...t, ...(s ? {} : span), schedules: s ? t.schedules.map((x) => (x === s ? w : x)) : [w] } } },
    one: { label: '1 driver', group: 'also', not: ['drivers', 'noDrivers', 'names'], make: (t) => ({ ...t, ...(t.schedules.length ? {} : span), schedules: t.schedules.length ? t.schedules.map((s, i) => ({ ...s, drivers: [driver(i, s.pattern.slots, s)] })) : [plan('s-one', span, week(1, [1, 2, 3, 4, 5]), 1)] }) },
    stops: { label: '32 stops', group: 'many', make: (t) => ({ ...t, ...night, route: route(t, { points: stops(32), overview: 'Raffles Place-Marine Parade' }) }) },
    edits: { label: '8 future edits, 5 fields', group: 'many', make: (t) => ({ ...t, end: longest(t, day(120)), futureEdits: futureEdits() }) },
    blackouts: { label: '9 blackout periods', group: 'many', make: (t) => ({ ...t, end: longest(t, day(300)), blackouts: blackouts() }) },
    blackout: { label: '1 blackout period', group: 'also', not: ['blackouts', 'noEdits'], make: (t) => ({ ...t, blackouts: blackouts().slice(1, 2) }) },
    oldBlackouts: { label: '4 passed blackout periods', group: 'many', not: ['noEdits'], make: (t) => ({ ...t, start: t.start && t.start < day(-120) ? t.start : day(-120), blackouts: [...oldBlackouts(), ...t.blackouts.filter((b) => b.start >= day(0))] }) },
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
    noSchedule: { label: 'Schedule', group: 'none', not: ['weeks', 'two', 'three', 'schedules', 'drivers', 'noDrivers', 'one'], make: (t) => ({ ...t, schedules: [] }) },
    noNotes: { label: 'Notes', group: 'none', not: ['notes'], off: 'short', make: (t) => ({ ...t, instructions: undefined, customerRequests: undefined }) },
    noEdits: { label: 'Edits and blackouts', group: 'none', not: ['edits', 'blackouts', 'oldBlackouts'], make: (t) => ({ ...t, futureEdits: [], blackouts: [] }) },
  },
  sets: {
    empty: { label: 'Almost empty', cases: ['noCustomer', 'noContract', 'noRoute', 'noSchedule', 'noNotes', 'noEdits'] },
    all: { label: 'Everything at once', cases: ['schedules', 'drivers', 'stops', 'edits', 'blackouts', 'oldBlackouts', 'notes', 'big', 'review'] },
  },
})
