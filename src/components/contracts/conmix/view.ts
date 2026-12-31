// What a Customer Contract is worth showing, worked out from its own data (23 Dec 2026).
// The drawer answers: whose contract and what for, how much, how long still, which trips, can I change it.
// The page adds: price build-up, customer contacts, billing terms, price history, audit.
import { stamp } from '../../detailmix/wording'
import type { OtherCharge, Trip } from '@/types/contract'
import type { Issue } from '../../detailmix/blocks'
import type { RecEvent } from '../../detailmix/Record'
import { agoShown } from '../../detailmix/theme'
import { invoiceDay } from '../ContractPage'
import { PriceHistoryTable } from '../ContractParts'
import { NOW, ago, chargesTotal, fmtDate, isEnding, money, parse, priceOf, tripsTotal, type ContractRecord, type PriceEdit } from '../contractStore'

/** Rule: up to 60 days in days, further away in months. */
const span = (n: number) => { const [v, u] = n <= 60 ? [n, 'day'] : [Math.round(n / 30.4), 'month']; return `${v} ${u}${v === 1 ? '' : 's'}` }
const today = NOW.startOf('day')

/**
 * Rule: what matters now about the period. Voided says nothing; a note that would contradict the status
 * chip (an Upcoming contract whose start has passed) is left out; no end date is already in the period text.
 */
export function periodNow(c: ContractRecord): { text: string; urgent?: boolean } | null {
  if (c.status === 'Voided') return null
  const start = parse(c.contractPeriodStart).diff(today, 'day')
  const end = c.contractPeriodEnd ? parse(c.contractPeriodEnd).diff(today, 'day') : null
  if (c.status === 'Upcoming') return start > 0 ? { text: `Starts in ${span(start)}` } : null
  if (end !== null && end < 0) return { text: `Ended ${span(-end)} ago` }
  if (c.status === 'Ended' || start > 0 || end === null) return null
  return { text: end === 0 ? 'Ends today' : `Ends in ${span(end)}`, urgent: isEnding(c) }
}

/** Rule: the progress line only for a contract that is running now and has an end date. */
export function periodRun(c: ContractRecord) {
  if ((c.status !== 'Active' && c.status !== 'Ending') || !c.contractPeriodEnd) return null
  const [a, b] = [parse(c.contractPeriodStart), parse(c.contractPeriodEnd)]
  if (a.isAfter(NOW) || b.isBefore(today)) return null
  return {
    from: fmtDate(c.contractPeriodStart), to: fmtDate(c.contractPeriodEnd), pct: Math.min(100, Math.round((today.diff(a) / Math.max(1, b.diff(a))) * 100)),
    now: NOW.format('MMM YYYY'), passed: span(today.diff(a, 'day')), rest: span(b.diff(today, 'day')), cells: monthCells(a.startOf('month'), b.startOf('month')),
  }
}
/** The calendar months of the period, at most 14 boxes; a longer one gets 2, 3, 6 or 12 months in a box. */
function monthCells(a: typeof NOW, b: typeof NOW) {
  const count = b.diff(a, 'month') + 1
  const step = [1, 2, 3, 6, 12].find((s) => count / s <= 14) ?? Math.ceil(count / 14)
  const here = NOW.startOf('month').diff(a, 'month')
  return Array.from({ length: Math.ceil(count / step) }, (_, i) => {
    const m = a.add(i * step, 'month')
    const at = here >= (i + 1) * step ? 'past' : here >= i * step ? 'now' : 'next'
    const shown = at === 'now' ? NOW : m
    return { key: i, at, label: shown.format('MMM'), year: i === 0 || m.year() !== a.add((i - 1) * step, 'month').year() ? m.format('YYYY') : '' }
  })
}

/** How far the period is, for any status; without an end date there is no share to show. */
export function periodShare(c: ContractRecord): { share: number; state?: 'open' | 'over' } {
  if (!c.contractPeriodEnd) return { share: 1, state: 'open' }
  const [a, b] = [parse(c.contractPeriodStart), parse(c.contractPeriodEnd)]
  const share = Math.max(0, Math.min(1, today.diff(a) / Math.max(1, b.diff(a))))
  return { share, state: c.status === 'Ended' || c.status === 'Voided' ? 'over' : undefined }
}

/**
 * Rule: only two things are worth a notice, both read from the data: ending within 14 days, and
 * voided (its own three fields, see Voided in ./parts).
 * The end date itself stands in Contract Period, so the notice does not repeat it.
 */
export function issuesOf(c: ContractRecord): Issue[] {
  const now = periodNow(c)
  return now?.urgent ? [{ key: 'end', tone: 'warning', label: now.text }] : []
}

/* ── Trips ── */

