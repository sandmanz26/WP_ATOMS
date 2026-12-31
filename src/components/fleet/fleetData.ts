// Epic MOVE-125 — Fleet. Mock data and business rules, shared by the listing,
// the drawer and the details page. Edits live in memory only (lost on reload),
// the same as every other module in this app.
//
// Rows follow the production screenshots the user shared on 21 Dec 2026; phone
// numbers and staff names are made up.

import dayjs from 'dayjs'
import { sampleNow } from '../../sampleDay'
import relativeTime from 'dayjs/plugin/relativeTime'
import { CURRENT_USER } from '../leave/leaveData'
import { completeVehicle } from './sampleData'

dayjs.extend(relativeTime)

export type VehicleStatus = 'Active' | 'Suspended' | 'Deactivated'
export type ApprovalStatus = 'Pending Information' | 'Pending Approval' | 'Approved' | 'Rejected'

export const VEHICLE_STATUSES: VehicleStatus[] = ['Active', 'Suspended', 'Deactivated']
export const APPROVAL_STATUSES: ApprovalStatus[] = ['Pending Information', 'Pending Approval', 'Approved', 'Rejected']

export interface FleetOwner {
  name: string
  phone?: string
  /** The company running ATOMS itself; drives the "Unassigned" highlight (MOVE-607). */
  isTenant?: boolean
}

/** Who did something, when, and (where the ticket asks for one) why. */
export interface StatusRecord {
  on: string
  by: string
  reason?: string
}

export interface VehicleFile {
  name: string
  size: number
  url: string
}

export interface Vehicle {
  id: string
  licensePlate: string
  owners: FleetOwner[]
  passengerCapacity: number
  driver?: { name: string; phone: string }
  remarks?: string
  vehicleStatus: VehicleStatus
  approvalStatus: ApprovalStatus
  chassisNumber?: string
  vehicleType: string
  dieselTagNumber?: string
  dieselTagPin?: string
  busCheck: 'Pending' | 'Completed'
  registrationDate?: string
  purchaseDate?: string
  roadTaxExpiry?: string
  carparkOperator?: string
  carparkNumber?: string
  carparkAddress?: string
  country: 'Indonesia' | 'Singapore' | 'Malaysia'
  cctv: string
  iccid?: string
  gps: string
  safetyBeltCheck: string
  fireExtinguisherExpiry?: string
  firstAidKit: string
  onBoardUnit?: string
  electronicDisplay?: string
  speakerSystem?: string
  /** Own vehicles only (MOVE-667/668/669). */
  certificates?: {
    coeNumber: string
    coeExpiry: string
    vpcNumber: string
    vpcExpiry: string
    permits: { type: string; expiry: string }[]
  }
  specifications?: {
    manufacturingYear?: string
    make?: string
    model?: string
    fuelType?: string
    unladenWeight?: number
    ladenWeight?: number
    height?: number
    batteryModel?: string
  }
  financial?: {
    openMarketValue: number
    quotaPremium: number
    vehicleTax: number
    insuranceProvider: string
    insurancePolicyNumber: string
    insuranceExpiry: string
    insurancePremium: number
    paymentPlan: string
  }
  images?: VehicleFile[]
  documents?: (VehicleFile & { type: string })[]
  /** Trips still assigned; blocks suspend and deactivate (MOVE-602/604). */
  activeTrips?: number
  suspended?: StatusRecord
  deactivated?: StatusRecord
  approved?: StatusRecord
  rejected?: StatusRecord
  lastUpdated: StatusRecord
  created: StatusRecord
}

const GOJEK: FleetOwner = { name: 'Gojek Indonesia', phone: '+65 8000 1234' }
const DIGITAL_TESTER: FleetOwner = { name: 'Digital Tester', phone: '+65 8000 3344' }
const OWN: FleetOwner = { name: 'WP Digimon', phone: '+65 6000 1187', isTenant: true }

