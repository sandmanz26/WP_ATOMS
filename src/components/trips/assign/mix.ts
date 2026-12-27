// Assign Driver as parts the user mixes (23 Dec 2026: "buatkan mix and match lagi, buatkan 10 - 15 varian").
// The reasons per style are in TRIPS_KNOWLEDGE "Assign Driver styles". The rules are in ./useAssignDriver.
import { defineMix } from '../../detailmix/engine'
import { BAND, STYLE, flat, type MixOf } from '../../detailmix/parts'
import type { Check } from '../../detailmix/MixPanel'

const PARTS = {
  box: { label: 'Opens as', options: { dialog: 'Dialog', wide: 'Wide dialog', side: 'Side panel' } },
  layout: { label: 'Layout', options: { stack: 'One column', split: 'Two columns', steps: 'Numbered steps' } },
  order: { label: 'Order', options: { days: 'Days first', driver: 'Driver first', dates: 'Dates first' } },
  head: { label: 'Title', options: { plain: 'Title only', dates: 'Title and dates', ring: 'Days covered' } },
  coverage: { label: 'Open days', options: { line: 'One line', bar: 'Bar', off: 'Off' } },
  days: { label: 'Days', options: { grid: 'Week grid', buttons: 'Buttons', circles: 'Circles', checks: 'Checklist', rows: 'Driver rows', calendar: 'Calendar' } },
  driver: { label: 'Driver', options: { selects: 'Dropdowns', list: 'Search list', cards: 'Cards', columns: 'Three lists' } },
  assigned: { label: 'Assigned', options: { rows: 'Rows', cards: 'Cards', table: 'Table', line: 'One line', days: 'In driver rows' } },
  place: { label: 'Assigned sits', options: { right: 'Right', left: 'Left', above: 'On top', below: 'Below' } },
  band: BAND, ...STYLE,
} as const
export type AssignMix = MixOf<typeof PARTS>

const FORMS = {
  Calm: { box: 'dialog', layout: 'stack', order: 'dates', place: 'right', head: 'dates', coverage: 'line', days: 'circles', driver: 'selects', assigned: 'rows' },
  'Sky cards': { box: 'side', layout: 'split', order: 'driver', place: 'below', head: 'ring', coverage: 'line', days: 'checks', driver: 'list', assigned: 'cards' },
  Airy: { box: 'wide', layout: 'split', order: 'days', place: 'below', head: 'dates', coverage: 'line', days: 'calendar', driver: 'selects', assigned: 'line' },
  Blue: { box: 'side', layout: 'stack', order: 'days', place: 'above', head: 'dates', coverage: 'off', days: 'checks', driver: 'selects', assigned: 'line' },
  Numbers: { box: 'wide', layout: 'stack', order: 'driver', place: 'right', head: 'dates', coverage: 'bar', days: 'buttons', driver: 'columns', assigned: 'rows' },
  'Grey top': { box: 'wide', layout: 'stack', order: 'dates', place: 'above', head: 'plain', coverage: 'line', days: 'buttons', driver: 'selects', assigned: 'table' },
  Soft: { box: 'dialog', layout: 'stack', order: 'driver', place: 'left', head: 'ring', coverage: 'line', days: 'circles', driver: 'cards', assigned: 'cards' },
  Story: { box: 'side', layout: 'steps', order: 'days', place: 'above', head: 'plain', coverage: 'line', days: 'circles', driver: 'list', assigned: 'line' },
  Inset: { box: 'dialog', layout: 'stack', order: 'days', place: 'below', head: 'dates', coverage: 'off', days: 'grid', driver: 'selects', assigned: 'line' },
  'Side titles': { box: 'wide', layout: 'stack', order: 'days', place: 'above', head: 'dates', coverage: 'bar', days: 'rows', driver: 'selects', assigned: 'days' },
  Tiles: { box: 'wide', layout: 'split', order: 'days', place: 'below', head: 'ring', coverage: 'off', days: 'grid', driver: 'cards', assigned: 'cards' },
  Grouped: { box: 'dialog', layout: 'stack', order: 'days', place: 'below', head: 'dates', coverage: 'line', days: 'checks', driver: 'list', assigned: 'rows' },
  Ticket: { box: 'wide', layout: 'split', order: 'dates', place: 'below', head: 'dates', coverage: 'bar', days: 'circles', driver: 'list', assigned: 'cards' },
  Outline: { box: 'wide', layout: 'split', order: 'days', place: 'below', head: 'dates', coverage: 'off', days: 'grid', driver: 'list', assigned: 'rows' },
  Lean: { box: 'dialog', layout: 'stack', order: 'driver', place: 'below', head: 'plain', coverage: 'off', days: 'checks', driver: 'selects', assigned: 'line' },
  'Two up': { box: 'wide', layout: 'split', order: 'driver', place: 'below', head: 'dates', coverage: 'bar', days: 'calendar', driver: 'list', assigned: 'line' },
  Classic: { box: 'dialog', layout: 'stack', order: 'driver', place: 'right', head: 'plain', coverage: 'line', days: 'buttons', driver: 'selects', assigned: 'cards' },
} as const

