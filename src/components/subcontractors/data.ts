// Mock data for Sub-contractor Drivers (SCD) and Sub-contractor Fleet (SCF), rebuilt from the
// production screenshots docs/screens/SCD-*.png and SCF-*.png. Rows, names and values are the
// ones visible there; rows below the fold are made up so the highlights add up.

import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

/** Mock clocks: the day each set of screenshots was taken, so "5 days ago" reads as in production. */
export const DRIVER_NOW = '2026-12-07T23:10:00'
export const FLEET_NOW = '2026-12-08T10:00:00'

export const fmtDate = (iso?: string) => (iso ? dayjs(iso).format('DD MMM YYYY') : '-')
export const fmtDateTime = (iso: string) => dayjs(iso).format('DD MMM YYYY, hh:mm A')
export const ago = (iso: string, now: string) => dayjs(iso).from(dayjs(now))

export type DriverStatus = 'Active' | 'Suspended' | 'Deactivated'
export type VehicleStatus = DriverStatus
export type ApprovalStatus = 'Pending Information' | 'Pending Approval' | 'Approved' | 'Rejected'
export const DRIVER_STATUSES: DriverStatus[] = ['Active', 'Suspended', 'Deactivated']
export const APPROVAL_STATUSES: ApprovalStatus[] = ['Pending Information', 'Pending Approval', 'Approved', 'Rejected']

export interface Owner { name: string; phone?: string }
export const OWNERS: Owner[] = [
  { name: 'PWLLL' },
  { name: 'Digital Tester' },
  { name: 'XY' },
  { name: 'Dolphin Transport Pte Ltd' },
  { name: 'Tomato Zip' },
  { name: 'Kaya Travel' },
  { name: 'Kyz Corp' },
  { name: 'Gojek Indonesia', phone: '+65 80001234' },
  { name: 'S & G Transportation Services', phone: '+65 90005211' },
  { name: 'WP Digimon', phone: '+65 60001187' },
]
export const ownerPhone = (name: string) => OWNERS.find((o) => o.name === name)?.phone

export const LICENCE_CLASSES = ['3', '3A', '3C', '3CA', '4', '4A', '5', 'Pending information']
export const VOCATIONAL_TYPES = [
  'Not applicable',
  'Bus Driver Vocational Licence (BDVL)',
  'Bus Attendant Vocational Licence (BAVL)',
  'Taxi Driver Vocational Licence (TDVL)',
  'Private Hire Car Driver Vocational Licence (PDVL)',
]
export const PERMIT_TYPES = ['Malaysia Driving Permit', 'Airport Pass', 'Port Pass', 'Others']

export type HistoryColor = 'green' | 'blue' | 'red' | 'orange'
export interface HistoryEntry { on: string; by: string; title: string; from?: string; to?: string; color: HistoryColor }

export interface Licence { type: string; expiry?: string }

export interface Driver {
  id: string
  givenName: string
  familyName: string
  mobile: string
  owners: string[]
  vehicles: string[]
  remarks?: string
  status: DriverStatus
  approval: ApprovalStatus
  lastUpdated: string
  licenceClass: string[]
  licenceNumber?: string
  dob?: string
  phoneDetails?: string
  trafficOffence?: string
  vocational: Licence[]
  permits: Licence[]
  createdOn: string
  createdBy: string
  updatedBy: string
  history: HistoryEntry[]
}

export const driverName = (d: Pick<Driver, 'givenName' | 'familyName'>) => `${d.givenName} ${d.familyName}`.trim()

/** The change history production shows for every driver (sample entries, SCD-20). */
const SAMPLE_HISTORY: HistoryEntry[] = [
  { on: '2023-06-01T07:00', by: 'John Smith', title: 'Create Driver Record', from: '-', to: 'Driver Record-0', color: 'green' },
  { on: '2023-06-01T15:00', by: 'Sarah Johnson', title: 'Updated Phone Number', from: 'Previous Phone Number value 1', to: 'New Phone Number value 1', color: 'blue' },
  { on: '2023-06-01T23:00', by: 'Mike Brown', title: 'Submit for approval License Status', from: 'Previous License Status value 2', to: 'New License Status value 2', color: 'blue' },
  { on: '2023-06-02T07:00', by: 'Lisa Wong', title: 'Approve License Application', color: 'green' },
  { on: '2023-06-02T15:00', by: 'David Chen', title: 'Reject Insurance Document', color: 'red' },
  { on: '2023-06-02T23:00', by: 'Emily Taylor', title: 'Suspend Driver Account', color: 'orange' },
  { on: '2023-06-03T07:00', by: 'Robert Wilson', title: 'Unsuspend Vehicle Record', color: 'green' },
  { on: '2023-06-03T15:00', by: 'Jennifer Lee', title: 'Deactivate Email Address', color: 'red' },
  { on: '2023-06-03T23:00', by: 'Thomas Anderson', title: 'Create Home Address', from: '-', to: 'Home Address-8', color: 'green' },
  { on: '2023-06-04T07:00', by: 'Maria Garcia', title: 'Updated Emergency Contact', from: 'Previous Emergency Contact value 9', to: 'New Emergency Contact value 9', color: 'blue' },
]

