// The parts and ready-made mixes of the vehicle drawer and details page. Engine: ../../detailmix/engine.
import { defineAlerts } from '../../detailmix/alerts'
import { defineBento, type MapRows } from '../../detailmix/bentomap'
import { defineMix, linkPage } from '../../detailmix/engine'
import { defineFields } from '../../detailmix/fields'
import { BAND, DRAWER_LAYOUT, FACTS, MODELS, OLD_HEADLINES, PAGE_LAYOUT, PAGE_TOP, PROBLEMS, STYLE, TABS, type MixOf } from '../../detailmix/parts'
import { defineSections } from '../../detailmix/sections'
import { FLEET_URL, HEAD_DATA } from './headstore'

const HEADLINE = { label: 'Headline', options: { plate: 'License Plate', kind: 'Plate and vehicle type', who: 'Plate and driver', pair: 'Two boxes', track: 'Registered to next expiry', ...MODELS } } as const
const STATUS = { label: 'Status', options: { chips: 'Chips in the header', one: 'Vehicle Status as chip only', fields: 'In Basic Information, as UAT', both: 'Both' } } as const
const WHY = { label: 'Status and approval', options: { in: 'In Additional Information', sub: 'Reason under the title too', rows: 'Own section, label rows', cards: 'Own section, cards', table: 'Own section, table' } } as const
const BASIC = { label: 'Basic Information', options: { all: 'One list', groups: 'In groups', main: 'Main fields, show more', brief: 'Main fields, the rest on the page', rows: 'Label rows', table: 'Table' } } as const
const PEOPLE = { label: 'Owner and driver', options: { in: 'In Basic Information', rows: 'Own section, label rows', cards: 'Own section, cards', faces: 'Own section, with initials', table: 'Own section, table' } } as const
/** The same looks and names as "Other parties" of an incident. */
const OWNERS = { label: 'Fleet owners', options: { text: 'One text', lines: 'One per line', short: 'First two, show more', tags: 'Tags', people: 'With initials' } } as const
const PHONE = { label: 'Phone numbers', options: { hide: 'Hidden', below: 'Below the name', line: 'Beside the name' } } as const
const NAMES = { label: 'Long names', options: { cut: 'Cut, full name on hover', full: 'In full' } } as const
const JOINED = { label: 'Carpark and diesel tag', options: { sep: 'A field each', one: 'One field together' } } as const
const PIN = { label: 'Diesel Tag Pin', options: { show: 'Shown', click: 'Shown on click' } } as const
const AGES = { label: 'Time ago at Registration Date', options: { show: 'Shown', hide: 'Hidden' } } as const
const APART = { label: 'Notes section', options: { in: 'In Basic Information', own: 'Own section' } } as const
const DATE_AT = { label: 'Expiry dates', options: { in: 'In their own sections', own: 'All in one section' } } as const
/** The page may bring the dates together while the drawer stays as UAT. */
const DATES_HERE = { label: 'Expiry dates on this page', options: { same: 'As the drawer', own: 'All in one section', left: 'All in one section, with time left' } } as const
/** What the page's own choice makes of the shared ones. */
export const datesOn = (m: PageMix): PageMix => (m.datesHere === 'same' ? m : { ...m, dateAt: 'own', ...(m.datesHere === 'left' && m.tag !== 'none' && { tag: 'days' }) })
const PAPERS = { label: 'Certificates and dates', options: { fields: 'Fields', table: 'Table', rows: 'Label rows', cards: 'Cards', soon: 'Soonest first', bars: 'Time left' } } as const
const TAG = { label: 'Valid and Expired', options: { all: 'Tag on every date', due: 'Only when expired or due soon', days: 'Tag and time left', none: 'Date only' } } as const
const EQUIP = { label: 'In-Vehicle Equipment', options: { fields: 'Fields', rows: 'Label rows', table: 'Table', tiles: 'Tiles', group: 'Pending first', line: 'One line', check: 'Checklist, two columns', checkrows: 'Checklist, one per line', checkbox: 'Checklist with boxes', checkfirst: 'Checklist, open ones first', checkbar: 'Checklist with progress', checktable: 'Checklist as a table', checkline: 'Checklist in one line' } } as const
const SPECS = { label: 'Specifications', options: { fields: 'Fields', rows: 'Label rows', table: 'Table', line: 'One line', lead: 'Make and model first' } } as const
const FINANCE = { label: 'Financial Data', options: { fields: 'Fields', rows: 'Label rows', table: 'Table', split: 'Vehicle and insurance apart', amount: 'Amounts first' } } as const
const FILES = { label: 'Images & Documents', options: { list: 'List', table: 'Table', tiles: 'Tiles', shots: 'With previews', types: 'Images and documents apart' } } as const
const PHOTO = { label: 'Vehicle photo', options: { none: 'None', top: 'Above the sections', basic: 'In Basic Information' } } as const
const EXTRAS = { label: 'Specifications and Financial Data', options: { all: 'Shown', expand: 'Show more', page: 'On the page' } } as const

