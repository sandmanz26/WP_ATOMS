// The Create and Edit Trip page as parts the user mixes (28 Dec 2026: "halaman add edit trip juga butuh variasi mix and
// match"). How a form works is shared (../../formmix); here is what only this form has. Problems and reasons: `tripAudit`.
import { defineMix } from '../../detailmix/engine'
import { BAND, STYLE, type MixOf } from '../../detailmix/parts'
import type { Check } from '../../detailmix/MixPanel'
import { FORM, FORM_LOOKS, formAudit, tidyForm, twoCols } from '../../formmix/mix'

const PARTS = {
  ...FORM,
  group: { label: 'Basic Information', options: { plain: 'One list', pairs: 'Time and dates in pairs', topics: 'By topic', boxes: 'Topics in boxes', side: 'Topics on the left', must: 'Required ones first' } },
  closed: { label: 'Fields nobody can change', options: { fields: 'Disabled fields', text: 'As text', line: 'In one line', filled: 'In one line, only what is filled in' } },
  days: { label: 'Active and blackout days', options: { block: 'Blocks', rows: 'Compact rows', full: 'Drivers in rows', cards: 'Cards', table: 'Table', todo: 'Unfinished ones open', weeks: 'Week to click' } },
  period: { label: 'Current, Upcoming, Passed', options: { tabs: 'Tabs', count: 'Tabs with numbers', list: 'One list, passed ones closed' } },
  add: { label: 'Add buttons', options: { title: 'Beside the section title', label: 'Beside each list', below: 'Below each list', menu: 'One button with a menu' } },
  empty: { label: 'Nothing added yet', options: { text: 'Short text', next: 'What is needed first', box: 'Box with the button', path: 'Steps with a tick' } },
  route: { label: 'Linked route', options: { table: 'Table', fields: 'Columns', stops: 'With all stops', key: 'With key stops', fold: 'Stops open below' } },
  future: { label: 'Planned change of a field', options: { list: 'Only in Future Edits', field: 'Below the field too' } },
  // Added 28 Dec 2026 ("buatkan lebih banyak variant untuk create"); last, because the address goes by place.
  order: { label: 'Place of Route Details', options: { last: 'Last', second: 'Before Schedule', inside: 'In Basic Information', first: 'First, with Customer Code' } },
  open: { label: 'Open points before saving', options: { none: 'Not shown', top: 'One line on top', end: 'List at the end' } },
  // The same day ("untuk add trip UI coba berikan lebih banyak variant lagi").
  when: { label: 'Time and dates', options: { fields: 'Four fields', ends: 'Start and end in two boxes', quick: 'With quick choices', month: 'Dates on a calendar' } },
  often: { label: 'Most used values', options: { none: 'Not shown', customer: 'Below Customer Code', both: 'Below Capacity too' } },
  notes: { label: 'Instructions to Driver', options: { box: 'Always open', ask: 'Opens on request' } },
  sum: { label: 'Summary', options: { values: 'Every value', month: 'Calendar on top', text: 'In a few lines' } },
  cal: { label: 'Calendar in Schedule', options: { none: 'Not shown', month: 'Month beside the lists' } },
  band: BAND, ...STYLE,
} as const
export type TripFormMix = MixOf<typeof PARTS>

