// Mock data for Passenger Announcements and Driver Announcements (docs/screens/APM-*, DAN-*).
// Production opens on the default date filter 01–31 Dec 2026 with "No data", so every seeded
// record is dated before December: clear the date tag (or widen the range) to see them.

import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

export type AnnKind = 'passenger' | 'driver'
export type AnnType = 'Immediate' | 'Scheduled'
export type AnnStatus = 'Sent' | 'Scheduled'

/** Fixed "now" so created records land inside the default December filter. */
export const NOW = '2026-12-22T10:30:00'
export const DEFAULT_RANGE: [string, string] = ['2026-12-01', '2026-12-31']

export const fmtDate = (iso: string) => dayjs(iso).format('DD MMM YYYY')
export const ago = (iso: string) => dayjs(iso).from(dayjs(NOW))
export const fmtTime = (iso: string) => dayjs(iso).format('hh:mm A')

export const ANN_TYPES: AnnType[] = ['Immediate', 'Scheduled']

/** Category dropdown order as APM-10; the list scrolls, Events and Poll come from the templates page (APM-14). */
export const CATEGORIES = [
  'Change of Vehicle', 'Change of Driver', 'Change of Attendant', 'Driver Location Update', 'Trip Delay',
  'Service Notice', 'General Notice', 'App Notice', 'Events', 'Poll',
]

/** Customer Code options, order as APM-12 (first eight visible; the rest are mock). */
export const CUSTOMER_CODES = ['OB', 'QATEST01', 'AHB', 'TB', 'CQ009', 'Progress check 2', 'Progress check', 'SGS', 'NPS', 'WPD']
export const ROUTE_CODES: Record<string, string[]> = {
  OB: ['OB-AM1', 'OB-AM2', 'OB-PM1'],
  QATEST01: ['QA-R01', 'QA-R02'],
  AHB: ['AHB-01', 'AHB-02', 'AHB-03'],
  TB: ['TB-AM', 'TB-PM'],
  CQ009: ['CQ9-A', 'CQ9-B'],
  'Progress check 2': ['PC2-01'],
  'Progress check': ['PC-01', 'PC-02'],
  SGS: ['SGS-AM1', 'SGS-PM1'],
  NPS: ['NPS-01'],
  WPD: ['WPD-01', 'WPD-02'],
}

export const FLEET_OWNERS = ['Westpoint Transport Pte Ltd', 'Lim Bus Services', 'Sunrise Coaches', 'Tan Brothers Transport', 'Kent Ridge Logistics']
export const DRIVERS: Record<string, string[]> = {
  'Westpoint Transport Pte Ltd': ['Ahmad Bin Ismail', 'Tan Wei Ming', 'Rajesh Kumar'],
  'Lim Bus Services': ['Lim Ah Kow', 'Lim Boon Huat'],
  'Sunrise Coaches': ['Muthu Krishnan', 'Chua Kim Seng'],
  'Tan Brothers Transport': ['Tan Kok Leong', 'Ong Teck Soon'],
  'Kent Ridge Logistics': ['Daniel Goh', 'Siti Nurhaliza'],
}

/** Passenger Announcement Templates (APM-14). Text kept as production shows it, `&nbsp;` included. */
export const PASSENGER_TEMPLATES: { category: string; message: string }[] = [
  { category: 'Change of Vehicle', message: 'Dear passenger, kindly note that there has been a change in the bus for todays trip.&nbsp; Please refer to the following updated details: Driver: HP: Bus plate number: We apologise for any inconvenience caused. Thank you!' },
  { category: 'Change of Driver', message: 'Dear passenger, kindly note that there has been a change in the driver for todays trip.&nbsp; Please refer to the following updated details: Driver: HP: Bus plate number: We apologise for any inconvenience caused. Thank you!' },
  { category: 'Change of Attendant', message: 'Dear parents, kindly note that there is a change in bus attendant for this morning/afternoon trip.&nbsp; Please refer to the following updated details: BA: There is no change in the driver and bus. Thank you!' },
  { category: 'Driver Location Update', message: 'Dear parents, We wanted to inform you that the driver is currently at point X, xxx.&nbsp; The next point on the route will be point X, XXX. Thank you!' },
  { category: 'Trip Delay', message: 'Dear parents, please be advised that there will be a slight delay of approximately 5-10 minutes due to heavy traffic on the road.&nbsp; We apologise for any inconvenience and appreciate your understanding.' },
  { category: 'Service Notice', message: '' },
  { category: 'General Notice', message: '' },
  { category: 'App Notice', message: 'Dear User,&nbsp; Content Regards, Westpoint Digital' },
  { category: 'Events', message: '' },
  { category: 'Poll', message: '' },
]

/** Driver Announcement Templates: production shows none (DAN-04). */
export const DRIVER_TEMPLATES: { category: string; message: string; attachment?: string; lastUpdated?: string }[] = []

