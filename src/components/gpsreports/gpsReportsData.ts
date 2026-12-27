// Mock data for GPS Trip Reports (production screenshots GPS-01…GPS-04).
// "Today" is fixed at 08 Dec 2026, the date the production screenshots were taken.
// The 08 Dec rows reproduce GPS-03 row for row; earlier days are generated deterministically
// so a 90-day range (GPS-03) has plenty of rows.

import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

export const TODAY = '2026-12-08'

export const TRIP_STATUSES = ['Pending', 'Confirmed', 'Cancelled', 'Replaced', 'Blackout'] as const
export type TripStatus = (typeof TRIP_STATUSES)[number]

/** Driver Start Time filter options. Only "Any" is visible in production (GPS-02); the rest are assumed. */
export const DRIVER_START_OPTIONS = ['Any', 'On Time', 'Late', 'Not Started'] as const
export type DriverStart = (typeof DRIVER_START_OPTIONS)[number]

export interface GpsTrip {
  id: string
  date: string // YYYY-MM-DD
  plannedStart: string // HH:mm (24h)
  actualStart: string | null // HH:mm, null = driver has not started ("-")
  customerCode: string
  routeCode: string
  firstPoint: string
  lastPoint: string
  vehicle: string
  driver: string
  fleetOwner: string
  avgSpeed: number | null // km/h, null until the trip has GPS data
  status: TripStatus
  updatedOn: string // YYYY-MM-DDTHH:mm:ss
}

const ROUTES = [
  { customerCode: 'A & A', routeCode: 'WP1', firstPoint: 'Opp Meiji Seika', lastPoint: 'In front of_Sembawang Shipyard' },
  { customerCode: 'A & A', routeCode: 'UAT1', firstPoint: 'Poh Wah Machinery & Trading Pte Ltd', lastPoint: 'Bef Quality Road' },
  { customerCode: 'Testing Customer 01', routeCode: 'A&A East', firstPoint: 'Bef Meiji Seika', lastPoint: 'Bencoolen Street' },
  { customerCode: 'SG Logistics', routeCode: 'SGL-02', firstPoint: 'Jurong East MRT', lastPoint: 'Tuas Link 3' },
  { customerCode: 'Meiji Seika', routeCode: 'MS-AM', firstPoint: 'Woodlands Interchange', lastPoint: 'Opp Meiji Seika' },
]

const FLEET = [
  { driver: 'Tan Ah Kow', vehicle: 'PC1234K', fleetOwner: 'WP Transport' },
  { driver: 'Muhammad Faizal', vehicle: 'PD5521B', fleetOwner: 'WP Transport' },
  { driver: 'Lim Wei Ming', vehicle: 'PA8890E', fleetOwner: 'Kim Seng Bus Services' },
  { driver: 'Rajesh Kumar', vehicle: 'PZ3307H', fleetOwner: 'Kim Seng Bus Services' },
  { driver: 'Ong Siew Ling', vehicle: 'PB4412C', fleetOwner: 'Starline Coaches' },
  { driver: 'Daniel Roy', vehicle: 'PH7781M', fleetOwner: 'Starline Coaches' },
]

// GPS-03, 08 Dec 2026 (all not started yet): planned time + route index.
const TODAY_ROWS: [string, number][] = [
  ['19:00', 1], ['18:00', 0], ['16:11', 2], ['16:00', 0], ['15:30', 0], ['15:00', 0], ['13:30', 0], ['13:00', 0],
  ['11:30', 0], ['10:00', 3], ['08:30', 4], ['07:00', 0],
]

const PLANNED = ['06:30', '07:00', '08:30', '10:00', '13:00', '15:30', '18:00']

// Small deterministic PRNG so the mock data is stable between reloads.
function rng(seed: number) {
  let s = seed
  return () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648 }
}

function addMinutes(hhmm: string, min: number) {
  const [h, m] = hhmm.split(':').map(Number)
  const t = Math.max(0, Math.min(23 * 60 + 59, h * 60 + m + min))
  return `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`
}

function isoMinusDays(iso: string, days: number) {
  const d = new Date(`${iso}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() - days)
  return d.toISOString().slice(0, 10)
}

function build(): GpsTrip[] {
  const out: GpsTrip[] = []
  const r = rng(42)
  TODAY_ROWS.forEach(([time, ri], i) => {
    const f = FLEET[i % FLEET.length]
    out.push({ id: `gps-${TODAY}-${i}`, date: TODAY, plannedStart: time, actualStart: null, ...ROUTES[ri], ...f, avgSpeed: null, status: 'Pending', updatedOn: `${isoMinusDays(TODAY, 1 + (i % 3))}T${time}:00` })
  })
  for (let day = 1; day <= 100; day++) {
    const date = isoMinusDays(TODAY, day)
    const count = 3 + Math.floor(r() * 4)
    const times = [...PLANNED].sort(() => r() - 0.5).slice(0, count)
    times.forEach((time, i) => {
      const route = ROUTES[Math.floor(r() * ROUTES.length)]
      const f = FLEET[Math.floor(r() * FLEET.length)]
      const roll = r()
      const status: TripStatus = roll < 0.06 ? 'Cancelled' : roll < 0.1 ? 'Replaced' : roll < 0.12 ? 'Blackout' : roll < 0.2 ? 'Pending' : 'Confirmed'
      const ran = status === 'Confirmed'
      out.push({
        id: `gps-${date}-${i}`, date, plannedStart: time,
        actualStart: ran ? addMinutes(time, Math.floor(r() * 20) - 6) : null,
        ...route, ...f,
        avgSpeed: ran ? Math.round(18 + r() * 52) : null,
        status,
        // A finished trip is updated once its GPS data is in; the others keep their last planning change.
        updatedOn: ran ? `${date}T${addMinutes(time, 90)}:00` : `${isoMinusDays(date, 1 + (i % 4))}T${time}:00`,
      })
    })
  }
  return out
}

export const GPS_TRIPS: GpsTrip[] = build()

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
/** 2026-12-08 → "08 Dec 2026" */
export const fmtDate = (iso: string) => `${iso.slice(8, 10)} ${MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`
/** 16:11 → "4:11 PM" */
export function fmtTime(hhmm: string | null) {
  if (!hhmm) return '-'
  const [h, m] = hhmm.split(':').map(Number)
  return `${h % 12 === 0 ? 12 : h % 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}

/** "3 days ago", counted from the end of the fixed "today". */
export const agoLabel = (iso: string) => dayjs(iso).from(`${TODAY}T23:59:00`)

const toMin = (hhmm: string) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m }
/** Assumed rule: on time = started no more than 5 minutes after the planned start. */
export function driverStart(t: GpsTrip): Exclude<DriverStart, 'Any'> {
  if (!t.actualStart) return 'Not Started'
  return toMin(t.actualStart) - toMin(t.plannedStart) <= 5 ? 'On Time' : 'Late'
}

export const uniq = (values: string[]) => [...new Set(values)].sort((a, b) => a.localeCompare(b))