// Default (Sky cards) keeps the two columns and the order of the current form; Default 2 is Tiles.
const L = FORM_LOOKS
/** The parts added later start as the form was before them, in every style. */
const LATER = { order: 'last', open: 'none', when: 'fields', often: 'none', notes: 'box', sum: 'values', cal: 'none' } as const
const LOOKS = {
  Calm: { ...L.Calm, group: 'pairs', closed: 'line', days: 'rows', period: 'list', add: 'label', empty: 'next', route: 'fields', future: 'field', ...LATER },
  'Sky cards': { ...L['Sky cards'], flow: 'split', cols: 'one', group: 'plain', closed: 'fields', days: 'block', period: 'count', add: 'title', empty: 'next', route: 'table', future: 'field', ...LATER },
  Airy: { ...L.Airy, group: 'pairs', closed: 'line', days: 'full', period: 'list', add: 'below', empty: 'box', route: 'key', future: 'field', ...LATER },
  Blue: { ...L.Blue, group: 'topics', closed: 'text', days: 'rows', period: 'count', add: 'title', empty: 'next', route: 'fields', future: 'field', ...LATER },
  Numbers: { ...L.Numbers, group: 'topics', closed: 'line', days: 'table', period: 'count', add: 'menu', empty: 'next', route: 'table', future: 'list', ...LATER },
  'Grey top': { ...L['Grey top'], group: 'topics', closed: 'text', days: 'rows', period: 'tabs', add: 'title', empty: 'text', route: 'table', future: 'field', ...LATER },
  Soft: { ...L.Soft, group: 'boxes', closed: 'text', days: 'cards', period: 'list', add: 'below', empty: 'box', route: 'fields', future: 'field', ...LATER },
  Story: { ...L.Story, group: 'pairs', closed: 'line', days: 'full', period: 'list', add: 'below', empty: 'next', route: 'stops', future: 'field', ...LATER },
  Inset: { ...L.Inset, group: 'plain', closed: 'text', days: 'rows', period: 'count', add: 'label', empty: 'text', route: 'fields', future: 'field', ...LATER },
  'Side titles': { ...L['Side titles'], group: 'topics', closed: 'text', days: 'table', period: 'count', add: 'label', empty: 'next', route: 'fields', future: 'field', ...LATER },
  Tiles: { ...L.Tiles, group: 'pairs', closed: 'line', days: 'cards', period: 'list', add: 'label', empty: 'box', route: 'fields', future: 'field', ...LATER },
  Grouped: { ...L.Grouped, group: 'topics', closed: 'text', days: 'full', period: 'tabs', add: 'below', empty: 'text', route: 'fields', future: 'list', ...LATER },
  Ticket: { ...L.Ticket, group: 'boxes', closed: 'line', days: 'cards', period: 'count', add: 'menu', empty: 'box', route: 'key', future: 'field', ...LATER },
  Outline: { ...L.Outline, group: 'side', closed: 'text', days: 'table', period: 'count', add: 'title', empty: 'next', route: 'table', future: 'list', ...LATER },
  Lean: { ...L.Lean, group: 'plain', closed: 'line', days: 'rows', period: 'list', add: 'menu', empty: 'text', route: 'fields', future: 'list', ...LATER },
  'Two up': { ...L['Two up'], group: 'pairs', closed: 'text', days: 'full', period: 'count', add: 'label', empty: 'next', route: 'key', future: 'field', ...LATER },
  Classic: { ...L.Classic, group: 'topics', closed: 'fields', days: 'block', period: 'tabs', add: 'title', empty: 'text', route: 'table', future: 'field', ...LATER },
} as const

/** Ready-made forms (user, 28 Dec 2026: "siapkan beberapa kombinasi yang sudah kamu atur agar lebih cepat dan mudah"), one
 *  per way of working. Each names every part, so it looks the same in every style. */