export const TENANT = OWN
export const SUBCONTRACTORS: FleetOwner[] = [DIGITAL_TESTER, GOJEK]
export const COUNTRIES: Vehicle['country'][] = ['Singapore', 'Malaysia', 'Indonesia']

const TEST_DRIVER = { name: 'Test Driver', phone: '+65 8000 4321' }
const SAMPLE_DRIVER = { name: 'Sample Driver', phone: '+65 8000 5678' }
const OWN_DRIVER = { name: 'Own Driver', phone: '+65 8000 2468' }

const SUSPENDED_DRIVER = { name: 'Suspended Driver', phone: '+65 8000 9753' }

/** Drivers per fleet owner; the form offers only the selected owners' active drivers (MOVE-665). */
export const DRIVERS: { name: string; phone: string; owner: string; status: VehicleStatus }[] = [
  { ...OWN_DRIVER, owner: OWN.name, status: 'Active' },
  { name: 'Relief Driver', phone: '+65 8000 1357', owner: OWN.name, status: 'Active' },
  { ...TEST_DRIVER, owner: DIGITAL_TESTER.name, status: 'Active' },
  { ...SAMPLE_DRIVER, owner: GOJEK.name, status: 'Active' },
  { ...SUSPENDED_DRIVER, owner: GOJEK.name, status: 'Suspended' },
]

const at = (iso: string): StatusRecord => ({ on: iso, by: CURRENT_USER })
/** Expiry dates are relative to today so the "≤ 30 days" highlights keep their counts. */
const inDays = (n: number) => sampleNow().add(n, 'day').format('YYYY-MM-DD')

const blank = {
  vehicleType: 'Bus',
  busCheck: 'Pending' as const,
  cctv: 'Pending',
  gps: 'Pending',
  safetyBeltCheck: 'Pending',
  firstAidKit: 'Pending',
}
const equipped = {
  vehicleType: 'Bus',
  busCheck: 'Completed' as const,
  cctv: 'Installed',
  gps: 'Installed',
  safetyBeltCheck: 'Completed',
  firstAidKit: 'Available',
  electronicDisplay: 'Present',
  speakerSystem: 'Present',
}

