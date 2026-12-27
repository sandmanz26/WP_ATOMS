// What stands inside a schedule: its drivers. Apart from the card around it (user, 24 Dec 2026: "schedule sendiri ada
// variant nya, tapi content didalem nya ada variant nya sendiri"), so every card goes with every way to show the drivers.
import type { Schedule } from '../tripsData'
import { DCARDS, DriverCards, DriverRows, type DriverLook } from './cards'
import { AllDrivers, COMPACT, CompactBody, type CompactLook } from './compact'
import { Roster } from './roster'

export const INSIDE = {
  rows: 'Rows', lines: 'Lines', words: 'In words', cards: 'Driver cards', ...DCARDS, ...COMPACT,
} as const
export type InsideLook = keyof typeof INSIDE

export function Inside({ s, look, page }: { s: Schedule; look: InsideLook; page?: boolean }) {
  if (look === 'rows') return <DriverRows s={s} page={page} />
  if (look in DCARDS) return <DriverCards s={s} look={look as DriverLook} page={page} />
  if (look in COMPACT) return <div className="cc in"><CompactBody s={s} look={look as CompactLook} /><AllDrivers s={s} /></div>
  return <Roster s={s} look={look as 'lines' | 'words' | 'cards'} page={page} />
}
