// The popup Manage Taxi Claims as parts the user mixes (user, 31 Dec 2026: "buatkan variasi untuk multiple data add ini di
// incident, mix and match muncul ketika pop up ini muncul"). One choice for the drawer and the details page.
import { defineMix } from '../../detailmix/engine'
import type { Check } from '../../detailmix/MixPanel'
import type { MixOf } from '../../detailmix/parts'
import { STYLE_NAMES, type StyleName } from '../../detailmix/styles'
import { FORM } from '../../formmix/mix'

const { field, list } = FORM.errors.options
const PARTS = {
  look: { label: 'List of claims', options: { now: 'As now', receipt: 'Table, receipt first', pairs: 'Two-line rows', cards: 'Card per claim', folds: 'One open at a time', unpaid: 'Paid ones closed', split: 'List and form', top: 'Form on top, table below' } },
  box: { label: 'Opens as', options: { auto: 'Fits the list', dialog: 'Dialog', wide: 'Wide dialog', side: 'Side panel' } },
  add: { label: 'Add Taxi Claim', options: { bottom: 'Below the list', top: 'Above the list', foot: 'Beside Save' } },
  start: { label: 'New claim starts with', options: { today: 'Today and $0', last: 'Dates of the last claim', blank: 'Empty fields' } },
  again: { label: 'Duplicate a claim', options: { off: 'Off', on: 'On every claim' } },
  total: { label: 'Total', options: { none: 'Not shown', foot: 'Beside the buttons', title: 'Below the title' } },
  errors: { label: FORM.errors.label, options: { field, list } },
} as const
export type ClaimsMix = MixOf<typeof PARTS>
/** Need the width of the wide dialog. */
const WIDE: string[] = ['receipt', 'pairs']

const BASE = { look: 'now', box: 'auto', add: 'bottom', start: 'today', again: 'off', total: 'foot', errors: 'field' } as const
export const CLAIMS_MIX = defineMix({
  form: 'dialog', as: 'claimform', url: /^incident$/, store: 'incidents.claims.content', module: 'Manage Taxi Claims', parts: PARTS, theme: [],
  suggested: Object.fromEntries(STYLE_NAMES.map((n) => [n, BASE])) as unknown as Record<StyleName, typeof BASE>,
  groups: [{ label: 'Taxi claims in the popup', keys: ['look', 'box'] }, { label: 'Add claims', keys: ['add', 'start', 'again'] }, { label: 'Total and errors', keys: ['total', 'errors'] }],
  idle: (m) => (m.look === 'now' ? ['box', 'add', 'start', 'again', 'total', 'errors'] : []),
  tidy: (m) => ({ ...m, box: WIDE.includes(m.look) && (m.box === 'dialog' || m.box === 'side') ? 'auto' : m.box }),
})
export const boxOf = (m: ClaimsMix) => (m.box !== 'auto' ? m.box : WIDE.includes(m.look) || m.look === 'top' ? 'wide' : 'dialog')

const say = (need: string, how: string, slow = false): Check => ({ need, how, slow })
/** Audit of the popup (31 Dec 2026). A new option needs a line here. */
export const claimsAudit = (m: ClaimsMix): Check[] => {
  const now = m.look === 'now'
  return [
    say('Nine columns; the dates are cut off', { now: 'As it was', receipt: 'Wider dates, in the order of the receipt', pairs: 'Receipt on line one, payment below', cards: 'Every field has a label and room', folds: 'One claim in full, the others one line', unpaid: 'Only unpaid claims in full', split: 'List on the left, one claim in full', top: 'One claim in full, the list below' }[m.look], now),
    say('Many claims make a long list of fields', now ? 'Save scrolls away' : m.look === 'cards' ? 'Long, Save stays in view' : ['folds', 'split', 'top'].includes(m.look) ? 'One line per claim' : m.look === 'unpaid' ? 'Paid claims take one line' : 'One row per claim, Save stays in view', now || m.look === 'cards'),
    say('A missing receipt is not noticed', now ? 'Saved without a word' : m.errors === 'list' ? 'Named on top and marked after Save' : 'Marked after Save, the first one comes into view', now),
    say('Today and $0 look filled in', now || m.start === 'today' ? 'As it was' : m.start === 'last' ? 'Only the dates are taken over' : 'Every field starts empty', now || m.start === 'today'),
    say('No total while adding', now || m.total === 'none' ? 'Not shown' : 'Total and number of claims', now || m.total === 'none'),
  ]
}
