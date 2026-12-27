// Subcontractor Payments mock data (production screenshots ACC-01, SPY-01 … SPY-10).
// Rows 1–9 copy the production listing word for word; the rest are mock rows (other months,
// Partially Paid / Paid, an approved sub-contractor with a billing company) so every path works.

import dayjs from 'dayjs'

export type PaymentStatus = 'Unpaid' | 'Partially Paid' | 'Paid'
export const PAYMENT_STATUSES: PaymentStatus[] = ['Unpaid', 'Partially Paid', 'Paid']

export interface Adjustment {
  kind: 'deduct' | 'additional'
  reason: string
  incident?: string
  amount: number
}

export interface Voucher {
  id: string
  subcon: string
  billingCompany?: string
  contractId: string
  contractType: string
  customerCode: string
  /** Trip start, local time. */
  trips: string[]
  contractPrice: number
  amountDue: number
  adjustments: Adjustment[]
  amountPaid: number
  /** File name of the attached invoice. */
  invoice?: string
  status: PaymentStatus
  /** Voucher creation (the "Created On" month filter). */
  createdOn: string
  updatedOn: string
  updatedBy: string
}

/** Fixed "now" for relative times ("a month ago" in SPY-02). */
export const NOW = '2026-12-08T10:00:00'
/** The month the listing opens on (ACC-01: November 2026). */
export const START_MONTH = '2026-11-01'

/** Production highlight counts (ACC-01): across all months, so higher than the mock rows. Payments logged here move them. */
export const HIGHLIGHTS: { key: PaymentStatus; label: string; count: number }[] = [
  { key: 'Unpaid', label: 'Unpaid', count: 1116 },
  { key: 'Partially Paid', label: 'Partially Paid', count: 3 },
]

/** Sub-contractors that have not been approved, or have unapproved drivers / vehicles (SPY-05). */
export const UNAPPROVED_SUBCONS = ['Kaya Travel']

export const BILLING_COMPANIES = ['Westpoint Transit', 'Westpoint Digital Pte Ltd', 'WP Logistics Pte Ltd']

export const INCIDENT_REPORTS = [
  'INC-2611-0042 · Late arrival at pick-up point',
  'INC-2611-0057 · Vehicle breakdown',
  'INC-2611-0063 · Driver no-show',
  'INC-2610-0118 · Passenger complaint',
]

export const MSG_NO_BILLING = 'Unable to log payment for sub-contractor payment vouchers with no billing company. Please select a billing company first.'
export const MSG_NOT_APPROVED = 'Unable to log payment for sub-contractor that have not been approved, or have drivers and/or vehicles under them that have not been approved.'

const v = (
  id: string, subcon: string, billingCompany: string | undefined, contractId: string, customerCode: string,
  trip: string, contractPrice: number, amountDue: number, createdOn: string,
  extra: Partial<Voucher> = {},
): Voucher => ({
  id, subcon, billingCompany, contractId, contractType: 'Replacement', customerCode, trips: [trip],
  contractPrice, amountDue, adjustments: [], amountPaid: 0, status: 'Unpaid',
  createdOn, updatedOn: createdOn, updatedBy: 'System', ...extra,
})

const ADVAN = 'Advan Transport & Trading Pte Ltd'
const TC1 = 'Testing Customer 01'
const JUL30 = '2026-07-30T14:56:00'

