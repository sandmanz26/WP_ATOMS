// Customer Contract state for this session (no backend). Listing, details and the edit pages mount
// separately, so an edit made on one shows on the others through this store.
import { useSyncExternalStore } from 'react'
import dayjs from 'dayjs'
import customParseFormat from 'dayjs/plugin/customParseFormat'
import relativeTime from 'dayjs/plugin/relativeTime'
import { mockContracts } from '@/data/mockData'
import type { BookingType, Contract } from '@/types/contract'

dayjs.extend(customParseFormat)
dayjs.extend(relativeTime)

export interface PriceEdit { /** Reason for Discount or Surcharge, part of Edit Made (MOVE-2590). */ why?: string; id: string; effectiveDate: string; editType: string; editMade: string; reason: string; addedBy: string }
export interface ContractRecord extends Contract {
  voided?: { on: string; by: string; reason: string }
  priceEdits?: PriceEdit[]
}

/** The sample contracts were last edited in April 2027, so "today" for this module sits just after. */
export const NOW = dayjs('2027-04-24T09:00:00')
export const ME = 'Heikke Ekkieh'

/* ── UAT's fixed lists (read 24 Dec 2026). Contracts take these from their quotation. ── */
export const BILLING_COMPANIES = ['Westpoint Transit', 'Westpoint Coach', 'Westpoint Tours', 'Westpoint Rapid']
export const ACCOUNTS_PAYABLE = ['DBS', 'UOB', 'OCBC']
export const PRICE_TYPES: Record<BookingType, NonNullable<Contract['priceType']>[]> = { Term: ['Per Month', 'Per Day', 'Per Trip'], 'Ad-hoc': ['Per Trip', 'Per Day', 'Lump Sum'] }
export const PAYMENT_TERMS: Record<BookingType, string[]> = {
  Term: ['7 days', '14 days', '30 days', '45 days', '60 days', '90 days', '120 days', 'Others'],
  'Ad-hoc': ['50% deposit upon confirmation', 'Full payment upfront', 'Cash on delivery', '7 days', '30 days', 'Others'],
}
/** Day of the month of a recurring invoice. There is no 29, 30, 31 or "last day". */
export const INVOICE_DAYS = Array.from({ length: 28 }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }))
export const REMARK_MAX = 50

let contracts: ContractRecord[] = mockContracts
const listeners = new Set<() => void>()
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }

export const useContracts = () => useSyncExternalStore(subscribe, () => contracts)
export const useContract = (id: string) => useContracts().find((c) => c.id === id)!

export function updateContracts(ids: string[], patch: Partial<ContractRecord>) {
  contracts = contracts.map((c) => (ids.includes(c.id) ? { ...c, ...patch, lastUpdatedOn: NOW.format('D MMM YYYY HH:mm'), lastUpdatedBy: ME } : c))
  listeners.forEach((l) => l())
}

/** Sample dates come as "18 Aug 2026", "31 Mar 2027 15:45" and "27 Sep 2024, 2:03pm". */
export const parse = (s: string) => dayjs(s, ['D MMM YYYY, h:mma', 'D MMM YYYY HH:mm', 'D MMM YYYY', 'DD MMM YYYY'], true)
export const fmtDate = (s: string) => parse(s).format('DD MMM YYYY')
export const fmtStamp = (s: string) => parse(s).format('DD MMM YYYY, h:mm a')
export const ago = (s: string) => parse(s).from(NOW)
export const period = (c: Contract) => `${fmtDate(c.contractPeriodStart)} - ${c.contractPeriodEnd ? fmtDate(c.contractPeriodEnd) : 'No End Date'}`

export const money = (n: number | null | undefined) =>
  n == null ? '-' : `$ ${n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`

export const isEnding = (c: Contract) => {
  if (c.status === 'Ended' || c.status === 'Voided' || !c.contractPeriodEnd) return false
  const days = parse(c.contractPeriodEnd).diff(NOW.startOf('day'), 'day')
  return days >= 0 && days <= 14
}

export const PRICE_HINT = 'Refers to either the actual total for 1st full month of service, or total quotation value, depending on booking and price type. View contract for details.'

/** Sub-total, discount, surcharge, GST and total of a contract's prices. */
export function priceOf(trips: number, charges: number, dType: '$' | '%' | undefined, d: number, sType: '$' | '%' | undefined, s: number) {
  const subtotal = trips + charges
  const discount = dType === '$' ? d : (d / 100) * subtotal
  const surcharge = sType === '$' ? s : (s / 100) * subtotal
  const gst = (subtotal - discount + surcharge) * 0.09
  return { subtotal, discount, surcharge, gst, total: subtotal - discount + surcharge + gst }
}
export const tripsTotal = (c: Contract) => c.trips.reduce((n, t) => n + (t.tripPrice ?? 0), 0)
export const chargesTotal = (c: Contract) => c.otherCharges.reduce((n, o) => n + (o.amount ?? 0), 0)
