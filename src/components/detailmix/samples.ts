// Made-up data to judge a design with (user, 23 Dec 2026: "data yang kamu beri masih terlalu sedikit, kita butuh data yang
// lebih extreme … itu harus ada di variasi juga"). Cases can be combined (user: "harusnya ini bisa di mix and match untuk
// case nya"). They stand in for the open record on screen only: the listing, its counts and the record itself stay as they
// are. In the address as `data=drivers,stops`; `data=none` is the real record. A link
// that does not name it shows the module's `start`, or the real record without one. All people are fictional.
import { useMemo, useSyncExternalStore } from 'react'
import { styleChanged, styleParam } from '@/url'

export const GROUPS = { many: 'A lot of', long: 'Long', none: 'Without', also: 'Also' } as const
export interface Case<T> {
  label: string; group: keyof typeof GROUPS
  /** Cases that say the opposite; picking one drops the other. */
  not?: string[]
  /** The case that takes over when this one is switched off: a record without notes has none to fall back on (user,
   *  24 Dec 2026: "long notes saya remove kemudian notes nya hilang harusnya ... tetap ada dong. tapi pendek"). */
  off?: string
  /** Changes the record as the cases before it left it. Cases run in the order they are listed, "Without" last. */
  make: (t: T, on: (key: string) => boolean) => T
}
/** Several cases in one click. Without a label it only keeps an old link working. */
export interface CaseSet { label?: string; cases: string[] }
export interface SamplesDef {
  cases: Record<string, Pick<Case<never>, 'label' | 'group'>>; sets: Record<string, CaseSet>
  /** The cases that are on; none is the real record. */
  use: () => string[]
  toggle: (key: string) => void
  pick: (cases: string[]) => void
}

export function defineSamples<T>({ url, cases, sets, start }: { /** The set a record opens with; without it the real record. */ start?: string;  url: RegExp; cases: Record<string, Case<T>>; sets: Record<string, CaseSet> }) {
  const all = Object.keys(cases)
  const clash = (a: string, b: string) => !!cases[a].not?.includes(b) || !!cases[b].not?.includes(a)
  const first = start ? all.filter((k) => sets[start].cases.includes(k)) : []
  let now: string[] = first
  const listeners = new Set<() => void>()
  const pick = (keys: string[]) => {
    now = all.filter((k) => keys.includes(k))
    listeners.forEach((l) => l())
    styleChanged()
  }
  styleParam({
    name: 'data', on: url, get: () => (now.join() === first.join() ? null : now.join(',') || 'none'), missing: () => pick(first),
    set: (v) => pick(v.split(',').flatMap((k) => (k in cases ? [k] : sets[k]?.cases ?? [])).filter((k, i, l) => !l.slice(0, i).some((x) => clash(x, k)))),
  })
  const use = () => useSyncExternalStore((l) => { listeners.add(l); return () => { listeners.delete(l) } }, () => now)
  return {
    cases, sets, use, pick,
    toggle: (key: string) => pick(now.includes(key) ? [...now.filter((k) => k !== key), ...(cases[key].off ? [cases[key].off] : [])] : [...now.filter((k) => !clash(k, key)), key]),
    /** The record to draw. */
    useShown: <R extends T | null | undefined>(real: R): R => {
      const keys = use()
      return useMemo(() => (real && keys.length ? keys.reduce<T>((t, k) => cases[k].make(t, (x) => keys.includes(x)), real) as R : real), [real, keys])
    },
  }
}
/* ── Long texts the modules share ── */
export const LONG = {
  customer: 'Advan Transport & Trading International Holdings (Asia Pacific) Pte Ltd',
  route: 'North-South Industrial Estate Night Shuttle (Tuas Link to Punggol)',
  owner: 'Sava Leisure and Passenger Transportation Services (Singapore) Private Limited',
  person: 'Muhammad Firdaus Iskandar Zulkarnain bin Abdul Rahman Shah',
  place: '(Outside gate) Poh Wah Machinery and Trading International Headquarters Building, 60 Jurong West Central 3 #05-1234, Singapore 640060',
  /** Fills the 120 characters UAT allows in Instructions to Driver, Customer Requests and the reasons on a contract. */
  request: 'Front seats for two elderly passengers. Keep the air-conditioning on while waiting. Hand over lost items at the end.',
  note: 'Wait at the second gate, not at the main lobby. Call the site manager 15 minutes before arrival and when parked.',
  /** Fills the 50 characters of Contract Remarks. */
  remark: 'Invoice at month end, copy to the finance manager.',
  oneWord: 'NORTHEASTLINEREPLACEMENTSHUTTLESERVICE2026PUNGGOL',
  text: 'Wait at the second gate, not at the main lobby. Call the site manager 15 minutes before arrival and once more when the bus is parked. Passengers with a wheelchair board first; the ramp is behind the last row. Do not leave before the head count is confirmed by the security counter. When Gate 2 is closed for works, use the loading bay on Level 1 and inform the operations team in the group chat. Keep the air-conditioning on during waiting time, and hand over lost items at the end of the shift.',
}
/** Notes of a usual length. */
export const SHORT = { note: 'Wait at the second gate.', request: 'Front seats for two elderly passengers.', remark: 'Invoice at the end of each month.', reason: 'Late start after a tyre change.', response: 'Customer informed by phone.' }
export const PEOPLE = ['Aiman Hakim', 'Bala Krishnan', 'Chen Jia Hao', 'Devi Lakshmi', 'Elson Teo', LONG.person, 'Goh Boon Keng', 'Hafiz Osman', 'Ivan Seah', 'Jamal Yusof', 'Ko Zhi Wei', 'Venkatasubramaniam Ramakrishnan Iyer', 'Mei Ling Ong', 'Nur Aisyah', 'Oon Teck Seng', 'Prakash Nair']
