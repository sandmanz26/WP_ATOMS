// Mock data for the Routes module (Operations > Routes). Values follow the UAT listing
// (22 Dec 2026, docs/screens/uat/routes-listing.jpg) and the production screenshots RT-*
// (Figma Screen Compare EVqdri0sSnM2610T4reZYM, page 23:2). See knowledge/modules/ROUTES_CODE.md.

import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

export type RouteStatus = 'Draft' | 'Ready for Proposal' | 'Pending Approval' | 'Approved' | 'Rejected'
export const ROUTE_STATUSES: RouteStatus[] = ['Draft', 'Ready for Proposal', 'Pending Approval', 'Approved', 'Rejected']
/** Highlight cards (UAT): label text as production writes it. */
export const CARDS: { status: RouteStatus; label: string }[] = [
  { status: 'Draft', label: 'Draft' },
  { status: 'Ready for Proposal', label: 'Ready for proposal' },
  { status: 'Pending Approval', label: 'Pending approval' },
  { status: 'Rejected', label: 'Rejected' },
]

export const CURRENT_USER = 'Roy Daniel'
export const CUSTOMERS = ['AHB', 'OB', 'TB', 'CQ009', 'Progress check 2', 'Progress check', 'A & A', 'Westpointdigital', 'QATEST01', 'Testing Customer 01', 'Daniel Company', 'blackwhitepink ltd', 'Moka']
export const ROUTE_TYPES = ['Office In', 'Office Out', 'Shift In', 'Shift Out', 'Lunch In', 'Lunch Out', 'School In', 'School Out', 'Shuttle', 'Disposal', 'Standby', 'Driver Training', 'Fetch Staff', 'App Testing', 'Others']
export const LANDMARK_TYPES = ['Bus Stop', 'Bus Bay', 'Building', 'Roadside', 'Taxi Stand', 'Other']
export const TOWNS = ['Ardmore', 'Bukit Batok', 'Jurong', 'Kranji', 'Marina', 'Orchard', 'Queenstown', 'River Valley', 'Toa Payoh']

export type LatLng = [number, number]
export interface PointDef { id: string; description: string; town: string; pos: LatLng }
/** Route points that routes can use (descriptions word for word from the RT-* screenshots, typos kept: "Juorng"). */
export const POINT_LIBRARY: PointDef[] = [
  { id: 'P01', description: '(Drop off point) Juorng Point, Jurong West Ctrl 3', town: 'Jurong', pos: [1.3397, 103.7067] },
  { id: 'P02', description: '(Roadside) Beside 12312312, 60 Jurong West Central 3', town: 'Jurong', pos: [1.3405, 103.7051] },
  { id: 'P03', description: '(Outside gate) Poh Wah Machinery & Trading Pte Ltd, Poh Wah Machinery & Trading Pte Ltd', town: 'Jurong', pos: [1.3352, 103.7182] },
  { id: 'P04', description: '(Bus Stop) Bef Quality Rd , Chin Bee Dr', town: 'Jurong', pos: [1.3342, 103.7151] },
  { id: 'P05', description: '(Roadside) In front of ST Paper Industries, 15 Chin Bee Rd', town: 'Jurong', pos: [1.3329, 103.7166] },
  { id: 'P06', description: '(Bus Stop) Opp Meiji Seika , Quality Rd', town: 'Jurong', pos: [1.3361, 103.7129] },
  { id: 'P07', description: '(Bus Stop) Aft Third Chin Bee Rd , Chin Bee Dr', town: 'Jurong', pos: [1.3317, 103.7139] },
  { id: 'P08', description: '(Bus Bay) Boon Lay Way Bus Stop Bay 3, Jln Boon Lay', town: 'Jurong', pos: [1.3388, 103.7059] },
  { id: 'P09', description: '(NA) The Cathay, 2 Handy Rd, Singapore 229233', town: 'River Valley', pos: [1.2993, 103.8476] },
  { id: 'P10', description: '(Outside gate) Dong Tong Tower , Royal Plaza on Scotts Singapore', town: 'Orchard', pos: [1.3071, 103.8325] },
  { id: 'P11', description: '(Bus Stop) Nus Museums , Kent Ridge Cres', town: 'Queenstown', pos: [1.3013, 103.7737] },
  { id: 'P12', description: '(Bus Stop) Lakeside MRT Station (EW26), Singapore', town: 'Jurong', pos: [1.3443, 103.7208] },
  { id: 'P13', description: '(Bus Stop) Toa Payoh Int , Lor 1 Toa Payoh', town: 'Toa Payoh', pos: [1.3326, 103.8474] },
  { id: 'P14', description: '(Bus Stop) Marina Bay Sands , Bayfront Ave', town: 'Marina', pos: [1.2834, 103.8591] },
  { id: 'P15', description: '(Bus Stop) Kranji Stn , Woodlands Rd', town: 'Kranji', pos: [1.4251, 103.7619] },
  { id: 'P16', description: '(Outside gate) Ardmore Park, 11 Ardmore Park', town: 'Ardmore', pos: [1.3112, 103.8289] },
  { id: 'P17', description: '(Bus Stop) Bukit Batok Int , Bukit Batok Ctrl', town: 'Bukit Batok', pos: [1.3494, 103.7495] },
  { id: 'P18', description: '(Bus Stop) Aft Third Chin Bee Rd , Aft Third Chin Bee Rd, Singapore', town: 'Jurong', pos: [1.3319, 103.7142] },
  { id: 'P19', description: '(Bus Stop) Opp Kaily Packaging , Third Chin Bee Rd', town: 'Jurong', pos: [1.3333, 103.7155] },
  { id: 'P20', description: '(Bus Stop) Bef Meiji Seika , Bef Meiji Seika, Singapore', town: 'Jurong', pos: [1.3358, 103.7132] },
]
export const findPointDef = (id: string) => POINT_LIBRARY.find((p) => p.id === id)

