// The parts of the Customer Contract drawer and details page, and their ready-made mixes (23 Dec 2026).
import { ADJUST, ADJUST_SUM } from './adjust'
import { SUBTOTAL } from './subtotal'
import { defineMix, linkPage, switches } from '../../detailmix/engine'
import { DAYS_AS } from './activedays'
import { BELOW } from './belowprice'
import { BENTO, BOXES } from './bento'
import { CHARGE_TABLES, CHARGE_VIEWS } from './chargelooks'
import { BASICS, CONTACTS, PAYMENTS, REMARKS, RECORDS } from './sectionlooks'
import { HEAD_DATA } from './headstore'
import { PRICES, isPrice } from './pricehead'
import { PRICE_LOG } from './pricelog'
import { PRICE_SUM } from './pricesum'
import { TABLES, VIEWS } from './tripviews'
import { defineFields } from '../../detailmix/fields'
import { defineSections } from '../../detailmix/sections'
import { THEME } from '../../detailmix/theme'
import { BAND, DRAWER_LAYOUT, EXTRAS, FACTS, MODELS, OLD_HEADLINES, PAGE_LAYOUT, PAGE_TOP, PROBLEMS, STYLE, TABS, flat, type MixOf, PER_ROW } from '../../detailmix/parts'

const HEADLINE = { label: 'Headline', options: { number: 'Contract number', title: 'Contract title', price: 'Price', ...PRICES, pair: 'Two boxes', dates: 'Date progress', ...MODELS } } as const
/** Headlines that already show the Contract Period: no second one below. */
export const TELLS_PERIOD: string[] = ['pair', 'dates', ...Object.keys(MODELS), ...Object.keys(PRICES)]
const TRIPS = { label: 'Trips', options: { rows: 'Rows', table: 'Table', type: 'By trip type', ...VIEWS, ...TABLES } } as const
/** On the page only: the user took these out of the drawer (24 Dec 2026). */
const PAGE_TRIPS = ['type', 'cards', 'line', 'tall'] as const
const { type: _type, cards: _cards, line: _line, tall: _tall, ...DRAWER_TRIPS } = TRIPS.options
/** Drawer and page (user, 29 Dec 2026), see ./activedays. */
const ACTIVE_DAYS = { label: 'Active Days', options: DAYS_AS } as const
/** Where the days stand as a value of their own; the other looks have them in a line of text. */
/** What is the same for every trip, drawer and page (user, 29 Dec 2026: "opsi show hide si all trips start time itu"). */
const SAME_AS = { label: 'Same for all trips', options: { line: 'One line above', below: 'One line below', fields: 'Label above value', strip: 'gray-2 strip', each: 'With each trip', hide: 'Hidden' } } as const
export type SameAs = keyof typeof SAME_AS.options
const TELLS_DAYS = (trips: string) => trips === 'table' || trips === 'fold' || trips in TABLES
/** In the drawer a table has room for them in some looks only, or with all columns. */
const DRAWER_DAYS = (trips: string) => ['tdays', 'tlow', 'fold'].includes(trips) || (TELLS_DAYS(trips) && THEME.get().mix.tcols === 'all')
/** Price and period in a row of their own, so the header stays the same in every module; see ./belowprice. */
const BELOW_HEADER = { label: 'Price below header', options: BELOW } as const
/** The row says the price and the period, so the header goes back to number or title. */
const withRow = <M extends { headline: string; below: string; period: string }>(m: M) => (m.below === 'none' ? {} : { period: 'text' as const, ...(m.headline === 'title' ? {} : { headline: 'number' as const }) })
const PERIOD = { label: 'Period', options: { text: 'Text', progress: 'Progress line' } } as const

/** The small text at the right of the section title. */
const TRIPS_NOTE = { label: 'Text beside Trips', options: { type: 'Number per type', count: 'Number', total: 'Total price', all: 'Number and total price', none: 'None' } } as const
const CHARGES_NOTE = { label: 'Text beside Charges', options: { all: 'Number and total', count: 'Number', total: 'Total', none: 'None' } } as const