export const SEED_VOUCHERS: Voucher[] = [
  v('spv-1', 'Digital Tester', undefined, 'SC2604848', 'Westpointdigital', '2026-10-08T02:05:00', 120, 120, '2026-11-01T01:01:00'),
  v('spv-2', 'S & G Transportation Services', undefined, 'SC2604842', 'A & A', '2026-09-28T12:45:00', 230, 250.7, '2026-11-01T01:01:00'),
  v('spv-3', 'Kaya Travel', 'Westpoint Transit', 'SC2600465', TC1, JUL30, 12, 13.08, '2026-11-01T01:00:00'),
  v('spv-4', ADVAN, undefined, 'SC2600460', TC1, JUL30, 12, 13.08, '2026-11-01T01:00:00'),
  v('spv-5', ADVAN, undefined, 'SC2600456', TC1, JUL30, 12, 13.08, '2026-11-01T01:00:00'),
  v('spv-6', 'Kaya Travel', undefined, 'SC2600457', TC1, JUL30, 12, 13.08, '2026-11-01T01:00:00'),
  v('spv-7', ADVAN, undefined, 'SC2600458', TC1, JUL30, 12, 13.08, '2026-11-01T01:00:00'),
  v('spv-8', 'Kaya Travel', undefined, 'SC2600459', TC1, JUL30, 12, 13.08, '2026-11-01T01:00:00'),
  v('spv-9', 'Kaya Travel', undefined, 'SC2600461', TC1, JUL30, 12, 13.08, '2026-11-01T01:00:00'),
  // Mock rows beyond the visible production listing.
  v('spv-10', ADVAN, 'WP Logistics Pte Ltd', 'SC2600462', TC1, JUL30, 12, 13.08, '2026-11-01T01:00:00'),
  v('spv-11', 'Lim Bus Services', 'Westpoint Transit', 'SC2604851', 'Westpointdigital', '2026-10-12T07:30:00', 85, 92.65, '2026-11-01T01:02:00',
    { amountPaid: 40, status: 'Partially Paid', updatedOn: '2026-11-20T15:12:00', updatedBy: 'Daniel Roy' }),
  v('spv-12', 'Lim Bus Services', 'Westpoint Transit', 'SC2604853', 'A & A', '2026-10-15T08:10:00', 85, 92.65, '2026-11-01T01:02:00'),
  v('spv-13', 'S & G Transportation Services', 'Westpoint Digital Pte Ltd', 'SC2604855', 'A & A', '2026-10-19T18:20:00', 230, 250.7, '2026-11-01T01:02:00',
    { amountPaid: 100, status: 'Partially Paid', updatedOn: '2026-11-24T11:40:00', updatedBy: 'Daniel Roy' }),
  v('spv-14', 'Lim Bus Services', 'Westpoint Transit', 'SC2604858', TC1, '2026-10-21T06:45:00', 85, 92.65, '2026-11-01T01:02:00',
    { amountPaid: 92.65, status: 'Paid', updatedOn: '2026-11-28T09:05:00', updatedBy: 'Daniel Roy' }),
  v('spv-15', 'Digital Tester', 'Westpoint Digital Pte Ltd', 'SC2604860', 'Westpointdigital', '2026-10-25T02:05:00', 120, 120, '2026-11-01T01:03:00'),
  v('spv-16', 'Lim Bus Services', 'Westpoint Transit', 'SC2604832', 'Westpointdigital', '2026-09-14T07:30:00', 85, 92.65, '2026-10-01T01:01:00',
    { amountPaid: 30, status: 'Partially Paid', updatedOn: '2026-10-18T10:00:00', updatedBy: 'Daniel Roy' }),
  v('spv-17', ADVAN, undefined, 'SC2600430', TC1, '2026-06-30T14:56:00', 12, 13.08, '2026-10-01T01:00:00'),
  v('spv-18', 'Digital Tester', undefined, 'SC2604871', 'Westpointdigital', '2026-11-08T02:05:00', 120, 120, '2026-12-01T01:01:00'),
]

/* ------------------------------------------------------------- helpers */

export const adjTotal = (x: Voucher) => x.adjustments.reduce((s, a) => s + (a.kind === 'deduct' ? -a.amount : a.amount), 0)
export const amountOwed = (x: Voucher) => Math.max(0, x.amountDue + adjTotal(x) - x.amountPaid)

/** "$ 120.00"; zero prints "$ 0" as production does (SPY-02 Adjustments / Amount Paid). */
export const money = (n: number, zeroBare = false) => {
  if (zeroBare && n === 0) return '$ 0'
  const s = Math.abs(n).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })
  return n < 0 ? `-$ ${s}` : `$ ${s}`
}

/** "08 Oct 2026 - (2:05 AM)". Production prints noon-hour PM times as 0:45 PM (SPY-01 row 2), so this does too. */
export const fmtTrip = (iso: string) => {
  const d = dayjs(iso)
  const h = d.hour() % 12
  return `${d.format('DD MMM YYYY')} - (${h}:${d.format('mm A')})`
}

export const fmtDate = (iso: string) => dayjs(iso).format('DD MMM YYYY')

/** "01 Nov 2026, 1:01 am". */
export const fmtStamp = (iso: string) => dayjs(iso).format('DD MMM YYYY, h:mm a')

export function ago(iso: string, now = NOW) {
  const days = dayjs(now).diff(dayjs(iso), 'day')
  if (days < 1) return 'today'
  if (days === 1) return 'a day ago'
  if (days < 26) return `${days} days ago`
  const months = Math.round(days / 30)
  if (months <= 1) return 'a month ago'
  if (months < 12) return `${months} months ago`
  return 'a year ago'
}