type Own = Omit<TripFormMix, 'band' | keyof typeof STYLE>
const combo = (key: string, label: string, note: string, mix: Own) => ({ key, label, note, mix })
const COMBOS = [
  combo('quick', 'Quick entry', 'Required fields first, one click for usual values. The bar names what is missing.', { flow: 'page', cols: 'three', labels: 'top', need: 'star', hints: 'icon', errors: 'field', save: 'missing', group: 'must', closed: 'filled', days: 'rows', period: 'list', add: 'label', empty: 'text', route: 'fields', future: 'field', order: 'last', open: 'none', when: 'fields', often: 'both', notes: 'ask', sum: 'values', cal: 'none' }),
  combo('guided', 'Guided for new users', 'One step at a time, with help below the fields.', { flow: 'steps', cols: 'two', labels: 'top', need: 'optional', hints: 'text', errors: 'section', save: 'bottom', group: 'topics', closed: 'line', days: 'full', period: 'list', add: 'below', empty: 'path', route: 'key', future: 'field', order: 'last', open: 'end', when: 'ends', often: 'none', notes: 'box', sum: 'values', cal: 'none' }),
  combo('view', 'Everything in view', 'Fields on the left, schedule with its calendar and route on the right.', { flow: 'split', cols: 'one', labels: 'top', need: 'star', hints: 'icon', errors: 'list', save: 'top', group: 'pairs', closed: 'filled', days: 'rows', period: 'count', add: 'menu', empty: 'next', route: 'fields', future: 'field', order: 'last', open: 'none', when: 'fields', often: 'none', notes: 'box', sum: 'values', cal: 'month' }),
  combo('check', 'Check before saving', 'The trip in a few lines beside the form, and what is still open at the end.', { flow: 'review', cols: 'two', labels: 'top', need: 'star', hints: 'icon', errors: 'list', save: 'bottom', group: 'boxes', closed: 'line', days: 'cards', period: 'list', add: 'label', empty: 'box', route: 'fold', future: 'field', order: 'last', open: 'end', when: 'fields', often: 'none', notes: 'box', sum: 'text', cal: 'none' }),
  combo('schedule', 'Schedule first', 'Pick the dates on a calendar and click the days of the week.', { flow: 'flip', cols: 'one', labels: 'top', need: 'star', hints: 'icon', errors: 'list', save: 'missing', group: 'must', closed: 'filled', days: 'weeks', period: 'list', add: 'title', empty: 'next', route: 'fold', future: 'field', order: 'last', open: 'none', when: 'month', often: 'none', notes: 'ask', sum: 'values', cal: 'none' }),
  combo('route', 'Route first', 'Customer Code and route come first and set the times. Finished sections get a tick.', { flow: 'path', cols: 'three', labels: 'top', need: 'star', hints: 'icon', errors: 'field', save: 'bottom', group: 'topics', closed: 'line', days: 'todo', period: 'list', add: 'below', empty: 'next', route: 'key', future: 'field', order: 'first', open: 'none', when: 'fields', often: 'customer', notes: 'box', sum: 'values', cal: 'none' }),
  combo('compact', 'Compact', 'Labels on the left and tables, so most of the form fits on one screen.', { flow: 'page', cols: 'two', labels: 'left', need: 'star', hints: 'icon', errors: 'list', save: 'top', group: 'plain', closed: 'text', days: 'table', period: 'count', add: 'title', empty: 'text', route: 'table', future: 'list', order: 'last', open: 'top', when: 'fields', often: 'none', notes: 'box', sum: 'values', cal: 'none' }),
  combo('edit', 'Editing a long trip', 'Closed sections show their values. Only what you change is opened.', { flow: 'brief', cols: 'three', labels: 'top', need: 'star', hints: 'icon', errors: 'section', save: 'both', group: 'side', closed: 'text', days: 'todo', period: 'list', add: 'label', empty: 'next', route: 'fold', future: 'field', order: 'last', open: 'top', when: 'fields', often: 'none', notes: 'box', sum: 'values', cal: 'none' }),
]
/** The rows of the panel under headings. */
const GROUPS = [
  { label: 'Page', keys: ['flow', 'order', 'cols', 'labels', 'hints'] },
  { label: 'Basic Information', keys: ['group', 'when', 'often', 'notes', 'closed', 'future'] },
  { label: 'Schedule', keys: ['days', 'cal', 'period', 'add'] },
  { label: 'Route Details', keys: ['route'] },
  { label: 'Checking and saving', keys: ['empty', 'need', 'errors', 'open', 'sum', 'save'] },
]

const editing = () => /\/edit(\?|$)/.test(window.location.hash)

export const TRIP_FORM = defineMix({
  url: /^trips\/(create|[^/]+\/edit)$/, form: 'page', as: 'form',
  store: 'trips.form.content', module: 'Trip form', parts: PARTS,
  theme: ['band', 'tone', 'ink', 'inkat', 'surface', 'titles', 'radius', 'density', 'gutter', 'paint', 'type', 'font'], suggested: LOOKS, since: ['order', 'open', 'when', 'often', 'notes', 'sum', 'cal'],
  groups: GROUPS, combos: COMBOS,
  // Topic names on the left take the room that a narrow column, or labels on the left, need. Four fields with labels on
  // the left do not fit in one row either.
  tidy: (m) => ({ ...tidyForm(m), group: (m.group === 'side' && (twoCols(m) || m.labels === 'left')) || (m.group === 'pairs' && m.labels === 'left') ? 'topics' : m.group,
    // The route does not fit in the narrow column.
    order: m.order === 'inside' && twoCols(m) ? 'second' : m.order }),
  // The narrow column holds all fields and is one field wide. A new trip has no periods and no future edits.
  idle: (m) => [...(twoCols(m) ? ['cols' as const] : []), ...(m.flow === 'review' ? [] : ['sum' as const]), ...(editing() ? ['often' as const] : ['period' as const, 'future' as const])],
})