let seq = 0
function driver(p: Partial<Driver> & Pick<Driver, 'givenName' | 'familyName' | 'mobile' | 'owners' | 'status' | 'approval' | 'lastUpdated'>): Driver {
  seq += 1
  return {
    id: `scd-${seq}`,
    vehicles: [],
    licenceClass: ['3A'],
    vocational: [{ type: 'Not applicable' }],
    permits: [],
    createdOn: p.lastUpdated,
    createdBy: 'Daniel Roy',
    updatedBy: 'Daniel Roy',
    history: SAMPLE_HISTORY,
    ...p,
  }
}

/** Vocational licence expiring within 30 days of the mock clock (the 4th highlight). */
const soon = (days: number) => dayjs(DRIVER_NOW).add(days, 'day').format('YYYY-MM-DD')

export function seedDrivers(): Driver[] {
  seq = 0
  return [
    driver({ givenName: 'Test', familyName: 'Driver', mobile: '90001234', owners: ['Digital Tester'], vehicles: ['PA777A', 'UV123444HK'], status: 'Active', approval: 'Approved', lastUpdated: '2026-12-02T10:20', licenceNumber: 'S1234567A', vocational: [{ type: 'Bus Driver Vocational Licence (BDVL)', expiry: soon(12) }] }),
    driver({ givenName: 'Aung', familyName: 'Htet', mobile: '90005679', owners: ['S & G Transportation Services', 'XY'], status: 'Active', approval: 'Pending Information', lastUpdated: '2026-11-20T09:00' }),
    driver({ givenName: 'Tom', familyName: 'Lim', mobile: '80003456', owners: ['S & G Transportation Services'], vehicles: ['PA001W'], status: 'Active', approval: 'Pending Information', lastUpdated: '2026-11-09T14:00', vocational: [{ type: 'Bus Driver Vocational Licence (BDVL)', expiry: soon(20) }] }),
    driver({ givenName: 'Driver Roy', familyName: 'Roy', mobile: '80009999', owners: ['Gojek Indonesia'], status: 'Active', approval: 'Approved', lastUpdated: '2026-10-06T11:00' }),
    driver({ givenName: 'XY', familyName: 'Lim', mobile: '90003921', owners: ['XY'], status: 'Active', approval: 'Pending Information', lastUpdated: '2026-09-22T08:00' }),
    driver({ givenName: 'Aung Min', familyName: 'Htet', mobile: '90005678', owners: ['XY'], status: 'Deactivated', approval: 'Pending Information', lastUpdated: '2026-07-21T10:00' }),
    driver({ givenName: 'Jason', familyName: 'Low', mobile: '80002233', owners: ['S & G Transportation Services'], status: 'Deactivated', approval: 'Approved', lastUpdated: '2026-07-21T09:00' }),
    driver({ givenName: 'Marcus', familyName: 'Lee', mobile: '90007364', owners: ['Dolphin Transport Pte Ltd'], status: 'Active', approval: 'Pending Information', lastUpdated: '2026-07-02T09:00', vocational: [{ type: 'Bus Driver Vocational Licence (BDVL)', expiry: soon(5) }] }),
    driver({ givenName: 'Ryan', familyName: 'Tan', mobile: '80006451', owners: ['Tomato Zip'], status: 'Suspended', approval: 'Pending Information', lastUpdated: '2026-06-18T09:00' }),
    driver({ givenName: 'Ahmad', familyName: 'Rahman', mobile: '90004512', owners: ['Kyz Corp'], status: 'Active', approval: 'Pending Information', lastUpdated: '2026-06-03T09:00', vocational: [{ type: 'Bus Attendant Vocational Licence (BAVL)', expiry: soon(28) }] }),
    driver({ givenName: 'Wei Ming', familyName: 'Chen', mobile: '90001276', owners: ['PWLLL'], status: 'Active', approval: 'Pending Information', lastUpdated: '2026-05-14T09:00' }),
    driver({ givenName: 'Ilene', familyName: 'Hanson', mobile: '80004455', owners: ['Kaya Travel'], status: 'Active', approval: 'Approved', lastUpdated: '2026-04-30T09:00' }),
    driver({ givenName: 'Lorrie', familyName: 'Farley', mobile: '80009876', owners: ['Kaya Travel'], status: 'Active', approval: 'Approved', lastUpdated: '2026-04-21T09:00' }),
    driver({ givenName: 'Buck', familyName: 'Contreras', mobile: '80000012', owners: ['Kaya Travel'], status: 'Active', approval: 'Approved', lastUpdated: '2026-04-11T09:00' }),
  ]
}

