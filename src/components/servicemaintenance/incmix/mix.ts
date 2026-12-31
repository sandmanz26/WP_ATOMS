// The parts and ready-made mixes of the Incident drawer and details page. Engine: ../../detailmix/engine.
import { defineBento, type MapRows } from '../../detailmix/bentomap'
import { defineMix, linkPage } from '../../detailmix/engine'
import { defineAlerts } from '../../detailmix/alerts'
import { defineFields } from '../../detailmix/fields'
import { defineSections } from '../../detailmix/sections'
import { DETAILS } from './DetailLooks'
import { HEAD_DATA } from './headstore'
import { PARTY_LOOKS } from './Parties'
import { BAND, DRAWER_LAYOUT, EXTRAS, FACTS, MODELS, OLD_HEADLINES, PAGE_LAYOUT, PAGE_TOP, PROBLEMS, STYLE, TABS, type MixOf, PER_ROW } from '../../detailmix/parts'

const HEADLINE = { label: 'Headline', options: { number: 'Incident No.', what: 'What happened', pair: 'Two boxes', track: 'Incident to report', ...MODELS } } as const
const SCHEDULE = { label: 'Related Schedule', options: { trip: 'Trip card', rows: 'Label rows', columns: 'Columns', line: 'One line', table: 'Table', two: 'Two columns', route: 'Route first', who: 'Who first' } } as const
/** A row per section, named as in UAT (user, 24 Dec 2026). Looks: ./looks. */
const CATEGORY = { label: 'Category and Offence Details', options: { lines: 'Lines', table: 'Table', group: 'Grouped by category', rows: 'Label rows', count: 'Count per category' } } as const
/** How the table of the row above divides its width (user, 24 Dec 2026: "first columnnya terlalu besar"). */
const CATEGORY_COLS = { label: 'Category columns', options: { fit: 'Fit the text', swap: 'Offence first', equal: 'Equal', one: 'One column' } } as const
const CLAIMS = { label: 'Taxi Claims', options: { table: 'Table', rows: 'Rows', cards: 'Cards', totals: 'Totals first', status: 'Grouped by status' } } as const
const PENALTY = { label: 'Penalties', options: { fields: 'Fields', table: 'Table', line: 'One line', amount: 'Amount first' } } as const
/** Its looks are the theme's now, the same in every module (user, 28 Dec 2026); this one keeps its place in the address. */
const RECORD = { label: 'Additional Information', options: { fields: 'Fields' } } as const
/** What every style showed before these rows existed. */
const AS_IS = { category: 'lines', categoryCols: 'fit', claims: 'rows', penalty: 'fields', record: 'fields', others: 'text', aboutPer: 'auto', penaltyPer: 'auto' } as const

/** Reason and Remarks: fields of Basic Information, or a section of their own (user, 24 Dec 2026). Shared by drawer and page. */
const APART = { label: 'Notes section', options: { in: 'In Basic Information', both: 'Reason and Remarks', remarks: 'Only Remarks' } } as const

const D_PARTS = {
  layout: DRAWER_LAYOUT, headline: HEADLINE, band: BAND, facts: FACTS, problems: PROBLEMS,
  order: { label: 'Order', options: { what: 'What happened first', trip: 'Trip first', claims: 'Claims first' } },
  schedule: SCHEDULE,
  notes: { label: 'Notes', options: { text: 'Own titles', columns: 'Side by side', left: 'Label on left' } },
  extras: EXTRAS, apart: APART, category: CATEGORY, claims: CLAIMS, penalty: PENALTY, record: RECORD, categoryCols: CATEGORY_COLS, others: PARTY_LOOKS, aboutPer: PER_ROW, penaltyPer: PER_ROW, ...STYLE,
} as const
const P_PARTS = {
  layout: PAGE_LAYOUT, top: PAGE_TOP, headline: HEADLINE, band: BAND, facts: FACTS, problems: PROBLEMS,
  // In the order of the sections; the order of the address is `address` below.
  others: PARTY_LOOKS, category: CATEGORY, categoryCols: CATEGORY_COLS, schedule: SCHEDULE, apart: APART,
  blocks: DETAILS,
  timeline: { label: 'Incident Timeline', options: { story: 'Story', table: 'Table', day: 'Per day', latest: 'Latest first' } },
  env: { label: 'Environmental Conditions', options: { fields: 'Fields', line: 'One line', table: 'Table' } },
  files: { label: 'Attachments', options: { list: 'List', table: 'Table', tiles: 'Tiles' } },
  claims: CLAIMS, penalty: PENALTY, record: RECORD,
  /** `tabsDo` only keeps its place in the address; tabs that scroll are theme now, `jump`. */
  tabs: TABS, tabsDo: { label: 'Click on a tab', options: { switch: 'Shows only that part' } },
  aboutPer: PER_ROW, penaltyPer: PER_ROW,
  ...STYLE,
} as const
export type DrawerMix = MixOf<typeof D_PARTS>
export type PageMix = MixOf<typeof P_PARTS>

