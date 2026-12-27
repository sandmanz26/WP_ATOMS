// What an incident screen needs to say, worked out once. No layout in here.
// Drawer: what happened, who is liable, which trip, what is still open. Page: the full account.
import dayjs from 'dayjs'
import { UNRESOLVED, type Incident, type TaxiClaim } from '../incData'
import { fmtDate, fmtTime } from '../smData'

export const has = (v?: string | null) => !!v && v !== '-'
export const money = (n: number) => `$${n.toFixed(2)}`
export const sum = (l: TaxiClaim[]) => l.reduce((s, c) => s + c.amount, 0)
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`


/** Open points only make sense while someone still has to act. Closed and Cancelled stay calm. */
export const isOpen = (i: Incident) => UNRESOLVED.includes(i.status)

/** "Accident: Due to third-party's fault". The offence says little without its category, so they travel together. */
export const whatOf = (i: Incident) => i.categories.map((c) => ({ ...c, text: has(c.offence) ? `${c.category}: ${c.offence}` : c.category }))

/** The report. Same day as the incident: the date is said once. Later: how many days later. Earlier (a typing slip): only its date. */
export function reported(i: Incident) {
  const days = dayjs(i.reportedDate).diff(i.incidentDate, 'day')
  return { days, same: days === 0, later: days > 0 ? `${count(days, 'day')} later` : '', date: fmtDate(i.reportedDate), time: fmtTime(i.reportedTime) }
}

/** The Liable Party is often the Fleet Owner or the driver of the trip: then the schedule leaves that name out. */
export function liableRole(i: Incident): 'Fleet Owner' | 'Driver' | undefined {
  const s = i.schedule
  if (!s || !has(i.liableParty)) return undefined
  return i.liableParty === s.fleetOwner ? 'Fleet Owner' : i.liableParty === s.driver ? 'Driver' : undefined
}

/** Taxi claims in one breath: total, how many, and what is still unpaid. */
export function claims(i: Incident) {
  const unpaid = i.taxiClaims.filter((c) => c.status === 'Unpaid')
  const n = i.taxiClaims.length
  const all = unpaid.length === n ? 'unpaid' : unpaid.length ? `${unpaid.length} unpaid` : 'paid'
  return { n, unpaid, total: money(sum(i.taxiClaims)), note: `${count(n, 'claim')}, ${all}` }
}

/** Fields the team still has to fill in to answer the customer. Named, not judged: there is no rule or deadline behind it. */
export const missing = (i: Incident) => (isOpen(i) ? [
  ...(has(i.liableParty) ? [] : ['Liable Party']),
  ...(has(i.reason) ? [] : ['Reason Provided To Customer']),
  ...(has(i.response) ? [] : ['Response and Follow Up']),
  ...(i.attachments.length ? [] : ['Attachments']),
] : [])

export const env = (i: Incident): [string, string | undefined][] => [['Weather', i.weather], ['Road Condition', i.road], ['Visibility', i.visibility]]
export const penalties = (i: Incident): [string, string | undefined][] => [
  ['Penalty Amount', i.penaltyAmount ? money(i.penaltyAmount) : undefined], ['Performance Adjustment', i.performance],
  ['Action(s) Taken', i.finalActions.join(', ')], ['Penalty Remarks', i.penaltyRemarks],
]
/** The drawer calls the same field Final Actions (UAT, read 24 Dec 2026). */
export const drawerPenalties = (i: Incident) => penalties(i).map(([l, v]): [string, string | undefined] => [l === 'Action(s) Taken' ? 'Final Actions' : l, v])
/** UAT adds three fields to Additional Information for a cancelled and for a reopened incident. */
export function turned(i: Incident) {
  if (i.status !== 'Cancelled' && i.status !== 'Reopen') return null
  const h = i.history.find((x) => x.to === i.status)
  const l = i.status === 'Cancelled' ? ['Cancelled On', 'Cancelled By', 'Cancelled Reason'] : ['Reopened On', 'Reopened By', 'Reason for Reopening']
  return { labels: l as [string, string, string], on: h?.at, by: h?.by, reason: h?.reason }
}
/** Only "Pending" is recorded: the outcome is not known yet. */
export const pending = (i: Incident) => i.finalActions.length > 0 && i.finalActions.every((a) => a === 'Pending')

/** Page: every field that is empty, in one line, so nothing goes missing without a word. */
export function empties(i: Incident) {
  const said = missing(i)
  return [
    ...(has(i.liableParty) ? [] : ['Liable Party']), ...(i.otherParties.length ? [] : ['Other Parties Involved']),
    ...(has(i.remarks) ? [] : ['Remarks']), ...(has(i.reason) ? [] : ['Reason Provided To Customer']),
    ...env(i).filter(([, v]) => !has(v)).map(([l]) => l), ...(i.timeline.length ? [] : ['Incident Timeline']),
    ...(has(i.response) ? [] : ['Response and Follow Up']), ...(i.attachments.length ? [] : ['Attachments']),
    ...penalties(i).filter(([, v]) => !has(v)).map(([l]) => l),
    ...(i.schedule ? (['Vehicle', 'Driver'] as const).filter((l) => !has(i.schedule![l === 'Vehicle' ? 'vehicle' : 'driver'])) : []),
  ].filter((l) => !said.includes(l))
}

/** Drawer: what else the details page has, only things that exist. */
export function onPage(i: Incident) {
  return [
    ...(i.timeline.length ? [count(i.timeline.length, 'timeline entry', 'timeline entries')] : []),
    ...(has(i.response) ? ['Response and Follow Up'] : []),
    ...(i.attachments.length ? [count(i.attachments.length, 'attachment')] : []),
    ...(env(i).some(([, v]) => has(v)) ? ['Environmental Conditions'] : []),
    ...(penalties(i).some(([, v]) => has(v)) && !pending(i) ? ['Penalties'] : []),
  ]
}
/** What this incident does not have, among the sections on screen. */
export const nowhere = (i: Incident, on: { sched: boolean; claims: boolean }) => {
  const l = [...(i.schedule || !on.sched ? [] : ['related schedule']), ...(i.taxiClaims.length || !on.claims ? [] : ['taxi claims'])]
  return l.length ? `No ${l.join(' or ')}.` : ''
}


/** When the case ended, if the record knows it. */
export function endedOn(i: Incident) {
  if (i.status === 'Closed') return i.resolvedOn ? `Resolved ${fmtDate(i.resolvedOn)}` : undefined
  const h = i.status === 'Cancelled' ? i.history.find((x) => x.to === 'Cancelled') : undefined
  return h && `Cancelled ${fmtDate(h.at)}`
}