type Field = { key: string; label: string; of: (t: Trip) => string | undefined; num?: boolean }
export const F = {
  type: { key: 'type', label: 'Trip Type', of: (t) => t.tripType },
  name: { key: 'name', label: 'Trip Description', of: (t) => t.tripDescription },
  route: { key: 'route', label: 'Linked Routes', of: (t) => t.linkedRoute },
  from: { key: 'from', label: 'Start Date', of: (t) => t.startDate && fmtDate(t.startDate) },
  to: { key: 'to', label: 'End Date', of: (t) => t.endDate && fmtDate(t.endDate) },
  start: { key: 'start', label: 'Start Time', of: (t) => t.startTime },
  end: { key: 'end', label: 'End Time', of: (t) => t.endTime },
  cap: { key: 'cap', label: 'Capacity', of: (t) => String(t.capacity), num: true },
  days: { key: 'days', label: 'Active Days', of: (t) => t.activeDays },
  price: { key: 'price', label: 'Trip Price', of: (t) => (t.tripPrice == null ? undefined : money(t.tripPrice)), num: true },
} satisfies Record<string, Field>

/**
 * Rule: a value that is the same for every trip is said once above the list; a value no trip has is left out;
 * the rows keep what differs. Trip dates equal to the contract period say so instead of repeating it.
 */
export function splitFields(c: ContractRecord, wanted: Field[], /** Nothing taken out. */ each?: boolean) {
  const vals = (f: Field) => new Set(c.trips.map((t) => f.of(t) || ''))
  const full = wanted.filter((f) => { const v = vals(f); return v.size > 1 || !v.has('') })
  const same = c.trips.length > 1 && !each
    ? full.filter((f) => vals(f).size === 1 && f.key !== 'price' && f.key !== 'name' && !(f.key === 'type' && !c.trips.some((t) => t.tripDescription)))
    : []
  const shared: [string, string][] = same.map((f) => [f.label, f.of(c.trips[0])!])
  const [a, b] = [shared.find(([l]) => l === 'Start Date'), shared.find(([l]) => l === 'End Date')]
  const whole = a && b && c.contractPeriodEnd && a[1] === fmtDate(c.contractPeriodStart) && b[1] === fmtDate(c.contractPeriodEnd)
  return {
    shared: whole ? [...shared.filter((s) => s !== a && s !== b), ['Start Date, End Date', 'same as Contract Period'] as [string, string]] : shared,
    own: full.filter((f) => !same.includes(f)),
  }
}

/** Rule: grouping or counting by type needs two types and at least one group of two. */
export const canGroup = (trips: Trip[]) => { const n = new Set(trips.map((t) => t.tripType)).size; return n > 1 && n < trips.length }
/** Rule: mixed Trip Type reads as a short count, "3 Fixed, 1 One-day, 1 Shuttle"; else just the number of trips. */
export function tripCount(trips: Trip[], byType = true) {
  if (trips.length < 2) return ''
  const types = [...new Set(trips.map((t) => t.tripType))]
  return byType && canGroup(trips) ? types.map((t) => `${trips.filter((x) => x.tripType === t).length} ${t}`).join(', ') : `${trips.length} trips`
}

/** Rule: lists show three and "Show N more", unless that would hide only one. */
export const firstOf = <T,>(l: T[], max?: number) => (max && l.length > max + 1 ? l.slice(0, max) : l)

/* ── Money ── */

/** Rule: the drawer sums the charges only when they carry amounts. */
export const chargesText = (l: OtherCharge[], withTotal: boolean, withCount = true) =>
  [withCount && l.length > 1 && `${l.length} charges`, withTotal && l.some((o) => o.amount != null) && money(l.reduce((n, o) => n + (o.amount ?? 0), 0))].filter(Boolean).join(', ')

export interface PriceLine { label: string; value: string; sum?: boolean }
/**
 * Rule: the page shows one total with how it is made up. Discount and Surcharge only when they are not zero,
 * the percentage in the label as for GST, without the reason below (user, 29 Dec 2026: "tidak butuh ada subtext nya"); the
 * reasons are under Edit. Always calculated like the UAT page, so a contract without line prices reads $ 0.00 (user, 23 Dec 2026).
 */
export function priceLines(c: ContractRecord): { lines: PriceLine[]; total: PriceLine } {
  const [t, o] = [tripsTotal(c), chargesTotal(c)]
  const p = priceOf(t, o, c.discountType, c.discount ?? 0, c.surchargeType, c.surcharge ?? 0)
  const named = (label: string, type?: string, raw?: number) => (type === '%' ? `${label} (${raw}%)` : label)
  return {
    lines: [
      ...(t ? [{ label: 'Trips', value: money(t) }] : []),
      ...(o ? [{ label: 'Other Charges', value: money(o) }] : []),
      { label: 'Sub-total', value: money(p.subtotal), sum: true },
      ...(p.discount ? [{ label: named('Discount', c.discountType, c.discount), value: `- ${money(p.discount)}` }] : []),
      ...(p.surcharge ? [{ label: named('Surcharge', c.surchargeType, c.surcharge), value: money(p.surcharge) }] : []),
      { label: 'GST (9%)', value: money(p.gst) },
    ],
    total: { label: c.bookingType === 'Term' ? 'Actual Total for Full Month of Service' : 'Total Quotation Value', value: money(p.total) },
  }
}