export const FLEET: Vehicle[] = [
  {
    ...blank, id: 'v1', licensePlate: 'QATESTG01', owners: [GOJEK], passengerCapacity: 40,
    vehicleStatus: 'Deactivated', approvalStatus: 'Pending Information', country: 'Indonesia',
    registrationDate: '2026-11-30',
    deactivated: { ...at('2026-12-12T00:28:00'), reason: 'QATEST CH08 step 8' },
    lastUpdated: at('2026-12-12T00:28:00'), created: at('2026-12-11T22:39:00'),
  },
  {
    ...blank, id: 'v2', licensePlate: 'QATESTG02', owners: [GOJEK], passengerCapacity: 30,
    vehicleStatus: 'Active', approvalStatus: 'Pending Information', country: 'Indonesia',
    lastUpdated: at('2026-12-11T22:52:00'), created: at('2026-12-11T22:45:00'),
  },
  {
    ...blank, id: 'v3', licensePlate: 'QATEST02', owners: [DIGITAL_TESTER], passengerCapacity: 10,
    remarks: 'QA edit 6 Dec', vehicleStatus: 'Active', approvalStatus: 'Pending Information', country: 'Singapore',
    fireExtinguisherExpiry: inDays(12),
    lastUpdated: at('2026-12-08T16:10:00'), created: at('2026-12-03T09:20:00'),
  },
  {
    ...blank, id: 'v4', licensePlate: 'QATESTSC2', owners: [DIGITAL_TESTER], passengerCapacity: 12,
    vehicleStatus: 'Active', approvalStatus: 'Pending Information', country: 'Singapore',
    lastUpdated: at('2026-12-07T11:05:00'), created: at('2026-12-06T18:02:00'),
  },
  {
    ...blank, id: 'v5', licensePlate: 'QATESTSC1', owners: [DIGITAL_TESTER], passengerCapacity: 12,
    vehicleStatus: 'Deactivated', approvalStatus: 'Pending Information', country: 'Singapore',
    deactivated: { ...at('2026-12-06T17:48:00'), reason: 'Duplicate record' },
    lastUpdated: at('2026-12-06T17:48:00'), created: at('2026-12-06T17:30:00'),
  },
  {
    ...equipped, id: 'v6', licensePlate: 'QATEST03', owners: [DIGITAL_TESTER], passengerCapacity: 45,
    remarks: 'QA edit remarks only', vehicleStatus: 'Deactivated', approvalStatus: 'Pending Approval', country: 'Singapore',
    deactivated: { ...at('2026-12-04T15:12:00'), reason: 'Vehicle sold' },
    lastUpdated: at('2026-12-04T15:12:00'), created: at('2026-12-03T10:15:00'),
  },
  {
    ...blank, id: 'v7', licensePlate: 'QATEST01', owners: [DIGITAL_TESTER], passengerCapacity: 40,
    remarks: 'QA edit round 2', vehicleStatus: 'Deactivated', approvalStatus: 'Pending Information', country: 'Singapore',
    deactivated: { ...at('2026-12-03T14:40:00'), reason: 'Test record' },
    lastUpdated: at('2026-12-03T14:40:00'), created: at('2026-12-02T09:00:00'),
  },
  {
    ...equipped, id: 'v8', licensePlate: 'PA3959AB', owners: [OWN], passengerCapacity: 99,
    vehicleStatus: 'Active', approvalStatus: 'Rejected', country: 'Singapore', chassisNumber: 'JTFSX23P900123456',
    fireExtinguisherExpiry: inDays(20), roadTaxExpiry: inDays(140),
    rejected: { ...at('2026-10-30T16:25:00'), reason: 'Passenger capacity does not match the log card' },
    lastUpdated: at('2026-10-30T16:25:00'), created: at('2026-10-28T10:00:00'),
  },
  {
    ...equipped, id: 'v9', licensePlate: 'PA3959AA', owners: [OWN], passengerCapacity: 42,
    vehicleStatus: 'Deactivated', approvalStatus: 'Pending Approval', country: 'Singapore', chassisNumber: 'JTFSX23P900123457',
    deactivated: { ...at('2026-10-30T15:50:00'), reason: 'Vehicle scrapped' },
    lastUpdated: at('2026-10-30T15:50:00'), created: at('2026-10-28T09:40:00'),
  },
  {
    ...equipped, id: 'v10', licensePlate: 'PC1024T', owners: [DIGITAL_TESTER, GOJEK], passengerCapacity: 40, driver: TEST_DRIVER,
    vehicleStatus: 'Active', approvalStatus: 'Pending Approval', country: 'Singapore', chassisNumber: 'JTFSX23P900123458',
    roadTaxExpiry: inDays(18), fireExtinguisherExpiry: inDays(25), registrationDate: '2024-03-04', purchaseDate: '2024-02-01',
    dieselTagNumber: 'DT-20418', dieselTagPin: '4821', onBoardUnit: '1204567890', iccid: '8965010000000000001',
    carparkOperator: 'HDB', carparkNumber: 'TM28', carparkAddress: 'Tampines Street 81',
    lastUpdated: at('2026-10-06T12:30:00'), created: at('2026-10-01T09:10:00'),
  },
  {
    ...equipped, id: 'v11', licensePlate: 'PC2207K', owners: [GOJEK], passengerCapacity: 45, driver: SAMPLE_DRIVER,
    vehicleStatus: 'Active', approvalStatus: 'Pending Approval', country: 'Malaysia', chassisNumber: 'JTFSX23P900123459',
    roadTaxExpiry: inDays(210), fireExtinguisherExpiry: inDays(300),
    lastUpdated: at('2026-10-02T10:18:00'), created: at('2026-09-29T14:00:00'),
  },
  {
    ...equipped, id: 'v12', licensePlate: 'PC3310M', owners: [OWN], passengerCapacity: 40, driver: OWN_DRIVER, activeTrips: 2,
    vehicleStatus: 'Active', approvalStatus: 'Approved', country: 'Singapore', chassisNumber: 'JTFSX23P900123460',
    roadTaxExpiry: inDays(160), fireExtinguisherExpiry: inDays(8), approved: at('2026-09-22T11:00:00'),
    registrationDate: '2022-05-18', purchaseDate: '2022-04-01', onBoardUnit: '1204567891',
    carparkOperator: 'Wilson', carparkNumber: 'WL12', carparkAddress: '10 Sample Avenue',
    certificates: {
      coeNumber: '614227', coeExpiry: inDays(1900), vpcNumber: 'VPC-221874', vpcExpiry: inDays(200),
      permits: [{ type: 'Malaysia Vehicle Entry Permit', expiry: inDays(250) }],
    },
    specifications: { manufacturingYear: '2022', make: 'Mercedes-Benz', model: 'eCitaro', fuelType: 'Electric', unladenWeight: 10533, ladenWeight: 10983, height: 3.13, batteryModel: 'NMC3' },
    financial: {
      openMarketValue: 536200, quotaPremium: 62201, vehicleTax: 7000, insuranceProvider: 'Sample Insurance',
      insurancePolicyNumber: '511022198315', insuranceExpiry: inDays(180), insurancePremium: 583.72, paymentPlan: 'Per Year',
    },
    lastUpdated: at('2026-09-22T11:00:00'), created: at('2026-09-18T08:45:00'),
  },
  {
    ...equipped, id: 'v13', licensePlate: 'PC4415R', owners: [DIGITAL_TESTER], passengerCapacity: 23, driver: TEST_DRIVER,
    vehicleStatus: 'Suspended', approvalStatus: 'Approved', country: 'Singapore', chassisNumber: 'JTFSX23P900123461',
    roadTaxExpiry: '2026-09-14', fireExtinguisherExpiry: inDays(120), approved: at('2026-08-14T09:30:00'),
    suspended: { on: '2026-09-15T00:00:00', by: 'System', reason: 'Expired road tax' },
    lastUpdated: { on: '2026-09-15T00:00:00', by: 'System' }, created: at('2026-08-10T13:20:00'),
  },
  {
    ...blank, id: 'v14', licensePlate: 'PC5528D', owners: [OWN], passengerCapacity: 19,
    vehicleStatus: 'Active', approvalStatus: 'Pending Information', country: 'Singapore',
    lastUpdated: at('2026-09-08T17:05:00'), created: at('2026-09-08T16:50:00'),
  },
  {
    ...blank, id: 'v15', licensePlate: 'PC6630H', owners: [GOJEK], passengerCapacity: 30, driver: SUSPENDED_DRIVER,
    vehicleStatus: 'Suspended', approvalStatus: 'Pending Information', country: 'Indonesia',
    fireExtinguisherExpiry: inDays(29),
    suspended: { ...at('2026-08-27T15:00:00'), reason: 'Under investigation' },
    lastUpdated: at('2026-08-27T15:00:00'), created: at('2026-08-20T10:30:00'),
  },
]