const boxed = (s: string) => s === 'cards' || s === 'outline' || s === 'soft'

/** Labels of the details section, see `detailsOf`. */
export const FIELDS = defineFields({ store: 'incidents.fields', url: /^incident$/, labels: ['Incident Date', 'Reported Date', 'Reported By', 'Liable Party', 'Other Parties Involved', 'Taxi Claims', 'Reason Provided To Customer', 'Remarks'] })
export const ALERTS = defineAlerts({ store: 'incidents.alerts', url: /^incident$/, kinds: { unpaid: 'Unpaid Taxi Claims', gaps: 'Not filled in' } })
export const SECTIONS = defineSections({
  store: 'incidents.sections', url: /^incident$/, rest: { drawer: 'record', page: 'info' },
  kinds: {
    basic: { label: 'Basic Information' }, notes: { label: 'Reason and Remarks' }, sched: { label: 'Related Schedule' }, claimlist: { label: 'Taxi Claims', only: 'drawer', extra: true }, record: { label: 'Additional Information', only: 'drawer' },
    details: { label: 'Incident Details', only: 'page' }, penalties: { label: 'Penalties' }, claims: { label: 'Taxi Claims', only: 'page' }, info: { label: 'Additional Information', only: 'page' },
  },
})
export const drawerMix = defineMix({
  groups: [
    { label: 'Header', keys: ['headline'] },
    { label: 'Basic Information', keys: ['aboutPer', 'category', 'categoryCols', 'others', '@fields'] },
    { label: 'Reason and Remarks', keys: ['apart', 'notes'] },
    { label: 'Related Schedule', keys: ['schedule'] },
    { label: 'Penalties and Taxi Claims', keys: ['penalty', 'penaltyPer', 'claims'] },
    { label: 'Additional Information', keys: ['record', '@rec', 'extras'] },
  ],
  sections: SECTIONS, more: { use: () => HEAD_DATA.isSet(HEAD_DATA.use()), reset: HEAD_DATA.reset, text: HEAD_DATA.text },
  since: ['apart', 'category', 'claims', 'penalty', 'record', 'categoryCols', 'others', 'aboutPer', 'penaltyPer'], after: { others: 'order', apart: 'schedule', category: 'order', categoryCols: 'category', claims: 'notes', penalty: 'claims', record: 'penalty' },
  idle: (m) => {
    const on = (k: string) => SECTIONS.shown(SECTIONS.get('drawer'), k)
    return [
      ...(on('basic') && m.facts === 'details' ? [] : ['others' as const, 'aboutPer' as const]), ...(on('penalties') && m.penalty === 'fields' ? [] : ['penaltyPer' as const]),
      // As fields of the details section, or one text alone, the notes have one look only.
      ...(m.facts === 'details' && m.apart !== 'both' ? ['notes' as const] : []),
      // A row for a section that is not on screen changes nothing.
      ...(on('basic') ? (m.category === 'table' ? [] : ['categoryCols' as const]) : ['category' as const, 'categoryCols' as const]), ...(on('sched') ? [] : ['schedule' as const]),
      ...(on('claimlist') || m.order === 'claims' ? [] : ['claims' as const]), ...(on('penalties') ? [] : ['penalty' as const]), ...(on('record') ? [] : ['record' as const]),
    ]
  },
  fields: FIELDS, alerts: ALERTS,
  url: /^incident$/, store: 'incidents.drawer.content', module: 'Incidents', removed: { headline: OLD_HEADLINES }, parts: D_PARTS,
  suggested: {
    Calm: { headline: 'number', order: 'what', schedule: 'trip', notes: 'text', extras: 'page', apart: 'in', ...AS_IS },
    // The default design as well: what the user sent for it (24 Dec 2026).
    'Sky cards': { headline: 'number', order: 'what', schedule: 'columns', notes: 'text', extras: 'page', apart: 'in', ...AS_IS, category: 'table' },
    Airy: { headline: 'number', order: 'what', schedule: 'line', notes: 'text', extras: 'page', apart: 'in', ...AS_IS },
    Blue: { headline: 'what', order: 'what', schedule: 'trip', notes: 'text', extras: 'page', apart: 'in', ...AS_IS },
    Numbers: { headline: 'number', order: 'what', schedule: 'columns', notes: 'text', extras: 'page', apart: 'in', ...AS_IS },
    'Grey top': { headline: 'number', order: 'what', schedule: 'rows', notes: 'text', extras: 'page', apart: 'in', ...AS_IS },
    Soft: { headline: 'number', order: 'trip', schedule: 'trip', notes: 'columns', extras: 'page', apart: 'in', ...AS_IS },
    Story: { headline: 'number', order: 'what', schedule: 'line', notes: 'text', extras: 'expand', apart: 'in', ...AS_IS },
    Inset: { headline: 'number', order: 'what', schedule: 'trip', notes: 'text', extras: 'page', apart: 'in', ...AS_IS },
    'Side titles': { headline: 'number', order: 'what', schedule: 'rows', notes: 'text', extras: 'expand', apart: 'in', ...AS_IS },
    // Default 2 as well: what the user sent (24 Dec 2026).
    Tiles: { headline: 'number', order: 'what', schedule: 'rows', notes: 'text', extras: 'page', apart: 'in', ...AS_IS, category: 'table' },
    Grouped: { headline: 'what', order: 'what', schedule: 'rows', notes: 'left', extras: 'expand', apart: 'in', ...AS_IS },
    Ticket: { headline: 'what', order: 'trip', schedule: 'trip', notes: 'columns', extras: 'page', apart: 'in', ...AS_IS },
    Outline: { headline: 'number', order: 'what', schedule: 'columns', notes: 'text', extras: 'expand', apart: 'in', ...AS_IS },
    Lean: { headline: 'number', order: 'what', schedule: 'line', notes: 'left', extras: 'expand', apart: 'in', ...AS_IS },
    'Two up': { headline: 'number', order: 'claims', schedule: 'rows', notes: 'text', extras: 'page', apart: 'in', ...AS_IS },
    Classic: { headline: 'number', order: 'what', schedule: 'columns', notes: 'text', extras: 'page', apart: 'in', ...AS_IS },
  },
  tidy: (m) => {
    const out = { ...m }
    if (out.radius === '0' && (boxed(out.surface) || out.layout === 'group')) out.radius = '8'
    // The narrow second column of "Titles on left" and half boxes cannot hold label on left for long texts.
    if (out.layout === 'rail' && out.notes === 'left') out.notes = 'text'
    return out
  },
})

