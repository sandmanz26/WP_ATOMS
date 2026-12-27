// UX audit of the Default Incident drawer and page (23 Dec 2026), and how each option answers it.
// A new option needs a line here. Measured per option: INCIDENT_KNOWLEDGE "UX audit".
import type { Check } from '../../detailmix/MixPanel'
import { HEAD_DATA } from './headstore'
import { SECTIONS, type DrawerMix, type PageMix } from './mix'

const TRIP: Record<DrawerMix['schedule'], string> = { trip: 'Card with the start time first', rows: 'Still one row per field', columns: 'Short columns', line: 'One line', table: 'Table, all fields', two: 'Two columns, like the other sections', route: 'Route first, the rest smaller', who: 'Driver, vehicle and Fleet Owner first' }
const CATEGORY: Record<DrawerMix['category'], string> = { lines: 'Still said on every line', table: 'Still said on every row', group: 'Once, its offences below', rows: 'Once, its offences beside it', count: 'Once, offences on click' }
const COLS: Record<DrawerMix['categoryCols'], string> = { fit: 'As wide as the longest category', swap: 'Offence first, the category beside it', equal: 'Still half of the table', one: 'Category above the offence' }
const PENALTY: Record<DrawerMix['penalty'], string> = { fields: 'Four fields of the same weight', table: 'Column on the left', line: 'First on the line', amount: 'Large, on top' }
const RECORD: Record<DrawerMix['record'], string> = { fields: 'Still two fields per event', table: 'One row per event', line: 'One line per event', latest: 'Newest event, the rest on click' }
const CLAIMS: Record<DrawerMix['claims'], string> = { rows: 'Orange text per claim', table: 'Status column', cards: 'Orange text on each card', totals: 'Unpaid total first', status: 'Unpaid claims in a group on top' }
const sections = (m: Pick<DrawerMix, 'category' | 'categoryCols' | 'penalty' | 'record'>): Check[] => [
  { need: 'The category is repeated for every offence', how: CATEGORY[m.category], slow: m.category === 'lines' || m.category === 'table' },
  ...(m.category === 'table' ? [{ need: 'Offences wrap next to a wide category column', how: COLS[m.categoryCols], slow: m.categoryCols === 'equal' }] : []),
  { need: 'The penalty amount does not stand out', how: PENALTY[m.penalty], slow: m.penalty === 'fields' },
  { need: 'Who changed the record and when are apart', how: RECORD[m.record], slow: m.record === 'fields' },
]
const what = (h: DrawerMix['headline']): Check => ({ need: 'What happened comes after ten other fields', how: h === 'what' ? 'It is the title' : h === 'sentence' ? 'First words of the header' : 'Right under the title' })
const late = (facts: string): Check => ({ need: 'How late it was reported is not shown', how: facts === 'details' ? 'Days between, under Reported Date' : 'Days between, in the header' })

const notes = (a: DrawerMix['apart']): Check[] => (a === 'in' ? [] : [{ need: 'Long remarks push the short fields apart', how: a === 'both' ? 'Reason and Remarks in a section of their own' : 'Remarks in a section of its own' }])
/** The row below the header: fewer items is a shorter header, the rest is in Basic Information. */
const items = (): Check[] => { const { n } = HEAD_DATA.get(); return n === 3 ? [] : [{ need: 'Key facts below the header', how: n ? `${n} below the header, the rest in the details` : 'All in the details', slow: n === 0 }] }

export const drawerAudit = (m: DrawerMix): Check[] => [
  m.facts === 'details' && !['what', 'sentence'].includes(m.headline) ? { need: 'What happened comes after ten other fields', how: 'A section of its own, after Basic Information' } : what(m.headline),
  { need: 'What is still open is not shown', how: m.problems === 'none' ? 'Alerts are off' : m.problems === 'line' ? 'One line on top' : 'Listed on top', slow: m.problems === 'none' },
  late(m.facts), ...items(), ...notes(m.apart),
  { need: 'Related Schedule takes six fields', how: TRIP[m.schedule], slow: m.schedule === 'rows' },
  { need: 'Taxi Claims show a total only', how: m.order === 'claims' ? 'Each claim, as first section' : 'Total, number and paid or not' },
  ...(m.order === 'claims' || SECTIONS.shown(SECTIONS.get('drawer'), 'claimlist') ? [{ need: 'Which claims are still unpaid', how: CLAIMS[m.claims] }] : []), ...sections(m),
]
export const pageAudit = (m: PageMix): Check[] => [
  what(m.headline), late(m.facts), ...items(), ...notes(m.apart),
  { need: 'Related Schedule table is cut off on the right', how: TRIP[m.schedule] },
  { need: 'Timeline repeats the date on every row', how: { story: 'Each date once', table: 'Table, still a date per row', day: 'Each date once, a day opens on click', latest: 'Newest event, the rest on click' }[m.timeline], slow: m.timeline === 'table' },
  { need: 'Which claims are still unpaid', how: CLAIMS[m.claims] }, ...sections(m),
  { need: 'Attachments and weather take a third of the page', how: `${{ list: 'One line per file', table: 'Files in a table', tiles: 'Files as tiles' }[m.files]}, ${{ fields: 'weather in three fields', line: 'weather on one line', table: 'weather in one row' }[m.env]}` },
  { need: 'Empty fields take a row each', how: m.facts === 'details' ? 'Choose under Empty fields below' : 'Named in one line at the end', slow: m.facts === 'details' },
]