export interface ScheduleTrip {
  id: string
  customer: string
  route: string
  date: string
  start: string
  bus: string
  first: string
  last: string
}

/** Trips offered by Select Schedule once a trip date is picked (mock: every day has the same timetable). */
export function tripsOn(date: string): ScheduleTrip[] {
  const base: Omit<ScheduleTrip, 'id' | 'date'>[] = [
    { customer: 'OB', route: 'OB-AM1', start: '06:45 AM', bus: 'PC1234A', first: 'Blk 123 Ang Mo Kio Ave 3', last: 'One-North Office' },
    { customer: 'OB', route: 'OB-PM1', start: '05:30 PM', bus: 'PC1234A', first: 'One-North Office', last: 'Blk 123 Ang Mo Kio Ave 3' },
    { customer: 'AHB', route: 'AHB-01', start: '07:00 AM', bus: 'PD5678B', first: 'Tampines MRT', last: 'Changi Business Park' },
    { customer: 'QATEST01', route: 'QA-R01', start: '08:15 AM', bus: 'PA9012C', first: 'Jurong East Interchange', last: 'Science Park 2' },
    { customer: 'TB', route: 'TB-AM', start: '06:30 AM', bus: 'PB3456D', first: 'Woodlands Ave 6', last: 'Raffles Place' },
  ]
  return base.map((t, i) => ({ ...t, id: `${date}-${i}`, date }))
}

export interface Announcement {
  id: string
  kind: AnnKind
  type: AnnType
  category: string
  /** Customer Codes (passenger) or Fleet Owners (driver). */
  targets: string[]
  /** Route Codes (passenger) or Drivers (driver). */
  subTargets: string[]
  scheduledAt?: string
  schedule?: ScheduleTrip
  message: string
  attachment?: string
  /** Last Updated On column and range. */
  updatedAt: string
  viewCount: number
  status: AnnStatus
}

/** Date / Time columns and the Date filter: when it goes (or went) out. */
export const dateOf = (a: Announcement) => a.scheduledAt ?? a.updatedAt

let seq = 200
export const nextId = () => `ANN-${++seq}`

export const SEED: Announcement[] = [
  { id: 'ANN-001', kind: 'passenger', type: 'Immediate', category: 'Trip Delay', targets: ['OB'], subTargets: ['OB-AM1'], message: PASSENGER_TEMPLATES[4].message, updatedAt: '2026-11-27T07:12:00', viewCount: 48, status: 'Sent' },
  { id: 'ANN-002', kind: 'passenger', type: 'Immediate', category: 'Change of Vehicle', targets: ['AHB'], subTargets: [], message: PASSENGER_TEMPLATES[0].message, updatedAt: '2026-11-20T06:40:00', viewCount: 112, status: 'Sent' },
  { id: 'ANN-003', kind: 'passenger', type: 'Scheduled', category: 'General Notice', targets: ['OB', 'TB'], subTargets: [], scheduledAt: '2026-11-15T09:00:00', message: 'Dear passengers, there will be no service on Deepavali (Sat). Thank you.', updatedAt: '2026-11-12T15:22:00', viewCount: 203, status: 'Sent' },
  { id: 'ANN-004', kind: 'passenger', type: 'Immediate', category: 'App Notice', targets: ['QATEST01'], subTargets: ['QA-R01', 'QA-R02'], message: PASSENGER_TEMPLATES[7].message, updatedAt: '2026-10-30T11:05:00', viewCount: 9, status: 'Sent' },
  { id: 'ANN-005', kind: 'passenger', type: 'Immediate', category: 'Change of Driver', targets: ['CQ009'], subTargets: ['CQ9-A'], message: PASSENGER_TEMPLATES[1].message, updatedAt: '2026-10-08T17:48:00', viewCount: 31, status: 'Sent' },
  { id: 'ANN-101', kind: 'driver', type: 'Immediate', category: 'Service Notice', targets: ['Westpoint Transport Pte Ltd'], subTargets: [], message: 'All drivers: please complete the pre-trip inspection checklist before every AM trip.', updatedAt: '2026-11-25T08:00:00', viewCount: 14, status: 'Sent' },
  { id: 'ANN-102', kind: 'driver', type: 'Scheduled', category: 'General Notice', targets: ['Lim Bus Services', 'Sunrise Coaches'], subTargets: [], scheduledAt: '2026-11-18T07:00:00', message: 'Reminder: road closures along Orchard Road this weekend. Plan alternative routes.', updatedAt: '2026-11-16T13:30:00', viewCount: 22, status: 'Sent' },
  { id: 'ANN-103', kind: 'driver', type: 'Immediate', category: 'App Notice', targets: ['Tan Brothers Transport'], subTargets: ['Tan Kok Leong'], message: 'Please update the Driver App to the latest version.', updatedAt: '2026-10-21T10:10:00', viewCount: 2, status: 'Sent' },
]
