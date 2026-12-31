// The Trip drawer and its details page as parts the user mixes. Drawer and page each have their own mix
// (23 Dec 2026: "detail masih jelek, buatkan mix and match model juga"), but one style:
// the page is always a version of the drawer's style (LINK). The status chip is not a part: it is always TripTag.
// What is shown is decided by the data, not by the look: ./view.ts and TRIPS_KNOWLEDGE "Drawer mix".

import { HEAD_DATA } from './headstore'
import { BENTO, BOXES } from './bento'
import { SCARDS } from './cards'
import { HAS_COLS, OFF, OFF_COLS, OFF_COUNTS, OFF_OLD, OFF_TAB, OFF_WHEN } from './blackouts'
import { COMPACT } from './compact'
import { ROW } from './driverrow'
import { FACE, FACE_ON } from '../sets2/face'
import { CYCLE, DAY_WIDTH, NAMES, NO_DRIVER } from './saying'
import { INSIDE } from './inside'
import { ENDS, ENDS_MORE, LINKED, ROUTES, TIPS } from './routes'
import { ROUTE_AS } from './routeone'
import { FULL, FULL_AS } from './fullroute'
import type { Trip } from '../tripsData'
import { styleParam } from '@/url'
import { defineMix, linkPage } from '../../detailmix/engine'
import { defineAlerts } from '../../detailmix/alerts'
import { defineFields } from '../../detailmix/fields'
import { defineSections } from '../../detailmix/sections'
import { BAND, DRAWER_LAYOUT, FACTS, MODELS, OLD_HEADLINES, PAGE_LAYOUT, PAGE_TOP, PROBLEMS, REC, STYLE, TABS, flat, type MixOf, PER_ROW } from '../../detailmix/parts'
import { THEME } from '../../detailmix/theme'
import { WIDE } from './widelooks'
import { PREVIEW, PREVIEW_HAS, PREVIEW_NAV, PREVIEW_SAY, PREVIEW_TONE } from './preview'

// The last eight, 23 Dec 2026: "header saya tidak suka, coba berikan lebih banyak varian". One subject each; the
// key facts then show only what the header has not said.
const HEADLINE = { label: 'Headline', options: { name: 'Name', pair: 'Two boxes', track: 'Start to end', dates: 'Date progress', ...MODELS } } as const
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

/** How label and text of a note stand. */
const NOTE_LAYOUT = { label: 'Notes layout', options: { columns: 'Side by side', stack: 'Stacked', left: 'Label on left' } } as const

/** Shared by drawer and page: ./saying, ./driverrow, ./blackouts. The first option of each is how it was. */
const SAY = { names: { label: 'Driver names', options: NAMES }, row: { label: 'Driver row', options: ROW }, off: { label: 'Blackout dates', options: OFF },
  face: { label: 'Driver picture', options: FACE }, faceOn: { label: 'Picture shown in', options: FACE_ON }, offWhen: { label: 'Days until blackout', options: OFF_WHEN }, noDriver: { label: '"No driver" alert in the schedule', options: NO_DRIVER }, offCols: OFF_COLS, dayWidth: { label: 'Width of the days', options: DAY_WIDTH }, cycle: { label: 'Repeat and active days', options: CYCLE } } as const
/** Where the repeat and the active days stand in the head of the schedule. */
const HAS_CYCLE = ['s2', 's3', 's5', 'card', 'plain', 'runs', 'now', 'n1', 'n2', 'n3', 'n4']
/** Schedule looks whose drivers stand in rows. */
const HAS_ROWS = (m: { schedule: string; inside: string }) => ROSTER.includes(m.schedule) && m.schedule !== OWN_INSIDE && (m.inside === 'rows' || m.inside === 'lines')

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
  fields: NOTE_LAYOUT,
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
  // User, 28 Dec 2026: "permintaan untuk varian terkait name", and two points of the backlog. The page has the same three.
  names: SAY.names, row: SAY.row, off: SAY.off, face: SAY.face, faceOn: SAY.faceOn, offWhen: SAY.offWhen, noDriver: SAY.noDriver, offCols: SAY.offCols, dayWidth: SAY.dayWidth, cycle: SAY.cycle, aboutPer: PER_ROW,
  ...STYLE,
} as const
export type DrawerMix = MixOf<typeof D>