/** The driver the production screenshots create (SCD-08 onwards). */
export function qaDriver(status: DriverStatus = 'Active'): Driver {
  return {
    id: 'scd-qatest',
    givenName: 'QATEST',
    familyName: 'Driver1',
    mobile: '90000121',
    owners: ['Digital Tester'],
    vehicles: [],
    status,
    approval: 'Pending Information',
    lastUpdated: DRIVER_NOW,
    licenceClass: ['3A'],
    licenceNumber: 'QA0000121',
    vocational: [{ type: 'Not applicable' }],
    permits: [],
    createdOn: DRIVER_NOW,
    createdBy: 'Daniel Roy',
    updatedBy: 'Daniel Roy',
    history: SAMPLE_HISTORY,
  }
}

const vocationalSoon = (d: Driver) =>
  d.vocational.some((v) => v.expiry && !dayjs(v.expiry).isBefore(dayjs(DRIVER_NOW), 'day') && dayjs(v.expiry).diff(dayjs(DRIVER_NOW), 'day') <= 30)

export const DRIVER_HIGHLIGHTS: { key: string; label: string; match: (d: Driver) => boolean }[] = [
  { key: 'info', label: 'Pending information', match: (d) => d.approval === 'Pending Information' },
  { key: 'approval', label: 'Pending approval', match: (d) => d.approval === 'Pending Approval' },
  { key: 'rejected', label: 'Rejected', match: (d) => d.approval === 'Rejected' },
  { key: 'vocational', label: 'Vocational Licence expiring in ≤ 30 days', match: vocationalSoon },
]

/* ------------------------------------------------------------------ fleet */

export interface Vehicle {
  id: string
  licensePlate: string
  owners: string[]
  passengerCapacity: number
  driver?: string
  remarks?: string
  status: VehicleStatus
  approval: ApprovalStatus
  lastUpdated: string
  vehicleType: string
  country: 'Singapore' | 'Malaysia'
  chassisNumber?: string
  dieselTagNumber?: string
  dieselTagPin?: string
  busCheck: boolean
  registrationDate?: string
  purchaseDate?: string
  roadTaxExpiry?: string
  fireExpiry?: string
  permitExpiry?: string
  carparkOperator?: string
  carparkNumber?: string
  carparkAddress?: string
  cctv?: boolean
  gps?: boolean
  unassigned?: boolean
  createdOn: string
  createdBy: string
  updatedBy: string
  history: HistoryEntry[]
}

const fleetSoon = (days: number) => dayjs(FLEET_NOW).add(days, 'day').format('YYYY-MM-DD')

/** QATESTSC1's own history (SCF-10). */
const QATESTSC1_HISTORY: HistoryEntry[] = [
  { on: '2026-12-06T23:14', by: 'Roy Daniel', title: 'Updated Fleet', color: 'orange' },
  { on: '2026-12-06T23:14', by: 'Roy Daniel', title: 'Updated Vehicle Status', from: 'Active', to: 'Deactivated', color: 'orange' },
  { on: '2026-12-06T23:13', by: 'Roy Daniel', title: 'Updated Fleet', color: 'orange' },
  { on: '2026-12-06T23:13', by: 'Roy Daniel', title: 'Updated Vehicle Status', from: 'Active', to: 'Suspended', color: 'orange' },
  { on: '2026-12-06T23:12', by: 'Roy Daniel', title: 'Updated Fleet', color: 'orange' },
  { on: '2026-12-06T23:12', by: 'Roy Daniel', title: 'Updated Vehicle Status', from: 'Active', to: 'Suspended', color: 'orange' },
  { on: '2026-12-06T23:11', by: 'Roy Daniel', title: 'Create Fleet', color: 'green' },
]

let vseq = 0
function vehicle(p: Partial<Vehicle> & Pick<Vehicle, 'licensePlate' | 'owners' | 'passengerCapacity' | 'status' | 'approval' | 'lastUpdated'>): Vehicle {
  vseq += 1
  return {
    id: `scf-${vseq}`,
    vehicleType: 'Bus',
    country: 'Singapore',
    busCheck: false,
    createdOn: p.lastUpdated,
    createdBy: 'Roy Daniel',
    updatedBy: 'Roy Daniel',
    history: [{ on: p.lastUpdated, by: 'Roy Daniel', title: 'Create Fleet', color: 'green' }],
    ...p,
  }
}