export interface RoutePointRow { key: string; pointId?: string; wait: number; pax: number; duration: number }
export interface LinkedTrip { id: string; customer: string; start: string; capacity: number; fleetOwner: string; vehicle: string; driver: string; status: 'Active' | 'Inactive' }
export interface FutureEdit { id: string; effective: string; type: string; made: string; by: string; on: string; status: 'Draft' | 'Pending Approval' | 'Approved' }
export interface HistoryEntry { on: string; by: string; action: string; field: string; from: string; to: string }
export interface Stamp { on: string; by: string }

export interface Route {
  id: string
  code: string
  customer: string
  busLabel: string
  routeType: string
  overview: string
  status: RouteStatus
  effective: string
  points: RoutePointRow[]
  trips: LinkedTrip[]
  futureEdits: FutureEdit[]
  history: HistoryEntry[]
  created: Stamp
  updated: Stamp
}

// ---------- formatting ----------
export const fmtDate = (iso: string) => dayjs(iso).format('DD MMM YYYY')
export const fmtDateTime = (iso: string) => dayjs(iso).format('DD MMM YYYY, h:mm a')
export const fmtDateTimeUpper = (iso: string) => dayjs(iso).format('DD MMM YYYY, h:mm A')
export const ago = (iso: string) => dayjs(iso).fromNow()
export const nowIso = () => dayjs().toISOString()
export const totals = (points: RoutePointRow[]) => ({
  points: points.length,
  pax: points.reduce((s, p) => s + (p.pax || 0), 0),
  minutes: points.reduce((s, p) => s + (p.duration || 0) + (p.wait || 0), 0),
})
/** Route Overview = the towns of the selected points, in order, without repeats (production auto-fills it). */
export function overviewOf(points: RoutePointRow[]) {
  const towns: string[] = []
  for (const p of points) {
    const t = p.pointId && findPointDef(p.pointId)?.town
    if (t && !towns.includes(t)) towns.push(t)
  }
  return towns.join('-')
}

// ---------- seed ----------
let seq = 0
const key = () => `pt-${++seq}`
const pts = (spec: [string, number, number, number][]): RoutePointRow[] =>
  spec.map(([pointId, pax, duration, wait]) => ({ key: key(), pointId, pax, duration, wait }))

const OWNERS = ['Digital Tester', 'WP Digimon', 'Westpoint Transport', 'Sunrise Coaches']
const VEHICLES = ['QATEST02', 'SBS3412K', 'PA5521E', 'PC2210B', 'SH7781Z', 'PD1180M']
const DRIVERS = ['-', 'Tan Ah Kow', 'Muhammad Faizal', 'Lim Wei Jie', 'Ravi Kumar']
function trips(customer: string, n: number): LinkedTrip[] {
  return Array.from({ length: n }, (_, i) => ({
    id: `TR-${customer.slice(0, 3).toUpperCase()}-${n}-${i + 1}`,
    customer,
    start: dayjs('2026-01-01T10:00').add(i * 30, 'minute').format('hh:mm A'),
    capacity: [10, 13, 23, 40, 45][i % 5],
    fleetOwner: OWNERS[i % OWNERS.length],
    vehicle: VEHICLES[i % VEHICLES.length],
    driver: DRIVERS[i % DRIVERS.length],
    status: 'Active' as const,
  }))
}

