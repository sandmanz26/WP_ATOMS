// The parts of the Customer Contract drawer and details page, and their ready-made mixes (23 Dec 2026).
import { defineMix, linkPage } from '../../detailmix/engine'
import { BELOW } from './belowprice'
import { BENTO, BOXES } from './bento'
import { HEAD_DATA } from './headstore'
import { PRICES, isPrice } from './pricehead'
import { TABLES, VIEWS } from './tripviews'
import { defineFields } from '../../detailmix/fields'
import { defineSections } from '../../detailmix/sections'
import { BAND, DRAWER_LAYOUT, EXTRAS, FACTS, MODELS, PAGE_LAYOUT, PAGE_TOP, PROBLEMS, STYLE, TABS, flat, type MixOf } from '../../detailmix/parts'

const HEADLINE = { label: 'Headline', options: { number: 'Contract number', title: 'Contract title', price: 'Price', ...PRICES, sentence: 'Sentence',
  slim: 'Slim', duo: 'Who and when', pair: 'Two boxes', dates: 'Date progress', leaf: 'Calendar tile', customer: 'Customer first', ...MODELS } } as const
/** Headlines that already show the Contract Period: no second one below. */
export const TELLS_PERIOD: string[] = ['sentence', 'slim', 'duo', 'pair', 'dates', 'leaf', ...Object.keys(MODELS), ...Object.keys(PRICES)]
const TRIPS = { label: 'Trips', options: { rows: 'Rows', table: 'Table', type: 'By trip type', ...VIEWS, ...TABLES } } as const
/** On the page only: the user took these out of the drawer (24 Dec 2026). */
const PAGE_TRIPS = ['type', 'cards', 'line'] as const
const { type: _type, cards: _cards, line: _line, ...DRAWER_TRIPS } = TRIPS.options
/** Price and period in a row of their own, so the header stays the same in every module; see ./belowprice. */
const BELOW_HEADER = { label: 'Price below header', options: BELOW } as const
/** The row says the price and the period, so the header goes back to number or title. */
const withRow = <M extends { headline: string; below: string; period: string }>(m: M) => (m.below === 'none' ? {} : { period: 'text' as const, ...(m.headline === 'title' ? {} : { headline: 'number' as const }) })
const isTable = (t: string) => t === 'table' || t in TABLES
const PERIOD = { label: 'Period', options: { text: 'Text', progress: 'Progress line' } } as const

/** The small text at the right of the section title. */
const TRIPS_NOTE = { label: 'Text beside Trips', options: { type: 'Number per type', count: 'Number', none: 'None' } } as const
const CHARGES_NOTE = { label: 'Text beside Charges', options: { all: 'Number and total', count: 'Number', total: 'Total', none: 'None' } } as const

