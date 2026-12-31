// Create / edit Sub-contractor as parts the user mixes (28 Dec 2026). The parts every form has are in ../formmix/mix; the
// ones below answer the audit of this form. Reasons: SUBCONTRACTOR_COMPANIES_CODE "Form mix".
import { defineMix } from '../detailmix/engine'
import type { Check } from '../detailmix/MixPanel'
import { BAND, STYLE, type MixOf } from '../detailmix/parts'
import type { StyleName } from '../detailmix/styles'
import { FORM, FORM_LOOKS, formAudit, tidyForm } from '../formmix/mix'

const OWN = {
  group: { label: 'Basic Information', options: { one: 'All fields together', heads: 'Small titles', apart: 'Address as its own section' } },
  address: { label: 'Address', options: { row: 'One row', grid: 'Same width as other fields', line: 'Street as text', block: 'gray-2 block' } },
  same: { label: 'Same as office', options: { below: 'Checkbox below', top: 'Checkbox on top', hide: 'Choice, fields hidden' } },
  approval: { label: 'Needed for approval', options: { after: 'After pressing', mark: 'Marked at the fields', list: 'Checklist on top', left: 'Count at the buttons' } },
  acts: { label: 'Save and send', options: { two: 'Both blue', send: 'Send stands out', save: 'Save stands out', menu: 'Send in a menu' } },
  gst: { label: 'GST Registered', options: { radio: 'Radio', buttons: 'Buttons', segment: 'With "Not set"', select: 'Dropdown' } },
} as const
const PARTS = { ...FORM, ...OWN, band: BAND, ...STYLE } as const
export type SubconMix = MixOf<typeof PARTS>

const MINE: Record<StyleName, MixOf<typeof OWN>> = {
  Calm: { group: 'heads', address: 'row', same: 'top', approval: 'mark', acts: 'send', gst: 'radio' },
  // Default: closest to UAT.
  'Sky cards': { group: 'one', address: 'row', same: 'below', approval: 'after', acts: 'two', gst: 'radio' },
  Airy: { group: 'apart', address: 'line', same: 'hide', approval: 'mark', acts: 'send', gst: 'segment' },
  Blue: { group: 'apart', address: 'grid', same: 'top', approval: 'mark', acts: 'save', gst: 'buttons' },
  Numbers: { group: 'one', address: 'grid', same: 'hide', approval: 'left', acts: 'send', gst: 'segment' },
  'Grey top': { group: 'one', address: 'row', same: 'top', approval: 'list', acts: 'send', gst: 'radio' },
  Soft: { group: 'one', address: 'block', same: 'hide', approval: 'left', acts: 'send', gst: 'buttons' },
  Story: { group: 'apart', address: 'line', same: 'hide', approval: 'left', acts: 'menu', gst: 'buttons' },
  Inset: { group: 'heads', address: 'grid', same: 'top', approval: 'mark', acts: 'save', gst: 'select' },
  'Side titles': { group: 'apart', address: 'grid', same: 'top', approval: 'list', acts: 'send', gst: 'radio' },
  // Default 2: the summary beside the form.
  Tiles: { group: 'heads', address: 'grid', same: 'top', approval: 'list', acts: 'send', gst: 'buttons' },
  Grouped: { group: 'heads', address: 'line', same: 'hide', approval: 'mark', acts: 'menu', gst: 'select' },
  Ticket: { group: 'apart', address: 'row', same: 'hide', approval: 'list', acts: 'send', gst: 'segment' },
  Outline: { group: 'one', address: 'block', same: 'top', approval: 'mark', acts: 'save', gst: 'segment' },
  Lean: { group: 'one', address: 'line', same: 'below', approval: 'left', acts: 'menu', gst: 'select' },
  'Two up': { group: 'apart', address: 'grid', same: 'hide', approval: 'mark', acts: 'send', gst: 'buttons' },
  Classic: { group: 'one', address: 'row', same: 'below', approval: 'mark', acts: 'two', gst: 'radio' },
}
const suggested = Object.fromEntries(Object.entries(MINE).map(([k, v]) => [k, { ...FORM_LOOKS[k as StyleName], ...v }])) as Record<StyleName, MixOf<typeof FORM> & MixOf<typeof OWN>>

export const SUBCON_FORM = defineMix({
  groups: [
    { label: 'Form', keys: ['flow', 'cols', 'labels', 'need', 'hints'] },
    { label: 'Basic Information', keys: ['group', 'gst'] },
    { label: 'Address', keys: ['address', 'same'] },
    { label: 'Save and approval', keys: ['save', 'errors', 'approval', 'acts'] },
  ],
  url: /^subcontractors$/, as: 'form', form: 'page',
  store: 'subcontractors.form.content', module: 'Sub-contractor form', parts: PARTS, suggested,
  theme: ['band', 'tone', 'ink', 'inkat', 'surface', 'titles', 'radius', 'density', 'gutter', 'paint', 'type', 'font'],
  tidy: (raw) => {
    const m = tidyForm(raw)
    // With the labels on the left, four fields do not fit in one row: that would be the grid.
    return { ...m, address: m.labels === 'left' && m.address === 'row' ? 'grid' : m.address }
  },
})

/** UX audit of the current form (28 Dec 2026), and how each option answers it. A new option needs a line here. */
export const subconFormAudit = (m: SubconMix): Check[] => [
  ...formAudit(m),
  { need: 'What Send for Approval needs shows only after pressing it', how: { after: 'Still only after pressing', mark: 'Marked at UEN No. and Email address', list: 'A checklist on top ticks off each field', left: 'The number still open stands at the buttons' }[m.approval], slow: m.approval === 'after' },
  { need: 'Two blue buttons side by side, easy to press the wrong one', how: { two: 'Still two blue buttons', send: 'Only Send for Approval is blue', save: 'Only the save button is blue', menu: 'Sending is one click further, in the menu' }[m.acts], slow: m.acts === 'two' },
  { need: '"Same As Office Address" comes after the four fields it fills', how: { below: 'Still below the fields', top: 'Asked before the fields', hide: 'Asked first; the address is then one line' }[m.same], slow: m.same === 'below' },
  { need: 'Street Address looks like a field, but only Search fills it', how: { row: 'Greyed out, beside Search', grid: 'Greyed out, right after Search', line: 'Shown as text beside Search', block: 'Greyed out, in one block with Search' }[m.address], slow: m.address === 'row' || m.address === 'grid' },
  { need: 'Ten fields in one section without a break', how: { one: 'Still one group', heads: 'Company, Contact and Location', apart: 'The office address has its own section' }[m.group], slow: m.group === 'one' },
  { need: 'GST Registered cannot be emptied after a wrong click', how: { radio: 'Still not possible', buttons: 'Still not possible, but easier to hit', segment: '"Not set" empties it', select: 'The cross empties it' }[m.gst], slow: m.gst === 'radio' || m.gst === 'buttons' },
]
