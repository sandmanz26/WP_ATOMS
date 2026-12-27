// The Trip drawer and its details page as parts the user mixes. Drawer and page each have their own mix
// (23 Dec 2026: "detail masih jelek, buatkan mix and match model juga"), but one style:
// the page is always a version of the drawer's style (LINK). The status chip is not a part: it is always TripTag.
// What is shown is decided by the data, not by the look: ./view.ts and TRIPS_KNOWLEDGE "Drawer mix".

import { HEAD_DATA } from './headstore'
import { BENTO, BOXES } from './bento'
import { SCARDS } from './cards'
import { COMPACT } from './compact'
import { INSIDE } from './inside'
import { ROUTES } from './routes'
import type { Trip } from '../tripsData'
import { styleParam } from '@/url'
import { defineMix, linkPage } from '../../detailmix/engine'
import { defineAlerts } from '../../detailmix/alerts'
import { defineFields } from '../../detailmix/fields'
import { defineSections } from '../../detailmix/sections'
import { BAND, DRAWER_LAYOUT, FACTS, MODELS, PAGE_LAYOUT, PAGE_TOP, PROBLEMS, STYLE, TABS, flat, type MixOf } from '../../detailmix/parts'
import { THEME } from '../../detailmix/theme'
import { WIDE } from './widelooks'

// The last eight, 23 Dec 2026: "header saya tidak suka, coba berikan lebih banyak varian". One subject each; the
// key facts then show only what the header has not said.
const HEADLINE = { label: 'Headline', options: { name: 'Name', sentence: 'Sentence',
  slim: 'Slim', duo: 'When and who', pair: 'Two boxes', track: 'Start to end', dates: 'Date progress', leaf: 'Calendar tile', customer: 'Customer first', ...MODELS } } as const
/** Headlines that already show the next run, or the first and last stop. */
export const TELLS_NEXT: string[] = ['leaf']
export const TELLS_ROUTE: string[] = ['track']
/** On the details page only. Taken out of the drawer by the user, 24 Dec 2026 ("remove option … di drawer option trip"). */
const PAGE_SCHEDULE = { matrix: 'Driver rows', blocks: 'Day blocks', dots: 'Avatar dots', grid: 'Cycle grid', week: 'This week',
  runs: 'Next runs', now: 'Today and next',
  // User, 24 Dec 2026: "next run good tapi harus buatkan variasi yang lebih baik, buatkan next run 1 - 4", see ./nextrun.
  n1: 'Next run 1', n2: 'Next run 2', n3: 'Next run 3', n4: 'Next run 4', ranges: 'Day ranges', bar: 'Week bar', table: 'Driver table' } as const
const SCHEDULE = {
  // The card around the drivers; what stands in it is the part `inside`, see ./inside.
  plain: 'No card', slip: 'Compact card', card: 'Schedule card', ...SCARDS } as const
export type ScheduleName = keyof typeof PAGE_SCHEDULE | keyof typeof SCHEDULE
/** Looks with the drivers inside, so no Driver section is needed. */
export const ROSTER: string[] = Object.keys(SCHEDULE)
/** These have the drivers per week themselves. */
const OWN_INSIDE = 's4'
/** Names and days only, no vehicle. */
export const WORDS = (m: { schedule: string; inside: string }) => ROSTER.includes(m.schedule) && m.schedule !== OWN_INSIDE && m.inside === 'words'
/** Until 24 Dec 2026 card and drivers were one choice. Older links and stored choices keep their look. */
const split = <T extends Record<string, string>>(c: T): T => {
  const was = c.schedule
  if (!was || c.inside || !(was in INSIDE)) return c
  return { ...c, schedule: was in COMPACT ? 'slip' : 'plain', inside: was }
}
/** Until 28 Dec 2026 most Driver section looks showed nothing when the schedule named the drivers. Older links and stored
 *  choices keep what they showed. */
