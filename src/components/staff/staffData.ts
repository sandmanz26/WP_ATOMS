// Staff module mock data, rebuilt from the production screenshots STF-01…STF-05 (docs/screens).
// The driver rows follow STF-01 / STF-05 with made-up names and numbers; the back
// office rows below them are realistic additions for a Singapore bus operator.

import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

export type StaffStatus = 'Active' | 'Suspended' | 'Inactive'
export const STAFF_STATUSES: StaffStatus[] = ['Active', 'Suspended', 'Inactive']

export const DEPARTMENTS = ['Management', 'Human Resources', 'Finance', 'Operations', 'Sales']

/** Role groups and roles, kept in step with the Role module (STF-04 shows the first three groups). */
export const ROLE_GROUPS: { group: string; roles: string[] }[] = [
  { group: 'Management', roles: ['Super Admin'] },
  { group: 'Human Resource', roles: ['Head of Human Resources', 'Human Resource Manager'] },
  { group: 'Finance', roles: ['Head of Finance', 'Finance Manager'] },
  { group: 'Operations', roles: ['Head of Operations', 'Operations Manager', 'Operations Executive', 'Inspector'] },
  { group: 'Sales', roles: ['Head of Sales', 'Sales Manager'] },
]
export const ALL_ROLES = ROLE_GROUPS.flatMap((g) => g.roles)

export interface Staff {
  id: string
  username: string
  givenName: string
  familyName: string
  email: string
  departments: string[]
  jobTitle?: string
  /** Local number without the country code, e.g. "90000991". */
  phone: string
  employmentDate?: string
  lastLogin?: string
  roles: string[]
  status: StaffStatus
  updatedOn: string
}

export const fullName = (s: Staff) => [s.givenName, s.familyName].filter(Boolean).join(' ')
export const initials = (s: Staff) =>
  ((s.givenName[0] ?? '') + (s.familyName[0] ?? s.givenName[1] ?? '')).toUpperCase()

type Seed = Omit<Staff, 'updatedOn'>

const driver = (id: string, given: string, family: string, phone: string, lastLogin?: string): Seed => ({
  id, username: `65${phone}`, givenName: given, familyName: family, email: `65${phone}@driver.move.com`,
  departments: [], phone, lastLogin, roles: [], status: 'Active',
})

const SEED: Seed[] = [
  {
    id: 'stf-01', username: 'opsone', givenName: 'Ops One', familyName: 'QATEST', email: 'ops.one@example.com',
    departments: ['Operations'], jobTitle: 'QA Ops Tester', phone: '90000991', employmentDate: '2026-12-08',
    roles: ['Operations Executive'], status: 'Active',
  },
  driver('stf-02', 'QATEST', 'Driver1', '90000121'),
  driver('stf-03', 'Driver Roy', 'Roy', '80001244'),
  driver('stf-04', 'Test', 'Driver', '90001234', '2026-12-02T08:12:00'),
  driver('stf-05', 'XY', 'Lim', '90003921', '2026-09-21T07:45:00'),
  driver('stf-06', 'Aung', 'Htet', '90005679', '2026-11-09T06:30:00'),
  driver('stf-07', 'Tom', 'Lim', '80003456', '2026-10-30T09:05:00'),
  driver('stf-08', 'Aung Min', 'Htet', '90005678', '2026-07-21T18:20:00'),
  {
    id: 'stf-09', username: 'danielroy', givenName: 'Daniel', familyName: 'Roy', email: 'daniel.roy@move.com.sg',
    departments: ['Management'], jobTitle: 'General Manager', phone: '90007364', employmentDate: '2021-03-01',
    lastLogin: '2026-12-22T08:40:00', roles: ['Super Admin'], status: 'Active',
  },
  {
    id: 'stf-10', username: 'sitinur', givenName: 'Siti Nurhaliza', familyName: 'Binte Ahmad', email: 'siti.nurhaliza@move.com.sg',
    departments: ['Human Resources'], jobTitle: 'HR Manager', phone: '90003210', employmentDate: '2022-06-15',
    lastLogin: '2026-12-19T10:02:00', roles: ['Human Resource Manager'], status: 'Active',
  },
  {
    id: 'stf-11', username: 'weiming', givenName: 'Wei Ming', familyName: 'Tan', email: 'weiming.tan@move.com.sg',
    departments: ['Finance'], jobTitle: 'Finance Manager', phone: '90003456', employmentDate: '2023-01-09',
    lastLogin: '2026-12-18T14:25:00', roles: ['Finance Manager'], status: 'Active',
  },
  {
    id: 'stf-12', username: 'rajkumar', givenName: 'Rajesh', familyName: 'Kumar', email: 'rajesh.kumar@move.com.sg',
    departments: ['Operations'], jobTitle: 'Operations Manager', phone: '80005671', employmentDate: '2020-11-02',
    lastLogin: '2026-12-21T07:10:00', roles: ['Operations Manager'], status: 'Active',
  },
  {
    id: 'stf-13', username: 'melissa', givenName: 'Melissa', familyName: 'Goh', email: 'melissa.goh@move.com.sg',
    departments: ['Sales'], jobTitle: 'Sales Executive', phone: '90001234', employmentDate: '2024-04-22',
    lastLogin: '2026-11-28T16:45:00', roles: ['Sales Manager'], status: 'Active',
  },
  {
    id: 'stf-14', username: 'hafiz', givenName: 'Muhammad Hafiz', familyName: 'Bin Rahman', email: 'hafiz.rahman@move.com.sg',
    departments: ['Operations'], jobTitle: 'Bus Inspector', phone: '80006712', employmentDate: '2025-02-17',
    lastLogin: '2026-12-20T05:55:00', roles: ['Inspector'], status: 'Active',
  },
  {
    id: 'stf-15', username: 'jasonlee', givenName: 'Jason', familyName: 'Lee', email: 'jason.lee@move.com.sg',
    departments: ['Finance', 'Sales'], jobTitle: 'Accounts Executive', phone: '90002334', employmentDate: '2023-08-07',
    lastLogin: '2026-06-03T11:30:00', roles: ['Finance Manager'], status: 'Inactive',
  },
]