/** One section for what is not valid, see ./notvalid. */
const BAD = { label: 'Not valid only', options: { none: 'With the rest', list: 'Own section, one line each', fields: 'Own section, fields', rows: 'Own section, label rows', table: 'Own section, table', cards: 'Own section, cards', state: 'Own section, by status', names: 'Own section, names only', fold: 'All dates, valid ones on click' } } as const
const BAD_WHAT = { label: 'What goes in it', options: { over: 'Expired', due: 'Expired and due soon', all: 'Also pending checks' } } as const
const BAD_AT = { label: 'In their usual section', options: { out: 'Taken out', stay: 'Shown there too' } } as const

/** The third check of a vehicle; the equipment has the others. Works with a checklist. */
const BUS_AT = { label: 'Bus Check', options: { basic: 'In Basic Information', list: 'In the checklist' } } as const
export const isCheck = (equip: string) => equip.startsWith('check')

/** On the drawer and the page alike. */
const SHARED = {
  status: STATUS, why: WHY, basic: BASIC, people: PEOPLE, owners: OWNERS, phone: PHONE, names: NAMES, joined: JOINED, pin: PIN, ages: AGES, apart: APART,
  dateAt: DATE_AT, papers: PAPERS, tag: TAG, equip: EQUIP, specs: SPECS, finance: FINANCE, photo: PHOTO,
} as const
/** Newer ones stand last in the address. */
const LATE = { bad: BAD, badWhat: BAD_WHAT, badAt: BAD_AT, busAt: BUS_AT } as const
const D_PARTS = {
  layout: DRAWER_LAYOUT, headline: HEADLINE, band: BAND, facts: FACTS, problems: PROBLEMS,
  order: { label: 'Order', options: { usual: 'As UAT', dates: 'Expiry dates first', about: 'Basic Information, then dates', people: 'Owner and driver first', equip: 'Equipment first' } },
  ...SHARED, files: FILES, extras: EXTRAS, ...LATE, ...STYLE,
} as const
const P_PARTS = { layout: PAGE_LAYOUT, top: PAGE_TOP, headline: HEADLINE, band: BAND, facts: FACTS, problems: PROBLEMS, ...SHARED, files: FILES, tabs: TABS, datesHere: DATES_HERE, ...LATE, ...STYLE } as const
export type DrawerMix = MixOf<typeof D_PARTS>
export type PageMix = MixOf<typeof P_PARTS>
/** What a look of a section reads; the same on both. */
export type Shared = MixOf<typeof SHARED & typeof LATE>

const boxed = (s: string) => s === 'cards' || s === 'outline' || s === 'soft'