const older = <T extends Record<string, string>>(raw: T): T => {
  const c = split(raw)
  return !c.drivers || c.crew || c.drivers === 'contact' || c.inside === 'words' ? c : { ...c, drivers: 'none' }
}
/** Looks that do not say who drives which day; the drivers stay visible next to them. */
export const NAMELESS: string[] = ['runs', 'now', 'n1', 'n2', 'n3', 'n4']
/** Looks that count from today: they show the next run, and have nothing to say about another period. */
export const FROM_TODAY: string[] = ['week', 'runs', 'now', 'n1', 'n2', 'n3', 'n4']

/** 40 of UAT's 123 trips have no Linked Route, 96 no Contract ID. A look must not count on them: a headline about the
 *  customer needs a customer, and stops are shown only when the route has them (user, 23 Dec 2026). */
export const fit = <M extends { headline: string }>(t: Trip, m: M): M => (m.headline === 'customer' && !t.customerCode ? { ...m, headline: 'name' } : m)
export const hasStops = (t: Trip) => !!t.route?.points.length

/** Instructions to Driver and Customer Requests (user, 24 Dec 2026: "berikan beberapa variasi untuk driver terkait
 *  note"), see ./notes. Shared by drawer and page. */
const NOTES = { label: 'Notes for the driver', options: { in: 'With the trip details', own: 'Own section', driver: 'With the driver', quote: 'Quote', short: 'Short, show more', steps: 'Numbered steps', icons: 'Icon rows', dialog: 'In a dialog',
  // User, 28 Dec 2026: "tambahkan lebih banyak variant untuk notes driver itu".
  lead: 'First sentence large', bullets: 'Bullet points', message: 'Messages', paper: 'Note paper', banner: 'One banner', titled: 'Cards with title', divided: 'Divided by a line', fold: 'Rows that open' } } as const
/** Drawer only: still in the details section, in a box of their own (user, 24 Dec 2026: "tetap mau di dalam section
 *  details tapi dibuatkan container sendiri"). */
export const NOTE_BOXES = { box: 'In details, grey box', frame: 'In details, outlined box', tint: 'In details, color box', bar: 'In details, box with title', pair: 'In details, box per note' } as const

/** Always below each other, so "Notes layout" changes nothing. */
export const NO_LAYOUT: string[] = ['dialog', 'fold']

const D = {
  layout: DRAWER_LAYOUT,
  // 23 Dec 2026, feedback from the product's users: the drawer keeps its 2 columns.
  columns: { label: 'Columns', options: { two: '2 columns' } },
  headline: HEADLINE, band: BAND, facts: FACTS, problems: PROBLEMS,
  order: { label: 'Order', options: { schedule: 'Schedule first', notes: 'Notes first' } },
  schedule: { label: 'Schedule', options: SCHEDULE },
  /** A section of its own below the schedule; every look but the first adds it (user, 28 Dec 2026: "driver section saya
   *  tidak melihat ini impact dimana"). */
  drivers: { label: 'Driver section', options: { none: 'None, in the schedule', list: 'List', columns: 'Columns', contact: 'With phone', inline: 'One line', cards: 'Cards' } },
  // One look each, so the panel has no row for them (user, 24 Dec 2026: "remove ss1", "coming up option juga remove").
  route: { label: 'Route', options: { rail: 'Stop list' } },
  next: { label: 'Coming up', options: { columns: 'Columns' } },
  fields: { label: 'Notes layout', options: { columns: 'Side by side', stack: 'Stacked', left: 'Label on left' } },
  /** The last line of the drawer. "Show more" is gone (user, 28 Dec 2026). */
  extras: { label: 'Last line', options: { page: 'What the page adds', none: 'None' } },
  // New parts go last, and in `since` below.
  /** User, 24 Dec 2026: 12 schedules, "tapi yang muncul cuman 1 saja". */
  others: { label: 'Other schedules', options: { same: 'Same as the current one', rows: 'Short rows', cards: 'Compact cards', count: 'Count, opens on click', page: 'On the page only' } },
  notes: { label: NOTES.label, options: { ...NOTES.options, ...NOTE_BOXES } },
  /** User, 24 Dec 2026: "harusnya klo own section dia ada opsi width juga 100% atau 50%". */
  noteWidth: { label: 'Notes width', options: { half: '50%', full: '100%' } },
  /** User, 24 Dec 2026: "tambahkan juga opsi schdule nya 1 row mau berapa di trip juga". As on the page; for the ways that
   *  show the schedules as cards, so a number above 1 brings those. */
  per: { label: 'Schedules per row', options: { '1': '1', '2': '2', '3': '3' } },
  inside: { label: 'Drivers in the schedule', options: INSIDE },
  /** No row in the panel. Links and stored choices without it are from before 28 Dec 2026, see `split`. */
  crew: { label: 'Driver section', options: { own: 'as chosen' } },
  ...STYLE,
} as const
export type DrawerMix = MixOf<typeof D>