/** Labels of the details section, see `detailsOf`. */
export const FIELDS = defineFields({ store: 'contracts.fields', url: /^customer-contract/, labels: ['Customer Code', 'Booking Type', 'Price', 'Price Type', 'Contract Period', 'Contract Group', 'Contract Remarks'] })
export const SECTIONS = defineSections({
  store: 'contracts.sections', url: /^customer-contract/, rest: { drawer: 'record', page: 'audit' },
  // The default drawer (user, 24 Dec 2026): Basic Information, Trips, Additional Information. The page shows its own.
  start: { 'Sky cards': ['charges', 'record'] },
  kinds: {
    basic: { label: 'Basic Information' }, trips: { label: 'Trips' }, charges: { label: 'Other Charges' }, who: { label: 'Customer Details', only: 'drawer', extra: true }, record: { label: 'Additional Information', only: 'drawer', extra: true },
    price: { label: 'Price Summary', only: 'page' }, contact: { label: 'Customer Details', only: 'page' }, payment: { label: 'Payment Details', only: 'page' }, history: { label: 'Price Change History', only: 'page' }, audit: { label: 'Additional Information', only: 'page' },
  },
})
export const DRAWER = defineMix({
  since: ['below', 'tripsNote', 'chargesNote'], before: () => ({ tripsNote: 'type', chargesNote: 'all' }), after: { tripsNote: 'trips', chargesNote: 'charges' }, removed: { trips: PAGE_TRIPS }, sections: SECTIONS, more: { use: () => HEAD_DATA.isSet(HEAD_DATA.use()), reset: HEAD_DATA.reset, text: HEAD_DATA.text },
  fields: FIELDS,
  // A section that is off has nothing to choose.
  idle: () => (['trips', 'charges'] as const).flatMap((k) => (SECTIONS.shown(SECTIONS.get('drawer'), k) ? [] : [k, `${k}Note` as const])),
  url: /^customer-contract/, store: 'contracts.drawer.content', module: 'Customer Contract', heads: { track: 'dates', initials: 'customer' },
  parts: {
    layout: DRAWER_LAYOUT, headline: HEADLINE, band: BAND, facts: FACTS, period: PERIOD, problems: PROBLEMS,
    order: { label: 'Order', options: { trips: 'Trips first', price: 'Price first', customer: 'Customer first' } },
    trips: { label: 'Trips', options: DRAWER_TRIPS },
    charges: { label: 'Charges', options: { rows: 'Rows', table: 'Table', line: 'One line' } },
    notes: { label: 'Remarks', options: { section: 'Own section', header: 'In the header' } },
    extras: EXTRAS, below: BELOW_HEADER, tripsNote: TRIPS_NOTE, chargesNote: CHARGES_NOTE, ...STYLE,
  },
  suggested: {
    Calm: { headline: 'number', period: 'text', order: 'trips', trips: 'rows', charges: 'line', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all' },
    // The default design as well: what the user sent as the default (24 Dec 2026).
    'Sky cards': { headline: 'number', period: 'text', order: 'trips', trips: 'table', charges: 'table', notes: 'section', extras: 'page', below: 'none', tripsNote: 'none', chargesNote: 'all' },
    Airy: { headline: 'number', period: 'text', order: 'trips', trips: 'rows', charges: 'line', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all' },
    Blue: { headline: 'price', period: 'text', order: 'price', trips: 'rows', charges: 'table', notes: 'header', extras: 'expand', below: 'none', tripsNote: 'type', chargesNote: 'all' },
    Numbers: { headline: 'title', period: 'progress', order: 'price', trips: 'table', charges: 'line', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all' },
    'Grey top': { headline: 'number', period: 'text', order: 'trips', trips: 'table', charges: 'line', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all' },
    Soft: { headline: 'number', period: 'text', order: 'customer', trips: 'rows', charges: 'line', notes: 'section', extras: 'expand', below: 'none', tripsNote: 'type', chargesNote: 'all' },
    Story: { headline: 'number', period: 'text', order: 'trips', trips: 'rows', charges: 'line', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all' },
    Inset: { headline: 'number', period: 'text', order: 'trips', trips: 'rows', charges: 'rows', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all' },
    'Side titles': { headline: 'number', period: 'text', order: 'price', trips: 'table', charges: 'table', notes: 'section', extras: 'expand', below: 'none', tripsNote: 'type', chargesNote: 'all' },
    Tiles: { headline: 'number', period: 'text', order: 'trips', trips: 'rows', charges: 'rows', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all' },
    Grouped: { headline: 'title', period: 'progress', order: 'trips', trips: 'rows', charges: 'line', notes: 'header', extras: 'expand', below: 'none', tripsNote: 'type', chargesNote: 'all' },
    Ticket: { headline: 'title', period: 'text', order: 'trips', trips: 'rows', charges: 'line', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all' },
    Outline: { headline: 'number', period: 'progress', order: 'price', trips: 'table', charges: 'table', notes: 'section', extras: 'expand', below: 'none', tripsNote: 'type', chargesNote: 'all' },
    Lean: { headline: 'number', period: 'text', order: 'trips', trips: 'rows', charges: 'line', notes: 'header', extras: 'expand', below: 'none', tripsNote: 'type', chargesNote: 'all' },
    'Two up': { headline: 'number', period: 'text', order: 'trips', trips: 'rows', charges: 'rows', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all' },
    Classic: { headline: 'number', period: 'text', order: 'trips', trips: 'rows', charges: 'line', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all' },
  },
  // Side by side starts with rows; a table picked there takes the full width. The default design has tables there.
  fit: (c, look, style) => (look.layout === 'bento' && style !== 'Sky cards' ? { ...c, ...(c.trips === 'table' && { trips: 'rows' }), ...(c.charges === 'table' && { charges: 'rows' }) } : c),
  tidy: (m) => ({
    ...m,
    // The quiet grey boxes need a white header to stand out from; square corners only without boxes.
    ...(m.radius === '0' && !flat(m.surface) ? { radius: '8' } : {}),
    ...(m.headline === 'sentence' && ['big', 'strip', 'box', 'lead'].includes(m.facts) ? { facts: 'line' } : {}),
    // These headlines set out the period themselves.
    ...(m.headline in PRICES ? { period: 'text' } : {}),
    ...(m.layout === 'group' && m.surface === 'soft' ? { surface: 'cards' } : {}),
    ...withRow(m),
  }),
})

const P_PARTS = {
  layout: PAGE_LAYOUT,
  /** This page only, takes the place of the page layout above; see ./bento. */
  grid: { label: 'Bento, this page only', options: BENTO },
  top: PAGE_TOP, headline: HEADLINE, band: BAND, facts: FACTS, period: PERIOD, problems: PROBLEMS, below: BELOW_HEADER,
  price: { label: 'Price', options: { list: 'Receipt', columns: 'Columns' } },
  trips: TRIPS,
  tripsNote: TRIPS_NOTE,
  charges: { label: 'Charges', options: { rows: 'Rows', table: 'Table' } },
  chargesNote: CHARGES_NOTE,
  history: { label: 'Price history', options: { rows: 'Rows', table: 'Table' } },
  tabs: TABS,
  ...STYLE,
} as const
export type DrawerMix = MixOf<typeof DRAWER.parts>
export type PageMix = MixOf<typeof P_PARTS>

/** The page is always a version of the drawer's style. */
export const LINK = linkPage({
  store: 'contracts.page.content', url: /^customer-contract/, drawer: DRAWER, parts: P_PARTS, bento: BOXES,
  base: { headline: 'title', period: 'text', trips: 'rows', charges: 'rows', tabs: 'none', grid: 'same', below: 'none', tripsNote: 'type', chargesNote: 'count' },
  address: ['price', 'history', 'tabs', 'grid', 'trips', 'tripsNote', 'chargesNote'], pins: ['grid'],
  // Tabs show one group of sections at a time, so there is nothing to lay out as a bento.
  onSet: (next, was) => ({
    ...next,
    ...(next.grid !== was.grid && next.grid !== 'same' && { tabs: 'none' as const }), ...(next.tabs !== was.tabs && next.tabs !== 'none' && { grid: 'same' as const }),
  }),
  shared: ['headline', 'period', 'charges', 'below'],
  versions: ([
    () => ({ price: 'list', history: 'rows' }),
    () => ({ price: 'list', history: 'rows' }),
    () => ({ price: 'columns', history: 'table' }),
    () => ({ price: 'list', history: 'rows' }),
    () => ({ price: 'columns', history: 'table' }),
    () => ({ price: 'columns', history: 'rows' }),
    // The drawer's trips until another look is picked on the page, which has three more.
  ] as (() => Partial<PageMix>)[]).map((v) => (d: DrawerMix): Partial<PageMix> => ({
    ...v(), trips: d.trips, tripsNote: d.tripsNote,
    // The page has the total in Price Summary, so by default only the number.
    chargesNote: d.chargesNote === 'all' ? 'count' : d.chargesNote,
  })),
  tidy: (m) => ({
    ...m,
    // A wide table does not fit half a page; the price in the header is already set out in columns.
    ...(m.layout === 'halves' && isTable(m.trips) ? { trips: 'rows' } : {}), ...(m.layout === 'halves' && m.history === 'table' ? { history: 'rows' } : {}),
    ...(isPrice(m.headline) ? { price: 'columns' } : {}),
    ...(m.headline in PRICES ? { period: 'text' } : {}),
    ...(m.radius === '0' && !flat(m.surface) ? { radius: '8' } : {}),
    ...(m.headline === 'sentence' && ['big', 'strip', 'box', 'lead'].includes(m.facts) ? { facts: 'line' } : {}),
    ...withRow(m),
  }),
})
