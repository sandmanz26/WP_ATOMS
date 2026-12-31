// What a vehicle screen needs to say, worked out once. No layout in here.
// Drawer: can this vehicle take a trip, who has it, what runs out next. Page: the whole record.
import dayjs from 'dayjs'
import { sampleNow } from '../../../sampleDay'
import { canEdit, isExpired, isExpiring, type StatusRecord, type Vehicle } from '../fleetData'

export const has = (v?: string | number | null) => v !== undefined && v !== null && v !== '' && v !== '-'
export const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`
export const money = (n?: number) => (n === undefined ? undefined : `$${n.toLocaleString('en-SG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`)
export const unit = (n: number | undefined, u: string) => (n === undefined ? undefined : `${n} ${u}`)
/** Certificates, Specifications and Financial Data belong to own vehicles only (MOVE-606). */
export const isOwn = (v: Vehicle) => v.owners.some((o) => o.isTenant)

/** Whole days from today; negative once it has passed. */
export const daysLeft = (iso: string) => dayjs(iso).startOf('day').diff(sampleNow().startOf('day'), 'day')
/** How far a date is, in words: "8 days left", "7 months left", "Expired 3 days ago". */
export function leftOf(iso: string) {
  const n = daysLeft(iso)
  const a = Math.abs(n)
  const [months, years] = [Math.round(a / 30.4), Math.round(a / 365)]
  const span = a < 60 ? count(a, 'day') : months < 24 ? count(months, 'month') : count(years, 'year')
  return n < 0 ? `Expired ${span} ago` : n === 0 ? 'Last day today' : `${span} left`
}

export interface Paper {
  key: string
  /** Name of the paper, and the label its date has in UAT. */
  name: string; label: string
  no?: string; noLabel?: string
  date?: string
  /** One of Certificates & Permits; the others stand in the sections UAT has them in. */
  cert?: boolean
}
/** Every paper with a date that suspends the vehicle once it has passed (MOVE-792). */
export function papers(v: Vehicle): Paper[] {
  const c = v.certificates
  return [
    { key: 'tax', name: 'Road Tax', label: 'Road Tax Expiry Date', date: v.roadTaxExpiry },
    { key: 'fire', name: 'Fire Extinguisher', label: 'Fire Extinguisher Expiry Date', date: v.fireExtinguisherExpiry },
    ...(isOwn(v) ? [
      { key: 'coe', name: 'Certificate of Entitlement (COE)', label: 'Certificate of Entitlement (COE) Expiry Date', noLabel: 'Certificate of Entitlement (COE) Number', no: c?.coeNumber, date: c?.coeExpiry, cert: true },
      { key: 'vpc', name: 'Vehicle Parking Certificate (VPC)', label: 'Vehicle Parking Certificate (VPC) Expiry Date', noLabel: 'Vehicle Parking Certificate (VPC) Number', no: c?.vpcNumber, date: c?.vpcExpiry, cert: true },
      ...(c?.permits ?? []).map((p, n): Paper => ({ key: `permit${n}`, name: p.type, label: p.type, date: p.expiry, cert: true })),
      { key: 'ins', name: 'Insurance Policy', label: 'Insurance Policy Expiry Date', noLabel: 'Insurance Policy Number', no: v.financial?.insurancePolicyNumber, date: v.financial?.insuranceExpiry },
    ] : []),
  ]
}
export const bySoonest = (l: Paper[]) => [...l].sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999'))
/** The paper that runs out first, whatever section it stands in. */
export const nextOut = (v: Vehicle) => bySoonest(papers(v)).find((p) => p.date)

/** A deactivated vehicle is out of use for good: nothing about it is urgent any more. */
export const inUse = (v: Vehicle) => v.vehicleStatus !== 'Deactivated'

export interface Turn { key: string; name: string; at: StatusRecord; whyLabel?: string }
/** Changes of status, with UAT's labels. Suspended, Rejected and Approved only while they still apply (MOVE-602, MOVE-670). */
export function turns(v: Vehicle): Turn[] {
  return [
    ...(v.deactivated ? [{ key: 'deactivated', name: 'Deactivated', at: v.deactivated, whyLabel: 'Reason for deactivation' }] : []),
    ...(v.vehicleStatus === 'Suspended' && v.suspended ? [{ key: 'suspended', name: 'Suspended', at: v.suspended, whyLabel: 'Reason for suspension' }] : []),
    ...(v.approvalStatus === 'Rejected' && v.rejected ? [{ key: 'rejected', name: 'Rejected', at: v.rejected, whyLabel: 'Reason for rejection' }] : []),
    ...(v.approvalStatus === 'Approved' && v.approved ? [{ key: 'approved', name: 'Approved', at: v.approved }] : []),
  ]
}
/** Why the vehicle cannot be used or was sent back. */
export const causes = (v: Vehicle) => turns(v).filter((t) => t.whyLabel && has(t.at.reason))

/** Checks that still have to be done. "Pending" is recorded, so it is a fact and not a guess. */
export const pendingChecks = (v: Vehicle) => (inUse(v) ? ([['Bus Check', v.busCheck], ['CCTV', v.cctv], ['GPS', v.gps], ['Safety Belt Check', v.safetyBeltCheck], ['First Aid Kit', v.firstAidKit]] as const).filter(([, s]) => s === 'Pending').map(([l]) => l) : [])
/** What an approver asks for first, while the vehicle waits for information. No rule behind it: named, not judged. */
export const gaps = (v: Vehicle) => (canEdit(v) && v.approvalStatus === 'Pending Information' ? [
  ...(has(v.chassisNumber) ? [] : ['Chassis Number']), ...(has(v.roadTaxExpiry) ? [] : ['Road Tax Expiry Date']),
  ...(has(v.fireExtinguisherExpiry) ? [] : ['Fire Extinguisher Expiry Date']), ...(v.documents?.length ? [] : ['Documents']),
] : [])
export const expired = (v: Vehicle) => (inUse(v) ? papers(v).filter((p) => isExpired(p.date)) : [])
export const soon = (v: Vehicle) => (inUse(v) ? papers(v).filter((p) => p.date && !isExpired(p.date) && isExpiring(p.date)) : [])

export interface FileRow { type: string; name: string; url: string; size: number; image: boolean }
/** Documents, then images, as on the Images & Documents tab. */
export const filesOf = (v: Vehicle): FileRow[] => [
  ...(v.documents ?? []).map((f) => ({ type: f.type, name: f.name, url: f.url, size: f.size, image: false })),
  ...(v.images ?? []).map((f) => ({ type: 'Vehicle Image', name: f.name, url: f.url, size: f.size, image: true })),
]
export const sizeOf = (n: number) => (n >= 1_000_000 ? `${(n / 1_000_000).toFixed(1)} MB` : `${Math.round(n / 1000)} KB`)
