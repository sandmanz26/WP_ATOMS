// The Create and Edit Trip page as parts the user mixes (28 Dec 2026: "halaman add edit trip juga butuh variasi mix and
// match"). How a form works is shared (../../formmix); here is what only this form has. Problems and reasons: `tripAudit`.
import { defineMix } from '../../detailmix/engine'
import { BAND, STYLE, type MixOf } from '../../detailmix/parts'
import type { Check } from '../../detailmix/MixPanel'
import { FORM, FORM_LOOKS, formAudit, tidyForm } from '../../formmix/mix'

const PARTS = {
  ...FORM,
  group: { label: 'Basic Information', options: { plain: 'One list', pairs: 'Time and dates in pairs', topics: 'By topic', boxes: 'Topics in boxes', side: 'Topics on the left' } },
  closed: { label: 'Fields nobody can change', options: { fields: 'Disabled fields', text: 'As text', line: 'In one line' } },
  days: { label: 'Active and blackout days', options: { block: 'Blocks', rows: 'Compact rows', full: 'Drivers in rows', cards: 'Cards', table: 'Table' } },
  period: { label: 'Current, Upcoming, Passed', options: { tabs: 'Tabs', count: 'Tabs with numbers', list: 'One list, passed ones closed' } },
  add: { label: 'Add buttons', options: { title: 'Beside the section title', label: 'Beside each list', below: 'Below each list', menu: 'One button with a menu' } },
  empty: { label: 'Nothing added yet', options: { text: 'Short text', next: 'What is needed first', box: 'Box with the button' } },
  route: { label: 'Linked route', options: { table: 'Table', fields: 'Columns', stops: 'With all stops', key: 'With key stops' } },
  future: { label: 'Planned change of a field', options: { list: 'Only in Future Edits', field: 'Below the field too' } },
  band: BAND, ...STYLE,
} as const
export type TripFormMix = MixOf<typeof PARTS>

// Default (Sky cards) keeps the two columns and the order of the current form; Default 2 is Tiles.
const L = FORM_LOOKS
const LOOKS = {
  Calm: { ...L.Calm, group: 'pairs', closed: 'line', days: 'rows', period: 'list', add: 'label', empty: 'next', route: 'fields', future: 'field' },
  'Sky cards': { ...L['Sky cards'], flow: 'split', cols: 'one', group: 'plain', closed: 'fields', days: 'block', period: 'count', add: 'title', empty: 'next', route: 'table', future: 'field' },
  Airy: { ...L.Airy, group: 'pairs', closed: 'line', days: 'full', period: 'list', add: 'below', empty: 'box', route: 'key', future: 'field' },
  Blue: { ...L.Blue, group: 'topics', closed: 'text', days: 'rows', period: 'count', add: 'title', empty: 'next', route: 'fields', future: 'field' },
  Numbers: { ...L.Numbers, group: 'topics', closed: 'line', days: 'table', period: 'count', add: 'menu', empty: 'next', route: 'table', future: 'list' },
  'Grey top': { ...L['Grey top'], group: 'topics', closed: 'text', days: 'rows', period: 'tabs', add: 'title', empty: 'text', route: 'table', future: 'field' },
  Soft: { ...L.Soft, group: 'boxes', closed: 'text', days: 'cards', period: 'list', add: 'below', empty: 'box', route: 'fields', future: 'field' },
  Story: { ...L.Story, group: 'pairs', closed: 'line', days: 'full', period: 'list', add: 'below', empty: 'next', route: 'stops', future: 'field' },
  Inset: { ...L.Inset, group: 'plain', closed: 'text', days: 'rows', period: 'count', add: 'label', empty: 'text', route: 'fields', future: 'field' },
  'Side titles': { ...L['Side titles'], group: 'topics', closed: 'text', days: 'table', period: 'count', add: 'label', empty: 'next', route: 'fields', future: 'field' },
  Tiles: { ...L.Tiles, group: 'pairs', closed: 'line', days: 'cards', period: 'list', add: 'label', empty: 'box', route: 'fields', future: 'field' },
  Grouped: { ...L.Grouped, group: 'topics', closed: 'text', days: 'full', period: 'tabs', add: 'below', empty: 'text', route: 'fields', future: 'list' },
  Ticket: { ...L.Ticket, group: 'boxes', closed: 'line', days: 'cards', period: 'count', add: 'menu', empty: 'box', route: 'key', future: 'field' },
  Outline: { ...L.Outline, group: 'side', closed: 'text', days: 'table', period: 'count', add: 'title', empty: 'next', route: 'table', future: 'list' },
  Lean: { ...L.Lean, group: 'plain', closed: 'line', days: 'rows', period: 'list', add: 'menu', empty: 'text', route: 'fields', future: 'list' },
  'Two up': { ...L['Two up'], group: 'pairs', closed: 'text', days: 'full', period: 'count', add: 'label', empty: 'next', route: 'key', future: 'field' },
  Classic: { ...L.Classic, group: 'topics', closed: 'fields', days: 'block', period: 'tabs', add: 'title', empty: 'text', route: 'table', future: 'field' },
} as const

