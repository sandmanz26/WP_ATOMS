// The parts and ready-made mixes of the Service & Maintenance drawer and details page. Engine: ../../detailmix/engine.
// Colours, radius, spacing, tables and Additional Information are theme, the same in every module; only content is here.
// Options that exist in Fleet or Incidents have the same name.
import { defineAlerts } from '../../detailmix/alerts'
import { defineBento, type MapRows } from '../../detailmix/bentomap'
import { defineMix, linkPage } from '../../detailmix/engine'
import { defineFields } from '../../detailmix/fields'
import { BAND, DRAWER_LAYOUT, FACTS, MODELS, OLD_HEADLINES, PAGE_LAYOUT, PAGE_TOP, PER_ROW, PROBLEMS, STYLE, TABS, type MixOf } from '../../detailmix/parts'
import { defineSections } from '../../detailmix/sections'
import { HEAD_DATA, SM_URL } from './headstore'

const HEADLINE = { label: 'Headline', options: { job: 'Job Type and Vehicle', sno: 'S/No', pair: 'Two boxes', track: 'Start to end', ...MODELS } } as const
const BASIC = { label: 'Basic Information', options: { all: 'One list', groups: 'In groups', rows: 'Label rows', table: 'Table' } } as const
const JOINED = { label: 'Start and end', options: { sep: 'A field each', one: 'Date and time together' } } as const
const APART = { label: 'Notes section', options: { in: 'In Basic Information', own: 'Own section' } } as const
const ATTACH = { label: 'Attachment', options: { in: 'In Basic Information', list: 'Own section, list', table: 'Own section, table', tiles: 'Own section, tiles' } } as const
const CHECK = { label: 'Preventive Maintenance Checklist', options: { table: 'Table', cols: 'Table, tick per item', rows: 'Label rows', cards: 'Cards', tiles: 'Tiles', check: 'Checklist, two columns', plain: 'Ticks in columns', icons: 'Icons in columns', tags: 'Tags', byitem: 'Grouped by item', count: 'Count per category', bar: 'Checklist with progress', line: 'One line' } } as const
const CHECK_NONE = { label: 'Categories without items', options: { line: 'Named in one line', count: 'Number, names on click', show: 'Shown with the rest', off: 'Hidden' } } as const
const CHECK_ICON = { label: 'Icons of the checklist', options: { none: 'None', plain: 'Beside the name', tile: 'In a soft tile' } } as const
const TYRE = { label: 'Tyre Check', options: { table: 'Table', fields: 'Fields', rows: 'Label rows', cards: 'Cards', sides: 'Left and right', state: 'By condition', bad: 'Worn and Replace first', line: 'One line' } } as const
const TYRE_MARK = { label: 'Color of the condition', options: { due: 'Worn and Replace', bad: 'Only Replace', none: 'None' } } as const
const DAMAGE = { label: 'Damage and Replacement', options: { list: 'List', number: 'Numbered', table: 'Table', cards: 'Cards', line: 'One line' } } as const
const DAMAGE_AT = { label: 'Damage and Replacement sections', options: { one: 'One section', two: 'A section each' } } as const
const EMPTY_SEC = { label: 'Empty sections', options: { line: 'Named in one line at the end', say: 'Shown, Not filled in', off: 'Hidden' } } as const
const EXTRAS = { label: 'Tyre Check in the drawer', options: { all: 'Shown', expand: 'Show more', page: 'On the page' } } as const

/** On the drawer and the page alike. */
const SHARED = { basic: BASIC, joined: JOINED, apart: APART, attach: ATTACH, check: CHECK, checkNone: CHECK_NONE, checkIcon: CHECK_ICON, tyre: TYRE, tyreMark: TYRE_MARK, damage: DAMAGE, damageAt: DAMAGE_AT, noSec: EMPTY_SEC, basicPer: PER_ROW, tyrePer: { ...PER_ROW, label: 'Tyre Check, fields per row' } } as const
const D_PARTS = {
  layout: DRAWER_LAYOUT, headline: HEADLINE, band: BAND, facts: FACTS, problems: PROBLEMS,
  order: { label: 'Order', options: { usual: 'As UAT', check: 'Checklist first', tyres: 'Tyre Check first', damage: 'Damage and Replacement first' } },
  ...SHARED, extras: EXTRAS, ...STYLE,
} as const
const P_PARTS = { layout: PAGE_LAYOUT, top: PAGE_TOP, headline: HEADLINE, band: BAND, facts: FACTS, problems: PROBLEMS, ...SHARED, tabs: TABS, ...STYLE } as const
export type DrawerMix = MixOf<typeof D_PARTS>
export type PageMix = MixOf<typeof P_PARTS>
/** What a look of a section reads; the same on both. */
export type Shared = MixOf<typeof SHARED>