/** The page is always a version of the drawer's style. */
/** Rows are how a drawer starts, so they say nothing about the page; any other look is a choice and the page starts with it. */
const claimsOf = (d: DrawerMix, own: 'table' | 'rows') => (d.claims === 'rows' ? own : d.claims)
/** The user's own map of this page, with the page layout "Bento grid". */
const HOME: MapRows = [[{ w: 8, keys: ['details', 'sched', 'notes', 'claims', 'info'] }, { w: 4, keys: ['about', 'penalties', 'basic'] }]]
export const BOXES = defineBento({ store: 'incidents.page.bento', url: /^incident$/, start: {
  // What the user sent as the default (28 Dec 2026). That record had no trip and no notes of their own: they follow the details.
  default: HOME,
}, presets: {
  'Facts on the right': HOME,
  'Facts on the left': [[{ w: 4, keys: ['about', 'penalties', 'basic', 'info'] }, { w: 8, keys: ['details', 'sched', 'notes', 'claims'] }]],
  'Facts on top': [[{ w: 12, keys: ['about'] }], [{ w: 6, keys: ['basic'] }, { w: 6, keys: ['sched', 'penalties'] }], [{ w: 12, keys: ['notes'] }], [{ w: 12, keys: ['details'] }], [{ w: 12, keys: ['claims'] }], [{ w: 12, keys: ['info'] }]],
  'What happened first': [[{ w: 7, keys: ['basic', 'notes'] }, { w: 5, keys: ['penalties'] }], [{ w: 12, keys: ['details'] }], [{ w: 7, keys: ['claims'] }, { w: 5, keys: ['about', 'sched', 'info'] }]],
  'Three columns': [[{ w: 4, keys: ['about'] }, { w: 4, keys: ['basic'] }, { w: 4, keys: ['penalties', 'sched'] }], [{ w: 12, keys: ['notes'] }], [{ w: 12, keys: ['details'] }], [{ w: 8, keys: ['claims'] }, { w: 4, keys: ['info'] }]],
  'Two halves': [[{ w: 6, keys: ['about', 'notes', 'details'] }, { w: 6, keys: ['basic', 'penalties', 'sched', 'claims', 'info'] }]],
} })
export const incLink = linkPage({
  groups: [
    { label: 'Header', keys: ['headline'] },
    { label: 'Basic Information', keys: ['aboutPer', 'category', 'categoryCols', 'others', '@fields'] },
    { label: 'Reason and Remarks', keys: ['apart'] },
    { label: 'Related Schedule', keys: ['schedule'] },
    { label: 'Incident Details', keys: ['blocks', 'timeline', 'env', 'files'] },
    { label: 'Penalties and Taxi Claims', keys: ['penalty', 'penaltyPer', 'claims'] },
    { label: 'Additional Information', keys: ['record', '@rec'] },
    { label: 'Page layout', keys: ['tabs', 'tabsDo'] },
  ],
  // For a few hours on 28 Dec 2026 these tabs could scroll; that is theme now.
  migrate: (c): Record<string, string> => (c.tabsDo === 'scroll' ? { ...c, tabs: '' } : c),
  bento: BOXES,
  store: 'incidents.page.content', url: /^incident$/, drawer: drawerMix, parts: P_PARTS,
  base: { headline: 'number', schedule: 'rows', tabs: 'none', tabsDo: 'switch', apart: 'in', env: 'fields', files: 'list', blocks: 'split', ...AS_IS },
  shared: ['headline', 'schedule', 'apart', 'category', 'categoryCols', 'penalty', 'record', 'others'],
  address: ['timeline', 'claims', 'tabs', 'env', 'files', 'tabsDo', 'blocks', 'aboutPer', 'penaltyPer'],
  idle: (m) => {
    const on = (k: string) => SECTIONS.shown(SECTIONS.get('page'), k)
    return [...(on('basic') && m.facts === 'details' ? [] : ['others', 'aboutPer']), ...(on('penalties') && m.penalty === 'fields' ? [] : ['penaltyPer']), ...(on('basic') ? (m.category === 'table' ? [] : ['categoryCols']) : ['category', 'categoryCols']), ...(on('sched') ? [] : ['schedule']), ...(on('details') ? [] : ['blocks', 'timeline', 'env', 'files']), ...(on('claims') ? [] : ['claims']), ...(on('penalties') ? [] : ['penalty']), ...(on('info') ? [] : ['record'])]
  },
  versions: [
    (d) => ({ timeline: 'story', claims: claimsOf(d, 'table') }),
    (d) => ({ timeline: 'story', claims: claimsOf(d, 'rows') }),
    (d) => ({ timeline: 'story', claims: claimsOf(d, 'table') }),
    (d) => ({ timeline: 'story', claims: claimsOf(d, 'rows') }),
    (d) => ({ timeline: 'table', claims: claimsOf(d, 'table') }),
    (d) => ({ timeline: 'table', claims: claimsOf(d, 'rows') }),
  ],
  tidy: (m) => {
    const out = { ...m }
    if (out.radius === '0' && boxed(out.surface)) out.radius = '8'
    return out
  },
})
