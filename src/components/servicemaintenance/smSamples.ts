// Extreme service and maintenance records for the design panel, see ../detailmix/samples.ts. All people are fictional.
import dayjs from 'dayjs'
import { LONG, PEOPLE, defineSamples } from '../detailmix/samples'
import { CHECKLIST, CHECKLIST_ITEMS, TYRES, type SmRecord } from './smData'
import { SM_URL } from './smmix/headstore'

const later = (r: SmRecord, hours: number) => dayjs(`${r.startDate}T${r.startTime}`).add(hours, 'hour')
const ended = (r: SmRecord): SmRecord => (r.endDate && r.endTime ? r : { ...r, endDate: later(r, 5).format('YYYY-MM-DD'), endTime: later(r, 5).format('HH:mm') })
const some = (n: number): SmRecord['checklist'] => Object.fromEntries(CHECKLIST.slice(0, n).map((c, i) => [c, CHECKLIST_ITEMS.filter((_, k) => k === 0 || (i + k) % 3 === 0)]))
const usual: SmRecord['checklist'] = { 'Air Conditioning': ['Inspected', 'Cleaned'], Engine: ['Inspected', 'Topped up'], 'Lubrication / Filter': ['Inspected', 'Replaced'], 'Road Test': ['Inspected'] }
const tyres = (list: [string, string][]): SmRecord['tyres'] => Object.fromEntries(TYRES.map((t, n) => [t, { depth: list[n][0], condition: list[n][1] }]))
const GOOD = tyres([['6.5', 'Good'], ['6.4', 'Good'], ['5.8', 'Good'], ['5.9', 'Good'], ['5.7', 'Good'], ['5.8', 'Good']])
const DAMAGE = ['Dent on the rear bumper', 'Scratch on the left passenger door', 'Cracked cover of the right tail light', 'Torn seat in row 6', 'Loose handrail at the front door', 'Water mark on the ceiling near the rear air vent', 'Broken seat belt buckle in row 9', 'Chipped windscreen, lower left corner', 'Left mirror does not fold']
const PARTS = ['Oil filter', 'Front brake pads', 'Wiper blades', 'Right tail light cover', 'Coolant hose', 'Alternator belt', 'Cabin air filter', 'Seat belt buckle in row 9', 'Battery terminals']
const LONG_DAMAGE = 'Dent and deep scratches along the lower left side, from the front door to the rear wheel arch, after contact with a loading bay post. The panel is loose at the bottom and rubs against the tyre when the bus is full. The indicator on the same side works, but its cover is cracked and lets in water. The driver reported a noise when turning left at low speed.'
const LONG_PART = 'Lower left side panel with its brackets and sealing strip, painted in the fleet colour, and the cover of the left side indicator.'
const seen = (r: SmRecord) => ({ on: dayjs(r.updated.on).add(1, 'hour').format('YYYY-MM-DDTHH:mm:ss'), by: PEOPLE[13] })

export const SM_SAMPLES = defineSamples<SmRecord>({
  url: SM_URL,
  cases: {
    done: { label: 'Filled in', group: 'also', not: ['one'], make: (r) => ({ ...ended(r), driver: r.driver === 'NA' ? PEOPLE[0] : r.driver, checklist: usual, tyres: GOOD, damage: [DAMAGE[0], DAMAGE[2]], replacement: [PARTS[0], PARTS[3]], remarks: r.remarks || 'Next check in three months.', attachment: r.attachment ?? 'workshop-invoice.pdf' }) },
    one: { label: 'One of each', group: 'also', make: (r) => ({ ...ended(r), checklist: { Engine: ['Inspected'] }, tyres: { [TYRES[0]]: { depth: '6.5', condition: 'Good' } }, damage: [DAMAGE[0]], replacement: [PARTS[0]] }) },
    checks: { label: 'All 16 categories', group: 'many', not: ['one'], make: (r) => ({ ...r, checklist: some(16) }) },
    damages: { label: '9 damages, 9 replacements', group: 'many', not: ['one'], make: (r) => ({ ...r, damage: DAMAGE, replacement: PARTS }) },
    worn: { label: 'Tyres to replace', group: 'also', not: ['one'], make: (r) => ({ ...r, tyres: tyres([['6.5', 'Good'], ['3.1', 'Worn'], ['1.4', 'Replace'], ['1.6', 'Replace'], ['5.7', 'Good'], ['2.9', 'Worn']]) }) },
    names: { label: 'Names', group: 'long', make: (r) => ({ ...r, driver: LONG.person, attachment: 'scanned-workshop-invoice-with-the-signed-parts-list-of-december-2026.pdf', created: { ...r.created, by: LONG.person } }) },
    lines: { label: 'Damage and Replacement', group: 'long', make: (r) => ({ ...r, damage: [LONG_DAMAGE, ...(r.damage ?? []).slice(1)], replacement: [LONG_PART, ...(r.replacement ?? []).slice(1)] }) },
    notes: { label: 'Remarks', group: 'long', make: (r) => ({ ...r, remarks: `${LONG_DAMAGE} ${LONG_DAMAGE}` }) },
    draft: { label: 'Draft', group: 'also', not: ['pending', 'reviewed'], make: (r) => ({ ...r, status: 'Draft', reviewed: undefined }) },
    pending: { label: 'Pending Review', group: 'also', not: ['reviewed'], make: (r) => ({ ...ended(r), status: 'Pending Review', reviewed: undefined, checklist: Object.keys(r.checklist).length ? r.checklist : usual }) },
    reviewed: { label: 'Reviewed', group: 'also', make: (r) => ({ ...ended(r), status: 'Reviewed', reviewed: r.reviewed ?? seen(r), checklist: Object.keys(r.checklist).length ? r.checklist : usual }) },
    noEnd: { label: 'End Date', group: 'none', not: ['pending', 'reviewed'], make: (r) => ({ ...r, endDate: undefined, endTime: undefined }) },
    noChecks: { label: 'Checklist', group: 'none', not: ['checks', 'pending', 'reviewed'], make: (r) => ({ ...r, checklist: {} }) },
    noTyres: { label: 'Tyre Check', group: 'none', not: ['worn'], make: (r) => ({ ...r, tyres: undefined }) },
    noDamage: { label: 'Damage', group: 'none', not: ['damages', 'lines'], make: (r) => ({ ...r, damage: undefined }) },
    noParts: { label: 'Replacement', group: 'none', not: ['damages', 'lines'], make: (r) => ({ ...r, replacement: undefined }) },
    noNotes: { label: 'Remarks', group: 'none', not: ['notes'], make: (r) => ({ ...r, remarks: '' }) },
    noFile: { label: 'Attachment', group: 'none', not: ['names'], make: (r) => ({ ...r, attachment: undefined }) },
  },
  sets: {
    usual: { label: 'Filled in', cases: ['done'] },
    many: { cases: ['done', 'checks', 'damages'] },
    empty: { label: 'Almost empty', cases: ['draft', 'noEnd', 'noChecks', 'noTyres', 'noDamage', 'noParts', 'noNotes', 'noFile'] },
    all: { label: 'Everything at once', cases: ['done', 'checks', 'damages', 'worn', 'names', 'lines', 'notes', 'reviewed'] },
  },
})
