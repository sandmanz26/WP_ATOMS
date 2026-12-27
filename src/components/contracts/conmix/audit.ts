// UX audit of the Default Customer Contract drawer and page (23 Dec 2026), and how each option answers it.
// A new option needs a line here. Measured per option: CUSTOMER_CODE "UX audit".
import type { Check } from '../../detailmix/MixPanel'
import { TABLES, VIEWS } from './tripviews'
import { SECTIONS, type DrawerMix as D, type PageMix as P } from './mix'

const ends = (m: Pick<D, 'headline' | 'period'>): Check => ({ need: 'When it ends has to be worked out', how: m.headline === 'dates' || m.period === 'progress' ? 'Time left, with a progress line' : 'Time left, beside the dates' })
/** Below the header, next to the price: is the line about time or money? */
const LINE: Record<string, string> = { timeline: 'Start, now and end written out', scale: 'A box per month, this month filled', dots: 'A dot per month, this month larger', left: 'Months passed and months left in words', own: 'Period in a row of its own, below the price', edge: 'This month in words and as a mark on the line', slim: 'This month in words and as a mark on the line' }
const line = (below: string): Check[] => (['none', 'ring', 'three'].includes(below) ? [] : [{ need: 'The line can be read as a price', how: LINE[below] ?? 'Titled Contract Period, this month marked' }])
/** The drawer has the total of the charges nowhere else. */
const total = (m: { chargesNote: string }): Check => ({ need: 'What the other charges add up to', how: ['all', 'total'].includes(m.chargesNote) ? 'Beside the title Other Charges' : 'Not in the drawer, on the page', slow: !['all', 'total'].includes(m.chargesNote) })
const same: Check = { need: 'Same start time and days on every trip', how: 'Said once above the trips' }

const AFTER: Record<string, string> = { time: 'Grouped by start time', days: 'Grouped by active days', kind: 'A box per trip type', sum: 'Numbers first, then the names', fold: 'Names only, details on click' }
export const drawerAudit = (m: D): Check[] => [
  ends(m), ...line(m.below), same,
  { need: 'Trips fill the drawer', how: m.trips in VIEWS ? AFTER[m.trips] ?? 'The first ones, the rest on click' : m.trips === 'table' || m.trips in TABLES ? 'Table, the first ones, the rest on click' : 'Three first, the rest on click' },
  ...(SECTIONS.shown(SECTIONS.get('drawer'), 'charges') ? [{ need: 'Other Charges: no amounts, second page hidden', how: m.charges === 'line' ? 'Names on one line' : 'Amounts, three first' }, total(m)] : [{ need: 'Other Charges: no amounts, second page hidden', how: 'On the details page', slow: true }]),
  { need: 'Who to call is missing', how: m.order === 'customer' ? 'Customer Details, first section' : 'On the details page', slow: m.order !== 'customer' },
]
export const pageAudit = (m: P): Check[] => [
  ends(m), ...line(m.below), same,
  { need: 'Full month total is small and far right', how: m.grid !== 'same' ? 'Large, in a box of its own' : m.price === 'columns' ? 'Large, with its parts beside it' : 'Receipt with the total at the end' },
  { need: 'Price Change History is not newest first', how: m.history === 'rows' ? 'Newest first, one line each' : 'Newest first, in a table' },
]
