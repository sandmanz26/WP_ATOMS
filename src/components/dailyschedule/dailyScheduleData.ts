// Mock data for the Daily Schedule (Operations). Drivers with their vehicle for the day, and the
// day's trips, assigned or not. Built to reproduce production screenshots DSC-01…DSC-06
// (08 December 2026): Johnny Tim (2 lanes), Cindy | Diem Huong (5 lanes), 12 unassigned trips
// with an 11:00 PM "N/A (Internal Ops)" trip on the second lane. See knowledge/modules/DAILY_SCHEDULE_CODE.md.

import dayjs from 'dayjs'

/** The schedule's "today" in the prototype: the day the production screenshots were captured. */
export const TODAY = '2026-12-08'

export type TripStatus = 'Pending Confirmation' | 'Confirmed'
export type BookingType = 'Term' | 'Adhoc'
export type TripType = 'Internal Ops' | 'Customer'
export type RouteType = 'Office In' | 'Office Out' | 'Shuttle'

export const TRIP_STATUSES: TripStatus[] = ['Pending Confirmation', 'Confirmed']
export const BOOKING_TYPES: BookingType[] = ['Term', 'Adhoc']
export const TRIP_TYPES: TripType[] = ['Internal Ops', 'Customer']
export const ROUTE_TYPES: RouteType[] = ['Office In', 'Office Out', 'Shuttle']

export interface Driver {
  id: string
  name: string
  phone: string
  /** Vehicle plate for the day; undefined = no vehicle assigned. */
  vehicle?: string
  capacity?: number
  fleetOwner: string
}

export interface ScheduleTrip {
  id: string
  /** Minutes from 00:00 of the schedule date; may pass 1440 (runs past midnight). */
  start: number
  end: number
  /** undefined for Internal Ops trips (shown as "N/A"). */
  customerCode?: string
  tripType: TripType
  bookingType: BookingType
  routeType: RouteType
  routeCode: string
  status: TripStatus
  /** Driver id; undefined = unassigned. */
  driverId?: string
}

const ADVAN = 'Advan Transport & Trading Pte Ltd'
const WESTPOINT = 'Westpoint Transit Pte Ltd'
const ABC = 'ABC Buses Pte Ltd'
const CITY = 'City Trans Pte Ltd'

export const DRIVERS: Driver[] = [
  { id: 'd1', name: 'Johnny Tim', phone: '90005271', vehicle: 'PA0001D', capacity: 24, fleetOwner: ADVAN },
  { id: 'd2', name: 'Cindy | Diem Huong', phone: '90002981', vehicle: 'PA3388G', capacity: 12, fleetOwner: ADVAN },
  { id: 'd3', name: 'Kim Siyeon', phone: '80001021', vehicle: 'PC0241G', capacity: 40, fleetOwner: WESTPOINT },
  { id: 'd4', name: 'Lim Hock Lam', phone: '80001027', vehicle: 'PX9241X', capacity: 45, fleetOwner: WESTPOINT },
  { id: 'd5', name: 'Tan Ah Seng', phone: '80001024', vehicle: 'PD2491C', capacity: 23, fleetOwner: ABC },
  { id: 'd6', name: 'Tony Goh', phone: '80001026', vehicle: 'PC7710B', capacity: 13, fleetOwner: CITY },
]

const t = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m }
let n = 0
const trip = (start: string, end: string, p: Partial<ScheduleTrip> & Pick<ScheduleTrip, 'routeCode'>): ScheduleTrip => {
  const s = t(start)
  let e = t(end)
  if (e <= s) e += 1440
  return { id: `tr${++n}`, start: s, end: e, tripType: p.customerCode ? 'Customer' : 'Internal Ops', bookingType: 'Term', routeType: 'Office In', status: 'Pending Confirmation', ...p }
}