export function seedVehicles(): Vehicle[] {
  vseq = 0
  return [
    vehicle({ licensePlate: 'QATEST02', owners: ['Digital Tester'], passengerCapacity: 10, remarks: 'QA edit 6 Dec', status: 'Active', approval: 'Pending Information', lastUpdated: '2026-12-06T23:30', registrationDate: '2026-12-06', fireExpiry: fleetSoon(10), unassigned: true }),
    vehicle({ licensePlate: 'QATESTSC1', owners: ['Digital Tester'], passengerCapacity: 12, status: 'Deactivated', approval: 'Pending Information', lastUpdated: '2026-12-06T23:14', registrationDate: '2026-12-06', history: QATESTSC1_HISTORY }),
    vehicle({ licensePlate: 'QATEST03', owners: ['Digital Tester'], passengerCapacity: 45, remarks: 'QA edit remarks only', status: 'Deactivated', approval: 'Pending Approval', lastUpdated: '2026-12-05T18:00', registrationDate: '2026-12-01' }),
    vehicle({ licensePlate: 'QATEST01', owners: ['Digital Tester'], passengerCapacity: 40, remarks: 'QA edit round 2', status: 'Deactivated', approval: 'Pending Information', lastUpdated: '2026-12-04T18:00', registrationDate: '2026-11-28' }),
    vehicle({ licensePlate: 'PA3959AB', owners: ['WP Digimon'], passengerCapacity: 99, status: 'Active', approval: 'Rejected', lastUpdated: '2026-11-30T10:00', registrationDate: '2025-03-14', roadTaxExpiry: fleetSoon(18), fireExpiry: fleetSoon(22), unassigned: true }),
    vehicle({ licensePlate: 'PA3959AA', owners: ['WP Digimon'], passengerCapacity: 42, status: 'Deactivated', approval: 'Pending Approval', lastUpdated: '2026-11-29T10:00', registrationDate: '2025-03-14' }),
    vehicle({ licensePlate: 'UV123444HK', owners: ['Digital Tester', 'Gojek Indonesia'], passengerCapacity: 13, driver: 'Test Driver', status: 'Active', approval: 'Approved', lastUpdated: '2026-11-20T10:00', registrationDate: '2024-08-01', roadTaxExpiry: fleetSoon(25), fireExpiry: fleetSoon(3), busCheck: true, cctv: true, gps: true }),
    vehicle({ licensePlate: 'PA777A', owners: ['Digital Tester'], passengerCapacity: 23, driver: 'Test Driver', status: 'Active', approval: 'Approved', lastUpdated: '2026-11-12T10:00', registrationDate: '2024-02-10', fireExpiry: fleetSoon(29), busCheck: true, cctv: true, gps: false }),
    vehicle({ licensePlate: 'PA001W', owners: ['S & G Transportation Services'], passengerCapacity: 40, driver: 'Tom Lim', status: 'Active', approval: 'Approved', lastUpdated: '2026-10-30T10:00', registrationDate: '2023-05-21', busCheck: true, cctv: false, gps: true }),
  ]
}

const within30 = (iso?: string) => !!iso && !dayjs(iso).isBefore(dayjs(FLEET_NOW), 'day') && dayjs(iso).diff(dayjs(FLEET_NOW), 'day') <= 30

export const FLEET_HIGHLIGHTS: { key: string; label: string; match: (v: Vehicle) => boolean }[] = [
  { key: 'info', label: 'Pending information', match: (v) => v.approval === 'Pending Information' },
  { key: 'approval', label: 'Pending approval', match: (v) => v.approval === 'Pending Approval' },
  { key: 'rejected', label: 'Rejected', match: (v) => v.approval === 'Rejected' },
  { key: 'unassigned', label: 'Unassigned', match: (v) => !!v.unassigned },
  { key: 'roadtax', label: 'Road Tax Expiring ≤ 30 days', match: (v) => within30(v.roadTaxExpiry) },
  { key: 'permit', label: 'Certificate/Permit Expiring ≤ 30 days', match: (v) => within30(v.permitExpiry) },
  { key: 'fire', label: 'Fire Extinguisher Expiring ≤ 30 days', match: (v) => within30(v.fireExpiry) },
]

export const VEHICLE_TYPES = ['Bus', 'Mini Bus', 'Coach', 'Van', 'Car']
