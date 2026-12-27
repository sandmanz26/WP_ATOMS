// Quotation module data: types, mock records, customers and the helpers the
// screens share. Values come from the production screenshots
// (docs/screens/QUO-*.png, Figma "Screen Compare").

import dayjs from 'dayjs'

export type BookingType = 'Term' | 'Ad-hoc' | null
export type QuotationKind = 'term' | 'adhoc' | 'others'
export type QuotationStatus = 'Draft' | 'Confirmed'
export type PriceType = 'Per Month' | 'Per Day' | 'Per Trip'
export type TripType = 'Fixed' | 'One-day' | 'Shuttle' | 'Disposal'

export const PRICE_TYPES: PriceType[] = ['Per Month', 'Per Day', 'Per Trip']
export const TRIP_TYPES: TripType[] = ['Fixed', 'One-day', 'Shuttle', 'Disposal']
export const ENQUIRY_SOURCES = ['Email', 'Phone', 'Website', 'Walk-in', 'Referral']
export const BILLING_COMPANIES = ['ATOMS Transport Pte Ltd', 'ATOMS Logistics Pte Ltd']
export const ACCOUNTS_PAYABLE = ['Finance Team', 'Accounts Department']
export const PAYMENT_TERMS = ['7 days', '14 days', '30 days', '60 days']
export const STATUSES: QuotationStatus[] = ['Draft', 'Confirmed']

/** The production capture was taken on 7 Dec 2026, 11:54 AM; the mock clock is pinned there so "x days ago" reads the same. */
export const NOW = '2026-12-07T11:54:00'
export const CURRENT_USER = 'Roy Daniel'

export const BOOKING_OF: Record<QuotationKind, BookingType> = { term: 'Term', adhoc: 'Ad-hoc', others: null }
export const kindOf = (b: BookingType): QuotationKind => (b === 'Term' ? 'term' : b === 'Ad-hoc' ? 'adhoc' : 'others')

export interface QuoTrip {
  id: string
  tripType: TripType
  capacity: number
  startDate: string
  endDate?: string
  startTime: string // 'HH:mm'
  endTime: string
  activeDays: string
  linkedRoute?: string
  description: string
  customerRequest?: string
}

export interface OtherCharge {
  id: string
  description: string
  quantity: number
}

export interface Stamp {
  on: string // ISO date-time
  by: string
}

export interface Quotation {
  id: string
  status: QuotationStatus
  title: string
  bookingType: BookingType
  sentDate?: string
  expiryDate?: string
  contractStart: string
  contractEnd?: string
  priceType?: PriceType
  enquirySource?: string
  remarks?: string
  customerCode: string
  companyName: string
  postalCode?: string
  streetAddress?: string
  unitNo?: string
  buildingName?: string
  picName?: string
  picPhone?: string
  picEmail?: string
  trips: QuoTrip[]
  /** The sub-total typed in the Trips header, per the price type ("$ 100.00 per day"). */
  tripSubTotal?: number
  otherCharges: OtherCharge[]
  discount?: number
  discountUnit?: '$' | '%'
  surcharge?: number
  surchargeUnit?: '$' | '%'
  reasonDiscount?: string
  reasonSurcharge?: string
  billingCompany?: string
  accountPayable?: string
  paymentTerms?: string
  terminationNotice?: number
  invoiceGenerationDate?: string
  invoiceDate?: string
  /** Listing "Price" column. */
  price: number
  createdBy: string
  createdOn: string
  updatedBy: string
  updatedOn: string
  confirmedBy?: string
  confirmedOn?: string
  history: HistoryEntry[]
}

export interface HistoryEntry {
  on: string
  by: string
  title: string
  kind: 'create' | 'update'
  from: string[]
  to: string[]
}

export interface Customer {
  code: string
  companyName: string
  pics: { name: string; phone: string; email?: string }[]
  postalCode?: string
  streetAddress?: string
  unitNo?: string
  buildingName?: string
}