export const INITIAL_TRIPS: ScheduleTrip[] = [
  // Unassigned (12 trips). Lane 1 at night holds the 8:30 PM overnight shuttle, so 11:00 PM sits on lane 2 (DSC-06).
  trip('06:00', '07:30', { customerCode: 'SATS', routeCode: 'SATS-IN-01' }),
  trip('06:30', '08:00', { customerCode: 'NUH', routeCode: 'NUH-IN-02' }),
  trip('07:00', '08:30', { customerCode: 'JTC', routeCode: 'JTC-IN-01', bookingType: 'Adhoc' }),
  trip('09:00', '10:00', { routeCode: 'DEPOT-SH-01', routeType: 'Shuttle' }),
  trip('11:30', '12:30', { customerCode: 'CHANGI', routeCode: 'CAG-SH-03', routeType: 'Shuttle' }),
  trip('13:00', '14:00', { customerCode: 'NUH', routeCode: 'NUH-SH-01', routeType: 'Shuttle', bookingType: 'Adhoc' }),
  trip('15:00', '15:45', { routeCode: 'DEPOT-SH-02', routeType: 'Shuttle' }),
  trip('17:00', '18:30', { customerCode: 'SATS', routeCode: 'SATS-OUT-01', routeType: 'Office Out' }),
  trip('17:30', '19:00', { customerCode: 'JTC', routeCode: 'JTC-OUT-01', routeType: 'Office Out' }),
  trip('19:00', '20:00', { customerCode: 'CHANGI', routeCode: 'CAG-OUT-02', routeType: 'Office Out', bookingType: 'Adhoc' }),
  trip('20:30', '02:00', { routeCode: 'DEPOT-NT-01', routeType: 'Shuttle' }),
  trip('23:00', '01:00', { routeCode: 'DEPOT-NT-02', routeType: 'Shuttle' }),

  // Johnny Tim: two overlapping morning trips (2 lanes).
  trip('06:30', '08:30', { customerCode: 'SATS', routeCode: 'SATS-IN-02', driverId: 'd1', status: 'Confirmed' }),
  trip('07:00', '09:00', { customerCode: 'NUH', routeCode: 'NUH-IN-01', driverId: 'd1' }),
  trip('12:00', '13:30', { customerCode: 'JTC', routeCode: 'JTC-SH-01', routeType: 'Shuttle', driverId: 'd1' }),

  // Cindy | Diem Huong: five overlapping morning trips (5 lanes).
  trip('06:00', '09:00', { customerCode: 'CHANGI', routeCode: 'CAG-IN-01', driverId: 'd2', status: 'Confirmed' }),
  trip('06:30', '09:30', { customerCode: 'CHANGI', routeCode: 'CAG-IN-02', driverId: 'd2' }),
  trip('07:00', '10:00', { customerCode: 'SATS', routeCode: 'SATS-IN-03', driverId: 'd2' }),
  trip('07:30', '10:30', { customerCode: 'NUH', routeCode: 'NUH-IN-03', driverId: 'd2', bookingType: 'Adhoc' }),
  trip('08:00', '11:00', { customerCode: 'JTC', routeCode: 'JTC-IN-02', driverId: 'd2' }),

  trip('07:00', '08:30', { customerCode: 'CHANGI', routeCode: 'CAG-IN-03', driverId: 'd3', status: 'Confirmed' }),
  trip('18:00', '19:30', { customerCode: 'CHANGI', routeCode: 'CAG-OUT-01', routeType: 'Office Out', driverId: 'd3' }),
  trip('07:30', '09:00', { customerCode: 'SATS', routeCode: 'SATS-IN-04', driverId: 'd4', status: 'Confirmed' }),
  trip('16:30', '18:00', { customerCode: 'NUH', routeCode: 'NUH-OUT-01', routeType: 'Office Out', driverId: 'd4' }),
  trip('22:00', '23:30', { routeCode: 'DEPOT-NT-03', routeType: 'Shuttle', driverId: 'd5' }),
  trip('08:00', '09:30', { customerCode: 'JTC', routeCode: 'JTC-IN-03', driverId: 'd6' }),
]

export const CUSTOMER_CODES = [...new Set(INITIAL_TRIPS.map((x) => x.customerCode ?? 'N/A'))].sort()
export const FLEET_OWNERS = [...new Set(DRIVERS.map((d) => d.fleetOwner))].sort()

// Timeline geometry: 30-minute columns, 123px wide (measured on DSC-02…06), 00:00 to 06:00 next day.
export const SLOT_MIN = 30
export const SLOT_W = 123
export const DAY_END = 30 * 60
export const PX_PER_MIN = SLOT_W / SLOT_MIN
export const LEFT_W = 286
export const LANE_H = 62
export const LANE_GAP = 6
export const ROW_PAD = 8

export const fmtMin = (m: number) => dayjs('2026-01-01').add(m, 'minute').format('h:mm A')
export const fmtDate = (iso: string) => dayjs(iso).format('DD MMMM YYYY')
export const tripLabel = (x: ScheduleTrip) => `${x.customerCode ?? 'N/A'} (${x.tripType})`

/** Greedy lane packing: each trip gets the first lane free at its start. */
export function packLanes(trips: ScheduleTrip[]): { lanes: number; lane: Record<string, number> } {
  const ends: number[] = []
  const lane: Record<string, number> = {}
  for (const x of [...trips].sort((a, b) => a.start - b.start || a.end - b.end)) {
    let i = ends.findIndex((e) => e <= x.start)
    if (i < 0) { i = ends.length; ends.push(0) }
    ends[i] = x.end
    lane[x.id] = i
  }
  return { lanes: ends.length, lane }
}

export const rowHeight = (lanes: number) => Math.max(1, lanes) * (LANE_H + LANE_GAP) - LANE_GAP + ROW_PAD * 2
