// Sub-contractors (companies): mock data for the listing SUB-01 and the create form SUB-02 … SUB-05.
// Rows 1-6 follow the production listing with made-up contacts; the rest are invented to fill the
// highlight counts (1 Pending Information, 0 Pending Approval, 2 Rejected).

import dayjs from 'dayjs'

export type SubconStatus = 'Active' | 'Deactivated' | 'Suspended'
export type SubconApproval = 'Approved' | 'Pending Approval' | 'Pending Information' | 'Rejected'

/** Filter popover options, in production order (SUB-06, SUB-07). Production leaves "Rejected" out. */
export const STATUS_OPTIONS: SubconStatus[] = ['Active', 'Deactivated', 'Suspended']
export const APPROVAL_OPTIONS: SubconApproval[] = ['Approved', 'Pending Approval', 'Pending Information']

export const NOW = '2026-12-22T10:00:00'

export interface SubconCompany {
  id: string
  name: string
  /** Business contact number (shown under the name when set). */
  phone?: string
  uen?: string
  website?: string
  incorporation: string
  operation: string
  postalCode?: string
  street?: string
  unitNo?: string
  buildingName?: string
  picGiven: string
  picFamily: string
  picPhone: string
  picEmail?: string
  remarks?: string
  gst?: 'Yes' | 'No'
  billUnit?: string
  billBuilding?: string
  billPostal?: string
  billStreet?: string
  sameAsOffice?: boolean
  status: SubconStatus
  approval: SubconApproval
  lastUpdated: string
  /** MOVE-2550: shown in the drawer and on the details page while the approval status is Rejected. */
  rejected?: { on: string; by: string; reason: string }
  /** Production fails to load this record's details (SUB-09). */
  detailsMissing?: boolean
}

export const picName = (c: SubconCompany) => `${c.picGiven} ${c.picFamily}`.trim()

export const initials = (name: string) => {
  const words = name.trim().split(/\s+/).filter(Boolean)
  if (words.length === 1) return words[0].slice(0, 1).toUpperCase()
  return (words[0][0] + words[1][0]).toUpperCase()
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sept', 'Oct', 'Nov', 'Dec']
/** Production writes September as "Sept" (SUB-01: "23 Sept 2026"). */
export const fmtDate = (iso: string) => {
  const d = dayjs(iso)
  return `${d.format('DD')} ${MONTHS[d.month()]} ${d.year()}`
}

export const ago = (iso: string, now = NOW) => {
  const d = dayjs(iso)
  const n = dayjs(now)
  // Rounded like moment's fromNow (production shows 23 Sept as "3 months ago" on 22 Dec).
  const months = Math.round(n.diff(d, 'month', true))
  if (months >= 12) { const y = Math.round(n.diff(d, 'year', true)); return y === 1 ? 'a year ago' : `${y} years ago` }
  if (months >= 1) return months === 1 ? 'a month ago' : `${months} months ago`
  const days = n.diff(d, 'day')
  if (days >= 1) return days === 1 ? 'a day ago' : `${days} days ago`
  const hours = n.diff(d, 'hour')
  if (hours >= 1) return hours === 1 ? 'an hour ago' : `${hours} hours ago`
  return 'a few seconds ago'
}

const base = { incorporation: 'Singapore', operation: 'Singapore', status: 'Active' as SubconStatus }

export const seedCompanies = (): SubconCompany[] => [
  { ...base, id: 'sco-1', name: 'Digital Tester', picGiven: 'Alex', picFamily: 'Tan', picPhone: '90005274', remarks: 'For mobile UAT', approval: 'Approved', lastUpdated: '2026-09-23T09:12:00', uen: '202312345K', picEmail: 'alex.tan@digitaltester.sg', gst: 'No' },
  { ...base, id: 'sco-2', name: 'XY', picGiven: 'Mei', picFamily: 'Goh', picPhone: '90006285', approval: 'Rejected', lastUpdated: '2026-05-14T15:40:00', rejected: { on: '2026-05-14T15:40:00', by: 'Daniel Roy', reason: 'UEN No. does not match the business profile' } },
  { ...base, id: 'sco-3', name: 'Kaya Travel', phone: '90005478', picGiven: 'Rina', picFamily: 'Koh', picPhone: '90004857', approval: 'Rejected', lastUpdated: '2026-05-08T11:05:00', detailsMissing: true },
  { ...base, id: 'sco-4', name: 'Sample Bus Services Pte Ltd', phone: '60001979', picGiven: 'Carl', picFamily: 'Yeo', picPhone: '90000003', approval: 'Approved', lastUpdated: '2026-02-13T16:20:00', uen: '199804512W', website: 'www.samplebus.com.sg', postalCode: '628164', street: '12 Pioneer Sector 1', picEmail: 'carl@samplebus.com.sg', gst: 'Yes' },
  { ...base, id: 'sco-5', name: 'Molly Move', picGiven: 'Tom', picFamily: 'Tan', picPhone: '90003546', approval: 'Approved', lastUpdated: '2026-02-13T14:02:00', uen: '201955501M', picEmail: 'tom@mollymove.sg' },
  { ...base, id: 'sco-6', name: 'Kyz Corp', picGiven: 'Ruth', picFamily: 'Lee', picPhone: '80004848', approval: 'Approved', lastUpdated: '2026-02-13T10:47:00', uen: '201733321D', picEmail: 'ruth.lee@kyzcorp.com' },
  { ...base, id: 'sco-7', name: 'Edwin Transport', phone: '60002210', picGiven: 'Edwin', picFamily: 'Tan', picPhone: '90004567', approval: 'Approved', lastUpdated: '2026-02-10T09:30:00', uen: '201011122E', picEmail: 'edwin@edwintransport.sg' },
  { ...base, id: 'sco-8', name: 'Sunrise Coaches', picGiven: 'Aisyah', picFamily: 'Rahman', picPhone: '80003456', approval: 'Pending Information', lastUpdated: '2026-01-28T13:15:00' },
  { ...base, id: 'sco-9', name: 'Lim Brothers Logistics Pte Ltd', phone: '60005530', picGiven: 'Kelvin', picFamily: 'Lim', picPhone: '90007788', approval: 'Approved', lastUpdated: '2026-01-15T08:50:00', uen: '200506789H', picEmail: 'kelvin@limbros.com.sg', gst: 'Yes', status: 'Suspended' },
  { ...base, id: 'sco-10', name: 'Harbour Link Travel', picGiven: 'Priya', picFamily: 'Nair', picPhone: '90005612', remarks: 'Contract ended', approval: 'Approved', lastUpdated: '2025-11-30T17:25:00', uen: '201488877R', picEmail: 'priya@harbourlink.sg', status: 'Deactivated' },
  { ...base, id: 'sco-11', name: 'Green Line Shuttle', phone: '60001234', picGiven: 'Marcus', picFamily: 'Ong', picPhone: '80006677', approval: 'Approved', lastUpdated: '2025-10-04T12:00:00', uen: '201622233G', picEmail: 'marcus@greenline.sg' },
]

export const HIGHLIGHTS: { key: SubconApproval; label: string }[] = [
  { key: 'Pending Information', label: 'Pending Information' },
  { key: 'Pending Approval', label: 'Pending Approval' },
  { key: 'Rejected', label: 'Rejected' },
]

export const COUNTRIES = ['Singapore', 'Malaysia'] as const