FLEET.forEach((v, i) => {
  const drivers = DRIVERS.filter((d) => d.status === 'Active' && v.owners.some((o) => o.name === d.owner))
  const driver = drivers[i % drivers.length]
  completeVehicle(v, i, { name: driver.name, phone: driver.phone })
})

export const fmtDate = (iso: string) => dayjs(iso).format('DD MMM YYYY')
export const fmtDateTime = (iso: string) => dayjs(iso).format('DD MMM YYYY, h:mm a')
export const agoLabel = (iso: string) => {
  // Date-only values (registration date) read as a day count, never "14 hours ago".
  if (dayjs(iso).isSame(sampleNow(), 'day')) return 'Today'
  return dayjs(iso).from(sampleNow())
}

/** MOVE-790 — "Expired" once the date has passed, "Valid" today or later. */
export const isExpired = (iso?: string) => !!iso && dayjs(iso).isBefore(sampleNow(), 'day')
/** MOVE-607/789 — counts dates within 30 days and those already expired. */
export const isExpiring = (iso?: string) => !!iso && dayjs(iso).startOf('day').diff(sampleNow().startOf('day'), 'day') <= 30

/** COE, VPC, permits and insurance: the dates behind the Certificate/Permit highlight (MOVE-607). */
const certificateDates = (v: Pick<Vehicle, 'certificates' | 'financial'>) =>
  [v.certificates?.coeExpiry, v.certificates?.vpcExpiry, ...(v.certificates?.permits.map((p) => p.expiry) ?? []), v.financial?.insuranceExpiry]