/** The listing, drawer and details page; the create and edit form carries Assign Driver instead. */
export const TRIP_PAGES = /^trips(?!\/(create|[^/]+\/edit)$)/
// Addresses from before 23 Dec 2026 name the design apart from the style.
styleParam({ name: 'design', on: TRIP_PAGES, get: () => null, set: (v) => (v === 'mix' ? THEME.on() : THEME.off()) })

/** Labels of the details section, see `detailsOf`. */
export const FIELDS = defineFields({ store: 'trips.fields', url: TRIP_PAGES, labels: ['Contract ID', 'Booking Type', 'Trip Type', 'Capacity', 'Customer Code', 'Linked Route', 'Start Date', 'End Date', 'Start Time', 'End Time', 'Instructions to Driver', 'Next Future Edit', 'Customer Requests'] })
const KINDS = { g: 'No Driver Assigned', c: 'Schedule Clashed', r: 'Removed from system' }
export const ALERTS = defineAlerts({ store: 'trips.alerts', url: /^trips$/,
  // Part of Default 2 (user, 24 Dec 2026), whose style is Tiles.
  start: { 'Sky cards': ['g'], Tiles: ['g', 'c', 'r'] }, kinds: KINDS })
/** The details page has its own choice: its default shows no alert (user, 28 Dec 2026); the drawer's leaves out No Driver Assigned (31 Dec 2026). */
export const PAGE_ALERTS = defineAlerts({ store: 'trips.page.alerts', url: /^trips\/(?!create$|blackout$)[^/]+$/, start: { 'Sky cards': ['g', 'c', 'r'], Tiles: ['g', 'c', 'r'] }, kinds: KINDS })
export const SECTIONS = defineSections({
  store: 'trips.sections', url: TRIP_PAGES, rest: { drawer: 'record', page: 'info' },
  // Part of the default drawer (user, 24 Dec 2026). The details page shows both.
  start: { 'Sky cards': ['route', 'next', 'record'], Tiles: ['route', 'next', 'record'] },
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
/** Blackout columns without "When" have no days to count. */
const saysWhen = (m: { off: string; offCols: string }) => !HAS_COLS.includes(m.off) || m.offCols.includes('w')
export const DRAWER = defineMix({
  groups: [
    { label: 'Header', keys: ['headline'] },
    { label: 'Trip Details', keys: ['aboutPer', '@fields'] },
    // The drivers too (user, 29 Dec 2026: in a group of their own they were not found in the drawer).
    { label: 'Schedule and drivers', keys: ['schedule', 'cycle', 'noDriver', 'inside', 'row', 'dayWidth', 'names', 'face', 'faceOn', 'drivers', 'others', 'per', 'off', 'offCols', 'offWhen'] },
    { label: 'Notes for the driver', keys: ['notes', 'fields', 'noteWidth'] },
    { label: 'Additional Information', keys: ['@rec', 'extras'] },
  ],
  migrate: older,
  since: ['others', 'notes', 'noteWidth', 'per', 'inside', 'crew', 'names', 'row', 'off', 'face', 'faceOn', 'offWhen', 'noDriver', 'offCols', 'dayWidth', 'cycle', 'aboutPer'], before: (c): Record<string, string> => (c.others === 'cards' ? { per: '2' } : {}), after: { fields: 'notes', per: 'others', inside: 'schedule', names: 'inside', row: 'inside', off: 'per', face: 'names', faceOn: 'face', offWhen: 'off', noDriver: 'faceOn', offCols: 'off', dayWidth: 'row', cycle: 'schedule' }, removed: { schedule: [...Object.keys(PAGE_SCHEDULE), 's6', 'text', 'd2', 'd4', 'd6'], inside: ['d2', 'd4', 'd6'], headline: [...OLD_HEADLINES, 'route', 'next'], order: ['route', 'next'], extras: ['expand'], route: ['journey', 'line', 'ends', 'inline', 'code'], next: ['rows', 'inline'] }, sections: SECTIONS,
  more: { use: () => HEAD_DATA.isSet(HEAD_DATA.use()), reset: HEAD_DATA.reset, text: HEAD_DATA.text },
  fields: FIELDS, alerts: ALERTS, alertNote: 'Drivers can still be assigned under Edit.',
  url: TRIP_PAGES, store: 'trips.drawer.content', module: 'Trips', parts: D,
  suggested: {
    Calm: { columns: 'two', order: 'schedule', headline: 'name', schedule: 's2', inside: 'rows', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'page', others: 'rows', notes: 'in', noteWidth: 'half', per: '1', crew: 'own', names: 'faces', row: 'now', off: 'line', face: 'color', faceOn: 'both', offWhen: 'show', noDriver: 'show', offCols: 'wr', dayWidth: 'auto', cycle: 'text', aboutPer: 'auto' },
    // The default design as well: what the user sent as the default for the drawer (24 Dec 2026).
    'Sky cards': { columns: 'two', order: 'notes', headline: 'name', schedule: 's5', inside: 'rows', drivers: 'none', route: 'rail', next: 'columns', fields: 'left', extras: 'none', others: 'page', notes: 'own', noteWidth: 'full', per: '1', crew: 'own', names: 'count', row: 'days', off: 'rows', face: 'none', faceOn: 'both', offWhen: 'hide', noDriver: 'hide', offCols: 'wr', dayWidth: 'auto', cycle: 'text', aboutPer: 'auto' },
    Airy: { columns: 'two', order: 'schedule', headline: 'name', schedule: 'plain', inside: 'lines', drivers: 'none', route: 'rail', next: 'columns', fields: 'left', extras: 'page', others: 'rows', notes: 'quote', noteWidth: 'half', per: '1', crew: 'own', names: 'faces', row: 'now', off: 'line', face: 'color', faceOn: 'both', offWhen: 'show', noDriver: 'show', offCols: 'wr', dayWidth: 'auto', cycle: 'text', aboutPer: 'auto' },
    Blue: { columns: 'two', order: 'schedule', headline: 'name', schedule: 'plain', inside: 'lines', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'page', others: 'count', notes: 'icons', noteWidth: 'half', per: '1', crew: 'own', names: 'faces', row: 'now', off: 'line', face: 'color', faceOn: 'both', offWhen: 'show', noDriver: 'show', offCols: 'wr', dayWidth: 'auto', cycle: 'text', aboutPer: 'auto' },
    Numbers: { columns: 'two', order: 'schedule', headline: 'name', schedule: 'card', inside: 'rows', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'page', others: 'rows', notes: 'in', noteWidth: 'half', per: '1', crew: 'own', names: 'faces', row: 'now', off: 'line', face: 'color', faceOn: 'both', offWhen: 'show', noDriver: 'show', offCols: 'wr', dayWidth: 'auto', cycle: 'text', aboutPer: 'auto' },
    'Grey top': { columns: 'two', order: 'schedule', headline: 'name', schedule: 'plain', inside: 'd5', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'page', others: 'cards', notes: 'own', noteWidth: 'half', per: '2', crew: 'own', names: 'faces', row: 'now', off: 'line', face: 'color', faceOn: 'both', offWhen: 'show', noDriver: 'show', offCols: 'wr', dayWidth: 'auto', cycle: 'text', aboutPer: 'auto' },
    Soft: { columns: 'two', order: 'schedule', headline: 'name', schedule: 'plain', inside: 'd7', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'page', others: 'count', notes: 'quote', noteWidth: 'half', per: '1', crew: 'own', names: 'faces', row: 'now', off: 'line', face: 'color', faceOn: 'both', offWhen: 'show', noDriver: 'show', offCols: 'wr', dayWidth: 'auto', cycle: 'text', aboutPer: 'auto' },
    Story: { columns: 'two', order: 'notes', headline: 'name', schedule: 'plain', inside: 'words', drivers: 'none', route: 'rail', next: 'columns', fields: 'left', extras: 'page', others: 'rows', notes: 'steps', noteWidth: 'half', per: '1', crew: 'own', names: 'faces', row: 'now', off: 'line', face: 'color', faceOn: 'both', offWhen: 'show', noDriver: 'show', offCols: 'wr', dayWidth: 'auto', cycle: 'text', aboutPer: 'auto' },
    Inset: { columns: 'two', order: 'schedule', headline: 'name', schedule: 'plain', inside: 'd3', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'page', others: 'cards', notes: 'driver', noteWidth: 'half', per: '2', crew: 'own', names: 'faces', row: 'now', off: 'line', face: 'color', faceOn: 'both', offWhen: 'show', noDriver: 'show', offCols: 'wr', dayWidth: 'auto', cycle: 'text', aboutPer: 'auto' },
    'Side titles': { columns: 'two', order: 'schedule', headline: 'name', schedule: 's3', inside: 'rows', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'none', others: 'rows', notes: 'short', noteWidth: 'half', per: '1', crew: 'own', names: 'faces', row: 'now', off: 'line', face: 'color', faceOn: 'both', offWhen: 'show', noDriver: 'show', offCols: 'wr', dayWidth: 'auto', cycle: 'text', aboutPer: 'auto' },
    // Default 2 as well: what the user sent (24 Dec 2026, the second time).
    Tiles: { columns: 'two', order: 'schedule', headline: 'name', schedule: 's5', inside: 'd7', drivers: 'none', route: 'rail', next: 'columns', fields: 'stack', extras: 'page', others: 'cards', notes: 'own', noteWidth: 'half', per: '2', crew: 'own', names: 'faces', row: 'now', off: 'line', face: 'color', faceOn: 'both', offWhen: 'show', noDriver: 'show', offCols: 'wr', dayWidth: 'auto', cycle: 'text', aboutPer: 'auto' },
    Grouped: { columns: 'two', order: 'schedule', headline: 'name', schedule: 's4', inside: 'rows', drivers: 'none', route: 'rail', next: 'columns', fields: 'left', extras: 'none', others: 'rows', notes: 'icons', noteWidth: 'half', per: '1', crew: 'own', names: 'faces', row: 'now', off: 'line', face: 'color', faceOn: 'both', offWhen: 'show', noDriver: 'show', offCols: 'wr', dayWidth: 'auto', cycle: 'text', aboutPer: 'auto' },
    Ticket: { columns: 'two', order: 'schedule', headline: 'name', schedule: 'plain', inside: 'cards', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'page', others: 'count', notes: 'driver', noteWidth: 'half', per: '1', crew: 'own', names: 'faces', row: 'now', off: 'line', face: 'color', faceOn: 'both', offWhen: 'show', noDriver: 'show', offCols: 'wr', dayWidth: 'auto', cycle: 'text', aboutPer: 'auto' },
    Outline: { columns: 'two', order: 'schedule', headline: 'name', schedule: 'plain', inside: 'd5', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'none', others: 'cards', notes: 'own', noteWidth: 'half', per: '2', crew: 'own', names: 'faces', row: 'now', off: 'line', face: 'color', faceOn: 'both', offWhen: 'show', noDriver: 'show', offCols: 'wr', dayWidth: 'auto', cycle: 'text', aboutPer: 'auto' },
    Lean: { columns: 'two', order: 'schedule', headline: 'name', schedule: 'plain', inside: 'words', drivers: 'inline', route: 'rail', next: 'columns', fields: 'left', extras: 'none', others: 'count', notes: 'dialog', noteWidth: 'half', per: '1', crew: 'own', names: 'faces', row: 'now', off: 'line', face: 'color', faceOn: 'both', offWhen: 'show', noDriver: 'show', offCols: 'wr', dayWidth: 'auto', cycle: 'text', aboutPer: 'auto' },
    'Two up': { columns: 'two', order: 'schedule', headline: 'name', schedule: 'plain', inside: 'd7', drivers: 'none', route: 'rail', next: 'columns', fields: 'stack', extras: 'page', others: 'cards', notes: 'driver', noteWidth: 'half', per: '2', crew: 'own', names: 'faces', row: 'now', off: 'line', face: 'color', faceOn: 'both', offWhen: 'show', noDriver: 'show', offCols: 'wr', dayWidth: 'auto', cycle: 'text', aboutPer: 'auto' },
    Classic: { columns: 'two', order: 'schedule', headline: 'name', schedule: 'card', inside: 'rows', drivers: 'none', route: 'rail', next: 'columns', fields: 'columns', extras: 'page', others: 'rows', notes: 'in', noteWidth: 'half', per: '1', crew: 'own', names: 'faces', row: 'now', off: 'line', face: 'color', faceOn: 'both', offWhen: 'show', noDriver: 'show', offCols: 'wr', dayWidth: 'auto', cycle: 'text', aboutPer: 'auto' },
  },
  // Two notes next to each other need the full width, so one choice moves the other.
  onSet: (next, was) => ({
    ...next,
    ...(next.fields !== was.fields && next.fields === 'columns' && notesApart(next) && { noteWidth: 'full' as const }),
    ...(next.per !== was.per && next.per !== '1' && !AS_CARDS.includes(next.others) && { others: 'same' as const }),
    ...(next.others !== was.others && next.others === 'cards' && next.per === was.per && { per: '2' as const }),
  }),
  idle: (m) => [...(m.facts === 'details' ? [] : ['aboutPer' as const]), ...(OFF_COUNTS.includes(m.off) && saysWhen(m) ? [] : ['offWhen' as const]), ...(HAS_COLS.includes(m.off) ? [] : ['offCols' as const]), ...(m.face === 'none' ? ['faceOn' as const] : []), ...(m.schedule === 's5' || ['rows', 'cards', 'count'].includes(m.others) ? [] : ['names' as const]), ...(HAS_ROWS(m) ? m.row === 'under' ? ['dayWidth' as const] : [] : ['row' as const, 'dayWidth' as const]), ...(HAS_CYCLE.includes(m.schedule) ? [] : ['cycle' as const]), ...(ROSTER.includes(m.schedule) && m.schedule !== OWN_INSIDE ? [] : ['inside' as const]), ...(m.notes in NOTE_BOXES && !notesApart(m) ? ['noteWidth' as const] : !notesApart(m) ? ['fields' as const, 'noteWidth' as const] : NO_LAYOUT.includes(m.notes) ? ['fields' as const] : [])],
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
  row: SAY.row, names: SAY.names, face: SAY.face, faceOn: SAY.faceOn, offWhen: SAY.offWhen, noDriver: SAY.noDriver, offCols: SAY.offCols, dayWidth: SAY.dayWidth, cycle: SAY.cycle,
  /** Made for the width of the page (user, 24 Dec 2026), see ./widelooks. Picking a Schedule above goes back to that one. */
  wide: { label: 'Schedule, page only', options: { same: 'As chosen above', ...WIDE } },
  drivers: { label: 'Driver section', options: { contact: 'Rows with phone', list: 'List', cards: 'Cards' } },
  notes: NOTES,
  /** As in the drawer (user, 28 Dec 2026: "label nya bisa pake side by side ... seperti yang ada di opsi drawer"), a choice of
   *  its own: a box on the page can be narrow or wide, so by default the space decides. */
  noteLayout: { label: NOTE_LAYOUT.label, options: { auto: 'By the space', ...NOTE_LAYOUT.options } },
  linked: { label: 'Linked route', options: LINKED },
  endsAs: { label: 'Start and end as', options: ENDS },
  endsMore: { label: 'Other route data', options: ENDS_MORE },
  route: { label: 'Route stops', options: { row: 'Stops in a dialog, as UAT', table: 'Table of stops', line: 'Stop line', rail: 'Stop list', ...ROUTES, code: 'Code only' } },
  /** For "Start and end only". */
  tipsAs: { label: 'Start and end as', options: TIPS },
  /** The route's soft card and its start and end as one block, text under text (user, 30 Dec 2026: "tidak segaris dan nampak agak aneh"), see ./routeone. */
  routeAs: { label: 'Route card with start and end', options: ROUTE_AS },
  /** The rest of the stops (user, 30 Dec 2026: "tetap ada variasi untuk show full route atau tidak"), see ./fullroute. */
  full: { label: 'Full route', options: FULL },
  fullAs: { label: 'Full route as', options: FULL_AS },
  /** This page's own, or the theme's (user, 30 Dec 2026: "di trip detail … additional information bisa side by side"). */
  recHere: { label: 'Additional Information, this page only', options: { same: 'As the theme', ...REC.options } },
  edits: { label: 'Future edits', options: { table: 'Table', rows: 'Rows' } },
  /** Gone (user, 28 Dec 2026: "tab itu kan di dalam container schedule bukan diluar"): tabs over the whole page. The tabs are
   *  in the Schedule section, part `periods`. Stays for its place in the address. */
  tabs: { label: TABS.label, options: { none: TABS.options.none } },
  // One part for every way to set out more than one schedule: tabs per period as in UAT, or one schedule at a time
  // (user, 24 Dec 2026: "bagaimana kalau case multi schedule belum ada di variant"), see ./several.
  periods: { label: 'Several schedules', options: { list: 'Below each other', line: 'Period tabs, underline', pills: 'Period tabs, pills', bar: 'Period tabs, full width', card: 'Period tabs, folders', side: 'Period tabs, on the left', aside: 'List beside', table: 'Table', fold: 'Collapsible rows', cards: 'Cards', dates: 'Line of dates', select: 'Dropdown' } },
  /** Up to four next to each other; for the ways that show more than one schedule at a time. */
  per: { label: 'Schedules per row', options: { '1': '1', '2': '2', '3': '3', '4': '4' } },
  /** The drawer's look, columns and days, or a choice for the page alone (user, 29 Dec 2026: "harusnya ada opsi untuk
   *  follow as drawer"); see `pageOff`. With period tabs, "Own block" is a tab. */
  off: { ...SAY.off, options: { drawer: 'As the drawer', ...OFF, own: 'Own tab or block' } },
  offTab: { label: 'Inside the Blackout Days tab', options: OFF_TAB }, offOld: { label: 'Passed ones in that tab', options: OFF_OLD },
  aboutPer: PER_ROW,
  /** The dialog behind the button Schedule Preview (user, 31 Dec 2026), see ./preview. */
  preview: { label: 'Schedule Preview', options: PREVIEW },
  prevSay: { label: 'Shown per day', options: PREVIEW_SAY }, prevTone: { label: 'Color of the days', options: PREVIEW_TONE }, prevNav: { label: 'Choose the month with', options: PREVIEW_NAV },
  ...STYLE,
} as const
export type PageMix = MixOf<typeof P>
/** The blackout parts of the page, taken from the drawer's mix `d` where the page follows it. */
export const pageOff = (m: PageMix, d: DrawerMix): Pick<DrawerMix, 'off' | 'offWhen' | 'offCols'> => (m.off === 'drawer' ? d : { off: m.off, offWhen: m.offWhen, offCols: m.offCols })
/** `periods` options that open one schedule at a time, see ./several. */
export const ONE_AT_A_TIME: string[] = ['aside', 'table', 'fold', 'cards', 'dates', 'select']

/** The blackout days can be a tab: period tabs, and a block of their own here or in the drawer. */
const inTab = (m: { off: string; periods: string }) => ['own', 'drawer'].includes(m.off) && m.periods !== 'list' && !ONE_AT_A_TIME.includes(m.periods)

/** Beside the pages, six arrangements of each drawer style. */
export const LINK = linkPage({
  groups: [
    { label: 'Header', keys: ['headline', 'card'] },
    { label: 'Trip Details', keys: ['aboutPer', '@fields'] },
    { label: 'Schedule and drivers', keys: ['schedule', 'wide', 'cycle', 'noDriver', 'inside', 'row', 'dayWidth', 'names', 'face', 'faceOn', 'drivers', 'periods', 'per', 'off', 'offTab', 'offOld', 'offCols', 'offWhen'] },
    { label: 'Schedule Preview', keys: ['preview', 'prevSay', 'prevTone', 'prevNav'] },
    { label: 'Notes for the driver', keys: ['notes', 'noteLayout'] },
    { label: 'Route Details', keys: ['linked', 'endsAs', 'endsMore', 'route', 'tipsAs', 'routeAs', 'full', 'fullAs'] },
    { label: 'Future Edits', keys: ['edits'] },
    { label: 'Additional Information', keys: ['recHere', '@rec'] },
  ],
  store: 'trips.page.content', url: TRIP_PAGES, drawer: DRAWER, parts: P, bento: BOXES, alerts: PAGE_ALERTS,
  base: { notes: 'in', noteLayout: 'auto', headline: 'name', card: 'line', schedule: 'matrix', inside: 'rows', wide: 'same', tabs: 'none', periods: 'line', grid: 'same', per: '1', linked: 'table', endsAs: 'row', endsMore: 'all', tipsAs: 'down', dayWidth: 'auto', off: 'drawer', offTab: 'own', offOld: 'last', routeAs: 'now', full: 'none', fullAs: 'line', recHere: 'same', aboutPer: 'auto', preview: 'now', prevSay: 'vehicle', prevTone: 'blue', prevNav: 'select' },
  address: ['card', 'drivers', 'route', 'edits', 'tabs', 'periods', 'wide', 'grid', 'per', 'schedule', 'inside', 'linked', 'noteLayout', 'endsAs', 'endsMore', 'dayWidth', 'tipsAs', 'off', 'offWhen', 'offCols', 'offTab', 'offOld', 'routeAs', 'recHere', 'full', 'fullAs', 'aboutPer', 'preview', 'prevSay', 'prevTone', 'prevNav'],
  // User, 30 Dec 2026: "gunakan ini sbg default trip detail pages"; route card and full route 31 Dec 2026. Default 2 keeps its own.
  starts: { default: { noteLayout: 'left', linked: 'card', route: 'tips', routeAs: 'rule', full: 'side', tipsAs: 'right', off: 'own', recHere: 'pair' } },
  // A look picked for the tabs over the page goes to the tabs in the Schedule section.
  migrate: (c) => { const m = split(c); return m.tabs && m.tabs !== 'none' ? { ...m, tabs: '', ...((m.periods || 'list') === 'list' && { periods: m.tabs }) } : m },
  idle: (m) => [...(PREVIEW_HAS.say.includes(m.preview) ? [] : ['prevSay' as const]), ...(PREVIEW_HAS.tone.includes(m.preview) ? [] : ['prevTone' as const]), ...(m.preview === 'now' ? ['prevNav' as const] : []), ...(m.facts === 'details' ? [] : ['aboutPer' as const]), ...(OFF_COUNTS.includes(m.off) && saysWhen(m) ? [] : ['offWhen']), ...(HAS_COLS.includes(m.off) || (inTab(m) && HAS_COLS.includes(m.offTab)) ? [] : ['offCols']), ...(inTab(m) ? [] : ['offTab', 'offOld']), ...(m.face === 'none' ? ['faceOn'] : []), ...((m.wide === 'same' && m.schedule === 's5') || ['table', 'fold', 'cards'].includes(m.periods) ? [] : ['names']), ...(m.wide === 'same' && HAS_ROWS(m) ? m.row === 'under' ? ['dayWidth'] : [] : ['row', 'dayWidth']), ...((m.wide === 'same' ? HAS_CYCLE.includes(m.schedule) : !['days', 'brief'].includes(m.wide)) ? [] : ['cycle']), ...(m.notes === 'in' || NO_LAYOUT.includes(m.notes) ? ['noteLayout'] : []), ...(m.route === 'code' ? ['linked'] : []), ...(m.route === 'tips' ? [] : ['tipsAs']), ...(m.route === 'tips' && m.linked === 'card' ? [] : ['routeAs']), ...(m.route !== 'tips' ? ['full', 'fullAs'] : m.full === 'none' ? ['fullAs'] : []), ...(m.linked !== 'ends' || m.route === 'code' ? ['endsAs', 'endsMore'] : ['row', 'fold', 'side'].includes(m.route) ? [] : ['endsAs']), ...(m.wide === 'same' && ROSTER.includes(m.schedule) && m.schedule !== OWN_INSIDE ? [] : ['inside']), ...(m.wide === 'same' ? ROSTER.includes(m.schedule) && !WORDS(m) : m.wide !== 'brief') ? ['drivers'] : []],
  pins: ['grid'],
  onSet: (next, was) => ({
    ...next,
    ...((next.schedule !== was.schedule || next.inside !== was.inside) && next.wide === was.wide && { wide: 'same' as const }),
  }),
  shared: ['headline', 'notes', 'names', 'row', 'face', 'faceOn', 'noDriver', 'cycle'],
  versions: ([
    () => ({ route: 'row', edits: 'table' }),
    // From v2 on, each version has its own answer to several schedules.
    () => ({ route: 'line', edits: 'rows', periods: 'aside' }),
    () => ({ route: 'table', edits: 'table', periods: 'table' }),
    () => ({ route: 'rail', edits: 'rows', periods: 'fold' }),
    () => ({ route: 'table', edits: 'rows', periods: 'cards' }),
    () => ({ route: 'line', edits: 'table', periods: 'dates' }),
  ] as ((d: DrawerMix) => Partial<PageMix>)[]).map((v) => (d: DrawerMix): Partial<PageMix> => ({ schedule: d.schedule, inside: d.inside, offWhen: d.offWhen, offCols: d.offCols, drivers: d.drivers === 'cards' ? 'cards' : d.drivers === 'contact' ? 'contact' : 'list', ...v(d) })),
  tidy: (m) => ({
    ...m,
    // Looks made for the width of the page, and ways that open one schedule at a time, have one per row.
    ...((m.wide !== 'same' || ONE_AT_A_TIME.includes(m.periods)) && { per: '1' as const }),
    ...(m.card === 'card' ? { top: 'next' } : {}),
    radius: m.radius === '0' && !flat(m.surface) ? '8' : m.radius,
  }),
})
