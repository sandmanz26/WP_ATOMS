// What the current design makes hard to see (31 Dec 2026), and how each option answers it. A new option needs a line here.
import type { Check } from '../../detailmix/MixPanel'
import { THEME } from '../../detailmix/theme'
import { HEAD_DATA } from './headstore'
import type { DrawerMix, PageMix, Shared } from './mix'

const CHECK: Record<Shared['check'], string> = {
  table: 'Its items beside each category', cols: 'A tick per item', rows: 'Its items beside each category', cards: 'Its items on each card', tiles: 'Still a number only', check: 'Its items below each category', plain: 'Its items below each category', icons: 'Its items beside each icon',
  tags: 'Its items as tags', byitem: 'Categories listed per item', count: 'A number, items on click', bar: 'Progress on top, items below', line: 'All on one line',
}
const TYRE: Record<Shared['tyre'], string> = { table: 'Condition column', fields: 'Condition per tyre', rows: 'Condition per tyre', cards: 'Condition on each card', sides: 'Left and right apart', state: 'Replace in a group on top', bad: 'Replace on top of the table', line: 'On one line' }
const NONE: Record<Shared['noSec'], string> = { line: 'Named in one line at the end', say: 'One short line per section', off: 'Left out without a word' }

const both = (m: Shared & { problems: string }): Check[] => [
  { need: 'What was checked needs a click per category', how: CHECK[m.check], slow: m.check === 'tiles' || m.check === 'count' },
  { need: '16 categories look the same, also without items', how: { line: 'The others in one line', count: 'The others on click', show: 'Still all 16', off: 'The others left out' }[m.checkNone], slow: m.checkNone === 'show' },
  { need: 'Which tyre needs attention', how: `${TYRE[m.tyre]}${m.problems === 'none' ? '' : ', and in the alerts'}` },
  { need: 'Empty Damage and Replacement take a lot of room', how: NONE[m.noSec], slow: m.noSec === 'off' },
  { need: 'What is missing before it can be sent for review', how: m.problems === 'none' ? 'Alerts are off' : m.problems === 'line' ? 'One line on top' : 'Listed on top', slow: m.problems === 'none' },
  { need: 'Date and time are two fields', how: HEAD_DATA.get().n > 0 && THEME.get().mix.under !== 'none' ? 'Together below the header' : m.joined === 'one' ? 'Together in one field' : 'Still a field each', slow: m.joined === 'sep' && !(HEAD_DATA.get().n > 0 && THEME.get().mix.under !== 'none') },
]
export const drawerAudit = (m: DrawerMix): Check[] => [
  { need: 'There is no quick look: every row opens a page', how: 'Opens beside the listing' },
  ...both(m),
  { need: 'Tyre Check makes the drawer long', how: { all: 'Shown', expand: 'Behind one click', page: 'On the page' }[m.extras], slow: m.extras === 'all' },
]
export const pageAudit = (m: PageMix): Check[] => both(m)
