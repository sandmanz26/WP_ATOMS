// Driver App Accounts mock data, taken from production screenshots DAA-03…DAA-05
// (docs/screens). "Now" is fixed at 08 Dec 2026 so the relative times match production.

import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

export const NOW = '2026-12-08T15:30:00'
/** The signed-in company; Account Type "Own" accounts belong to it (DAA-06 Fleet Owner). */
export const OWN_FLEET_OWNER = 'WP Digimon'
/** Filter preapplied on open in production (APM-04 / DAA-01). */
export const DEFAULT_FLEET_OWNER_FILTER = [OWN_FLEET_OWNER]

export type AccountType = 'Own' | 'Sub-contractor'
export type AccountStatus = 'Active' | 'Deactivated'

export interface Stamp { on: string; by: string }

export interface DriverAppAccount {
  id: string
  driver: string
  fleetOwners: string[]
  accountType: AccountType
  phone: string // 8 digits; shown as "+65 90000121"
  status: AccountStatus
  lastOnline?: string
  updated: Stamp
  created: Stamp
  deactivated?: Stamp & { reason: string }
}

const S = (on: string, by = 'System'): Stamp => ({ on, by })

export const INITIAL_ACCOUNTS: DriverAppAccount[] = [
  {
    id: 'daa-01', driver: 'QATEST Driver1', fleetOwners: ['Digital Tester'], accountType: 'Sub-contractor', phone: '90000121',
    status: 'Deactivated', updated: S('2026-12-07T15:06:00'), created: S('2026-12-07T15:03:00'),
    deactivated: { on: '2026-12-07T15:06:00', by: 'System', reason: 'QATEST account clean-up' },
  },
  {
    id: 'daa-02', driver: 'Driver Roy Roy', fleetOwners: ['Gojek Indonesia'], accountType: 'Sub-contractor', phone: '80009999',
    status: 'Active', updated: S('2026-10-06T11:20:00', 'Daniel Roy'), created: S('2026-10-06T11:18:00', 'Daniel Roy'),
  },
  {
    id: 'daa-03', driver: 'Tom Lim', fleetOwners: ['S & G Transportation Services'], accountType: 'Sub-contractor', phone: '80003456',
    status: 'Active', lastOnline: '2026-11-09T10:33:00', updated: S('2026-09-30T16:43:00', 'Lau Cheryl'), created: S('2026-07-22T12:05:00'),
  },
  {
    id: 'daa-04', driver: 'Test Driver', fleetOwners: ['Digital Tester'], accountType: 'Sub-contractor', phone: '90001234',
    status: 'Active', lastOnline: '2026-12-02T10:12:00', updated: S('2026-09-23T09:41:00', 'Daniel Roy'), created: S('2026-09-23T09:40:00', 'Daniel Roy'),
  },
  {
    id: 'daa-05', driver: 'XY Lim', fleetOwners: ['XY'], accountType: 'Sub-contractor', phone: '90003921',
    status: 'Active', lastOnline: '2026-09-22T08:15:00', updated: S('2026-09-21T17:02:00', 'Lau Cheryl'), created: S('2026-09-21T17:00:00', 'Lau Cheryl'),
  },
  {
    id: 'daa-06', driver: 'Aung Htet', fleetOwners: ['S & G Transportation Services', 'XY'], accountType: 'Sub-contractor', phone: '90005679',
    status: 'Active', lastOnline: '2026-11-20T02:15:00', updated: S('2026-07-22T12:10:00'), created: S('2026-07-21T14:22:00'),
  },
  {
    id: 'daa-07', driver: 'Aung Min Htet', fleetOwners: ['XY'], accountType: 'Sub-contractor', phone: '90005678',
    status: 'Deactivated', lastOnline: '2026-07-21T14:05:00', updated: S('2026-07-21T14:30:00'), created: S('2026-07-21T14:01:00'),
    deactivated: { on: '2026-07-21T14:30:00', by: 'System', reason: 'Duplicate account' },
  },
  {
    id: 'daa-08', driver: 'Jason Low', fleetOwners: ['S & G Transportation Services'], accountType: 'Sub-contractor', phone: '80002233',
    status: 'Deactivated', lastOnline: '2026-07-21T13:40:00', updated: S('2026-07-21T14:28:00'), created: S('2026-07-21T13:30:00'),
    deactivated: { on: '2026-07-21T14:28:00', by: 'System', reason: 'Driver left the sub-contractor' },
  },
  {
    id: 'daa-09', driver: 'Jr Jam', fleetOwners: ['WP Digimon'], accountType: 'Own', phone: '80002341',
    status: 'Deactivated', lastOnline: '2026-07-21T11:50:00', updated: S('2026-07-21T12:15:00'), created: S('2026-07-21T11:45:00'),
    deactivated: { on: '2026-07-21T12:15:00', by: 'System', reason: 'Resigned' },
  },
  {
    id: 'daa-10', driver: 'Muhammad Hafiz', fleetOwners: ['WP Digimon'], accountType: 'Own', phone: '80005671',
    status: 'Active', lastOnline: '2026-12-05T07:48:00', updated: S('2026-06-18T10:20:00', 'Daniel Roy'), created: S('2026-06-18T10:18:00', 'Daniel Roy'),
  },
  {
    id: 'daa-11', driver: 'Tan Ah Kow', fleetOwners: ['WP Digimon'], accountType: 'Own', phone: '90001230',
    status: 'Active', lastOnline: '2026-12-07T18:22:00', updated: S('2026-05-02T09:05:00', 'Lau Cheryl'), created: S('2026-05-02T09:00:00', 'Lau Cheryl'),
  },
  {
    id: 'daa-12', driver: 'Kumar Raj', fleetOwners: ['Gojek Indonesia'], accountType: 'Sub-contractor', phone: '90008812',
    status: 'Active', lastOnline: '2026-11-28T06:30:00', updated: S('2026-04-14T15:45:00'), created: S('2026-04-14T15:40:00'),
  },
]

/** Own drivers (WP Digimon) offered in Create's Driver select: drivers without an app account. */
export const OWN_DRIVERS: { name: string; phone: string }[] = [
  { name: 'Ahmad Faizal', phone: '80004567' },
  { name: 'Lim Wei Jie', phone: '90008834' },
  { name: 'Rajesh Kumar', phone: '90007721' },
  { name: 'Siti Nurhaliza', phone: '80003409' },
]

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec']
/** Production date style: "30 Sept 2026" (en-GB short months, Sept not Sep). */
export const fmtDate = (on: string) => { const d = dayjs(on); return `${d.format('DD')} ${MONTHS[d.month()]} ${d.year()}` }
export const fmtStamp = (on: string) => `${fmtDate(on)}, ${dayjs(on).format('h:mm a')}`
export const agoLabel = (on: string) => dayjs(on).from(dayjs(NOW))
export const fmtPhone = (p: string) => `+65 ${p}`

/** A random 12-character password prefilled in Create (production field is prefilled, DAA-06). */
export function generatePassword() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$'
  return Array.from({ length: 12 }, () => chars[Math.floor(Math.random() * chars.length)]).join('')
}
