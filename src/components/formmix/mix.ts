// What every create and edit form lets the user mix (user, 28 Dec 2026: "halaman add edit trip juga butuh variasi mix and
// match"). Finish, spacing and the look of the input fields are theme (../detailmix/theme); this is how a form works.
// A module spreads FORM into its own parts and says per style what it starts with, from FORM_LOOKS.
import type { Check } from '../detailmix/MixPanel'
import type { MixOf } from '../detailmix/parts'
import type { StyleName } from '../detailmix/styles'

export const FORM = {
  flow: { label: 'Form layout', options: { page: 'One page', split: 'Two columns', index: 'Section list', review: 'With summary', steps: 'Step by step', folds: 'Sections that open', brief: 'Closed sections show their values', path: 'Numbered path', flip: 'Two columns, fields on the right' } },
  cols: { label: 'Fields per row', options: { one: '1', two: '2', three: '3' } },
  labels: { label: 'Labels', options: { top: 'Above the field', left: 'Left of the field' } },
  need: { label: 'Required fields', options: { star: 'Star', optional: 'Mark the optional ones', count: 'Star and count' } },
  hints: { label: 'Hints', options: { icon: 'Behind an icon', text: 'Below the field' } },
  errors: { label: 'Errors after Save', options: { field: 'At the field', list: 'List on top too', section: 'Count per section too' } },
  save: { label: 'Save button', options: { top: 'On top', bottom: 'Bar at the bottom', both: 'Both', missing: 'Bar that names what is missing' } },
} as const
export type FormMix = MixOf<typeof FORM>

/** Same style, same way of working in every form. A module may change a value where its fields ask for it. */
export const FORM_LOOKS = {
  Calm: { flow: 'page', cols: 'two', labels: 'top', need: 'star', hints: 'icon', errors: 'field', save: 'bottom' },
  'Sky cards': { flow: 'page', cols: 'three', labels: 'top', need: 'star', hints: 'icon', errors: 'list', save: 'top' },
  Airy: { flow: 'steps', cols: 'two', labels: 'top', need: 'optional', hints: 'text', errors: 'field', save: 'bottom' },
  Blue: { flow: 'index', cols: 'two', labels: 'top', need: 'star', hints: 'icon', errors: 'section', save: 'top' },
  Numbers: { flow: 'review', cols: 'two', labels: 'top', need: 'count', hints: 'icon', errors: 'list', save: 'bottom' },
  'Grey top': { flow: 'split', cols: 'one', labels: 'top', need: 'star', hints: 'icon', errors: 'list', save: 'top' },
  Soft: { flow: 'folds', cols: 'two', labels: 'top', need: 'count', hints: 'text', errors: 'section', save: 'bottom' },
  Story: { flow: 'steps', cols: 'one', labels: 'top', need: 'optional', hints: 'text', errors: 'field', save: 'bottom' },
  Inset: { flow: 'page', cols: 'two', labels: 'left', need: 'star', hints: 'icon', errors: 'list', save: 'top' },
  'Side titles': { flow: 'index', cols: 'one', labels: 'left', need: 'star', hints: 'text', errors: 'section', save: 'top' },
  Tiles: { flow: 'review', cols: 'two', labels: 'top', need: 'star', hints: 'icon', errors: 'list', save: 'top' },
  Grouped: { flow: 'page', cols: 'one', labels: 'left', need: 'optional', hints: 'icon', errors: 'field', save: 'both' },
  Ticket: { flow: 'steps', cols: 'two', labels: 'top', need: 'count', hints: 'icon', errors: 'section', save: 'bottom' },
  Outline: { flow: 'folds', cols: 'three', labels: 'top', need: 'star', hints: 'icon', errors: 'section', save: 'top' },
  Lean: { flow: 'page', cols: 'three', labels: 'top', need: 'optional', hints: 'icon', errors: 'field', save: 'top' },
  'Two up': { flow: 'split', cols: 'two', labels: 'top', need: 'star', hints: 'icon', errors: 'list', save: 'both' },
  Classic: { flow: 'page', cols: 'three', labels: 'top', need: 'star', hints: 'icon', errors: 'field', save: 'top' },
} as const satisfies Record<StyleName, FormMix>

/** One narrow column with the basic fields, on the left or on the right. */
export const twoCols = (m: { flow: string }) => m.flow === 'split' || m.flow === 'flip'
/** Three fields with their labels on the left do not fit; beside a summary or a second column three do not either. */
export const tidyForm = <M extends FormMix>(m: M): M => ({
  ...m,
  cols: m.cols === 'three' && (m.labels === 'left' || twoCols(m) || m.flow === 'review') ? 'two' : m.cols,
})

/** Lines of the UX audit that hold for every form; a module adds its own. */
export const formAudit = (m: FormMix): Check[] => [
  { need: 'After Save the message does not say which field is wrong', how: m.errors === 'list' ? 'Named on top, a click goes there' : m.errors === 'section' ? 'Counted per section, the first one opens' : 'Only at the field; the first one comes into view', slow: m.errors === 'field' },
  { need: 'No way to see how much is left to fill in', how: m.save === 'missing' ? 'The save bar names what is missing' : m.need === 'count' ? 'Required fields are counted' : m.flow === 'review' ? 'The summary names what is empty' : m.flow === 'steps' ? 'The steps show how far you are' : m.flow === 'path' ? 'A finished section gets a tick' : 'Not shown', slow: m.save !== 'missing' && m.need !== 'count' && !['review', 'steps', 'path'].includes(m.flow) },
  { need: 'Save scrolls out of view on a long form', how: m.save === 'top' ? 'Back up, or set "Header stays" in the theme' : 'Always in view at the bottom', slow: m.save === 'top' },
  { need: 'To check what is filled in, the whole form has to be read', how: m.flow === 'review' ? 'The summary repeats every value' : m.flow === 'brief' ? 'Closed sections are read, opened to change' : 'Read field by field', slow: m.flow !== 'review' && m.flow !== 'brief' },
]
