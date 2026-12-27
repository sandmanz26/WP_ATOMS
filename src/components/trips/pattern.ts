// Repeating patterns for active days. Options and wording follow the table on
// the Trips Figma page ("Create Trips > Copy", 13891:300247).
//
// A pattern is a list of slots. Slot keys:
//   day         "3"      day 3 of the cycle
//   week        "2:5"    week 2, Friday (1 = Monday ... 7 = Sunday)
//   month-date  "1:15"   month 1, the 15th
//   month-day   "1:5:1"  month 1, last Monday (5 = last)
//   every day / no repeat: the single slot "all"

import type { Dayjs } from 'dayjs'

export type Unit = 'day' | 'week' | 'month-date' | 'month-day' | 'none'
export type HolidayRule = 'None' | 'All' | 'Active days only'
export const HOLIDAY_RULES: HolidayRule[] = ['None', 'All', 'Active days only']

export interface Pattern { unit: Unit; every: number; slots: string[]; holiday: HolidayRule }

export const ALL = 'all'
export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
export const NTH = ['First', 'Second', 'Third', 'Fourth', 'Last']

const parts = (slot: string) => slot.split(':').map(Number)
/** Every day and no repeat have nothing to choose. */
export const isEveryDate = (p: Pick<Pattern, 'unit' | 'every'>) => p.unit === 'none' || (p.unit === 'day' && p.every === 1)

export function ordinal(n: number): string {
  const tail = n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] ?? 'th'
  return `${n}${tail}`
}

const isoDay = (d: Dayjs) => ((d.day() + 6) % 7) + 1
const monday = (d: Dayjs) => d.startOf('day').subtract(isoDay(d) - 1, 'day')

/** The slot a date falls on, or undefined when the pattern skips it. Week 1 / month 1 contain the start date. */
export function slotOn(p: Pattern, start: Dayjs, date: Dayjs): string | undefined {
  if (isEveryDate(p)) return ALL
  const candidates: string[] = []
  if (p.unit === 'day') candidates.push(String((date.startOf('day').diff(start.startOf('day'), 'day') % p.every) + 1))
  else if (p.unit === 'week') candidates.push(`${(monday(date).diff(monday(start), 'week') % p.every) + 1}:${isoDay(date)}`)
  else {
    const month = (date.startOf('month').diff(start.startOf('month'), 'month') % p.every) + 1
    if (p.unit === 'month-date') candidates.push(`${month}:${date.date()}`)
    else {
      const nth = Math.ceil(date.date() / 7)
      if (nth <= 4) candidates.push(`${month}:${nth}:${isoDay(date)}`)
      if (date.date() + 7 > date.daysInMonth()) candidates.push(`${month}:5:${isoDay(date)}`)
    }
  }
  return candidates.find((c) => p.slots.includes(c))
}

export const sortSlots = (slots: string[]) =>
  [...slots].sort((a, b) => { const x = parts(a), y = parts(b); return x[0] - y[0] || (x[1] ?? 0) - (y[1] ?? 0) || (x[2] ?? 0) - (y[2] ?? 0) })

/** Neighbouring values read as a span: 1, 2, 3, 5 becomes "1 to 3, 5". */
function spans(values: number[], name: (n: number) => string): string {
  const out: string[] = []
  for (let i = 0; i < values.length; i++) {
    let j = i
    while (values[j + 1] === values[j] + 1) j++
    out.push(j > i ? `${name(values[i])} to ${name(values[j])}` : name(values[i]))
    i = j
  }
  return out.join(', ')
}

export function everyLabel(p: Pick<Pattern, 'unit' | 'every'>): string {
  if (p.unit === 'none') return 'No repeat'
  const word = p.unit === 'day' ? 'day' : p.unit === 'week' ? 'week' : 'month'
  return p.every === 1 ? `Every ${word}` : `Every ${p.every} ${word}s`
}

/** "Week 1 | Mon, Sat", one entry per week or month; without the prefix when the cycle is a single one. */
export function describe(p: Pick<Pattern, 'unit' | 'every'>, chosen: string[]): string[] {
  if (isEveryDate(p) || !chosen.length) return []
  const slots = sortSlots(chosen)
  if (p.unit === 'day') return [`Day ${spans(slots.map(Number), String)}`]
  const groups = [...new Set(slots.map((s) => parts(s)[0]))]
  return groups.map((g) => {
    const own = slots.map(parts).filter((s) => s[0] === g)
    const text = p.unit === 'week'
      ? spans(own.map((s) => s[1]), (n) => WEEKDAYS[n - 1])
      : p.unit === 'month-date'
        ? spans(own.map((s) => s[1]), ordinal)
        : [...new Set(own.map((s) => s[1]))].map((nth) => `${NTH[nth - 1]} ${spans(own.filter((s) => s[1] === nth).map((s) => s[2]), (n) => WEEKDAYS[n - 1])}`).join(', ')
    return p.every === 1 ? text : `${p.unit === 'week' ? 'Week' : 'Month'} ${g} | ${text}`
  })
}

/** One slot on its own, as on the driver's day buttons: "Week 1, Mon". */
export const slotLabel = (p: Pick<Pattern, 'unit' | 'every'>, slot: string) => describe(p, [slot])[0]?.replace(' | ', ', ') ?? 'Every day'

/** Weekday of a slot (1 to 7), for the Weekdays / Weekends shortcuts. */
export function slotWeekday(p: Pick<Pattern, 'unit'>, slot: string): number | undefined {
  return p.unit === 'week' ? parts(slot)[1] : p.unit === 'month-day' ? parts(slot)[2] : undefined
}

/** Drops choices that no longer exist after the cycle got shorter. */
export const trimSlots = (unit: Unit, every: number, slots: string[]) =>
  isEveryDate({ unit, every }) ? [ALL] : slots.filter((s) => s !== ALL && parts(s)[0] <= every)
