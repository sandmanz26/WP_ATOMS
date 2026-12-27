// Inspection module mock data (Operations > Inspection), rebuilt from production screenshots INS-01..15.
// Listing order is kept as production shows it (NOT sorted by date: production bug, see INSPECTION_CODE.md).

import dayjs from 'dayjs'

export const NOW = '2026-12-22T10:00:00'
export const CURRENT_USER = 'Daniel Roy'

export type Progress = 'Not Started' | 'In Progress' | 'Completed'
export const INSPECTION_STATUSES = ['Scheduled', 'Ongoing', 'Pending Review', 'Reviewed'] as const
export type InspectionStatus = (typeof INSPECTION_STATUSES)[number]
export type YesNo = 'Yes' | 'No'
export type Validity = 'Valid' | 'Expired' | 'N/A'

export interface Checklist {
  arrivalTime?: string // HH:mm
  departureTime?: string
  paxBoarded?: string
  logoMatch?: YesNo
  logo?: string // file name
  licensePlateMatch?: YesNo
  driverMatch?: YesNo
  busCapacityMatch?: YesNo
  odometer?: string
  seatBelt?: YesNo
  cleaningTools?: YesNo
  breakdownTriangle?: YesNo
  firstAidKit?: Validity
  fireExtinguisher?: Validity
  driverAttire?: YesNo
  aircon?: string
  seats?: string
  curtains?: string
  cleanliness?: string
  busExterior?: string
  overallCondition?: string
  photos?: string
  additionalRemarks?: string
}

export interface Schedule {
  id: string
  customer: string // customer code
  routeType: string
  routeCode: string
  fleetOwner?: string
  vehicle?: string
  driver?: string
  startTime: string // HH:mm
  busLabel: string
  firstPoint: string // short label (table)
  firstPointFull: string
  lastPoint: string
  lastPointFull: string
}

export interface LinkedSchedule extends Schedule {
  progress: Progress
  checklist: Checklist
}

export interface Stamp { on: string; by: string }

export interface Inspection {
  id: string
  date: string // YYYY-MM-DD
  time: string // HH:mm
  customer: string // customer code
  inspector: string
  remarks: string
  status: InspectionStatus
  schedules: LinkedSchedule[]
  created: Stamp
  updated: Stamp
}

export const INSPECTORS = ['Xing Yun Lee', 'Lau Cheryl']

/** Customer Code dropdown order as INS-05; the listing shows the customer name (production shows names in "Customer Code"). */
export const CUSTOMERS: { code: string; name: string }[] = [
  { code: 'OB', name: 'OB' },
  { code: 'QATEST01', name: 'Testing Customer 01' },
  { code: 'AHB', name: 'AHB' },
  { code: 'TB', name: 'TB' },
  { code: 'CQ009', name: 'CQ009' },
  { code: 'Progress check 2', name: 'Progress check 2' },
  { code: 'Progress check', name: 'Progress check' },
  { code: 'WPD', name: 'Westpointdigital' },
]
export const customerName = (code: string) => CUSTOMERS.find((c) => c.code === code)?.name ?? code

/** Fleet Owner dropdown (INS-06): in-house first, then the "Sub Contractor" group with an Active tag. */
export const INHOUSE_FLEET = ['WP Digimon']
export const SUBCON_FLEET = ['PWLLL', 'Digital Tester', 'XY', 'Dolphin Transport Pte Ltd', 'Tomato Zip', 'Kaya Travel']

export const VALIDITY: Validity[] = ['Valid', 'Expired', 'N/A']
export const YES_NO: YesNo[] = ['Yes', 'No']
export const CONDITION = ['Good', 'Average', 'Poor']
export const OVERALL = ['Excellent', 'Good', 'Fair', 'Poor']

const MEIJI = { firstPoint: 'Bef Meiji Seika', firstPointFull: '(Bus Stop) Bef Meiji Seika , Bef Meiji Seika, Singapore' }
const BENCOOLEN = { lastPoint: 'Bencoolen Stn Exit B', lastPointFull: '(Bus Stop) Bencoolen Stn Exit B , Bras Basah Rd' }
const TOA_PAYOH = { firstPoint: 'Toa Payoh Int', firstPointFull: '(Bus Interchange) Toa Payoh Int , Lor 4 Toa Payoh, Singapore' }
const NOVENA = { lastPoint: 'Novena Stn Exit A', lastPointFull: '(Bus Stop) Novena Stn Exit A , Thomson Rd' }

