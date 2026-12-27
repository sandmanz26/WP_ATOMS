// Sub-contractor Contracts mock data. UAT's listing (UAT_SPEC.md) shows the columns and the cards
// 22 Pending Price / 2 Ending; the rows below are samples that add up to those counts. Price and
// contract status values are assumptions (UAT was measured, not every value was recorded).

import dayjs from 'dayjs'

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