/** Last Update is not in the screenshots: the dates step back from 20 Dec 2026. */
export const INITIAL_STAFF: Staff[] = SEED.map((s, i) => ({ ...s, updatedOn: dayjs('2026-12-20T09:30:00').subtract(i * 5, 'day').format('YYYY-MM-DDTHH:mm:ss') }))

/** Production writes September as "Sept" (STF-01: "21 Sept 2026"). */
export function formatDate(d: string) {
  const v = dayjs(d)
  return v.month() === 8 ? `${v.format('DD')} Sept ${v.format('YYYY')}` : v.format('DD MMM YYYY')
}

export interface StaffActivity {
  id: string
  staffId: string
  on: string
  module: string
  activity: string
}

export const ACTIVITY_MODULES = ['Login', 'Trips', 'Roster', 'Customer', 'Staff']

/** Mock activity log (assumption: no screenshot shows the log after a staff is picked). */
export const STAFF_ACTIVITIES: StaffActivity[] = [
  { id: 'a1', staffId: 'stf-09', on: '2026-12-22T08:40:00', module: 'Login', activity: 'Logged in' },
  { id: 'a2', staffId: 'stf-09', on: '2026-12-22T08:52:00', module: 'Staff', activity: 'Created staff Ops One QATEST' },
  { id: 'a3', staffId: 'stf-09', on: '2026-12-21T17:05:00', module: 'Customer', activity: 'Updated customer Kinderland Preschool' },
  { id: 'a4', staffId: 'stf-12', on: '2026-12-21T07:10:00', module: 'Login', activity: 'Logged in' },
  { id: 'a5', staffId: 'stf-12', on: '2026-12-21T07:24:00', module: 'Roster', activity: 'Published roster for Jan 2027' },
  { id: 'a6', staffId: 'stf-12', on: '2026-12-20T15:40:00', module: 'Trips', activity: 'Assigned driver Tom Lim to trip TRP-20261221-014' },
  { id: 'a7', staffId: 'stf-04', on: '2026-12-02T08:12:00', module: 'Login', activity: 'Logged in' },
  { id: 'a8', staffId: 'stf-04', on: '2026-12-02T08:30:00', module: 'Trips', activity: 'Started trip TRP-20261202-003' },
  { id: 'a9', staffId: 'stf-10', on: '2026-12-19T10:02:00', module: 'Login', activity: 'Logged in' },
  { id: 'a10', staffId: 'stf-11', on: '2026-12-18T14:25:00', module: 'Login', activity: 'Logged in' },
]