/** The listing, drawer and details page; the create and edit form carries Assign Driver instead. */
export const TRIP_PAGES = /^trips(?!\/(create|[^/]+\/edit)$)/
// Addresses from before 23 Dec 2026 name the design apart from the style.
styleParam({ name: 'design', on: TRIP_PAGES, get: () => null, set: (v) => (v === 'mix' ? THEME.on() : THEME.off()) })

/** Labels of the details section, see `detailsOf`. */
export const FIELDS = defineFields({ store: 'trips.fields', url: TRIP_PAGES, labels: ['Contract ID', 'Booking Type', 'Trip Type', 'Capacity', 'Customer Code', 'Linked Route', 'Start Date', 'End Date', 'Start Time', 'End Time', 'Instructions to Driver', 'Next Future Edit', 'Customer Requests'] })
export const ALERTS = defineAlerts({ store: 'trips.alerts', url: TRIP_PAGES,
  // Part of Default 2 (user, 24 Dec 2026), whose style is Tiles.
  start: { Tiles: ['g', 'c', 'r'] }, kinds: { g: 'No Driver Assigned', c: 'Schedule Clashed', r: 'Removed from system' } })
export const SECTIONS = defineSections({
  store: 'trips.sections', url: TRIP_PAGES, rest: { drawer: 'record', page: 'info' },
  // Part of the default drawer (user, 24 Dec 2026). The details page shows both.
  start: { 'Sky cards': ['route', 'next'], Tiles: ['route', 'next', 'record'] },
  kinds: {
    detail: { label: 'Trip Details' }, schedule: { label: 'Schedule' }, driver: { label: 'Driver', only: 'page' }, route: { label: 'Route Details' }, notes: { label: 'Notes for the driver' },
    next: { label: 'Coming up', only: 'drawer' }, record: { label: 'Additional Information', only: 'drawer', extra: true },
    edits: { label: 'Future Edits', only: 'page' }, info: { label: 'Additional Information', only: 'page' },
  },
})
/** The notes have a section of their own. Below the driver they do not, which needs a Driver section. */
const notesApart = (m: { notes: string; facts: string; drivers: string }) =>
  m.notes === 'in' || m.notes in NOTE_BOXES ? m.facts !== 'details' : m.notes !== 'driver' || m.drivers === 'none'
