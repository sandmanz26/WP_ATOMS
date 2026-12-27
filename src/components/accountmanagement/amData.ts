// Mock data for Account Management (top-level menu, after Staff). Listing values follow UAT
// (/account-management, 22 Dec 2026, docs/screens/uat/account-management-listing.jpg); rules follow
// Jira MOVE-4449 (knowledge/jira/MOVE4449_WLA_ATOMS_ACCOUNT_MANAGEMENT_TICKETS.md, ACCOUNT_MANAGEMENT_KNOWLEDGE.md).
// See knowledge/modules/ACCOUNT_MANAGEMENT_CODE.md.

import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

export type AccountType = 'Employee' | 'Sub-contractor Driver'
export type AccountStatus = 'Active' | 'Suspended' | 'Deactivated'
export const ACCOUNT_TYPES: AccountType[] = ['Employee', 'Sub-contractor Driver']
export const ACCOUNT_STATUSES: AccountStatus[] = ['Active', 'Suspended', 'Deactivated']
/** Role titles (same list as the Role module). */
export const ROLES = ['Super Admin', 'Head of Operations', 'Head of Finance', 'Head of Sales', 'Head of Human Resources', 'Operations Manager', 'Finance Manager', 'Human Resource Manager', 'Operations Executive', 'Inspector', 'Sales Manager', 'HR Admin', 'Leave Approver']
export const CURRENT_USER = 'Roy Daniel'
export const MODULES = ['Account Management', 'Leave', 'Claims', 'Employees', 'Trips', 'Routes', 'Inspection']
export const EVENT_TYPES = ['Create', 'Update', 'Delete']

export interface Stamp { on: string; by: string }
export interface Account {
  id: string
  type: AccountType
  givenName: string
  familyName: string
  username: string
  country: string
  mobile: string
  email?: string
  roles: string[]
  status: AccountStatus
  lastLogin?: string
  created: Stamp
  updated: Stamp
  suspended?: { on: string; by: string; reason: string }
}
export interface Activity { id: string; actorId: string; module: string; event: 'Create' | 'Update' | 'Delete'; before: string; after: string; on: string }

export const fullName = (a: Pick<Account, 'givenName' | 'familyName'>) => `${a.givenName} ${a.familyName}`.trim()
/** UAT writes dates the en-GB way ("23 Sept 2026, 9:12 am"). */
const D = new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
export const fmtDate = (iso: string) => D.format(new Date(iso))
export const fmtDateTime = (iso: string) => `${fmtDate(iso)}, ${dayjs(iso).format('h:mm a')}`
export const ago = (iso: string) => dayjs(iso).fromNow()
export const nowIso = () => dayjs().toISOString()

let seq = 0
function acc(type: AccountType, given: string, family: string, status: AccountStatus, updated: string, o: Partial<Account> = {}): Account {
  seq += 1
  const created = dayjs(updated).subtract((seq % 5) * 9, 'day').toISOString()
  const by = type === 'Sub-contractor Driver' ? 'System' : seq % 3 ? 'System' : 'Heikke Ekkieh'
  return {
    id: `AC-${String(seq).padStart(3, '0')}`, type, givenName: given, familyName: family,
    username: `${given}${family}`.replace(/\s+/g, '').toLowerCase(),
    country: '+65', mobile: String(81000000 + seq * 137_911).slice(0, 8),
    email: type === 'Employee' ? `${given}.${family}`.replace(/\s+/g, '').toLowerCase() + '@westpoint.com.sg' : undefined,
    roles: [], status, created: { on: created, by }, updated: { on: updated, by: by === 'System' ? CURRENT_USER : by }, ...o,
  }
}
const E = (g: string, f: string, roles: string[], status: AccountStatus, updated: string, lastLogin?: string) => acc('Employee', g, f, status, updated, { roles, lastLogin })
const S = (g: string, f: string, status: AccountStatus, updated: string, lastLogin?: string) => acc('Sub-contractor Driver', g, f, status, updated, { lastLogin })