export const BASIC_LABELS = ['Vehicle Status', 'Approval Status', 'Fleet Owner', 'Chassis Number', 'Vehicle Type', 'Diesel Tag Number', 'Diesel Tag Pin', 'Driver', 'Passenger Capacity', 'Bus Check', 'Registration Date', 'Purchase Date', 'Road Tax Expiry Date', 'Assigned Carpark Operator', 'Assigned Carpark Number', 'Assigned Carpark Address', 'Country of Registration', 'Remarks']
/** Basic Information and equipment have the long lists; the other sections are switched off as a whole. */
export const FIELDS = defineFields({ store: 'fleet.fields', url: FLEET_URL, labels: [...BASIC_LABELS, 'CCTV', 'ICCID Number', 'GPS', 'Safety Belt Check', 'Fire Extinguisher Expiry Date', 'First Aid Kit', 'On-board Unit Number', 'Electronic Display System', 'Speaker System'] })
export const ALERTS = defineAlerts({ store: 'fleet.alerts', url: FLEET_URL, kinds: { expired: 'Expired', soon: 'Expires within 30 days', cause: 'Suspended, deactivated or rejected', driver: 'No driver', checks: 'Pending checks', gaps: 'Not filled in yet' } })
export const SECTIONS = defineSections({
  store: 'fleet.sections', url: FLEET_URL, rest: { drawer: 'basic', page: 'basic' },
  kinds: {
    invalid: { label: 'Not Valid' },
    basic: { label: 'Basic Information' }, people: { label: 'Fleet Owner and Driver' }, state: { label: 'Vehicle and Approval Status' }, notes: { label: 'Remarks' },
    papers: { label: 'Certificates & Permits, or Expiry Dates' }, equip: { label: 'In-Vehicle Equipment' }, specs: { label: 'Specifications' }, finance: { label: 'Financial Data' },
    filelist: { label: 'Images & Documents', only: 'drawer', extra: true }, files: { label: 'Images & Documents', only: 'page' }, record: { label: 'Additional Information' },
  },
})
const AS_UAT = { headline: 'plate', status: 'chips', why: 'sub', basic: 'all', people: 'in', owners: 'text', phone: 'hide', names: 'cut', joined: 'sep', pin: 'show', ages: 'show', apart: 'in', dateAt: 'in', papers: 'fields', tag: 'all', equip: 'fields', specs: 'fields', finance: 'fields', photo: 'none', files: 'list', extras: 'all', order: 'usual', bad: 'none', badWhat: 'over', badAt: 'out', busAt: 'basic' } as const