/** One column in the theme leaves no half; a half has no room for two notes next to each other. */
const noteFit = (m: { layout: string; noteWidth: 'half' | 'full'; fields: 'columns' | 'stack' | 'left' }) => {
  const { bottom } = THEME.get().mix
  const noteWidth = bottom === 'one' || (bottom === 'auto' && m.layout === 'rail') ? 'full' : m.noteWidth
  return { noteWidth, fields: noteWidth === 'half' && m.fields === 'columns' ? 'stack' : m.fields } as const
}
/** Other schedules as cards: more than one fits in a row. */
const AS_CARDS: string[] = ['same', 'cards']
export const DRAWER = defineMix({
  migrate: older,
  since: ['others', 'notes', 'noteWidth', 'per', 'inside', 'crew'], before: (c): Record<string, string> => (c.others === 'cards' ? { per: '2' } : {}), after: { fields: 'notes', per: 'others', inside: 'schedule' }, removed: { schedule: [...Object.keys(PAGE_SCHEDULE), 's6', 'text', 'd2', 'd4', 'd6'], inside: ['d2', 'd4', 'd6'], headline: ['route', 'next'], order: ['route', 'next'], extras: ['expand'], route: ['journey', 'line', 'ends', 'inline', 'code'], next: ['rows', 'inline'] }, sections: SECTIONS,
  more: { use: () => HEAD_DATA.isSet(HEAD_DATA.use()), reset: HEAD_DATA.reset, text: HEAD_DATA.text },
  fields: FIELDS, alerts: ALERTS, alertNote: 'Drivers can still be assigned under Edit.',
  url: TRIP_PAGES, store: 'trips.drawer.content', module: 'Trips', heads: { initials: 'customer' }, parts: D,
  suggested: {
    Calm: { columns: 'two', order: 'schedule', headline: 'name', schedule: 's2', inside: 'rows', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'page', others: 'rows', notes: 'in', noteWidth: 'half', per: '1', crew: 'own' },
    // The default design as well: what the user sent as the default for the drawer (24 Dec 2026).
    'Sky cards': { columns: 'two', order: 'notes', headline: 'name', schedule: 's5', inside: 'rows', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'none', others: 'count', notes: 'own', noteWidth: 'full', per: '1', crew: 'own' },
    Airy: { columns: 'two', order: 'schedule', headline: 'name', schedule: 'plain', inside: 'lines', drivers: 'none', route: 'rail', next: 'columns', fields: 'left', extras: 'page', others: 'rows', notes: 'quote', noteWidth: 'half', per: '1', crew: 'own' },
    Blue: { columns: 'two', order: 'schedule', headline: 'name', schedule: 'plain', inside: 'lines', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'page', others: 'count', notes: 'icons', noteWidth: 'half', per: '1', crew: 'own' },
    Numbers: { columns: 'two', order: 'schedule', headline: 'name', schedule: 'card', inside: 'rows', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'page', others: 'rows', notes: 'in', noteWidth: 'half', per: '1', crew: 'own' },
    'Grey top': { columns: 'two', order: 'schedule', headline: 'name', schedule: 'plain', inside: 'd5', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'page', others: 'cards', notes: 'own', noteWidth: 'half', per: '2', crew: 'own' },
    Soft: { columns: 'two', order: 'schedule', headline: 'name', schedule: 'plain', inside: 'd7', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'page', others: 'count', notes: 'quote', noteWidth: 'half', per: '1', crew: 'own' },
    Story: { columns: 'two', order: 'notes', headline: 'name', schedule: 'plain', inside: 'words', drivers: 'none', route: 'rail', next: 'columns', fields: 'left', extras: 'page', others: 'rows', notes: 'steps', noteWidth: 'half', per: '1', crew: 'own' },
    Inset: { columns: 'two', order: 'schedule', headline: 'name', schedule: 'plain', inside: 'd3', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'page', others: 'cards', notes: 'driver', noteWidth: 'half', per: '2', crew: 'own' },
    'Side titles': { columns: 'two', order: 'schedule', headline: 'name', schedule: 's3', inside: 'rows', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'none', others: 'rows', notes: 'short', noteWidth: 'half', per: '1', crew: 'own' },
    // Default 2 as well: what the user sent (24 Dec 2026, the second time).
    Tiles: { columns: 'two', order: 'schedule', headline: 'name', schedule: 's5', inside: 'd7', drivers: 'none', route: 'rail', next: 'columns', fields: 'stack', extras: 'page', others: 'cards', notes: 'own', noteWidth: 'half', per: '2', crew: 'own' },
    Grouped: { columns: 'two', order: 'schedule', headline: 'name', schedule: 's4', inside: 'rows', drivers: 'none', route: 'rail', next: 'columns', fields: 'left', extras: 'none', others: 'rows', notes: 'icons', noteWidth: 'half', per: '1', crew: 'own' },
    Ticket: { columns: 'two', order: 'schedule', headline: 'name', schedule: 'plain', inside: 'cards', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'page', others: 'count', notes: 'driver', noteWidth: 'half', per: '1', crew: 'own' },
    Outline: { columns: 'two', order: 'schedule', headline: 'name', schedule: 'plain', inside: 'd5', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'none', others: 'cards', notes: 'own', noteWidth: 'half', per: '2', crew: 'own' },
    Lean: { columns: 'two', order: 'schedule', headline: 'name', schedule: 'plain', inside: 'words', drivers: 'inline', route: 'rail', next: 'columns', fields: 'left', extras: 'none', others: 'count', notes: 'dialog', noteWidth: 'half', per: '1', crew: 'own' },
    'Two up': { columns: 'two', order: 'schedule', headline: 'name', schedule: 'plain', inside: 'd7', drivers: 'none', route: 'rail', next: 'columns', fields: 'stack', extras: 'page', others: 'cards', notes: 'driver', noteWidth: 'half', per: '2', crew: 'own' },
    Classic: { columns: 'two', order: 'schedule', headline: 'name', schedule: 'card', inside: 'rows', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'page', others: 'rows', notes: 'in', noteWidth: 'half', per: '1', crew: 'own' },
  },
  // Two notes next to each other need the full width, so one choice moves the other.
  onSet: (next, was) => ({
    ...next,
    ...(next.fields !== was.fields && next.fields === 'columns' && notesApart(next) && { noteWidth: 'full' as const }),
    ...(next.per !== was.per && next.per !== '1' && !AS_CARDS.includes(next.others) && { others: 'same' as const }),
    ...(next.others !== was.others && next.others === 'cards' && next.per === was.per && { per: '2' as const }),
  }),
  idle: (m) => [...(ROSTER.includes(m.schedule) && m.schedule !== OWN_INSIDE ? [] : ['inside' as const]), ...(m.notes in NOTE_BOXES && !notesApart(m) ? ['noteWidth' as const] : !notesApart(m) ? ['fields' as const, 'noteWidth' as const] : NO_LAYOUT.includes(m.notes) ? ['fields' as const] : [])],
  tidy: (m) => ({
    ...m,
    ...(notesApart(m) && noteFit(m)),
    // Nothing to stand below: a section of their own.
    notes: m.notes === 'driver' && m.drivers === 'none' ? 'own' : m.notes,
    columns: 'two',
    ...(!AS_CARDS.includes(m.others) && { per: '1' as const }),
    radius: m.radius === '0' && !flat(m.surface) ? '8' : m.radius,
  }),
})

