// UX audit of the UAT vehicle drawer and details page (22 and 29 Dec 2026), and how each option answers it. A new option
// needs a line here. The findings are written out in FLEET_KNOWLEDGE.
import type { Check } from '../../detailmix/MixPanel'
import { THEME } from '../../detailmix/theme'
import { HEAD_DATA } from './headstore'
import { SECTIONS, type DrawerMix, type PageMix, type Shared } from './mix'

const PAPERS: Record<Shared['papers'], string> = { fields: 'Number and date are still two fields', table: 'One row per certificate', rows: 'One line per certificate', cards: 'One card per certificate', soon: 'Soonest on top, with the time left', bars: 'Soonest on top, with a bar' }
const FILES: Record<DrawerMix['files'], string> = { list: 'One line per file', table: 'Type and file in columns', tiles: 'A tile per file', shots: 'Images with a preview', types: 'Documents and images apart' }
const shared = (m: Shared & { problems: string; headline: string }): Check[] => [
  { need: 'Can this vehicle be used: two tags among 18 equal fields', how: m.status === 'fields' ? 'Still two fields in Basic Information' : m.status === 'one' ? 'Vehicle Status beside the title' : 'Both statuses beside the title', slow: m.status === 'fields' },
  { need: 'The reason for a suspension stands at the very end', how: m.why === 'sub' ? 'Under the title' : m.why !== 'in' ? 'A section of its own' : m.problems === 'none' ? 'Still in Additional Information' : 'In the alerts on top', slow: m.why === 'in' && m.problems === 'none' },
  { need: 'Expiry dates are spread over four sections', how: m.bad === 'fold' ? 'All in one section, the valid ones on click' : m.bad !== 'none' ? 'What is not valid stands together on top' : m.dateAt === 'own' ? 'All in one section' : HEAD_DATA.get().n === 0 || THEME.get().mix.under === 'none' ? 'Still in their own sections' : 'The first one below the header, the rest in their own sections', slow: m.dateAt === 'in' && (HEAD_DATA.get().n === 0 || THEME.get().mix.under === 'none') },
  { need: 'A certificate and its date are two separate fields', how: PAPERS[m.papers], slow: m.papers === 'fields' },
  { need: 'A date that runs out next week says Valid', how: m.tag === 'due' || m.tag === 'days' || m.papers === 'soon' || m.papers === 'bars' ? 'Shows how many days are left' : m.problems === 'none' ? 'Still only Valid or Expired' : 'In the alerts on top', slow: m.tag !== 'due' && m.tag !== 'days' && m.papers !== 'soon' && m.papers !== 'bars' && m.problems === 'none' },
  { need: 'Eighteen fields without groups', how: { all: 'Still one list, shorter by what the header says', groups: 'In four groups', main: 'The main ones, the rest on click', brief: 'The main ones in the drawer, all on the page', rows: 'One line per field', table: 'One row per field' }[m.basic], slow: m.basic === 'all' },
  { need: 'Who to call: no phone numbers', how: m.phone === 'hide' ? 'Hidden, as in UAT' : 'Beside the names', slow: m.phone === 'hide' },
  { need: 'Who changed the record and when are apart', how: THEME.get().mix.rec === 'fields' ? 'Still two fields per event' : 'One entry per event', slow: THEME.get().mix.rec === 'fields' },
]
export const drawerAudit = (m: DrawerMix): Check[] => [
  ...shared(m),
  { need: 'An own vehicle takes six sections', how: { all: 'Still all of them', expand: 'Two of them on click', page: 'Two of them on the details page' }[m.extras], slow: m.extras === 'all' },
  ...(SECTIONS.shown(SECTIONS.get('drawer'), 'filelist') ? [{ need: 'Documents are only on the details page', how: FILES[m.files] }] : []),
]
export const pageAudit = (m: PageMix): Check[] => [
  ...shared(m),
  { need: 'The next step is hidden in Actions', how: 'Approve or Send for Approval is a button' },
  { need: 'An approver switches tabs to compare documents', how: m.tabs === 'none' ? 'Documents on the same page' : 'Still another tab', slow: m.tabs !== 'none' },
  { need: 'Files say nothing until they are opened', how: FILES[m.files] },
]
