// Status and Last Updated On stay in view once the table is scrolled sideways; before that they are ordinary columns
// at the end (user, 23 Dec 2026; the switch is css, mix.css "Frozen columns").
import type { ReactNode } from 'react'
import type { ColumnsType } from 'antd/es/table'
import type { Trip } from '../tripsData'
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons'
import { DateCell, StatusPill } from './cells'
import type { TableMix } from './mix'
import type { SortKey, TripTableProps } from './shared'

/** Sort label for a column that holds two or three data: each label sorts on its own. */
function SortBtn({ p, k, label }: { p: Pick<TripTableProps, 'sort' | 'onSort'>; k: SortKey; label: string }) {
  const on = p.sort?.key === k ? p.sort.order : null
  const next = () => p.onSort(on === 'ascend' ? { key: k, order: 'descend' } : on === 'descend' ? null : { key: k, order: 'ascend' })
  return (
    <button type="button" className={`p-sort${on ? ' on' : ''}`} onClick={(e) => { e.stopPropagation(); next() }} aria-label={`Sort by ${label}`}>
      {label}{on === 'ascend' ? <ArrowUpOutlined /> : on === 'descend' ? <ArrowDownOutlined /> : null}
    </button>
  )
}
const Sorts = ({ p, items }: { p: Pick<TripTableProps, 'sort' | 'onSort'>; items: [SortKey | null, string][] }) => (
  <span className="p-sorts">{items.map(([k, l], i) => <span key={l} className="p-sorts-i">{k ? <SortBtn p={p} k={k} label={l} /> : <span className="p-nosort">{l}</span>}{i < items.length - 1 && <i>·</i>}</span>)}</span>
)

/** Freezes the last two of the twelve columns, as they are (`two`) or as one narrower column (`one`). */
export function freezeEnd(columns: ColumnsType<Trip>, how: TableMix['freeze'], p: Pick<TripTableProps, 'sort' | 'onSort'>, status: (t: Trip) => ReactNode = (t) => <StatusPill t={t} />): ColumnsType<Trip> {
  if (how !== 'two' && how !== 'one') return columns
  const rest = columns.slice(0, -2)
  if (how === 'two') return [...rest, ...columns.slice(-2).map((c) => ({ ...c, fixed: 'right' as const }))]
  return [...rest, {
    title: <Sorts p={p} items={[['status', 'Status'], ['updated', 'Last Updated On']]} />, key: 'su', width: 222, fixed: 'right',
    render: (_, t) => <div className="tm-su">{status(t)}<DateCell iso={t.updated.on} /></div>,
  }]
}