/** Own mock list (the Customer module is built separately). Order follows the Customer Code dropdown in QUO-14. */
export const CUSTOMERS: Customer[] = [
  { code: 'QATEST01', companyName: 'QATEST Customer 01', pics: [{ name: 'QA Tester', phone: '90004567' }] },
  { code: 'AHB', companyName: 'AHB Holdings Pte Ltd', pics: [{ name: 'Alan Ho', phone: '90001234', email: 'alan.ho@ahb.com.sg' }], postalCode: '048616', streetAddress: '1 Raffles Place', unitNo: '#20-01', buildingName: 'One Raffles Place' },
  { code: 'OB', companyName: 'Orchard Boulevard Pte Ltd', pics: [{ name: 'Olivia Bay', phone: '80004560' }] },
  { code: 'TB', companyName: 'Tanjong Bay Services', pics: [{ name: 'Tom Boon', phone: '80005671' }] },
  { code: 'CQ009', companyName: 'Clarke Quay Events', pics: [{ name: 'Chloe Quek', phone: '80006782' }] },
  { code: 'Progress check 2', companyName: 'Progress Check Two Pte Ltd', pics: [{ name: 'Peter Chan', phone: '80007893' }] },
  { code: 'Progress check', companyName: 'Progress Check Pte Ltd', pics: [{ name: 'Priya Nair', phone: '80008904' }] },
  { code: 'A & A', companyName: 'A & A Engineering', pics: [{ name: 'Aaron Ang', phone: '80009015' }] },
  { code: 'TT', companyName: 'TT International', pics: [{ name: 'Tina Tan', phone: '80000126' }] },
  { code: 'Daniel Company', companyName: 'Daniel Company Pte Ltd', pics: [{ name: 'Daniel Lim', phone: '80001237' }] },
]


// ---------------------------------------------------------------- formatting