const H = (on: string, action: string, from: string, to: string, by = CURRENT_USER): HistoryEntry => ({ on, by, action, field: 'Route Status', from, to })
/** Status trail ending in the given status (newest first), as RT-HIS-01 draws it. */
function trail(status: RouteStatus, created: string, by: string): HistoryEntry[] {
  const t = (m: number) => dayjs(created).add(m, 'minute').toISOString()
  const create = H(created, 'Create', '-', 'Draft', by)
  if (status === 'Draft') return [create]
  if (status === 'Ready for Proposal') return [H(t(2), 'Save as proposal', 'DRAFT', 'READY_FOR_PROPOSAL', by), create]
  const send = H(t(2), 'Send for approval', 'DRAFT', 'PENDING_APPROVAL', by)
  if (status === 'Pending Approval') return [send, create]
  if (status === 'Rejected') return [H(t(3), 'Reject', 'PENDING_APPROVAL', 'REJECTED', by), send, create]
  return [H(t(4), 'Approve', 'PENDING_APPROVAL', 'APPROVED', by), send, create]
}

function route(r: Omit<Route, 'id' | 'history' | 'created' | 'updated' | 'effective' | 'trips' | 'futureEdits'> & {
  nTrips: number; updatedOn: string; createdOn: string; by?: string; futureEdits?: FutureEdit[]; history?: HistoryEntry[]
}): Route {
  const by = r.by ?? CURRENT_USER
  const { nTrips, updatedOn, createdOn, futureEdits = [], history, ...rest } = r
  return {
    ...rest,
    id: `RT-${String(++seq).padStart(4, '0')}`,
    effective: dayjs(createdOn).add(1, 'day').startOf('day').toISOString(),
    trips: trips(r.customer, nTrips),
    futureEdits,
    history: history ?? trail(r.status, createdOn, by),
    created: { on: createdOn, by },
    updated: { on: updatedOn, by },
  }
}

