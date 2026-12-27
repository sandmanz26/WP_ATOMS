// Customer module (Sales) mock data, rebuilt from the production screenshots CUS-01…CUS-19
// (docs/screens). Names, codes, numbers and remarks are read off those screenshots.

import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

export type CustomerStatus = 'Active' | 'Pending Information' | 'Inactive'
export const CUSTOMER_STATUSES: CustomerStatus[] = ['Active', 'Pending Information', 'Inactive']

export interface Pic {
  /** Shown as typed in production: most rows read "Main", a few "main". */
  role: string
  name: string
  /** Local number without the country code, e.g. "90004567". */
  phone: string
  ext?: string
  email?: string
}

export interface Address {
  postal?: string
  street?: string
  unitNo?: string
  building?: string
}

export interface Stamp { on: string; by: string }

export interface Customer {
  id: string
  code: string
  companyName: string
  country: string
  uen?: string
  officePhone?: string
  officeExt?: string
  fax?: string
  address: Address
  gst?: 'Registered' | 'Not Registered'
  gstNumber?: string
  logo?: string
  remarks?: string
  status: CustomerStatus
  pics: Pic[]
  billing: {
    address: Address
    attention?: string
    email?: string
    emailCc: string[]
    billingCompany?: string
    accountPayable?: string
    payNow?: string
  }
  created: Stamp
  updated: Stamp
}

export const COUNTRIES = ['Singapore', 'Malaysia']
export const PIC_ROLES = ['Main', 'Secondary', 'Finance', 'Operations']
export const BILLING_COMPANIES = ['Westpoint Digital Pte Ltd', 'Westpoint Transport Pte Ltd']
export const ACCOUNT_PAYABLE: Record<string, string[]> = {
  'Westpoint Digital Pte Ltd': ['DBS 072-123456-7', 'OCBC 501-234567-001'],
  'Westpoint Transport Pte Ltd': ['UOB 451-302-118-9'],
}
export const PAYNOW_TYPES = ['UEN', 'Mobile Number', 'Not applicable']

/** Mock OneMap-style lookup for the Postal Code "Search" button. */
export const POSTAL_LOOKUP: Record<string, string> = {
  '018989': '10 Bayfront Avenue',
  '238839': '2 Orchard Turn',
  '529510': '1 Tampines Central 5',
}

/** Singapore numbers: 8 digits starting with 3, 6, 8 or 9. */
export const validPhone = (v: string) => /^[3689]\d{7}$/.test(v.replace(/\s/g, ''))

export const SYSTEM_USER = 'Roy Daniel'

const stamp = (on: string, by = 'Daniel Roy'): Stamp => ({ on, by })

const seed = (
  i: number, code: string, companyName: string, pic: [string, string, string], phone: string,
  remarks?: string, status: CustomerStatus = 'Pending Information',
): Customer => {
  // Newest first in the listing, in the order production shows.
  const on = dayjs('2026-12-05T10:00:00').subtract(i * 3, 'hour').format('YYYY-MM-DDTHH:mm:ss')
  return {
    id: `cus-${i + 1}`,
    code,
    companyName,
    country: 'Singapore',
    address: {},
    remarks,
    status,
    pics: [{ role: pic[1], name: pic[0], phone, email: pic[2] || undefined }],
    billing: { address: {}, emailCc: [] },
    created: stamp(on),
    updated: stamp(on),
  }
}

export const INITIAL_CUSTOMERS: Customer[] = [
  seed(0, 'AHB', 'AHB', ['Ah Heng Ben', 'Main', ''], '90002817', 'Ad-hoc Booking'),
  seed(1, 'OB', 'OB', ['Oh Bell', 'Main', ''], '90002817', 'Other Booking'),
  seed(2, 'TB', 'TB', ['Tan Bala', 'Main', ''], '90007847', 'Term Booking'),
  seed(3, 'CQ009', 'CQ009', ['cindy_01', 'main', ''], '90001231'),
  seed(4, 'Progress check 2', 'P & C 2', ['Grain Don', 'main', ''], '90003921'),
  seed(5, 'Progress check', 'P & C', ['Ruby Frank', 'main', ''], '90003921'),
  seed(6, 'A & A', 'A & A', ['XY', 'Main', ''], '90002817'),
  seed(7, 'Westpointdigital', 'Westpointdigital', ['XY', 'Main', ''], '90003921'),
  seed(8, 'Daniel Company', 'Daniel Company', ['MR D', 'Main', ''], '80004444', 'ok', 'Inactive'),
  seed(9, 'Moka', 'Moka', ['Mo Ka', 'Main', ''], '90004500'),
]

export const mainPic = (c: Customer) => c.pics.find((p) => p.role.toLowerCase() === 'main') ?? c.pics[0]
export const fmtDate = (on: string) => dayjs(on).format('DD MMM YYYY')
export const fmtStamp = (on: string) => dayjs(on).format('DD MMM YYYY, hh:mm a')
export const agoLabel = (on: string) => dayjs(on).fromNow()
export const joinAddress = (a: Address) =>
  [a.street, a.unitNo && `#${a.unitNo.replace(/^#/, '')}`, a.building, a.postal && `Singapore ${a.postal}`].filter(Boolean).join(', ')