/** Every active schedule the Create form can link (Filter Schedule). */
export const SCHEDULES: Schedule[] = [
  { id: 'S1', customer: 'WPD', routeType: 'Office Out', routeCode: 'A&A East', startTime: '12:20', busLabel: 'A&A East', ...MEIJI, ...BENCOOLEN },
  { id: 'S2', customer: 'WPD', routeType: 'Office In', routeCode: 'A&A East', fleetOwner: 'WP Digimon', vehicle: 'SG1234A', driver: 'Tan Ah Kow', startTime: '07:30', busLabel: 'A&A East AM', firstPoint: 'Bencoolen Stn Exit B', firstPointFull: BENCOOLEN.lastPointFull, lastPoint: 'Bef Meiji Seika', lastPointFull: MEIJI.firstPointFull },
  { id: 'S3', customer: 'QATEST01', routeType: 'Office In', routeCode: 'A&A Toa Payoh', fleetOwner: 'Dolphin Transport Pte Ltd', vehicle: 'PC2231K', driver: 'Lim Boon Huat', startTime: '08:00', busLabel: 'A&A Toa Payoh', ...TOA_PAYOH, ...NOVENA },
  { id: 'S4', customer: 'QATEST01', routeType: 'Office Out', routeCode: 'A&A Toa Payoh 2', fleetOwner: 'Kaya Travel', vehicle: 'PD7781M', driver: 'Muthu Raj', startTime: '18:10', busLabel: 'A&A Toa Payoh PM', firstPoint: NOVENA.lastPoint, firstPointFull: NOVENA.lastPointFull, lastPoint: TOA_PAYOH.firstPoint, lastPointFull: TOA_PAYOH.firstPointFull },
  { id: 'S5', customer: 'OB', routeType: 'Office In', routeCode: 'OB West', fleetOwner: 'PWLLL', vehicle: 'PA5512C', driver: 'Ong Wei Ming', startTime: '07:45', busLabel: 'OB West', ...TOA_PAYOH, ...NOVENA },
]

const EMPTY: Checklist = {}
const DONE: Checklist = {
  arrivalTime: '11:34', departureTime: '11:34', logoMatch: 'Yes', licensePlateMatch: 'Yes', driverMatch: 'Yes', busCapacityMatch: 'Yes',
  odometer: '10', seatBelt: 'Yes', cleaningTools: 'No', breakdownTriangle: 'No', firstAidKit: 'Valid', fireExtinguisher: 'Valid', overallCondition: 'Excellent',
}
const link = (id: string, progress: Progress = 'Not Started', checklist: Checklist = EMPTY): LinkedSchedule => ({ ...SCHEDULES.find((s) => s.id === id)!, progress, checklist })

const st = (on: string, by = 'Tan Diana'): Stamp => ({ on, by })