/** 17 routes, newest first (UAT "1-10 of 17 routes"): Draft 2, Ready for proposal 1, Pending approval 2, Rejected 1, Approved 11. */
export const ROUTES_SEED: Route[] = [
  route({ code: 'Moka 1', customer: 'Moka', busLabel: 'Jurong', routeType: 'Office In', overview: 'Jurong', status: 'Draft', nTrips: 0,
    points: pts([['P08', 10, 10, 5], ['P09', 12, 7, 0], ['P10', 0, 0, 0]]), updatedOn: '2026-12-18T10:12:00', createdOn: '2026-12-18T10:05:00' }),
  route({ code: 'QATEST-R3', customer: 'QATEST01', busLabel: 'QATEST', routeType: 'Office In', overview: 'Marina-Queenstown', status: 'Approved', nTrips: 1,
    points: pts([['P14', 8, 25, 0], ['P11', 0, 0, 0]]), updatedOn: '2026-12-14T15:40:00', createdOn: '2026-12-14T15:20:00' }),
  route({ code: 'QATEST-R1', customer: 'Testing Customer 01', busLabel: 'QATEST', routeType: 'Office In', overview: 'Jurong', status: 'Approved', nTrips: 2,
    points: pts([['P04', 0, 0, 0], ['P04', 0, 0, 0]]), updatedOn: '2026-12-12T16:28:00', createdOn: '2026-12-03T23:33:00',
    history: [
      H('2026-12-03T23:37:00', 'Approve', 'PENDING_APPROVAL', 'APPROVED'),
      H('2026-12-03T23:36:00', 'Send for approval', 'REJECTED', 'PENDING_APPROVAL'),
      H('2026-12-03T23:35:00', 'Reject', 'PENDING_APPROVAL', 'REJECTED'),
      H('2026-12-03T23:35:00', 'Send for approval', 'DRAFT', 'PENDING_APPROVAL'),
      H('2026-12-03T23:33:00', 'Create', '-', 'Draft'),
      H('2026-12-03T23:37:00', 'Approve', 'DRAFT', 'APPROVED'),
      H('2026-12-03T23:33:00', 'Create', '-', 'Draft'),
    ] }),
  route({ code: 'WP1', customer: 'A & A', busLabel: 'Westpoint', routeType: 'App Testing', overview: 'Jurong', status: 'Approved', nTrips: 19,
    points: pts([['P12', 6, 12, 0], ['P01', 0, 0, 0]]), updatedOn: '2026-11-09T09:15:00', createdOn: '2026-08-02T11:00:00' }),
  route({ code: 'UAT2', customer: 'Daniel Company', busLabel: 'AA Test', routeType: 'Office In', overview: 'Jurong', status: 'Approved', nTrips: 0,
    points: pts([['P06', 4, 6, 0], ['P07', 0, 0, 0]]), updatedOn: '2026-10-28T14:02:00', createdOn: '2026-10-20T10:00:00' }),
  route({ code: 'DRROUTE', customer: 'blackwhitepink ltd', busLabel: 'SUPER BUS', routeType: 'Shift In', overview: 'River Valley-Toa Payoh-Jurong', status: 'Approved', nTrips: 5,
    points: pts([['P09', 9, 18, 2], ['P13', 7, 28, 0], ['P12', 0, 0, 0]]), updatedOn: '2026-10-28T08:47:00', createdOn: '2026-10-11T08:00:00' }),
  route({ code: 'WP124', customer: 'Westpointdigital', busLabel: 'WP124', routeType: 'Office In', overview: 'Jurong', status: 'Approved', nTrips: 12,
    points: pts([['P08', 15, 9, 3], ['P03', 0, 0, 0]]), updatedOn: '2026-10-15T17:30:00', createdOn: '2026-09-30T09:00:00' }),
  route({ code: 'UAT-DANIEL-2', customer: 'Daniel Company', busLabel: 'LABELRC01', routeType: 'Office Out', overview: 'Ardmore-Jurong-Kranji-River Valley', status: 'Pending Approval', nTrips: 2,
    points: pts([['P16', 3, 25, 0], ['P12', 5, 30, 0], ['P15', 2, 35, 0], ['P09', 0, 0, 0]]), updatedOn: '2026-10-06T11:20:00', createdOn: '2026-10-06T11:02:00' }),
  route({ code: 'Jurong Point', customer: 'A & A', busLabel: 'JP', routeType: 'Lunch In', overview: 'Jurong', status: 'Approved', nTrips: 0,
    points: pts([['P01', 20, 8, 0], ['P02', 0, 0, 0]]), updatedOn: '2026-10-02T12:10:00', createdOn: '2026-09-25T12:00:00' }),
  route({ code: 'UAT-Daniel', customer: 'Westpointdigital', busLabel: 'UAT DANIEL BUS LABEL', routeType: 'Office In', overview: 'Jurong-Queenstown-Kranji', status: 'Approved', nTrips: 3,
    points: pts([['P12', 6, 20, 0], ['P11', 4, 35, 0], ['P15', 0, 0, 0]]), updatedOn: '2026-10-01T10:00:00', createdOn: '2026-09-21T10:00:00' }),
  route({ code: 'UAT1', customer: 'A & A', busLabel: 'WP', routeType: 'Driver Training', overview: 'Jurong', status: 'Approved', nTrips: 1,
    points: pts([['P05', 1, 5, 0], ['P07', 0, 0, 0]]), updatedOn: '2026-09-29T16:45:00', createdOn: '2026-09-18T16:00:00' }),
  route({ code: 'UAT', customer: 'A & A', busLabel: 'Digital UAT', routeType: 'App Testing', overview: 'Jurong', status: 'Approved', nTrips: 7,
    points: pts([['P04', 3, 4, 0], ['P06', 0, 0, 0]]), updatedOn: '2026-09-28T09:30:00', createdOn: '2026-09-02T09:00:00' }),
  route({ code: 'SCH-BB1', customer: 'Westpointdigital', busLabel: 'School Bus 1', routeType: 'School In', overview: 'Bukit Batok-Jurong', status: 'Approved', nTrips: 4,
    points: pts([['P17', 18, 15, 2], ['P12', 0, 0, 0]]), updatedOn: '2026-09-12T07:05:00', createdOn: '2026-08-28T07:00:00' }),
  route({ code: 'RC01', customer: 'Testing Customer 01', busLabel: 'LABELRC01', routeType: 'Office In', overview: 'River Valley', status: 'Draft', nTrips: 0,
    points: pts([['P09', 5, 0, 0]]), updatedOn: '2026-08-14T13:00:00', createdOn: '2026-08-14T12:55:00' }),
  route({ code: 'A1', customer: 'Testing Customer 01', busLabel: 'AA Test', routeType: 'Shift In', overview: 'Toa Payoh-Queenstown-Jurong', status: 'Ready for Proposal', nTrips: 1,
    points: pts([['P11', 3, 21, 0], ['P12', 0, 0, 0]]), updatedOn: '2026-08-10T10:30:00', createdOn: '2026-08-10T10:20:00' }),
  route({ code: 'WP123', customer: 'Westpointdigital', busLabel: 'WP123', routeType: 'Office In', overview: 'Jurong', status: 'Rejected', nTrips: 20,
    points: pts([['P18', 5, 1, 5], ['P19', 5, 3, 0], ['P20', 0, 0, 0]]), updatedOn: '2026-08-04T18:00:00', createdOn: '2026-07-21T18:00:00' }),
  route({ code: 'QATEST-R2', customer: 'QATEST01', busLabel: 'QATEST2', routeType: 'Office In', overview: 'Jurong', status: 'Pending Approval', nTrips: 0,
    points: pts([['P01', 0, 10, 0], ['P03', 0, 0, 0]]), updatedOn: '2026-07-07T22:11:00', createdOn: '2026-07-06T12:40:00',
    futureEdits: [{ id: 'FE-1', effective: '2026-12-07', type: 'Edit Bus Label', made: 'QATESTFUT', by: CURRENT_USER, on: '2026-12-07T22:11:00', status: 'Pending Approval' }] }),
]
