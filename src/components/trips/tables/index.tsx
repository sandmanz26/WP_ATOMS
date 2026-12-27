// The Trips listing's table options. The columns come from one of LAYOUTS ("Original" is the table of
// TripsPage.tsx, "Clean" the same twelve columns with the calmer cells of cells.tsx, the rest are the
// layouts the user kept); the look is mixed from PARTS on top (mix.ts, mix.css). Kept in localStorage.

import { useEffect, type ComponentType, type ReactNode } from 'react'
import X1 from './explore/X1'
import { O2Table } from '../sets1/tables'
import { O8Table } from '../sets2/tables'
import { P1Table, P5Table } from '../sets3/tables'
import { P10Table } from '../sets4/tables'
import '../designs/designs.css'
import { Framed } from '../../common/LookTable'
import { showTable } from './tableStore'
import { StatusStyle } from './cells'
import { PART_KEYS, type LayoutKey, type StatusStyleKey, type TableMix } from './mix'
import type { TripTableProps } from './shared'
import './tables.css'
import './mix.css'

/** Layouts with a table of their own; Original and Clean are drawn by TripsPage. */
export const LAYOUT_TABLE: Partial<Record<LayoutKey, ComponentType<TripTableProps>>> = { x1: X1, o2: O2Table, o8: O8Table, p1: P1Table, p5: P5Table, p10: P10Table }

export { useTableMix } from './tableStore'

/** Puts the chosen parts on the table inside. */
export function TableFrame({ mix, children }: { mix: TableMix; children: ReactNode }) {
  const data = Object.fromEntries(PART_KEYS.filter((k) => mix[k] !== undefined).map((k) => [`data-${k}`, mix[k]]))
  useEffect(() => showTable(), [])
  return <Framed.Provider value><StatusStyle.Provider value={mix.status as StatusStyleKey | undefined}><div className={`tm${mix.layout === 'clean' ? ' ts' : ''}`} {...data}>{children}</div></StatusStyle.Provider></Framed.Provider>
}

export { freezeEnd } from './freeze'
export { TableSwitch } from './TableSwitch'
export type { TripTableProps } from './shared'
