// The price dialogs (Add Price, Edit Price, Merge Contract) as parts the user mixes (28 Dec 2026).
// There is no create or edit page here: contracts come from the trips. The rules are in ./usePrice.ts.
import { defineMix } from '../detailmix/engine'
import type { Check } from '../detailmix/MixPanel'
import { BAND, STYLE, flat, type MixOf } from '../detailmix/parts'
import { FORM } from '../formmix/mix'

const { star, count } = FORM.need.options
const { field, list } = FORM.errors.options
const PARTS = {
  box: { label: 'Opens as', options: { dialog: 'Dialog', wide: 'Wide dialog', side: 'Side panel' } },
  kind: { label: 'Price type', options: { radio: 'Radio', cards: 'Cards', buttons: 'Buttons', select: 'Dropdown' } },
  price: { label: 'Price field', options: { plain: 'Plain', unit: 'With unit', big: 'Large, with unit', echo: 'Repeated in words' } },
  explain: { label: 'Save or confirm', options: { none: 'Not explained', line: 'Lines above the buttons', each: 'Below each button', choice: 'As a choice' } },
  order: { label: 'Buttons', options: { end: 'Right, confirm last', first: 'Left, confirm first', split: 'Cancel apart', stack: 'Full width' } },
  about: { label: 'Add, Edit: contract', options: { none: 'Not shown', line: 'One line', facts: 'Facts', trips: 'Facts and trips', aside: 'Beside the form' } },
  was: { label: 'Edit: current price', options: { none: 'Not shown', line: 'One line', side: 'Old next to new', diff: 'Difference' } },
  merge: { label: 'Merge: contracts', options: { none: 'Not shown', count: 'Count only', list: 'List', table: 'Table', after: 'Before and after' } },
  labels: FORM.labels,
  // Both fields are required and there is one section, so the other choices of a form would show nothing.
  need: { label: FORM.need.label, options: { star, count } }, errors: { label: FORM.errors.label, options: { field, list } },
  band: BAND, ...STYLE,
} as const
export type PriceMix = MixOf<typeof PARTS>

const FORMS = {
  Calm: { box: 'dialog', kind: 'radio', price: 'echo', explain: 'line', order: 'end', about: 'facts', was: 'line', merge: 'list', labels: 'top', need: 'star', errors: 'field' },
  'Sky cards': { box: 'dialog', kind: 'radio', price: 'unit', explain: 'line', order: 'end', about: 'line', was: 'line', merge: 'list', labels: 'top', need: 'star', errors: 'field' },
  Airy: { box: 'wide', kind: 'cards', price: 'big', explain: 'each', order: 'split', about: 'aside', was: 'diff', merge: 'after', labels: 'top', need: 'star', errors: 'field' },
  Blue: { box: 'side', kind: 'cards', price: 'unit', explain: 'choice', order: 'first', about: 'trips', was: 'side', merge: 'after', labels: 'top', need: 'star', errors: 'list' },
  Numbers: { box: 'dialog', kind: 'buttons', price: 'big', explain: 'line', order: 'end', about: 'line', was: 'diff', merge: 'table', labels: 'top', need: 'count', errors: 'list' },
  'Grey top': { box: 'wide', kind: 'select', price: 'unit', explain: 'line', order: 'end', about: 'facts', was: 'side', merge: 'table', labels: 'left', need: 'star', errors: 'list' },
  Soft: { box: 'dialog', kind: 'cards', price: 'echo', explain: 'choice', order: 'stack', about: 'line', was: 'diff', merge: 'list', labels: 'top', need: 'count', errors: 'field' },
  Story: { box: 'side', kind: 'cards', price: 'echo', explain: 'choice', order: 'stack', about: 'line', was: 'line', merge: 'after', labels: 'top', need: 'star', errors: 'field' },
  Inset: { box: 'dialog', kind: 'radio', price: 'unit', explain: 'none', order: 'end', about: 'line', was: 'side', merge: 'count', labels: 'left', need: 'star', errors: 'list' },
  'Side titles': { box: 'wide', kind: 'radio', price: 'unit', explain: 'line', order: 'first', about: 'aside', was: 'line', merge: 'table', labels: 'left', need: 'star', errors: 'field' },
  Tiles: { box: 'wide', kind: 'cards', price: 'unit', explain: 'each', order: 'split', about: 'aside', was: 'side', merge: 'after', labels: 'top', need: 'star', errors: 'list' },
  Grouped: { box: 'side', kind: 'select', price: 'unit', explain: 'line', order: 'split', about: 'facts', was: 'line', merge: 'list', labels: 'left', need: 'star', errors: 'field' },
  Ticket: { box: 'dialog', kind: 'buttons', price: 'big', explain: 'each', order: 'end', about: 'trips', was: 'side', merge: 'after', labels: 'top', need: 'count', errors: 'field' },
  Outline: { box: 'wide', kind: 'buttons', price: 'echo', explain: 'each', order: 'end', about: 'facts', was: 'side', merge: 'table', labels: 'top', need: 'star', errors: 'list' },
  Lean: { box: 'dialog', kind: 'select', price: 'plain', explain: 'none', order: 'end', about: 'none', was: 'none', merge: 'none', labels: 'top', need: 'star', errors: 'field' },
  'Two up': { box: 'wide', kind: 'buttons', price: 'unit', explain: 'line', order: 'first', about: 'aside', was: 'diff', merge: 'after', labels: 'top', need: 'star', errors: 'list' },
  Classic: { box: 'dialog', kind: 'radio', price: 'plain', explain: 'none', order: 'end', about: 'facts', was: 'line', merge: 'table', labels: 'top', need: 'star', errors: 'field' },
} as const

export const PRICE = defineMix({
  form: 'dialog', as: 'form', url: /^subcon-contracts$/, store: 'subcon.price.content', module: 'Contract price', parts: PARTS,
  theme: ['band', 'tone', 'ink', 'inkat', 'surface', 'titles', 'radius', 'density', 'gutter', 'paint', 'type', 'font'], suggested: FORMS,
  // Only the wide dialog has room beside the form.
  tidy: (m) => ({ ...m, about: m.about === 'aside' && m.box !== 'wide' ? 'facts' : m.about, radius: m.radius === '0' && !flat(m.surface) ? '8' : m.radius }),
})

const say = (need: string, how: string, slow: boolean): Check => ({ need, how, slow })
/** UX audit of the current dialog (28 Dec 2026), and how each option answers it. A new option needs a line here. */
export const priceAudit = (m: PriceMix): Check[] => [
  say('The dialog does not say which contract gets the price', { none: 'Not shown', line: 'Named under the title', facts: 'Facts above the form', trips: 'Facts and trips above the form', aside: 'Facts and trips beside the form' }[m.about], m.about === 'none'),
  say('The amount has no unit while typing', { plain: 'Look up at Price Type', unit: 'Unit after the amount', big: 'Unit after a large amount', echo: 'Amount and unit in words' }[m.price], m.price === 'plain'),
  say('Edit Price: the old price is gone once you type', { none: 'Not shown', line: 'Stays above the fields', side: 'Old and new side by side', diff: 'Says how much it changes' }[m.was], m.was === 'none'),
  say('Merge: no list of the contracts, no result', { none: 'Not shown', count: 'Only how many', list: 'Listed, without the result', table: 'In a table, without the result', after: 'Listed, with the result' }[m.merge], m.merge === 'none' || m.merge === 'count'),
  say('Save and Confirm look alike', { none: 'Not explained', line: 'Explained above the buttons', each: 'Explained below each button', choice: 'Choose first, then one button' }[m.explain], m.explain === 'none'),
]
