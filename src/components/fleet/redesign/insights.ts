import { isExpired, isExpiring, type Vehicle } from '../fleetData'

export type Tone = 'good' | 'warn' | 'bad'

/** MOVE-790 / 607 — expired, within 30 days, or fine. */
export const expiryTone = (iso: string): Tone => (isExpired(iso) ? 'bad' : isExpiring(iso) ? 'warn' : 'good')

/** The date that runs out first, whatever section it sits in. */
export function nextExpiry(v: Vehicle): { label: string; date: string } | undefined {
  const c = v.certificates
  const list: [string, string | undefined][] = [
    ['Road tax', v.roadTaxExpiry], ['Fire extinguisher', v.fireExtinguisherExpiry],
    ['COE', c?.coeExpiry], ['VPC', c?.vpcExpiry], ['Insurance', v.financial?.insuranceExpiry],
    ...(c?.permits ?? []).map((p): [string, string] => [p.type, p.expiry]),
  ]
  return list.flatMap(([label, date]) => (date ? [{ label, date }] : [])).sort((a, b) => a.date.localeCompare(b.date))[0]
}
