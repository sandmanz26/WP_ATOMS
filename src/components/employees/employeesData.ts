// Employees module (Human Resources) mock data, rebuilt from the production screenshots EMP-01…EMP-04
// (docs/screens; Figma Screen Compare frame 162:82). The two Draft rows are read off EMP-01;
// the other rows are invented so the listing has realistic Singapore bus-operator data.
// Card counts are derived from this data: 2 Draft, 0 probation overdue, 0 licences expiring.

import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

export const ELIGIBILITY_OPTIONS = ['Citizen', 'Permanent Resident', 'Work Pass Holder', 'Work Pass Not Required'] as const
export type Eligibility = (typeof ELIGIBILITY_OPTIONS)[number]

export type EmploymentStatus = 'Draft' | 'Active'
export const EMPLOYMENT_STATUSES: EmploymentStatus[] = ['Draft', 'Active']

export interface Employee {
  id: string
  givenName: string
  familyName: string
  eligibility: Eligibility
  driverProfileRequired: boolean
  /** Local number without +65, e.g. "90004567". */
  mobile?: string
  email?: string
  hiringCompany?: string
  department?: string
  jobTitle?: string
  accessRole?: string
  status: EmploymentStatus
  /** Probation end date (YYYY-MM-DD); undefined once confirmed or not on probation. */
  probationEnd?: string
  /** Vocational licence expiry (YYYY-MM-DD), drivers only. */
  vocationalLicenceExpiry?: string
  lastLogin?: string
  updatedOn: string
}

export const fullName = (e: Employee) => `${e.givenName} ${e.familyName}`.trim()

const active = (
  givenName: string, familyName: string, eligibility: Eligibility, hiringCompany: string, department: string, jobTitle: string,
  accessRole: string | undefined, updatedOn: string, lastLogin?: string, driverProfileRequired = false,
): Employee => {
  const slug = `${givenName}.${familyName}`.toLowerCase().replace(/\s+/g, '')
  return {
    id: `emp-${slug}`, givenName, familyName, eligibility, driverProfileRequired, hiringCompany, department, jobTitle, accessRole,
    email: `${slug}@${hiringCompany.toLowerCase().replace(/\s+/g, '')}.sg`, status: 'Active', lastLogin, updatedOn,
  }
}

export const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: 'emp-qatest-roster-one', givenName: 'QATEST Roster', familyName: 'One', eligibility: 'Work Pass Not Required',
    driverProfileRequired: true, status: 'Draft', updatedOn: '2026-12-19T10:42:00',
  },
  {
    id: 'emp-xing-yun-lee', givenName: 'Xing Yun', familyName: 'Lee', eligibility: 'Citizen',
    driverProfileRequired: false, status: 'Draft', updatedOn: '2026-12-18T16:05:00',
  },
  {
    id: 'emp-muhammad-hafiz', givenName: 'Hafiz', familyName: 'Rahman', eligibility: 'Citizen',
    driverProfileRequired: true, mobile: '90004567', email: 'hafiz.rahman@westpointtransit.sg',
    hiringCompany: 'Westpoint Transit', department: 'Operations', jobTitle: 'Bus Captain',
    accessRole: 'Operations Executive', status: 'Active', vocationalLicenceExpiry: '2028-03-31', lastLogin: '2026-12-22T05:48:00', updatedOn: '2026-12-10T09:15:00',
  },
  {
    id: 'emp-tan-wei-ming', givenName: 'Wei Ming', familyName: 'Tan', eligibility: 'Permanent Resident',
    driverProfileRequired: false, mobile: '90005432', email: 'weiming.tan@westpointtransit.sg',
    hiringCompany: 'Westpoint Transit', department: 'Operations', jobTitle: 'Head of Operations',
    accessRole: 'Head of Operations', status: 'Active', lastLogin: '2026-12-21T08:05:00', updatedOn: '2026-11-28T14:30:00',
  },
  {
    id: 'emp-priya-nair', givenName: 'Priya', familyName: 'Nair', eligibility: 'Work Pass Holder',
    driverProfileRequired: false, mobile: '80004321', email: 'priya.nair@westpointcoaches.sg',
    hiringCompany: 'Westpoint Coaches', department: 'Human Resources', jobTitle: 'HR Executive',
    accessRole: 'Super Admin', status: 'Active', probationEnd: '2027-02-28', lastLogin: '2026-12-18T09:20:00', updatedOn: '2026-11-03T11:00:00',
  },
  active('Farid', 'Osman', 'Citizen', 'Westpoint Coaches', 'Operations', 'Bus Captain', 'Operations Executive', '2026-10-27T15:10:00', '2026-12-20T05:30:00', true),
  active('Mei Ling', 'Chua', 'Citizen', 'Westpoint Transit', 'Finance', 'Finance Manager', 'Finance Manager', '2026-10-21T10:25:00', '2026-12-19T17:42:00'),
  active('Arjun', 'Menon', 'Permanent Resident', 'Westpoint Transit', 'Sales', 'Sales Executive', 'Sales Manager', '2026-10-14T13:00:00', '2026-12-16T11:08:00'),
  active('Soe', 'Min Thu', 'Work Pass Holder', 'Westpoint Transit', 'Operations', 'Bus Captain', undefined, '2026-10-05T08:40:00', undefined, true),
  active('Nadia', 'Salleh', 'Citizen', 'Westpoint Coaches', 'Operations', 'Bus Inspector', 'Inspector', '2026-09-24T16:55:00', '2026-12-15T06:12:00'),
  active('Kelvin', 'Seah', 'Citizen', 'Westpoint Coaches', 'Sales', 'Head of Sales', 'Head of Sales', '2026-09-11T09:05:00', '2026-12-11T14:31:00'),
  active('Lakshmi', 'Devan', 'Work Pass Holder', 'Westpoint Transit', 'Human Resources', 'Payroll Executive', 'Human Resource Manager', '2026-08-30T11:20:00', '2026-12-09T09:47:00'),
]

export type HighlightKey = 'draft' | 'probation' | 'licence'

/** The three count cards; clicking one filters the list. */
export const HIGHLIGHTS: { key: HighlightKey; label: string; match: (e: Employee) => boolean }[] = [
  { key: 'draft', label: 'Draft Employees', match: (e) => e.status === 'Draft' },
  { key: 'probation', label: 'Probation Overdue', match: (e) => !!e.probationEnd && dayjs(e.probationEnd).isBefore(dayjs(), 'day') },
  {
    key: 'licence',
    label: 'Vocational Licence Expiring in ≤ 30 Days',
    match: (e) => {
      if (!e.vocationalLicenceExpiry) return false
      const d = dayjs(e.vocationalLicenceExpiry).diff(dayjs(), 'day')
      return d >= 0 && d <= 30
    },
  },
]

export const fmtDate = (iso: string) => dayjs(iso).format('DD MMM YYYY')
export const fromNow = (iso: string) => dayjs(iso).fromNow()