const editing = () => /\/edit(\?|$)/.test(window.location.hash)

export const TRIP_FORM = defineMix({
  url: /^trips\/(create|[^/]+\/edit)$/, form: 'page', as: 'form',
  store: 'trips.form.content', module: 'Trip form', parts: PARTS,
  theme: ['band', 'tone', 'ink', 'inkat', 'surface', 'titles', 'radius', 'density', 'gutter', 'paint', 'type', 'font'], suggested: LOOKS,
  // Topic names on the left take the room that a narrow column, or labels on the left, need. Four fields with labels on
  // the left do not fit in one row either.
  tidy: (m) => ({ ...tidyForm(m), group: (m.group === 'side' && (m.flow === 'split' || m.labels === 'left')) || (m.group === 'pairs' && m.labels === 'left') ? 'topics' : m.group }),
  // The narrow column holds all fields and is one field wide. A new trip has no periods and no future edits.
  idle: (m) => [...(m.flow === 'split' ? ['cols' as const] : []), ...(editing() ? [] : ['period' as const, 'future' as const])],
})

const NEEDS: Record<TripFormMix['empty'], [string, boolean?]> = { text: ['Only told after the click', true], next: ['Said before the click'], box: ['Said beside the button'] }
/** UX audit of the current form (28 Dec 2026), and how each option answers it. A new option needs a line here. */
export const tripAudit = (m: TripFormMix): Check[] => [
  ...formAudit(m),
  { need: 'Ten fields in one list; an overnight trip is not noticed', how: m.group === 'pairs' ? 'Start and end side by side, with the length' : m.group === 'plain' ? 'Still one list' : 'Split into three topics', slow: m.group === 'plain' },
  { need: 'Disabled fields look like something left to fill in', how: m.closed === 'fields' ? 'Still disabled fields, with the reason' : m.closed === 'text' ? 'Shown as text' : 'Named in one line', slow: m.closed === 'fields' },
  { need: 'Active days without a driver are not named', how: m.days === 'block' ? 'Only in Schedule Preview' : 'Named with the schedule', slow: m.days === 'block' },
  { need: 'Two add buttons, both away from their list', how: m.add === 'title' ? 'Still together in the title' : m.add === 'menu' ? 'One button, choose after the click' : 'Each stands with its own list', slow: m.add === 'title' || m.add === 'menu' },
  { need: 'Start Date and Customer Code are needed first', how: NEEDS[m.empty][0], slow: NEEDS[m.empty][1] },
  { need: 'Stops of the route are behind a click', how: m.route === 'stops' ? 'All listed' : m.route === 'key' ? 'First, last, waiting and busiest stop' : 'Behind View route points', slow: m.route === 'table' || m.route === 'fields' },
  ...(editing() ? [
    { need: 'A schedule in another tab is not noticed', how: m.period === 'list' ? 'All in one list' : m.period === 'count' ? 'Every tab has a number' : 'Only by opening the tabs', slow: m.period === 'tabs' },
    { need: 'A field does not say that it will change later', how: m.future === 'field' ? 'New value and date below the field' : 'Only in Future Edits', slow: m.future === 'list' },
  ] : []),
]