const NEEDS: Record<TripFormMix['empty'], [string, boolean?]> = { text: ['Only told after the click', true], next: ['Said before the click'], box: ['Said beside the button'], path: ['Every step named, done ones ticked'] }
/** UX audit of the current form (28 Dec 2026), and how each option answers it. A new option needs a line here. */
export const tripAudit = (m: TripFormMix): Check[] => [
  ...formAudit(m),
  { need: 'Ten fields in one list; an overnight trip is not noticed', how: m.when === 'month' ? 'Start and end marked on a calendar, with the length' : m.when !== 'fields' || m.group === 'pairs' ? 'Start and end side by side, with the length' : m.group === 'plain' ? 'Still one list' : m.group === 'must' ? 'The four required ones first, with the length' : 'Split into three topics', slow: m.group === 'plain' && m.when === 'fields' },
  { need: 'Disabled fields look like something left to fill in', how: m.closed === 'fields' ? 'Still disabled fields, with the reason' : m.closed === 'text' ? 'Shown as text' : m.closed === 'filled' ? 'One line, empty ones left out' : 'Named in one line', slow: m.closed === 'fields' },
  { need: 'Active days without a driver are not named', how: m.days === 'block' ? 'Only in Schedule Preview' : m.days === 'todo' ? 'Named, and those schedules stand open' : m.days === 'weeks' ? 'Marked in the week and named' : 'Named with the schedule', slow: m.days === 'block' },
  { need: 'Two add buttons, both away from their list', how: m.add === 'title' ? 'Still together in the title' : m.add === 'menu' ? 'One button, choose after the click' : 'Each stands with its own list', slow: m.add === 'title' || m.add === 'menu' },
  { need: 'Start Date and Customer Code are needed first', how: NEEDS[m.empty][0], slow: NEEDS[m.empty][1] },
  { need: 'Stops of the route are behind a click', how: m.route === 'stops' ? 'All listed' : m.route === 'key' ? 'First, last, waiting and busiest stop' : m.route === 'fold' ? 'Open in place, the form stays in view' : 'Behind View route points', slow: m.route === 'table' || m.route === 'fields' },
  { need: 'Linking a route sets the times, but the route is asked last', how: m.order === 'last' ? 'Still last' : m.order === 'second' ? 'Right after Basic Information' : m.order === 'first' ? 'Asked first, together with the customer it needs' : 'Beside the customer it depends on', slow: m.order === 'last' },
  { need: 'A trip without active days, drivers or a route is saved without a word', how: m.open === 'none' ? 'Not said' : m.open === 'top' ? 'One line on top, a click goes there' : 'Listed right before Save', slow: m.open === 'none' },
  { need: 'The active days are picked in a dialog, for every change', how: m.days === 'weeks' ? 'A click on the day; the dialog is for other patterns' : 'Still in the dialog', slow: m.days !== 'weeks' },
  { need: 'Which dates run is only visible in Schedule Preview', how: m.cal === 'month' ? 'A month stands beside the lists' : m.flow === 'review' && m.sum === 'month' ? 'A month on top of the summary' : 'Still behind Schedule Preview', slow: m.cal !== 'month' && !(m.flow === 'review' && m.sum === 'month') },
  ...(editing() ? [] : [
    { need: 'The same customers, sizes and dates are searched every time', how: [m.often !== 'none' && 'Most used values are one click', m.when === 'quick' && 'usual dates are one click'].filter(Boolean).join(', ') || 'Looked up field by field', slow: m.often === 'none' && m.when !== 'quick' },
  ]),
  ...(editing() ? [
    { need: 'A schedule in another tab is not noticed', how: m.period === 'list' ? 'All in one list' : m.period === 'count' ? 'Every tab has a number' : 'Only by opening the tabs', slow: m.period === 'tabs' },
    { need: 'A field does not say that it will change later', how: m.future === 'field' ? 'New value and date below the field' : 'Only in Future Edits', slow: m.future === 'list' },
  ] : []),
]