const GROUPS = {
  basic: { label: 'Basic Information', keys: ['basic', 'joined', 'pin', 'ages', 'photo', '@fields'] },
  people: { label: 'Owner and driver', keys: ['people', 'owners', 'phone', 'names'] },
  why: { label: 'Status and approval', keys: ['status', 'why'] },
  notes: { label: 'Remarks', keys: ['apart'] },
  dates: { label: 'Certificates and expiry dates', keys: ['bad', 'badWhat', 'badAt', 'dateAt', 'papers', 'tag'] },
  equip: { label: 'In-Vehicle Equipment', keys: ['equip', 'busAt'] },
  own: { label: 'Specifications and Financial Data', note: 'Own vehicles only.', keys: ['specs', 'finance'] },
}
/** Rows that change nothing now. */
const still = (m: Shared, on: (k: string) => boolean): (keyof Shared)[] => {
  const basic = on('basic'); const apart = m.people !== 'in'
  const people = apart ? on('people') : basic
  return [
    ...(on('invalid') ? [] : ['bad'] as const), ...(m.bad === 'none' || !on('invalid') ? ['badWhat', 'badAt'] as const : m.bad === 'fold' ? ['badAt'] as const : []),
    ...(basic ? [] : ['basic', 'joined', 'pin', 'ages', 'photo'] as const).filter((k) => k !== 'photo' || m.photo !== 'top'),
    ...(people && (!apart || m.people === 'table') ? [] : ['owners'] as const), ...(people ? [] : ['phone', 'names'] as const),
    ...(on('papers') ? [] : ['papers'] as const), ...(on('equip') ? [] : ['equip'] as const), ...(on('equip') && isCheck(m.equip) ? [] : ['busAt'] as const), ...(on('specs') ? [] : ['specs'] as const), ...(on('finance') ? [] : ['finance'] as const),
  ]
}
export const drawerMix = defineMix({
  groups: [{ label: 'Header', keys: ['headline'] }, GROUPS.why, GROUPS.basic, GROUPS.people, GROUPS.notes, GROUPS.dates, GROUPS.equip, { ...GROUPS.own, keys: ['extras', ...GROUPS.own.keys] }, { label: 'Images & Documents', keys: ['files'] }],
  sections: SECTIONS, fields: FIELDS, alerts: ALERTS, alertNote: 'The dates keep their own tag in the sections.',
  more: { use: () => HEAD_DATA.isSet(HEAD_DATA.use()), reset: HEAD_DATA.reset, text: HEAD_DATA.text },
  idle: (m) => {
    const on = (k: string) => SECTIONS.shown(SECTIONS.get('drawer'), k)
    return [...still(m, on), ...(on('filelist') ? [] : ['files' as const]), ...(m.extras === 'page' ? ['specs' as const, 'finance' as const] : []), ...(on('specs') || on('finance') ? [] : ['extras' as const])]
  },
  url: FLEET_URL, store: 'fleet.drawer.content', module: 'Fleet', removed: { headline: OLD_HEADLINES }, since: ['bad', 'badWhat', 'badAt', 'busAt'], parts: D_PARTS,
  suggested: {
    Calm: { ...AS_UAT },
    // Default as well: short like the Trips and Customer Contract drawers (user, 30 Dec 2026); the rest is on the page.
    'Sky cards': { ...AS_UAT, basic: 'brief', order: 'about', papers: 'table', dateAt: 'own', tag: 'days', extras: 'page' },
    Airy: { ...AS_UAT, basic: 'main', papers: 'rows', tag: 'due', equip: 'line', specs: 'line', extras: 'expand' },
    Blue: { ...AS_UAT, headline: 'kind', papers: 'table', equip: 'group' },
    Numbers: { ...AS_UAT, papers: 'bars', dateAt: 'own', equip: 'tiles', finance: 'amount', order: 'dates' },
    'Grey top': { ...AS_UAT, basic: 'rows', papers: 'rows', equip: 'rows', specs: 'rows', finance: 'rows' },
    Soft: { ...AS_UAT, people: 'cards', papers: 'cards', equip: 'tiles', order: 'people' },
    Story: { ...AS_UAT, basic: 'main', apart: 'own', papers: 'soon', tag: 'days', equip: 'group', extras: 'expand' },
    Inset: { ...AS_UAT, people: 'faces', papers: 'soon', phone: 'below' },
    'Side titles': { ...AS_UAT, basic: 'rows', papers: 'rows', equip: 'rows', specs: 'rows', finance: 'rows', extras: 'expand' },
    // Default 2 as well.
    Tiles: { ...AS_UAT, papers: 'table', joined: 'one', equip: 'fields', specs: 'lead', finance: 'split' },
    Grouped: { ...AS_UAT, basic: 'groups', papers: 'rows', equip: 'rows', specs: 'rows', finance: 'rows' },
    Ticket: { ...AS_UAT, headline: 'who', dateAt: 'own', papers: 'soon', extras: 'page', order: 'dates' },
    Outline: { ...AS_UAT, why: 'cards', papers: 'table', equip: 'table', specs: 'table', finance: 'table' },
    Lean: { ...AS_UAT, basic: 'main', papers: 'soon', tag: 'due', equip: 'line', specs: 'line', extras: 'page' },
    'Two up': { ...AS_UAT, people: 'rows', phone: 'below', papers: 'cards', equip: 'group', order: 'people' },
    Classic: { ...AS_UAT },
  },
  tidy: (m) => (m.radius === '0' && (boxed(m.surface) || m.layout === 'group') ? { ...m, radius: '8' } : m),
})