/** Labels of every expired field, in the wording MOVE-792 uses ("road tax"). */
export function expiredFields(v: Pick<Vehicle, 'roadTaxExpiry' | 'fireExtinguisherExpiry' | 'certificates' | 'financial'>): string[] {
  return [
    isExpired(v.roadTaxExpiry) && 'road tax',
    isExpired(v.fireExtinguisherExpiry) && 'fire extinguisher',
    certificateDates(v).some(isExpired) && 'certificate/permit',
  ].filter((x): x is string => !!x)
}

export type HighlightKey =
  | 'pending-information' | 'pending-approval' | 'rejected' | 'unassigned' | 'road-tax' | 'certificate' | 'fire-extinguisher'

/** MOVE-607/789 — every highlight leaves deactivated vehicles out. */
const operational = (v: Vehicle) => v.vehicleStatus !== 'Deactivated'

export const HIGHLIGHTS: { key: HighlightKey; label: string; match: (v: Vehicle) => boolean }[] = [
  { key: 'pending-information', label: 'Pending information', match: (v) => operational(v) && v.approvalStatus === 'Pending Information' },
  { key: 'pending-approval', label: 'Pending approval', match: (v) => operational(v) && v.approvalStatus === 'Pending Approval' },
  { key: 'rejected', label: 'Rejected', match: (v) => operational(v) && v.approvalStatus === 'Rejected' },
  // Own vehicles only: a sub-contractor's vehicle without a driver is not a to-do for us.
  { key: 'unassigned', label: 'Unassigned', match: (v) => operational(v) && !v.driver && v.owners.some((o) => o.isTenant) },
  { key: 'road-tax', label: 'Road Tax Expiring ≤ 30 days', match: (v) => operational(v) && isExpiring(v.roadTaxExpiry) },
  { key: 'certificate', label: 'Certificate/Permit Expiring ≤ 30 days', match: (v) => operational(v) && certificateDates(v).some(isExpiring) },
  { key: 'fire-extinguisher', label: 'Fire Extinguisher Expiring ≤ 30 days', match: (v) => operational(v) && isExpiring(v.fireExtinguisherExpiry) },
]

export type VehicleAction = 'approve' | 'reject' | 'suspend' | 'unsuspend' | 'deactivate'

/** MOVE-606 biz req 4 — an action is listed only while its conditions hold. */
export function availableActions(v: Vehicle): VehicleAction[] {
  if (v.vehicleStatus === 'Deactivated') return []
  const out: VehicleAction[] = []
  if (v.approvalStatus === 'Pending Approval') out.push('approve', 'reject')
  if (v.vehicleStatus === 'Active') out.push('suspend')
  // MOVE-603 — no manual unsuspend while any expiry date has passed.
  if (v.vehicleStatus === 'Suspended' && expiredFields(v).length === 0) out.push('unsuspend')
  out.push('deactivate')
  return out
}