export const fmtDate = (iso?: string) => (iso ? dayjs(iso).format('DD MMM YYYY') : '-')
export const fmtStamp = (iso: string) => dayjs(iso).format('DD MMM YYYY, h:mm a')
export const fmtHistoryStamp = (iso: string) => dayjs(iso).format('DD MMM YYYY, hh:mm A')
export const fmtTime = (hhmm: string) => dayjs(`2000-01-01T${hhmm}`).format('h:mm A')
export const money = (n: number) => `$ ${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
export const contractPeriod = (q: Pick<Quotation, 'contractStart' | 'contractEnd'>) =>
  `${fmtDate(q.contractStart)} - ${q.contractEnd ? fmtDate(q.contractEnd) : 'No End Date'}`
export const tripTime = (t: QuoTrip) => `${fmtTime(t.startTime)} - ${fmtTime(t.endTime)}`

export function agoLabel(iso: string) {
  const days = dayjs(NOW).startOf('day').diff(dayjs(iso).startOf('day'), 'day')
  if (days <= 0) return 'Today'
  return days === 1 ? '1 day ago' : `${days} days ago`
}

export const PRICE_UNIT: Record<PriceType, string> = { 'Per Month': 'per month', 'Per Day': 'per day', 'Per Trip': 'per trip' }

/**
 * Summary card figures. Assumption: the "Actual Total for 1st Full Month of
 * Service" only counts the trips sub-total when it is a monthly price, since a
 * per-day or per-trip rate needs the operated days to become a monthly figure
 * (QUO-33 shows $ 0.00 for a $ 100.00 per-day quotation).
 */
export function totals(q: Pick<Quotation, 'priceType' | 'tripSubTotal' | 'discount' | 'discountUnit' | 'surcharge' | 'surchargeUnit'>) {
  const sub = q.priceType === 'Per Month' ? q.tripSubTotal ?? 0 : 0
  const pct = (v = 0, unit?: '$' | '%') => (unit === '%' ? (sub * v) / 100 : v)
  const discount = sub ? pct(q.discount, q.discountUnit) : 0
  const surcharge = sub ? pct(q.surcharge, q.surchargeUnit) : 0
  const gst = Math.max(0, sub - discount + surcharge) * 0.09
  return { sub, discount, surcharge, gst, total: Math.max(0, sub - discount + surcharge) + gst }
}

// ---------------------------------------------------------------- mock data

let seq = 0
const uid = (p: string) => `${p}-${++seq}`

function base(p: Partial<Quotation> & Pick<Quotation, 'id' | 'title' | 'bookingType' | 'contractStart' | 'customerCode'>): Quotation {
  const cust = CUSTOMERS.find((c) => c.code === p.customerCode)
  return {
    status: 'Draft',
    companyName: cust?.companyName ?? p.customerCode,
    picName: cust?.pics[0]?.name,
    picPhone: cust?.pics[0]?.phone,
    picEmail: cust?.pics[0]?.email,
    trips: [],
    otherCharges: [],
    price: 0,
    terminationNotice: 30,
    createdBy: 'Tan Diana',
    createdOn: '2026-11-23T16:45:00',
    updatedBy: 'Tan Diana',
    updatedOn: '2026-11-23T16:46:00',
    history: [],
    ...p,
  }
}

const trip = (t: Omit<QuoTrip, 'id'>): QuoTrip => ({ id: uid('trip'), ...t })

export function initialQuotations(): Quotation[] {
  const list: Quotation[] = [
    base({
      id: 'QT-2026-338172808', title: 'Ad-hoc Booking - lump sum', bookingType: 'Ad-hoc', customerCode: 'AHB', priceType: 'Per Trip',
      contractStart: '2026-12-31', contractEnd: '2027-12-31', expiryDate: '2026-12-13', sentDate: '2026-12-06', price: 66544,
      trips: [trip({ tripType: 'Disposal', capacity: 40, startDate: '2026-12-31', endDate: '2027-12-31', startTime: '08:00', endTime: '18:00', activeDays: 'Every 1 day', description: 'Lump sum disposal coach' })],
      createdOn: '2026-12-06T10:12:00', updatedOn: '2026-12-06T10:20:00',
    }),
    base({
      id: 'QT-2026-337071956', title: 'A17', bookingType: 'Ad-hoc', customerCode: 'CQ009', priceType: 'Per Trip',
      contractStart: '2026-12-05', contractEnd: '2026-12-12', expiryDate: '2026-12-11', sentDate: '2026-12-04', price: 308.25,
      trips: [trip({ tripType: 'One-day', capacity: 13, startDate: '2026-12-05', endDate: '2026-12-05', startTime: '09:00', endTime: '12:00', activeDays: 'Every 1 day', description: 'Airport transfer' })],
      createdOn: '2026-12-04T15:02:00', updatedOn: '2026-12-04T15:10:00',
    }),
    base({
      id: 'QT-2026-336120206', title: 'Trip Start date is before contract start date', bookingType: 'Term', customerCode: 'Progress check 2', priceType: 'Per Month',
      contractStart: '2026-12-01', price: 0,
      trips: [trip({ tripType: 'Fixed', capacity: 23, startDate: '2026-11-28', startTime: '07:30', endTime: '08:30', activeDays: 'Every Mon, Tue, Wed, Thu, Fri', description: 'Morning staff shuttle' })],
      createdOn: '2026-12-03T09:20:00', updatedOn: '2026-12-03T09:25:00',
    }),
    base({
      id: 'QT-2026-303170234', title: 'in2', bookingType: 'Term', customerCode: 'Daniel Company', priceType: 'Per Month',
      contractStart: '2026-10-01', contractEnd: '2026-10-04', expiryDate: '2026-11-24', sentDate: '2026-11-17', price: 0,
      createdOn: '2026-10-30T11:00:00', updatedOn: '2026-12-01T14:00:00',
    }),
    base({
      id: 'QT-2026-328151307', title: 'New cutomer check', bookingType: 'Term', customerCode: 'Progress check 2', priceType: 'Per Day',
      contractStart: '2026-11-29', contractEnd: '2026-12-31', expiryDate: '2026-11-29', sentDate: '2026-11-24', price: 0,
      createdOn: '2026-11-24T15:13:00', updatedOn: '2026-11-24T15:20:00',
    }),
    base({
      id: 'QT-2026-328142041', title: 'Ad-hoc trip testing', bookingType: 'Ad-hoc', customerCode: 'A & A', priceType: 'Per Trip',
      contractStart: '2026-11-30', contractEnd: '2026-12-31', expiryDate: '2026-11-29', sentDate: '2026-11-24', price: 163.5,
      createdOn: '2026-11-24T14:20:00', updatedOn: '2026-11-24T14:41:00',
    }),
    base({
      id: 'QT-2026-322163814', title: 'Progress Check #2', bookingType: 'Ad-hoc', customerCode: 'Progress check', priceType: 'Per Trip',
      contractStart: '2026-11-30', contractEnd: '2026-12-31', expiryDate: '2026-11-29', sentDate: '2026-11-22', price: 130.8,
      createdOn: '2026-11-18T16:38:00', updatedOn: '2026-11-24T10:00:00',
    }),
    base({
      id: 'QT-2026-327174515', status: 'Confirmed', title: 'Progress Check #1.2', bookingType: 'Term', customerCode: 'A & A', priceType: 'Per Month',
      contractStart: '2026-12-31', expiryDate: '2026-11-29', sentDate: '2026-11-22', price: 1362.5, tripSubTotal: 1250,
      trips: [trip({ tripType: 'Fixed', capacity: 23, startDate: '2026-12-31', startTime: '17:43', endTime: '17:43', activeDays: 'Every 1 day', description: 'Testing for group customer contract' })],
      otherCharges: [{ id: 'oc-1', description: 'Water', quantity: 2 }],
      createdOn: '2026-11-23T16:45:00', updatedOn: '2026-11-23T16:46:00', confirmedOn: '2026-11-23T16:46:00', confirmedBy: 'Tan Diana',
    }),
    base({
      id: 'QT-2026-327162535', title: 'Progress Check #1.1', bookingType: 'Term', customerCode: 'TT', priceType: 'Per Month',
      contractStart: '2026-12-06', price: 0,
      createdOn: '2026-11-23T16:25:00', updatedOn: '2026-11-23T16:30:00',
    }),
    base({
      id: 'QT-2026-321104512', title: 'Staff shuttle 2027', bookingType: 'Term', customerCode: 'OB', priceType: 'Per Month',
      contractStart: '2027-01-01', contractEnd: '2027-12-31', expiryDate: '2026-11-30', sentDate: '2026-11-17', price: 4360, tripSubTotal: 4000,
      status: 'Confirmed', confirmedOn: '2026-11-18T09:00:00', confirmedBy: 'Lim Wei Ling', createdBy: 'Lim Wei Ling', updatedBy: 'Lim Wei Ling',
      createdOn: '2026-11-17T10:45:00', updatedOn: '2026-11-18T09:00:00',
    }),
    base({
      id: 'QT-2026-318093027', title: 'Year-end event transport', bookingType: 'Ad-hoc', customerCode: 'TB', priceType: 'Per Trip',
      contractStart: '2026-12-20', contractEnd: '2026-12-21', expiryDate: '2026-12-15', sentDate: '2026-11-14', price: 872,
      createdOn: '2026-11-14T09:30:00', updatedOn: '2026-11-14T09:30:00',
    }),
    base({
      id: 'QT-2026-314081733', title: 'Water and snacks package', bookingType: null, customerCode: 'AHB', priceType: 'Per Trip',
      contractStart: '2026-11-20', price: 54.5,
      otherCharges: [{ id: 'oc-2', description: 'Water', quantity: 40 }, { id: 'oc-3', description: 'Snack box', quantity: 40 }],
      createdOn: '2026-11-10T08:17:00', updatedOn: '2026-11-10T08:17:00',
    }),
  ]
  for (const q of list) q.history = [createEntry(q)]
  return list
}

// ---------------------------------------------------------------- change history

export function createEntry(q: Quotation): HistoryEntry {
  const to = [
    `Quotation Number: ${q.id}`,
    `Title: ${q.title}`,
    ...(q.bookingType ? [`Booking Type: ${q.bookingType}`] : []),
    ...(q.priceType ? [`Price Type: ${q.priceType}`] : []),
    `Company Name: ${q.companyName}`,
    `Customer Code: ${q.customerCode}`,
    `Contract Start Date: ${fmtDate(q.contractStart)}`,
    ...(q.contractEnd ? [`Contract End Date: ${fmtDate(q.contractEnd)}`] : []),
    ...(q.picName ? [`PIC Name: ${q.picName}`] : []),
    ...(q.picPhone ? ['PIC Contact Country Code: SG', `PIC Contact Number: ${q.picPhone}`] : []),
    ...(q.tripSubTotal != null && q.priceType ? [`Price ${q.priceType}: ${money(q.tripSubTotal)}`] : []),
    ...(q.remarks ? [`Remarks: ${q.remarks}`] : []),
    `Termination Notice Days: ${q.terminationNotice ?? 30} days`,
    'Gst Basis Points: 900',
  ]
  return { on: q.createdOn, by: q.createdBy, title: 'Create Quotation', kind: 'create', from: [], to }
}

export function tripEntry(t: QuoTrip, on: string, by: string): HistoryEntry {
  return {
    on, by, title: 'Updated Quotation - Add Trip', kind: 'update', from: [],
    to: [
      `Trip Description: ${t.description}`,
      `Trip Type: ${t.tripType}`,
      `Capacity: ${t.capacity}`,
      `Start Date: ${fmtDate(t.startDate)}`,
      ...(t.endDate ? [`End Date: ${fmtDate(t.endDate)}`] : []),
      `Start Time: ${fmtTime(t.startTime)}`,
      `End Time: ${fmtTime(t.endTime)}`,
    ],
  }
}

const DIFF_FIELDS: [keyof Quotation, string, (v: unknown) => string][] = [
  ['title', 'Title', String],
  ['sentDate', 'Quotation Sent Date', (v) => fmtDate(v as string)],
  ['expiryDate', 'Quotation Expiry Date', (v) => fmtDate(v as string)],
  ['contractStart', 'Contract Start Date', (v) => fmtDate(v as string)],
  ['contractEnd', 'Contract End Date', (v) => fmtDate(v as string)],
  ['priceType', 'Price Type', String],
  ['enquirySource', 'Enquiry Source', String],
  ['remarks', 'Remarks', String],
  ['customerCode', 'Customer Code', String],
  ['companyName', 'Company Name', String],
  ['picName', 'PIC Name', String],
  ['tripSubTotal', 'Sub-total', (v) => money(v as number)],
  ['discount', 'Discount Amount', String],
  ['surcharge', 'Surcharge Amount', String],
  ['billingCompany', 'Billing Company', String],
  ['accountPayable', 'Account Payable', String],
  ['paymentTerms', 'Payment Terms', String],
  ['terminationNotice', 'Termination Notice Days', (v) => `${v} days`],
]

export function updateEntry(before: Quotation, after: Quotation, on: string, by: string): HistoryEntry | null {
  const from: string[] = []
  const to: string[] = []
  for (const [key, label, fmt] of DIFF_FIELDS) {
    const a = before[key]
    const b = after[key]
    if ((a ?? '') === (b ?? '')) continue
    from.push(`${label}: ${a == null || a === '' ? '-' : fmt(a)}`)
    to.push(`${label}: ${b == null || b === '' ? '-' : fmt(b)}`)
  }
  if (before.trips.length !== after.trips.length) {
    from.push(`Trips: ${before.trips.length}`)
    to.push(`Trips: ${after.trips.length}`)
  }
  if (before.otherCharges.length !== after.otherCharges.length) {
    from.push(`Other Charges: ${before.otherCharges.length}`)
    to.push(`Other Charges: ${after.otherCharges.length}`)
  }
  return from.length ? { on, by, title: 'Updated Quotation', kind: 'update', from, to } : null
}

/** Next quotation number: production numbers grow with time; the mock keeps them unique by stepping from the highest one. */
export function nextId(list: Quotation[], offset = 0) {
  const top = Math.max(...list.map((q) => Number(q.id.split('-')[2])), 341125360)
  return `QT-2026-${top + 96 + offset}`
}

// ---------------------------------------------------------------- story seeds

/**
 * The quotation created in the walkthrough (QUO-15 → QUO-23): "QATEST Quote 01", one One-day trip.
 * Production saved the 20 Dec 2026 start date as 19 Dec 2026 (time-zone shift), which every later
 * screenshot shows, so the seed keeps it.
 */
export function walkthroughQuotation(id = 'QT-2026-341125456', remarks?: string): Quotation {
  const q = base({
    id, title: 'QATEST Quote 01', bookingType: 'Term', customerCode: 'QATEST01', priceType: 'Per Day',
    contractStart: '2026-12-19', price: 0, tripSubTotal: 100,
    trips: [{ id: `${id}-t1`, tripType: 'One-day', capacity: 10, startDate: '2026-12-19', endDate: '2026-12-20', startTime: '04:00', endTime: '14:00', activeDays: 'Every 1 day', description: 'QATEST trip description' }],
    createdBy: CURRENT_USER, updatedBy: CURRENT_USER, createdOn: NOW, updatedOn: NOW,
  })
  q.history = [createEntry(q), tripEntry(q.trips[0], NOW, CURRENT_USER)]
  if (remarks) {
    const edited = { ...q, remarks, updatedOn: '2026-12-07T11:56:00' }
    edited.history = [...q.history, updateEntry(q, edited, edited.updatedOn, CURRENT_USER)!]
    return edited
  }
  return q
}

export type Seed = 'initial' | 'created' | 'edited' | 'duplicated'

export function seedQuotations(seed: Seed = 'initial'): Quotation[] {
  const list = initialQuotations()
  if (seed === 'initial') return list
  const own = walkthroughQuotation('QT-2026-341125456', seed === 'created' ? undefined : 'QATEST remark')
  if (seed === 'duplicated') {
    const copy = walkthroughQuotation('QT-2026-341125551', 'QATEST remark')
    copy.createdOn = copy.updatedOn = '2026-12-07T11:58:00'
    return [copy, own, ...list]
  }
  return [own, ...list]
}