/** 36 accounts (UAT "Accounts 1 – 10 of 36"); the first 10 are UAT's first page, newest first. */
export const ACCOUNTS_SEED: Account[] = [
  S('QATEST', 'DriverG1', 'Active', '2026-12-11T22:41:00'),
  S('QATEST', 'Driver1Recreate', 'Deactivated', '2026-12-11T00:24:00'),
  E('Ops One', 'QATEST', ['Operations Executive'], 'Active', '2026-12-08T07:33:00'),
  S('QATEST', 'Driver1', 'Deactivated', '2026-12-07T15:06:00'),
  S('Driver Roy', 'Roy', 'Active', '2026-10-05T01:08:00'),
  S('Test', 'Driver', 'Active', '2026-09-23T09:12:00'),
  S('XY', 'Lim', 'Active', '2026-09-14T13:08:00'),
  S('Aung', 'Htet', 'Active', '2026-07-22T13:58:00'),
  S('Tom', 'Lim', 'Active', '2026-07-22T12:05:00'),
  S('Aung Min', 'Htet', 'Deactivated', '2026-07-21T16:25:00'),
  E('Heikke', 'Ekkieh', ['Super Admin'], 'Active', '2026-07-18T10:12:00', '2026-12-22T08:41:00'),
  E('Rudi', 'Hartono', ['HR Admin', 'Leave Approver'], 'Active', '2026-07-15T11:05:00', '2026-12-21T17:20:00'),
  E('Hendra', 'Saputra', ['Operations Manager'], 'Active', '2026-07-12T09:40:00', '2026-12-20T09:02:00'),
  E('Siti', 'Rahmah', ['Human Resource Manager', 'Leave Approver'], 'Active', '2026-07-08T14:22:00', '2026-12-19T13:44:00'),
  E('Marcus', 'Tan', ['Head of Operations', 'Operations Manager', 'Inspector'], 'Active', '2026-07-02T08:15:00', '2026-12-22T07:58:00'),
  E('Priya', 'Nair', ['Finance Manager'], 'Active', '2026-06-27T16:30:00', '2026-12-18T10:10:00'),
  S('Muhammad', 'Faizal', 'Active', '2026-06-21T06:05:00', '2026-12-22T05:31:00'),
  S('Tan Ah', 'Kow', 'Active', '2026-06-20T06:45:00', '2026-12-21T05:52:00'),
  E('Eko', 'Wijaya', ['Operations Executive'], 'Deactivated', '2026-06-14T12:00:00'),
  E('Daniel', 'Roy', ['Super Admin', 'Head of Sales'], 'Active', '2026-06-10T09:00:00', '2026-12-22T09:15:00'),
  S('Ravi', 'Kumar', 'Active', '2026-06-02T07:20:00', '2026-12-17T06:03:00'),
  E('Lim Wei', 'Jie', ['Inspector'], 'Active', '2026-05-28T15:10:00', '2026-12-16T15:40:00'),
  E('Nurul', 'Huda', ['Sales Manager'], 'Active', '2026-05-20T10:35:00', '2026-12-11T11:11:00'),
  S('Ahmad', 'Zulkifli', 'Deactivated', '2026-05-14T08:00:00'),
  E('Grace', 'Teo', ['Head of Finance', 'Finance Manager'], 'Active', '2026-05-09T13:00:00', '2026-12-15T09:27:00'),
  S('Kelvin', 'Ong', 'Active', '2026-04-30T06:30:00', '2026-12-20T06:12:00'),
  E('Aisyah', 'Rahman', ['Operations Executive', 'Leave Approver'], 'Active', '2026-04-22T11:45:00', '2026-12-14T08:50:00'),
  S('Bala', 'Subramaniam', 'Active', '2026-04-15T05:55:00', '2026-12-19T05:40:00'),
  E('Jason', 'Koh', ['Head of Human Resources', 'HR Admin'], 'Active', '2026-04-03T09:20:00', '2026-12-10T10:05:00'),
  S('Zaw Min', 'Htet', 'Active', '2026-03-27T06:10:00', '2026-12-18T06:00:00'),
  E('Melissa', 'Chua', ['Operations Executive'], 'Active', '2026-03-18T14:00:00', '2026-12-09T14:33:00'),
  S('Faisal', 'Hassan', 'Active', '2026-03-11T07:00:00', '2026-12-16T05:45:00'),
  E('Benjamin', 'Lee', ['Sales Manager', 'Operations Executive'], 'Active', '2026-02-26T10:00:00', '2026-12-05T16:20:00'),
  S('Suresh', 'Pillai', 'Deactivated', '2026-02-12T08:30:00'),
  E('Chloe', 'Ng', ['Human Resource Manager'], 'Active', '2026-01-30T09:10:00', '2026-12-12T09:00:00'),
  S('Win', 'Naing', 'Active', '2026-01-15T06:20:00', '2026-12-13T06:25:00'),
]

/** Activity log (MOVE-4458): things each account did, newest first. */
export const ACTIVITIES_SEED: Activity[] = (() => {
  const out: Activity[] = []
  let n = 0
  const add = (actorId: string, module: string, event: Activity['event'], before: string, after: string, on: string) =>
    out.push({ id: `ACT-${++n}`, actorId, module, event, before, after, on })
  add('AC-011', 'Account Management', 'Create', '-', 'Rudi Hartono · Account Type: Employee', '2026-12-15T09:02:00')
  add('AC-011', 'Account Management', 'Update', 'Rudi Hartono · Status: Active', 'Rudi Hartono · Status: Suspended', '2026-12-15T13:40:00')
  add('AC-011', 'Account Management', 'Update', 'Rudi Hartono · Status: Suspended', 'Rudi Hartono · Status: Active', '2026-12-15T14:10:00')
  add('AC-011', 'Leave', 'Update', 'LV-0231 · Status: Pending', 'LV-0231 · Status: Approved', '2026-12-17T10:22:00')
  add('AC-011', 'Claims', 'Update', 'CL-0112 · Status: Submitted', 'CL-0112 · Status: Approved', '2026-12-18T16:05:00')
  add('AC-011', 'Employees', 'Update', 'Siti Rahmah · Mobile Number: +65 8123 4410', 'Siti Rahmah · Mobile Number: +65 8123 4411', '2026-12-19T11:30:00')
  add('AC-012', 'Leave', 'Create', '-', 'LV-0240 · Annual Leave 26–27 Dec 2026', '2026-12-20T09:15:00')
  add('AC-012', 'Leave', 'Delete', 'LV-0198 · Annual Leave 02 Dec 2026', '-', '2026-11-30T18:01:00')
  add('AC-015', 'Trips', 'Update', 'Trip WP124 10:00 AM · Driver: -', 'Trip WP124 10:00 AM · Driver: Tan Ah Kow', '2026-12-21T07:45:00')
  add('AC-015', 'Routes', 'Update', 'QATEST-R1 · Route Status: PENDING_APPROVAL', 'QATEST-R1 · Route Status: APPROVED', '2026-12-12T16:28:00')
  add('AC-015', 'Inspection', 'Create', '-', 'Inspection 30 Jun 2026 · Westpointdigital', '2026-12-10T08:30:00')
  add('AC-020', 'Account Management', 'Create', '-', 'Ops One QATEST · Account Type: Employee', '2026-12-08T07:33:00')
  add('AC-020', 'Routes', 'Create', '-', 'Moka 1 · Route Status: Draft', '2026-12-18T10:05:00')
  return out
})()