export function applyVehicleAction(id: string, action: VehicleAction, reason?: string) {
  const v = FLEET.find((x) => x.id === id)
  if (!v || !availableActions(v).includes(action)) return
  const record: StatusRecord = { on: sampleNow().format('YYYY-MM-DDTHH:mm:ss'), by: CURRENT_USER, reason }
  switch (action) {
    case 'approve': v.approvalStatus = 'Approved'; v.approved = record; break
    case 'reject': v.approvalStatus = 'Rejected'; v.rejected = record; break
    case 'suspend': v.vehicleStatus = 'Suspended'; v.suspended = record; break
    case 'unsuspend': v.vehicleStatus = 'Active'; v.suspended = undefined; break
    case 'deactivate': v.vehicleStatus = 'Deactivated'; v.deactivated = record; break
  }
  v.lastUpdated = { on: record.on, by: record.by }
}

/**
 * MOVE-828 — chassis number and licence plate must be unique among active and
 * suspended vehicles; a deactivated vehicle frees them up.
 */
export const isDuplicate = (field: 'chassisNumber' | 'licensePlate', value: string, ignoreId?: string) =>
  FLEET.some((v) => v.id !== ignoreId && operational(v) && v[field]?.toUpperCase() === value.trim().toUpperCase())

export type VehicleInput = Omit<
  Vehicle,
  'id' | 'vehicleStatus' | 'approvalStatus' | 'suspended' | 'deactivated' | 'approved' | 'rejected' | 'lastUpdated' | 'created'
>

const SYSTEM = 'System'

/** MOVE-792 — the system's own suspension while any expiry date has passed. */
function suspensionFor(input: VehicleInput, on: string): StatusRecord | undefined {
  const reason = expiredFields(input).map((f) => `expired ${f}`).join(', ')
  return reason ? { on, by: SYSTEM, reason: reason[0].toUpperCase() + reason.slice(1) } : undefined
}

/** MOVE-600 / 792 — a new vehicle is Active, or Suspended by the system when an expiry date has passed. */
export function createVehicle(input: VehicleInput, sendForApproval: boolean): Vehicle {
  const on = sampleNow().format('YYYY-MM-DDTHH:mm:ss')
  const autoSuspension = suspensionFor(input, on)
  const vehicle: Vehicle = {
    ...input,
    id: `v${FLEET.length + 1}`,
    vehicleStatus: autoSuspension ? 'Suspended' : 'Active',
    approvalStatus: sendForApproval ? 'Pending Approval' : 'Pending Information',
    suspended: autoSuspension,
    lastUpdated: { on, by: CURRENT_USER },
    created: { on, by: CURRENT_USER },
  }
  FLEET.push(vehicle)
  return vehicle
}

/** MOVE-601 — deactivated vehicles and those awaiting approval are view-only. */
export const canEdit = (v: Vehicle) => operational(v) && v.approvalStatus !== 'Pending Approval'

/**
 * MOVE-601 / 603 / 792 — saving keeps the approval status unless sent for
 * approval. A passed expiry date suspends an active vehicle; correcting it
 * lifts only a suspension the system made, never a manual one.
 */
export function updateVehicle(vehicle: Vehicle, input: VehicleInput, sendForApproval: boolean) {
  const on = sampleNow().format('YYYY-MM-DDTHH:mm:ss')
  Object.assign(vehicle, input)
  const manual = vehicle.vehicleStatus === 'Suspended' && vehicle.suspended?.by !== SYSTEM
  if (!manual) {
    const autoSuspension = suspensionFor(input, on)
    // Keep the original suspension date when the reason has not changed.
    if (autoSuspension?.reason !== vehicle.suspended?.reason) vehicle.suspended = autoSuspension
    vehicle.vehicleStatus = autoSuspension ? 'Suspended' : 'Active'
  }
  if (sendForApproval) vehicle.approvalStatus = 'Pending Approval'
  vehicle.lastUpdated = { on, by: CURRENT_USER }
}
