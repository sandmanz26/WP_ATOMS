// What a service and maintenance screen needs to say, worked out once. No layout in here.
// Drawer: which vehicle, what job, when, what was checked or broken. Page: the whole record.
import { CHECKLIST, TYRES, fmtDate, fmtTime, type SmRecord } from '../smData'

export const has = (v?: string | null) => !!v && v !== '-'
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
export const jobTitle = (r: SmRecord) => `${r.jobType} - ${r.vehicle}`

/** Date and time in one value; the time alone says nothing without its date. */
export const startOf = (r: SmRecord) => [fmtDate(r.startDate), has(r.startTime) && fmtTime(r.startTime)].filter(Boolean).join(', ')
export const endOf = (r: SmRecord) => (r.endDate ? [fmtDate(r.endDate), r.endTime && fmtTime(r.endTime)].filter(Boolean).join(', ') : r.endTime ? fmtTime(r.endTime) : '')

export interface Category { name: string; items: string[] }
/** The categories with a ticked item, in the order of the form, and the names of the others. */
export function checksOf(r: SmRecord): { done: Category[]; none: string[]; items: number } {
  const all = CHECKLIST.map((name) => ({ name, items: r.checklist[name] ?? [] }))
  return { done: all.filter((c) => c.items.length), none: all.filter((c) => !c.items.length).map((c) => c.name), items: all.reduce((n, c) => n + c.items.length, 0) }
}

export interface Tyre { name: string; depth?: string; condition?: string }
export const tyresOf = (r: SmRecord): Tyre[] => TYRES.map((name) => ({ name, ...r.tyres?.[name] }))
export const measured = (t: Tyre) => has(t.depth) || has(t.condition)
export const toReplace = (r: SmRecord) => tyresOf(r).filter((t) => t.condition === 'Replace')

/** What a Draft still needs before it can be sent for review; the form asks for the same three. */
export const missing = (r: SmRecord) => (r.status !== 'Draft' ? [] : [
  ...(r.endDate ? [] : ['End Date']), ...(r.endTime ? [] : ['End Time']), ...(checksOf(r).done.length ? [] : ['Preventive Maintenance Checklist']),
])
