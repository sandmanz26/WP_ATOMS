// The Trips listing's table options. The columns come from one of LAYOUTS ("Original" is the table of
// TripsPage.tsx, "Clean" the same twelve columns with the calmer cells of cells.tsx, the rest are the
// layouts the user kept); the look is mixed from PARTS on top (mix.ts, mix.css). Kept in localStorage.

import { useEffect, type ComponentType, type ReactNode } from 'react'
import X1 from './explore/X1'
import '../designs/designs.css'
import { Framed } from '../../common/LookTable'
import { showTable } from './tableStore'
import { StatusStyle } from './cells'
import { PART_KEYS, inkVars, type LayoutKey, type StatusStyleKey, type TableMix } from './mix'
import type { TripTableProps } from './shared'
import './tables.css'
import './mix.css'

/** Layouts with a table of their own; Original and Clean are drawn by TripsPage. */
export const LAYOUT_TABLE: Partial<Record<LayoutKey, ComponentType<TripTableProps>>> = { x1: X1 }

export { useTableMix } from './tableStore'

/** Puts the chosen parts on the table inside. */
export function TableFrame({ mix, children }: { mix: TableMix; children: ReactNode }) {
  const data = Object.fromEntries(PART_KEYS.filter((k) => mix[k] !== undefined).map((k) => [`data-${k}`, mix[k]]))
  useEffect(() => showTable(), [])
  return <Framed.Provider value="own"><StatusStyle.Provider value={mix.status as StatusStyleKey | undefined}><div className={`tm${mix.layout === 'clean' ? ' ts' : ''}`} {...data} style={inkVars(mix)}>{children}</div></StatusStyle.Provider></Framed.Provider>
}

export { freezeEnd } from './freeze'
export { TableSwitch } from './TableSwitch'
export type { TripTableProps } from './shared'