const boxed = (s: string) => s === 'cards' || s === 'outline' || s === 'soft'
/** Looks that draw a name per category, so there is room for its icon; "Icons in columns" always has them. */
const takesIcon = (check: string) => ['table', 'cols', 'rows', 'cards', 'tiles', 'check', 'bar', 'count'].includes(check)
/** Looks that can show a category without items. */
export const showsNone = (check: string) => check !== 'byitem' && check !== 'line'

export const FIELDS = defineFields({ store: 'service.fields', url: SM_URL, labels: ['S/No', 'Start Date', 'Start Time', 'End Date', 'End Time', 'Driver', 'Location', 'Vehicle', 'Job Type', 'Remarks', 'Attachment'] })
export const ALERTS = defineAlerts({ store: 'service.alerts', url: SM_URL, kinds: { tyres: 'Tyres to replace', gaps: 'Not filled in' } })
export const SECTIONS = defineSections({
  store: 'service.sections', url: SM_URL, rest: { drawer: 'basic', page: 'basic' },
  kinds: {
    basic: { label: 'Basic Information' }, notes: { label: 'Remarks' }, files: { label: 'Attachment' }, check: { label: 'Preventive Maintenance Checklist' }, tyres: { label: 'Tyre Check' },
    damage: { label: 'Damage' }, replacement: { label: 'Replacement' }, record: { label: 'Additional Information' },
  },
})
const AS_UAT = {
  headline: 'job', order: 'usual', basic: 'all', joined: 'sep', apart: 'in', attach: 'in', check: 'table', checkNone: 'line', checkIcon: 'none', tyre: 'table', tyreMark: 'due',
  damage: 'list', damageAt: 'one', noSec: 'line', basicPer: 'auto', tyrePer: 'auto', extras: 'all',
} as const

const GROUPS = [
  { label: 'Header', keys: ['headline'] },
  { label: 'Basic Information', keys: ['basic', 'basicPer', 'joined', '@fields'] },
  { label: 'Remarks and Attachment', keys: ['apart', 'attach'] },
  { label: 'Preventive Maintenance Checklist', keys: ['check', 'checkNone', 'checkIcon'] },
  { label: 'Tyre Check', keys: ['tyre', 'tyrePer', 'tyreMark'] },
  { label: 'Damage and Replacement', keys: ['damage', 'damageAt'] },
  { label: 'Empty sections', keys: ['noSec'] },
]
/** Rows that change nothing now. */
const still = (m: Shared, on: (k: string) => boolean): (keyof Shared)[] => [
  ...(on('basic') ? (['all', 'groups'].includes(m.basic) ? [] : ['basicPer'] as const) : ['basic', 'basicPer', 'joined'] as const),
  ...(on('check') ? [] : ['check'] as const), ...(on('check') && showsNone(m.check) ? [] : ['checkNone'] as const), ...(on('check') && takesIcon(m.check) ? [] : ['checkIcon'] as const),
  ...(on('tyres') ? (m.tyre === 'fields' ? [] : ['tyrePer'] as const) : ['tyre', 'tyrePer', 'tyreMark'] as const),
  ...(on('damage') || on('replacement') ? [] : ['damage'] as const), ...(on('damage') && on('replacement') ? [] : ['damageAt'] as const),
]
export const drawerMix = defineMix({
  groups: GROUPS.map((g) => (g.label === 'Tyre Check' ? { ...g, keys: ['extras', ...g.keys] } : g)),
  sections: SECTIONS, fields: FIELDS, alerts: ALERTS,
  more: { use: () => HEAD_DATA.isSet(HEAD_DATA.use()), reset: HEAD_DATA.reset, text: HEAD_DATA.text },
  idle: (m) => {
    const on = (k: string) => SECTIONS.shown(SECTIONS.get('drawer'), k)
    return [...still(m, on), ...(on('tyres') ? [] : ['extras' as const]), ...(m.extras === 'page' && on('tyres') ? ['tyre' as const, 'tyrePer' as const, 'tyreMark' as const] : [])]
  },
  url: SM_URL, store: 'service.drawer.content', module: 'Service & Maintenance', removed: { headline: OLD_HEADLINES }, parts: D_PARTS,
  suggested: {
    Calm: { ...AS_UAT },
    // Default as well. Tyre Check stays in the drawer: the theme hides the line that names what only the page has. Empty
    // sections stay too, as in the Incident drawer.
    'Sky cards': { ...AS_UAT, noSec: 'say' },
    Airy: { ...AS_UAT, joined: 'one', check: 'line', tyre: 'line', damage: 'line', extras: 'expand' },
    Blue: { ...AS_UAT, check: 'check', tyre: 'bad' },
    Numbers: { ...AS_UAT, check: 'bar', tyre: 'cards', damage: 'number' },
    'Grey top': { ...AS_UAT, basic: 'rows', check: 'rows', tyre: 'rows' },
    Soft: { ...AS_UAT, check: 'tiles', tyre: 'cards', damage: 'cards' },
    Story: { ...AS_UAT, apart: 'own', check: 'byitem', tyre: 'bad', extras: 'expand' },
    Inset: { ...AS_UAT, check: 'icons', tyre: 'sides' },
    'Side titles': { ...AS_UAT, basic: 'rows', check: 'rows', tyre: 'rows', extras: 'expand' },
    // Default 2 as well.
    Tiles: { ...AS_UAT, joined: 'one', check: 'rows', tyre: 'fields', damageAt: 'two', noSec: 'say' },
    Grouped: { ...AS_UAT, basic: 'groups', check: 'rows', tyre: 'state' },
    Ticket: { ...AS_UAT, joined: 'one', check: 'count', extras: 'page', order: 'damage' },
    Outline: { ...AS_UAT, attach: 'list', check: 'cards', damage: 'table', damageAt: 'two' },
    Lean: { ...AS_UAT, joined: 'one', check: 'line', tyre: 'line', extras: 'page' },
    'Two up': { ...AS_UAT, apart: 'own', check: 'plain', order: 'check' },
    Classic: { ...AS_UAT },
  },
  tidy: (m) => (m.radius === '0' && (boxed(m.surface) || m.layout === 'group') ? { ...m, radius: '8' } : m),
})

