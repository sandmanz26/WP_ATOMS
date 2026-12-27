// Status and Last Updated On stay in view once the table is scrolled sideways; before that they are ordinary columns
// at the end (user, 23 Dec 2026; the switch is css, mix.css "Frozen columns").
import type { ReactNode } from 'react'
import type { ColumnsType } from 'antd/es/table'
import type { Trip } from '../tripsData'
import { Sorts } from '../sets3/tables'
import { DateCell, StatusPill } from './cells'
import type { TableMix } from './mix'
import type { TripTableProps } from './shared'

/** Freezes the last two of the twelve columns, as they are (`two`) or as one narrower column (`one`). */
export function freezeEnd(columns: ColumnsType<Trip>, how: TableMix['freeze'], p: Pick<TripTableProps, 'sort' | 'onSort'>, status: (t: Trip) => ReactNode = (t) => <StatusPill t={t} />): ColumnsType<Trip> {
  if (!how) return columns
  const rest = columns.slice(0, -2)
  if (how === 'two') return [...rest, ...columns.slice(-2).map((c) => ({ ...c, fixed: 'right' as const }))]
  return [...rest, {
    title: <Sorts p={p} items={[['status', 'Status'], ['updated', 'Last Updated On']]} />, key: 'su', width: 222, fixed: 'right',
    render: (_, t) => <div className="tm-su">{status(t)}<DateCell iso={t.updated.on} /></div>,
  }]
}