/** Boxes of the page: basic, people, state, notes, papers, equip, specs, finance, files, record, photo. */
const SIDE: MapRows = [[{ w: 8, keys: ['photo', 'basic', 'papers', 'equip', 'files'] }, { w: 4, keys: ['people', 'state', 'notes', 'specs', 'finance', 'record'] }]]
/** The pattern of the Trips and Customer Contract pages (user, 30 Dec 2026: "sesuaikan lagi yang fleet detail agar sesuai"): the wide
 *  column has the tables people work with, the narrow one starts with Basic Information and ends with Additional Information. */
const HOUSE: MapRows = [
  [{ w: 12, keys: ['invalid'] }],
  [{ w: 8, keys: ['photo', 'papers', 'equip', 'finance', 'files'] }, { w: 4, keys: ['basic', 'people', 'state', 'notes', 'specs', 'record'] }],
]
export const BOXES = defineBento({ store: 'fleet.page.bento', url: FLEET_URL, start: { default: HOUSE }, presets: {
  'As Trips and Customer Contract': HOUSE,
  'Facts on the right': SIDE,
  'Facts on the left': [[SIDE[0][1], SIDE[0][0]]],
  'Dates first': [[{ w: 12, keys: ['papers'] }], [{ w: 8, keys: ['photo', 'basic', 'equip'] }, { w: 4, keys: ['people', 'state', 'notes', 'record'] }], [{ w: 6, keys: ['specs'] }, { w: 6, keys: ['finance'] }], [{ w: 12, keys: ['files'] }]],
  'Documents beside the data': [[{ w: 7, keys: ['basic', 'papers', 'equip'] }, { w: 5, keys: ['photo', 'files', 'people', 'state', 'notes', 'record'] }], [{ w: 6, keys: ['specs'] }, { w: 6, keys: ['finance'] }]],
  'Three columns': [[{ w: 12, keys: ['basic'] }], [{ w: 4, keys: ['photo', 'people', 'equip'] }, { w: 4, keys: ['papers', 'specs'] }, { w: 4, keys: ['finance', 'state', 'notes', 'record'] }], [{ w: 12, keys: ['files'] }]],
  'Two halves': [[{ w: 6, keys: ['photo', 'basic', 'equip', 'files'] }, { w: 6, keys: ['people', 'state', 'papers', 'specs', 'finance', 'notes', 'record'] }]],
} })
export const fleetLink = linkPage({
  groups: [{ label: 'Header', keys: ['headline'] }, GROUPS.why, GROUPS.basic, GROUPS.people, GROUPS.notes, { ...GROUPS.dates, keys: ['datesHere', ...GROUPS.dates.keys] }, GROUPS.equip, GROUPS.own, { label: 'Images & Documents', keys: ['files'] }, { label: 'Page layout', keys: ['tabs'] }],
  bento: BOXES, store: 'fleet.page.content', url: FLEET_URL, drawer: drawerMix, parts: P_PARTS,
  base: { ...Object.fromEntries(Object.entries(AS_UAT).filter(([k]) => k !== 'order' && k !== 'extras')), tabs: 'none', datesHere: 'same' },
  shared: ['headline', ...(Object.keys(SHARED) as (keyof typeof SHARED)[]), ...(Object.keys(LATE) as (keyof typeof LATE)[])],
  address: ['files', 'tabs', 'datesHere'],
  idle: (m) => { const on = (k: string) => SECTIONS.shown(SECTIONS.get('page'), k); return [...still(m, on), ...(on('files') ? [] : ['files']), ...(m.datesHere === 'same' ? [] : ['dateAt'])] },
  // A look chosen for the drawer's own list is a choice for the page too.
  versions: (['list', 'shots', 'tiles', 'table', 'types', 'shots'] as const).map((own) => (d: DrawerMix) => ({ files: d.files === 'list' ? own : d.files })),
  tidy: (m) => (m.radius === '0' && boxed(m.surface) ? { ...m, radius: '8' } : m),
})