/** The pattern of the other details pages: what people read first and the long tables in the wide column, the short
 *  sections in the narrow one, which ends with Additional Information. */
const HOUSE: MapRows = [[{ w: 8, keys: ['basic', 'check', 'damage', 'replacement'] }, { w: 4, keys: ['tyres', 'notes', 'files', 'record'] }]]
export const BOXES = defineBento({ store: 'service.page.bento', url: SM_URL, start: { default: HOUSE }, presets: {
  'Basic Information first': HOUSE,
  'Facts on the right': [[{ w: 8, keys: ['check', 'tyres', 'damage', 'replacement'] }, { w: 4, keys: ['basic', 'notes', 'files', 'record'] }]],
  'Facts on the left': [[{ w: 4, keys: ['basic', 'notes', 'files', 'record'] }, { w: 8, keys: ['check', 'tyres', 'damage', 'replacement'] }]],
  'Checklist first': [[{ w: 12, keys: ['check'] }], [{ w: 7, keys: ['basic', 'notes', 'files'] }, { w: 5, keys: ['tyres', 'damage', 'replacement', 'record'] }]],
  'Three columns': [[{ w: 12, keys: ['basic'] }], [{ w: 4, keys: ['check'] }, { w: 4, keys: ['tyres'] }, { w: 4, keys: ['damage', 'replacement', 'notes', 'files', 'record'] }]],
  'Two halves': [[{ w: 6, keys: ['basic', 'notes', 'files', 'damage', 'replacement'] }, { w: 6, keys: ['check', 'tyres', 'record'] }]],
} })
/** The page's own choice, although the drawer has them too. */
const HERE = ['check', 'checkNone', 'checkIcon', 'tyre', 'noSec', 'basicPer', 'tyrePer'] as const
export const smLink = linkPage({
  groups: [...GROUPS, { label: 'Page layout', keys: ['tabs'] }],
  bento: BOXES, store: 'service.page.content', url: SM_URL, drawer: drawerMix, parts: P_PARTS,
  base: { ...Object.fromEntries(Object.entries(AS_UAT).filter(([k]) => k !== 'order' && k !== 'extras')), tabs: 'none' },
  shared: ['headline', ...(Object.keys(SHARED) as (keyof typeof SHARED)[]).filter((k) => !(HERE as readonly string[]).includes(k))],
  address: ['tabs', ...HERE],
  // As the equipment of a vehicle on its page; the drawer keeps its own.
  starts: { default: { check: 'cols', checkIcon: 'plain', noSec: 'say', basicPer: '3' } },
  idle: (m) => still(m, (k) => SECTIONS.shown(SECTIONS.get('page'), k)),
  // A look chosen for the drawer is a choice for the page too; from the table each version has its own.
  versions: (['table', 'cols', 'cards', 'byitem', 'icons', 'plain'] as const).map((own) => (d: DrawerMix) => ({ check: d.check === 'table' ? own : d.check, checkNone: d.checkNone, checkIcon: d.checkIcon, tyre: d.tyre, noSec: d.noSec })),
  tidy: (m) => (m.radius === '0' && boxed(m.surface) ? { ...m, radius: '8' } : m),
})