const P = {
  layout: PAGE_LAYOUT,
  /** This page only, takes the place of the page layout above; see ./bento. */
  grid: { label: 'Bento, this page only', options: BENTO },
  /** `next` comes from the part `card` below. */
  top: { label: PAGE_TOP.label, options: { ...PAGE_TOP.options, next: 'With next run' } },
  headline: HEADLINE, band: BAND, facts: FACTS, problems: PROBLEMS,
  card: { label: 'Next run', options: { line: 'In the schedule', card: 'Card in the header' } },
  /** The drawer's choice until another is picked here; that pick is for the page only, as it has more of them. */
  schedule: { label: 'Schedule', options: { ...SCHEDULE, ...PAGE_SCHEDULE } },
  inside: { label: 'Drivers in the schedule', options: INSIDE },
  /** Made for the width of the page (user, 24 Dec 2026), see ./widelooks. Picking a Schedule above goes back to that one. */
  wide: { label: 'Schedule, page only', options: { same: 'As chosen above', ...WIDE } },
  drivers: { label: 'Driver section', options: { contact: 'Rows with phone', list: 'List', cards: 'Cards' } },
  notes: NOTES,
  route: { label: 'Route', options: { row: 'Stops in a dialog, as UAT', table: 'Table of stops', line: 'Stop line', rail: 'Stop list', ...ROUTES, code: 'Code only' } },
  edits: { label: 'Future edits', options: { table: 'Table', rows: 'Rows' } },
  tabs: TABS,
  // One part for every way to set out more than one schedule: tabs per period as in UAT, or one schedule at a time
  // (user, 24 Dec 2026: "bagaimana kalau case multi schedule belum ada di variant"), see ./several.
  periods: { label: 'Several schedules', options: { list: 'Below each other', line: 'Period tabs, underline', pills: 'Period tabs, pills', bar: 'Period tabs, full width', aside: 'List beside', table: 'Table', fold: 'Collapsible rows', cards: 'Cards', dates: 'Line of dates', select: 'Dropdown' } },
  /** Up to four next to each other; for the ways that show more than one schedule at a time. */
  per: { label: 'Schedules per row', options: { '1': '1', '2': '2', '3': '3', '4': '4' } },
  ...STYLE,
} as const
export type PageMix = MixOf<typeof P>
/** `periods` options that open one schedule at a time, see ./several. */
export const ONE_AT_A_TIME: string[] = ['aside', 'table', 'fold', 'cards', 'dates', 'select']