/** Production row order (INS-01), not by date. */
export function inspectionSeed(): Inspection[] {
  return [
    { id: 'INS-0012', date: '2026-04-17', time: '12:55', customer: 'QATEST01', inspector: 'Lau Cheryl', remarks: '', status: 'Scheduled', schedules: [link('S3'), link('S4')], created: st('2026-04-10T09:12:00'), updated: st('2026-04-10T09:12:00') },
    { id: 'INS-0015', date: '2026-05-21', time: '10:51', customer: 'WPD', inspector: 'Lau Cheryl', remarks: 'cindy tests', status: 'Scheduled', schedules: [link('S1')], created: st('2026-05-18T14:02:00', 'Lau Cheryl'), updated: st('2026-05-18T14:02:00', 'Lau Cheryl') },
    { id: 'INS-0021', date: '2026-06-30', time: '03:32', customer: 'WPD', inspector: 'Xing Yun Lee', remarks: '', status: 'Pending Review', schedules: [link('S1', 'Completed', DONE)], created: st('2026-06-29T10:33:00'), updated: st('2026-06-29T10:35:00') },
    { id: 'INS-0020', date: '2026-06-29', time: '09:00', customer: 'WPD', inspector: 'Xing Yun Lee', remarks: '', status: 'Scheduled', schedules: [], created: st('2026-06-28T16:40:00'), updated: st('2026-06-28T16:40:00') },
    { id: 'INS-0019', date: '2026-06-27', time: '14:57', customer: 'QATEST01', inspector: 'Lau Cheryl', remarks: '', status: 'Ongoing', schedules: [link('S3', 'In Progress', { arrivalTime: '14:50', departureTime: '15:02', logoMatch: 'Yes', fireExtinguisher: 'Expired' })], created: st('2026-06-26T11:20:00'), updated: st('2026-06-27T15:02:00', 'Lau Cheryl') },
    { id: 'INS-0016', date: '2026-05-18', time: '20:41', customer: 'WPD', inspector: 'Lau Cheryl', remarks: 'Test double creation', status: 'Scheduled', schedules: [link('S1')], created: st('2026-05-18T20:30:00', 'Lau Cheryl'), updated: st('2026-05-18T20:30:00', 'Lau Cheryl') },
    { id: 'INS-0017', date: '2026-05-18', time: '20:41', customer: 'WPD', inspector: 'Lau Cheryl', remarks: 'Test double creation', status: 'Scheduled', schedules: [link('S1')], created: st('2026-05-18T20:31:00', 'Lau Cheryl'), updated: st('2026-05-18T20:31:00', 'Lau Cheryl') },
    { id: 'INS-0018', date: '2026-06-02', time: '07:15', customer: 'OB', inspector: 'Xing Yun Lee', remarks: '', status: 'Ongoing', schedules: [link('S5', 'In Progress', { arrivalTime: '07:40', logoMatch: 'Yes', fireExtinguisher: 'N/A' })], created: st('2026-05-30T09:00:00'), updated: st('2026-06-02T07:50:00', 'Xing Yun Lee') },
    { id: 'INS-0022', date: '2026-07-06', time: '08:00', customer: 'WPD', inspector: 'Xing Yun Lee', remarks: '', status: 'Scheduled', schedules: [link('S2')], created: st('2026-07-01T10:00:00'), updated: st('2026-07-01T10:00:00') },
    { id: 'INS-0014', date: '2026-05-04', time: '09:30', customer: 'OB', inspector: 'Lau Cheryl', remarks: '', status: 'Scheduled', schedules: [link('S5')], created: st('2026-04-28T13:15:00'), updated: st('2026-04-28T13:15:00') },
  ]
}

export const fmtDate = (iso?: string) => (iso ? dayjs(iso).format('D MMM YYYY') : '-')
/** Listing: "03:32 AM" (zero-padded). */
export const fmtTimePad = (hm?: string) => (hm ? dayjs(`2000-01-01T${hm}`).format('hh:mm A') : '-')
/** Details / checklist: "3:32 AM", "12:20 PM", "11:34 AM". */
export const fmtTime = (hm?: string) => (hm ? dayjs(`2000-01-01T${hm}`).format('h:mm A') : '-')
export const fmtStamp = (iso: string) => dayjs(iso).format('D MMM YYYY, hh:mm a')
export function ago(iso: string) {
  const m = dayjs(NOW).diff(dayjs(iso), 'month')
  if (m >= 1) return `${m} month${m > 1 ? 's' : ''} ago`
  const d = dayjs(NOW).diff(dayjs(iso), 'day')
  if (d >= 1) return `${d} day${d > 1 ? 's' : ''} ago`
  return 'a few minutes ago'
}
export const nowIso = () => dayjs().format('YYYY-MM-DDTHH:mm:ss')
export const uniq = (xs: (string | undefined)[]) => [...new Set(xs.filter((x): x is string => !!x))]

const badFire = (s: LinkedSchedule) => s.checklist.fireExtinguisher === 'Expired' || s.checklist.fireExtinguisher === 'N/A'
const highOdometer = (s: LinkedSchedule) => Number(s.checklist.odometer) >= 80000
const perSchedule = (hit: (s: LinkedSchedule) => boolean) => ({
  match: (i: Inspection) => i.schedules.some(hit), count: (list: Inspection[]) => list.flatMap((i) => i.schedules).filter(hit).length,
})
const perStatus = (status: InspectionStatus) => ({
  match: (i: Inspection) => i.status === status, count: (list: Inspection[]) => list.filter((i) => i.status === status).length,
})
/** Stat cards (INS-01). The first two count inspections, the last two count schedules; a click lists the inspections behind the number. */
export const HIGHLIGHTS: { key: string; label: string; match: (i: Inspection) => boolean; count: (list: Inspection[]) => number }[] = [
  { key: 'scheduled', label: 'Scheduled Inspection', ...perStatus('Scheduled') },
  { key: 'ongoing', label: 'Ongoing Inspection', ...perStatus('Ongoing') },
  { key: 'odometer', label: 'Odometer ≥ 80,000 KM', ...perSchedule(highOdometer) },
  { key: 'fire', label: 'Expired/NA Fire Extinguisher', ...perSchedule(badFire) },
]