/** Labels of the details section, see `detailsOf`. */
export const FIELDS = defineFields({ store: 'contracts.fields', url: /^customer-contract/, labels: ['Customer Code', 'Booking Type', 'Price', 'Price Type', 'Contract Period', 'Contract Group', 'Contract Remarks'] })
export const SECTIONS = defineSections({
  store: 'contracts.sections', url: /^customer-contract/, rest: { drawer: 'record', page: 'audit' },
  // The default drawer (user, 24 Dec 2026): Basic Information, Trips, Additional Information. The page shows its own.
  start: { 'Sky cards': ['charges', 'record'] },
  kinds: {
    basic: { label: 'Basic Information' }, trips: { label: 'Trips' }, charges: { label: 'Other Charges' }, who: { label: 'Customer Details', only: 'drawer', extra: true }, record: { label: 'Additional Information', only: 'drawer', extra: true },
    price: { label: 'Price Summary', only: 'page' }, adjust: { label: 'Discount and Surcharge', only: 'page' }, contact: { label: 'Customer Details', only: 'page' }, payment: { label: 'Payment Details', only: 'page' }, history: { label: 'Price Change History', only: 'page' }, audit: { label: 'Additional Information', only: 'page' },
  },
})
export const DRAWER = defineMix({
  since: ['below', 'tripsNote', 'chargesNote', 'daysAs', 'sameAs', 'aboutPer', 'contactPer'], before: () => ({ tripsNote: 'type', chargesNote: 'all' }), after: { tripsNote: 'trips', chargesNote: 'charges', daysAs: 'tripsNote', sameAs: 'trips' }, removed: { trips: PAGE_TRIPS, headline: OLD_HEADLINES }, sections: SECTIONS, more: { use: () => HEAD_DATA.isSet(HEAD_DATA.use()), reset: HEAD_DATA.reset, text: HEAD_DATA.text },
  fields: FIELDS,
  // A section that is off has nothing to choose.
  idle: (m) => [...(['trips', 'charges'] as const).flatMap((k) => (SECTIONS.shown(SECTIONS.get('drawer'), k) ? [] : [k, `${k}Note` as const])), ...(SECTIONS.shown(SECTIONS.get('drawer'), 'trips') ? [] : ['sameAs' as const]), ...(DRAWER_DAYS(m.trips) && SECTIONS.shown(SECTIONS.get('drawer'), 'trips') ? [] : ['daysAs' as const]),
    ...(SECTIONS.shown(SECTIONS.get('drawer'), 'basic') ? [] : ['aboutPer' as const]), ...(SECTIONS.shown(SECTIONS.get('drawer'), 'contact') ? [] : ['contactPer' as const])],
  url: /^customer-contract/, store: 'contracts.drawer.content', module: 'Customer Contract', heads: { track: 'dates' },
  groups: [
    { label: 'Header', keys: ['headline', 'period', 'below'] },
    { label: 'Basic Information', keys: ['aboutPer', 'notes', '@fields'] },
    { label: 'Trips', keys: ['trips', 'sameAs', 'daysAs', 'tripsNote'] },
    { label: 'Other Charges', note: 'The look is the same on the page.', keys: ['charges', 'chargesNote'] },
    { label: 'Customer Details', keys: ['contactPer'] },
    { label: 'Additional Information', keys: ['extras', '@rec'] },
  ],
  parts: {
    layout: DRAWER_LAYOUT, headline: HEADLINE, band: BAND, facts: FACTS, period: PERIOD, problems: PROBLEMS,
    order: { label: 'Order', options: { trips: 'Trips first', price: 'Price first', customer: 'Customer first' } },
    trips: { label: 'Trips', options: DRAWER_TRIPS },
    charges: { label: 'Charges', options: { rows: 'Rows', table: 'Table', line: 'One line', ...CHARGE_TABLES, ...CHARGE_VIEWS } },
    notes: { label: 'Remarks', options: { section: 'Own section', header: 'In the header' } },
    extras: EXTRAS, below: BELOW_HEADER, tripsNote: TRIPS_NOTE, chargesNote: CHARGES_NOTE, daysAs: ACTIVE_DAYS, sameAs: SAME_AS, aboutPer: PER_ROW, contactPer: PER_ROW, ...STYLE,
  },
  suggested: {
    Calm: { headline: 'number', period: 'text', order: 'trips', trips: 'rows', charges: 'line', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all', daysAs: 'text', sameAs: 'line', aboutPer: 'auto', contactPer: 'auto' },
    // The default design as well: what the user sent as the default (24 Dec 2026).
    'Sky cards': { headline: 'number', period: 'text', order: 'trips', trips: 'table', charges: 'table', notes: 'section', extras: 'page', below: 'none', tripsNote: 'none', chargesNote: 'all', daysAs: 'text', sameAs: 'line', aboutPer: 'auto', contactPer: 'auto' },
    Airy: { headline: 'number', period: 'text', order: 'trips', trips: 'rows', charges: 'line', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all', daysAs: 'text', sameAs: 'line', aboutPer: 'auto', contactPer: 'auto' },
    Blue: { headline: 'price', period: 'text', order: 'price', trips: 'rows', charges: 'table', notes: 'header', extras: 'expand', below: 'none', tripsNote: 'type', chargesNote: 'all', daysAs: 'text', sameAs: 'line', aboutPer: 'auto', contactPer: 'auto' },
    Numbers: { headline: 'title', period: 'progress', order: 'price', trips: 'table', charges: 'line', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all', daysAs: 'text', sameAs: 'line', aboutPer: 'auto', contactPer: 'auto' },
    'Grey top': { headline: 'number', period: 'text', order: 'trips', trips: 'table', charges: 'line', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all', daysAs: 'text', sameAs: 'line', aboutPer: 'auto', contactPer: 'auto' },
    Soft: { headline: 'number', period: 'text', order: 'customer', trips: 'rows', charges: 'line', notes: 'section', extras: 'expand', below: 'none', tripsNote: 'type', chargesNote: 'all', daysAs: 'text', sameAs: 'line', aboutPer: 'auto', contactPer: 'auto' },
    Story: { headline: 'number', period: 'text', order: 'trips', trips: 'rows', charges: 'line', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all', daysAs: 'text', sameAs: 'line', aboutPer: 'auto', contactPer: 'auto' },
    Inset: { headline: 'number', period: 'text', order: 'trips', trips: 'rows', charges: 'rows', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all', daysAs: 'text', sameAs: 'line', aboutPer: 'auto', contactPer: 'auto' },
    'Side titles': { headline: 'number', period: 'text', order: 'price', trips: 'table', charges: 'table', notes: 'section', extras: 'expand', below: 'none', tripsNote: 'type', chargesNote: 'all', daysAs: 'text', sameAs: 'line', aboutPer: 'auto', contactPer: 'auto' },
    Tiles: { headline: 'number', period: 'text', order: 'trips', trips: 'rows', charges: 'rows', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all', daysAs: 'text', sameAs: 'line', aboutPer: 'auto', contactPer: 'auto' },
    Grouped: { headline: 'title', period: 'progress', order: 'trips', trips: 'rows', charges: 'line', notes: 'header', extras: 'expand', below: 'none', tripsNote: 'type', chargesNote: 'all', daysAs: 'text', sameAs: 'line', aboutPer: 'auto', contactPer: 'auto' },
    Ticket: { headline: 'title', period: 'text', order: 'trips', trips: 'rows', charges: 'line', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all', daysAs: 'text', sameAs: 'line', aboutPer: 'auto', contactPer: 'auto' },
    Outline: { headline: 'number', period: 'progress', order: 'price', trips: 'table', charges: 'table', notes: 'section', extras: 'expand', below: 'none', tripsNote: 'type', chargesNote: 'all', daysAs: 'text', sameAs: 'line', aboutPer: 'auto', contactPer: 'auto' },
    Lean: { headline: 'number', period: 'text', order: 'trips', trips: 'rows', charges: 'line', notes: 'header', extras: 'expand', below: 'none', tripsNote: 'type', chargesNote: 'all', daysAs: 'text', sameAs: 'line', aboutPer: 'auto', contactPer: 'auto' },
    'Two up': { headline: 'number', period: 'text', order: 'trips', trips: 'rows', charges: 'rows', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all', daysAs: 'text', sameAs: 'line', aboutPer: 'auto', contactPer: 'auto' },
    Classic: { headline: 'number', period: 'text', order: 'trips', trips: 'rows', charges: 'line', notes: 'section', extras: 'page', below: 'none', tripsNote: 'type', chargesNote: 'all', daysAs: 'text', sameAs: 'line', aboutPer: 'auto', contactPer: 'auto' },
  },
  // Side by side starts with rows; a table picked there takes the full width. The default design has tables there.
  fit: (c, look, style) => (look.layout === 'bento' && style !== 'Sky cards' ? { ...c, ...(c.trips === 'table' && { trips: 'rows' }), ...(c.charges === 'table' && { charges: 'rows' }) } : c),
  tidy: (m) => ({
    ...m,
    // The quiet grey boxes need a white header to stand out from; square corners only without boxes.
    ...(m.radius === '0' && !flat(m.surface) ? { radius: '8' } : {}),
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
  /** `price` and `history` only keep their place in old links; since 28 Dec 2026 the choice is `priceSum` and `priceLog`. */
  price: { label: 'Price', options: { list: 'Receipt', columns: 'Columns' } },
  trips: TRIPS,
  tripsNote: TRIPS_NOTE,
  charges: { label: 'Charges', options: { rows: 'Rows', table: 'Table', ...CHARGE_TABLES, ...CHARGE_VIEWS } },
  chargesNote: CHARGES_NOTE,
  history: { label: 'Price history', options: { rows: 'Rows', table: 'Table' } },
  about: { label: 'Basic Information', options: BASICS },
  remarks: { label: 'Contract Remarks', options: REMARKS },
  contact: { label: 'Customer Details', options: CONTACTS },
  payment: { label: 'Payment Details', options: PAYMENTS },
  tabs: TABS,
  priceSum: { label: 'Price Summary', options: PRICE_SUM },
  priceLog: { label: 'Price Change History', options: PRICE_LOG },
  /** The header has every edit in its menu; these go straight there (user, 28 Dec 2026: "jadikan varian saja"). The theme's
   *  "Section title" says where the button stands and how it looks. */
  edits: { label: 'Edit in the sections', options: { none: 'None', page: 'One per edit page', all: 'Every section with an edit page' } },
  record: { label: 'Look on this page', options: RECORDS },
  subRow: SUBTOTAL,
  adjust: ADJUST, adjustSum: ADJUST_SUM,
  /** The line "Not filled in: ..." below Additional Information (user, 31 Dec 2026, asked why it is there). */
  gaps: { label: 'Not filled in, line below', options: { hide: 'Hidden', show: 'Shown' } },
  aboutPer: PER_ROW, contactPer: PER_ROW, paymentPer: PER_ROW,
  daysAs: ACTIVE_DAYS, sameAs: SAME_AS,
  ...STYLE,
} as const
export type DrawerMix = MixOf<typeof DRAWER.parts>
export type PageMix = MixOf<typeof P_PARTS>

/** The rows of the panel per section of the page. */
const PAGE_ROWS: Record<string, string[]> = {
  basic: ['about', 'aboutPer', 'remarks'], trips: ['trips', 'sameAs', 'daysAs', 'tripsNote', 'subRow'], charges: ['charges', 'chargesNote', 'subRow'], price: ['priceSum'], adjust: ['adjust', 'adjustSum'],
  contact: ['contact', 'contactPer'], payment: ['payment', 'paymentPer'], history: ['priceLog'], audit: ['record', 'gaps'],
}
/** The page is always a version of the drawer's style. */
export const LINK = linkPage({
  // For a few hours on 28 Dec 2026 these tabs could scroll; that is theme now.
  // `price` and `history` became `priceSum` and `priceLog`; a look picked there stays.
  migrate: (c): Record<string, string> => ({
    ...c, ...(c.tabsDo === 'scroll' && { tabs: '' }), price: '', history: '',
    ...(c.price && !c.priceSum && { priceSum: c.price }), ...(c.history && !c.priceLog && { priceLog: c.history }),
  }),
  store: 'contracts.page.content', url: /^customer-contract/, drawer: DRAWER, parts: P_PARTS, bento: BOXES,
  // User, 29 Dec 2026: the shared Default theme with a bento page, "gunakan ini sebagai default untuk customer contract".
  laidOut: { default: 'bento' },
  // The content the user sent for this page in the Default design (31 Dec 2026). Default 2 keeps `base`.
  starts: { default: { contact: 'basic', payment: 'basic', priceSum: 'band', adjust: 'below', chargesNote: 'total', tripsNote: 'total', gaps: 'hide', subRow: 'none', aboutPer: '2', contactPer: '3' } },
  base: { headline: 'title', period: 'text', trips: 'rows', charges: 'rows', tabs: 'none', grid: 'same', below: 'none', tripsNote: 'type', chargesNote: 'count', about: 'fields', remarks: 'in', contact: 'fields', payment: 'fields', priceLog: 'table', edits: 'none', record: 'theme', subRow: 'lump', adjust: 'below', adjustSum: 'hide', gaps: 'show', aboutPer: 'auto', contactPer: 'auto', paymentPer: 'auto' },
  address: ['price', 'history', 'tabs', 'grid', 'trips', 'tripsNote', 'chargesNote', 'about', 'remarks', 'contact', 'payment', 'priceSum', 'priceLog', 'edits', 'record', 'subRow', 'adjust', 'adjustSum', 'gaps', 'aboutPer', 'contactPer', 'paymentPer'], pins: ['grid'],
  // Tabs show one group of sections at a time, so there is nothing to lay out as a bento.
  onSet: (next, was) => ({
    ...next,
    ...(next.grid !== was.grid && next.grid !== 'same' && switches(next) && { tabs: 'none' as const }), ...(next.tabs !== was.tabs && switches(next) && { grid: 'same' as const }),
  }),
  shared: ['headline', 'period', 'charges', 'below', 'daysAs', 'sameAs'],
  versions: ([
    // Price Change History is a table in every version (user, 28 Dec 2026), see `base`.
    () => ({ priceSum: 'list' }),
    () => ({ priceSum: 'list' }),
    () => ({ priceSum: 'columns' }),
    () => ({ priceSum: 'list' }),
    () => ({ priceSum: 'columns' }),
    () => ({ priceSum: 'columns' }),
    // The drawer's trips until another look is picked on the page, which has three more.
  ] as (() => Partial<PageMix>)[]).map((v) => (d: DrawerMix): Partial<PageMix> => ({
    ...v(), trips: d.trips, tripsNote: d.tripsNote,
    // The page has the total in Price Summary, so by default only the number.
    chargesNote: d.chargesNote === 'all' ? 'count' : d.chargesNote,
  })),
  tidy: (m) => ({
    ...m,
    // The price in the header is already set out in columns.
    ...(isPrice(m.headline) ? { priceSum: 'columns' } : {}),
    ...(m.headline in PRICES ? { period: 'text' } : {}),
    ...(m.radius === '0' && !flat(m.surface) ? { radius: '8' } : {}),
    ...withRow(m),
    // The header or the row below it shows the period already; remarks somewhere else cannot stand beside the facts.
    ...(m.about === 'period' && (m.below !== 'none' || TELLS_PERIOD.includes(m.headline)) ? { about: 'fields' } : {}), ...(m.about === 'aside' && m.remarks !== 'in' ? { about: 'fields' } : {}),
  }),
  // A section that is off has nothing to choose.
  idle: (m) => [
    ...Object.entries(PAGE_ROWS).flatMap(([k, rows]) => (SECTIONS.shown(SECTIONS.get('page'), k) ? [] : rows)), 'price', 'history',
    // The price stands in the header or the row below it, or in the total box these arrangements have.
    ...(isPrice(m.headline) || m.below !== 'none' ? ['priceSum'] : []),
    ...(TELLS_DAYS(m.trips) ? [] : ['daysAs']),
    // Only looks made of fields have fields per row.
    ...(['fields', 'period'].includes(m.about) ? [] : ['aboutPer']), ...(['contact', 'payment'] as const).flatMap((k) => (['fields', 'basic'].includes(m[k]) ? [] : [`${k}Per`])),
  ],
  // One heading per section, in the order of the page (user, 28 Dec 2026: "rapikan lagi variant selection dan berikan grouping").
  groups: [
    { label: 'Header', keys: ['headline', 'period', 'below'] },
    { label: 'Page layout', keys: ['grid', 'tabs', 'edits'] },
    { label: 'Basic Information', keys: [...PAGE_ROWS.basic, '@fields'] },
    { label: 'Trips', keys: PAGE_ROWS.trips },
    { label: 'Other Charges', note: 'The look is the same in the drawer. The sub-total row is set under Trips.', keys: ['charges', 'chargesNote'] },
    { label: 'Price Summary', keys: PAGE_ROWS.price },
    { label: 'Discount and Surcharge', note: 'Shows when the contract has a discount or a surcharge.', keys: PAGE_ROWS.adjust },
    { label: 'Customer Details', keys: PAGE_ROWS.contact },
    { label: 'Payment Details', keys: PAGE_ROWS.payment },
    { label: 'Price Change History', keys: PAGE_ROWS.history },
    { label: 'Additional Information', keys: [...PAGE_ROWS.audit, '@rec'] },
  ],
})