export const ASSIGN = defineMix({
  url: /^trips\/(create|[^/]+\/edit)$/, param: 'assign', since: ['band'],
  store: 'trips.assign.content', module: 'Assign Driver', parts: PARTS,
  // A form has its own layout; it takes the background and the finish from the theme.
  theme: ['band', 'tone', 'ink', 'inkat', 'surface', 'titles', 'radius', 'density', 'gutter', 'paint', 'type', 'font'], suggested: FORMS,
  // Driver rows need the width and already list the drivers; other day looks don't. A table does not fit beside the form.
  // Circles show initials and buttons a first name: the open days are then written out.
  tidy: (m) => ({
    ...m,
    coverage: m.coverage === 'off' && (m.days === 'circles' || m.days === 'buttons') ? 'line' : m.coverage,
    layout: m.days === 'rows' && m.layout === 'split' ? 'stack' : m.layout,
    assigned: m.days === 'rows' ? 'days' : m.assigned === 'days' || (m.assigned === 'table' && (m.place === 'left' || m.place === 'right')) ? 'rows' : m.assigned,
    place: m.layout === 'split' && (m.place === 'left' || m.place === 'right') ? 'below' : m.place,
    radius: m.radius === '0' && !flat(m.surface) ? '8' : m.radius,
  }),
})

const OPEN: Record<AssignMix['days'], string> = { grid: 'Marked in the week grid', buttons: '', circles: '', checks: 'Marked on their line', rows: 'Open cells in the last row', calendar: 'Marked on the calendar' }
const TAKEN: Record<AssignMix['days'], [how: string, slow?: boolean]> = {
  grid: ['Name in every taken day'], checks: ['Name on every line'], rows: ['One row per driver'], calendar: ['Name on every date'], buttons: ['First name on the button'], circles: ['Initials, full name on hover', true],
}
/** UX audit of the current dialog (23 Dec 2026), and how each option answers it. A new option needs a line here. */
export const assignAudit = (m: AssignMix): Check[] => [
  { need: 'Days without a driver are not named', how: m.coverage === 'bar' ? 'Named on top, with a bar' : m.coverage === 'line' ? 'Named on top' : OPEN[m.days] || 'Not named', slow: m.coverage === 'off' && !OPEN[m.days] },
  { need: 'Taken days are grey, without a name', how: TAKEN[m.days][0], slow: TAKEN[m.days][1] },
  { need: 'Busy drivers show only after Save', how: m.driver === 'selects' ? 'Noted in the dropdown, once days are chosen' : 'Noted beside the name, once days are chosen', slow: m.driver === 'selects' },
  { need: 'Vehicle and Driver are locked, no reason given', how: m.driver === 'selects' ? 'Still after Fleet Owner' : m.driver === 'columns' ? 'Says: select a fleet owner first' : 'Any driver can be picked first', slow: m.driver === 'selects' },
]
