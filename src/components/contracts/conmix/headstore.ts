// What stands in the row below the header of a contract, and the extra chips beside the status (user, 24 Dec 2026).
// One choice for the drawer and the page. What is left out goes to Basic Information. Engine: ../../detailmix/headdata.
import { defineHead } from '../../detailmix/headdata'

export const DATA = { period: 'Contract Period', price: 'Price', ptype: 'Price Type', type: 'Booking Type', code: 'Customer Code', group: 'Contract Group' } as const
export type DataKey = keyof typeof DATA
export const CHIPS: DataKey[] = ['type', 'ptype', 'group', 'code']
/** Two items in the default design (user, 24 Dec 2026). */
export const HEAD_DATA = defineHead<DataKey>({ store: 'contracts.head', url: /^customer-contract/, data: DATA, chips: CHIPS, max: 4, start: { 'Sky cards': 2 } })