/** Beside the pages, six arrangements of each drawer style. */
export const LINK = linkPage({
  store: 'trips.page.content', url: TRIP_PAGES, drawer: DRAWER, parts: P, bento: BOXES,
  base: { notes: 'in', headline: 'name', card: 'line', schedule: 'matrix', inside: 'rows', wide: 'same', tabs: 'none', periods: 'list', grid: 'same', per: '1' },
  address: ['card', 'drivers', 'route', 'edits', 'tabs', 'periods', 'wide', 'grid', 'per', 'schedule', 'inside'],
  migrate: split,
  idle: (m) => [...(m.wide === 'same' && ROSTER.includes(m.schedule) && m.schedule !== OWN_INSIDE ? [] : ['inside']), ...(m.wide === 'same' ? ROSTER.includes(m.schedule) && !WORDS(m) : m.wide !== 'brief') ? ['drivers'] : []],
  pins: ['grid'],
  onSet: (next, was) => ({
    ...next,
    ...((next.schedule !== was.schedule || next.inside !== was.inside) && next.wide === was.wide && { wide: 'same' as const }),
    // Tabs show one group of sections at a time, so there is nothing to lay out as a bento.
    ...(next.grid !== was.grid && next.grid !== 'same' && { tabs: 'none' as const }),
    ...(next.tabs !== was.tabs && next.tabs !== 'none' && { grid: 'same' as const }),
  }),
  shared: ['headline', 'notes'],
  versions: ([
    () => ({ route: 'row', edits: 'table' }),
    // From v2 on, each version has its own answer to several schedules.
    () => ({ route: 'line', edits: 'rows', periods: 'aside' }),
    () => ({ route: 'table', edits: 'table', periods: 'table' }),
    () => ({ route: 'rail', edits: 'rows', periods: 'fold' }),
    () => ({ route: 'table', edits: 'rows', periods: 'cards' }),
    () => ({ route: 'line', edits: 'table', periods: 'dates' }),
  ] as ((d: DrawerMix) => Partial<PageMix>)[]).map((v) => (d: DrawerMix): Partial<PageMix> => ({ schedule: d.schedule, inside: d.inside, drivers: d.drivers === 'cards' ? 'cards' : d.drivers === 'contact' ? 'contact' : 'list', ...v(d) })),
  tidy: (m) => ({
    ...m,
    // Looks made for the width of the page, and ways that open one schedule at a time, have one per row.
    ...((m.wide !== 'same' || ONE_AT_A_TIME.includes(m.periods)) && { per: '1' as const }),
    // These headlines already tell the next run.
    ...(TELLS_NEXT.includes(m.headline) ? { card: 'line' } : m.card === 'card' ? { top: 'next' } : {}),
    radius: m.radius === '0' && !flat(m.surface) ? '8' : m.radius,
  }),
})