/** Price changes, newest first. Read from the existing table, which holds the sample rows; a contract whose own list is
 *  empty has none. */
export const priceEdits = (c: ContractRecord): PriceEdit[] =>
  c.priceEdits && !c.priceEdits.length ? [] : [...(PriceHistoryTable({ contract: c }).props.dataSource as PriceEdit[])].sort((a, b) => parse(b.effectiveDate).valueOf() - parse(a.effectiveDate).valueOf())

/* ── Fields ── */

type Item = [string, string | undefined]
const has = (l: Item[]) => l.filter((i): i is [string, string] => !!i[1] && i[1] !== '-')

export const contactOf = (c: ContractRecord) => ({
  all: [
    ['Company Name', c.companyName], ['PIC Name', c.picName], ['PIC Contact Number', c.picContact], ['PIC Email', c.picEmail],
    ['Address', [c.address, c.unitNo, c.buildingName].filter(Boolean).join(', ')],
  ] as Item[],
})
export const paymentOf = (c: ContractRecord) => ({
  all: [
    // Rule: the same company is named once, under Customer Details.
    ['Billing Company', c.billingCompany && c.billingCompany === c.companyName ? 'Same as Company Name' : c.billingCompany],
    ['Invoice Generation Date', invoiceDay(c.invoiceGenerationDate)], ['Invoice Date', invoiceDay(c.invoiceDate)],
    ['Account Payable', c.accountPayable], ['Payment Terms', c.paymentTerms],
    ['Termination Notice', c.terminationNotice != null ? `${c.terminationNotice} days` : undefined],
  ] as Item[],
})
export const filledOf = (x: { all: Item[] }) => has(x.all)

/** Rule: what is empty is named once, in one line; a section with nothing in it is named as a whole. */
export function emptyOf(c: ContractRecord) {
  const part = (title: string, x: { all: Item[] }) => { const f = has(x.all); return f.length ? x.all.filter((i) => !f.some(([l]) => l === i[0])).map(([l]) => l) : [title] }
  return [
    ...(c.trips.length ? [] : ['Trips']), ...(c.otherCharges.length ? [] : ['Other Charges']), ...(c.priceType ? [] : ['Price Type']), ...(c.contractGroup ? [] : ['Contract Group']), 'Source Quotation', ...(c.contractRemark ? [] : ['Contract Remarks']),
    ...part('Customer Details', contactOf(c)), ...part('Payment Details', paymentOf(c)),
  ]
}

/** Rule: the drawer names what the page adds, only what this contract really has. */
/** `on`: which sections the page shows. */
export const onPage = (c: ContractRecord, contactShown: boolean, recordShown: boolean, on: (section: string) => boolean) => [
  !on('trips') && c.trips.length > 0 && `Trips (${c.trips.length})`, !on('charges') && c.otherCharges.length > 0 && `Other Charges (${c.otherCharges.length})`,
  on('price') && 'Price Summary', on('adjust') && !!((c.discount && c.discountReason) || (c.surcharge && c.surchargeReason)) && 'Discount and Surcharge', on('contact') && !contactShown && filledOf(contactOf(c)).length > 0 && 'Customer Details',
  on('payment') && filledOf(paymentOf(c)).length > 0 && 'Payment Details', on('history') && priceEdits(c).length > 0 && `Price Change History (${priceEdits(c).length})`, on('audit') && !recordShown && 'Additional Information',
].filter(Boolean).join(', ')

export const recEvents = (c: ContractRecord): RecEvent[] => [
  { name: 'Last Updated', at: stamp(parse(c.lastUpdatedOn)), ago: ago(c.lastUpdatedOn), by: c.lastUpdatedBy }, { name: 'Created', at: stamp(parse(c.createdOn)), ago: ago(c.createdOn), by: c.createdBy },
]
export const audit = (c: ContractRecord): { label: string; value: string; note?: string }[] => [
  { label: 'Last Updated On', value: stamp(parse(c.lastUpdatedOn)), note: agoShown() ? ago(c.lastUpdatedOn) : undefined }, { label: 'Last Updated By', value: c.lastUpdatedBy },
  { label: 'Created On', value: stamp(parse(c.createdOn)), note: agoShown() ? ago(c.createdOn) : undefined }, { label: 'Created By', value: c.createdBy },
]
