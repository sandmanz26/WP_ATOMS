// Sub-contractor Contracts mock data. UAT's listing (UAT_SPEC.md) shows the columns and the cards
// 22 Pending Price / 2 Ending; the rows below are samples that add up to those counts. Price and
// contract status values are assumptions (UAT was measured, not every value was recorded).

import dayjs from 'dayjs'
import { money } from '../subconpayments/paymentsData'

export type ContractType = 'Pre-assigned' | 'Replacement'
export type PriceType = 'Per Trip' | 'Per Month'
export type PriceStatus = 'Pending Price' | 'Saved' | 'Confirmed'
export type ContractStatus = 'Upcoming' | 'Active' | 'Ending' | 'Ended'
export const PRICE_TYPES: PriceType[] = ['Per Trip', 'Per Month']
export const CONTRACT_STATUSES: ContractStatus[] = ['Upcoming', 'Active', 'Ending', 'Ended']

export interface SubconContract {
  id: string
  subcon: string
  contractId: string
  contractType: ContractType
  startDate: string
  endDate: string
  customerCode: string
  /** Trip start, local time. */
  trips: string[]
  price?: number
  priceType?: PriceType
  priceStatus: PriceStatus
  status: ContractStatus
  updatedOn: string
  updatedBy: string
}

export const NOW = '2026-12-22T10:00:00'

const SUBCONS = ['Digital Tester', 'Sample Bus Services Pte Ltd', 'Molly Move', 'Kyz Corp', 'Edwin Transport', 'Green Line Shuttle']
const CUSTOMERS = ['Westpointdigital', 'A & A', 'Testing Customer 01']

export const SEED_CONTRACTS: SubconContract[] = Array.from({ length: 28 }, (_, i) => {
  const start = dayjs(NOW).startOf('day').subtract(i < 26 ? 60 - i * 4 : 200, 'day')
  const end = i < 2 ? dayjs(NOW).add(9 + i * 6, 'day') : i < 26 ? start.add(6, 'month') : start.add(3, 'month')
  const status: ContractStatus = i < 2 ? 'Ending' : i >= 26 ? 'Ended' : start.isAfter(NOW) ? 'Upcoming' : 'Active'
  // 22 of the 28 still wait for a price.
  const priced = i % 5 === 1
  const trip = start.add(1, 'day').hour(6 + (i % 4)).minute(i % 2 ? 30 : 5)
  return {
    id: `scc-${i + 1}`,
    subcon: SUBCONS[(i >> 1) % SUBCONS.length],
    contractId: `SC26${String(4900 - i * 7).padStart(5, '0')}`,
    contractType: i % 4 === 3 ? 'Pre-assigned' : 'Replacement',
    startDate: start.format('YYYY-MM-DD'),
    endDate: end.format('YYYY-MM-DD'),
    customerCode: CUSTOMERS[(i >> 1) % CUSTOMERS.length],
    trips: (i % 6 === 0 ? [trip, trip.add(1, 'day')] : [trip]).map((t) => t.format('YYYY-MM-DDTHH:mm:ss')),
    ...(priced ? { price: 85 + i * 5, priceType: i % 2 ? 'Per Trip' as const : 'Per Month' as const } : {}),
    priceStatus: priced ? (i % 3 ? 'Confirmed' : 'Saved') : 'Pending Price',
    status,
    updatedOn: dayjs(NOW).subtract(i * 3 + 1, 'day').format('YYYY-MM-DDTHH:mm:ss'),
    updatedBy: priced ? 'Daniel Roy' : 'System',
  }
})

export const HIGHLIGHTS: { key: string; label: string; match: (c: SubconContract) => boolean }[] = [
  { key: 'pending-price', label: 'Pending Price', match: (c) => c.priceStatus === 'Pending Price' },
  { key: 'ending', label: 'Ending', match: (c) => c.status === 'Ending' },
]

/** "/ Month" behind an amount. */
export const UNIT: Record<PriceType, string> = { 'Per Trip': '/ Trip', 'Per Month': '/ Month' }
export const priceText = (c: Pick<SubconContract, 'price' | 'priceType'>) => (c.price === undefined ? '-' : `${money(c.price)} ${UNIT[c.priceType ?? 'Per Trip']}`)

/** Why these contracts cannot be merged; undefined when they can. */
export function mergeProblem(list: SubconContract[]) {
  const same = (f: (c: SubconContract) => string) => new Set(list.map(f)).size === 1
  if (list.length < 2) return 'Please select at least 2 contracts to merge.'
  if (!same((c) => c.subcon) || !same((c) => c.customerCode) || !same((c) => c.contractType)) return 'Only contracts with the same sub-contractor, customer code and contract type can be merged.'
}
/** The first contract stays, with the dates and trips of all of them. */
export const mergeOf = (list: SubconContract[]): SubconContract => ({
  ...list[0],
  startDate: list.map((c) => c.startDate).sort()[0],
  endDate: list.map((c) => c.endDate).sort()[list.length - 1],
  trips: list.flatMap((c) => c.trips).sort(),
})
