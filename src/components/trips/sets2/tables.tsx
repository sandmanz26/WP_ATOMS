// Table of set O8 (22 Dec 2026; O6, O7, O9 and O10 tables removed at the user's request, their drawers and pages stay). All 12 original data stay (Start Time, Customer Code,
// Booking Type, Route Code, First Point, Last Point, Fleet Owner, Vehicle, Driver, Next Future
// Edit, Status, Last Updated On); some columns carry two data with both labels in the header.

import type { ReactNode } from 'react'
import { Table, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { ExclamationCircleFilled, WarningFilled } from '@ant-design/icons'
import { fmtTime, listedDrivers, nextFutureEdit, type Trip } from '../tripsData'
import { DateCell, PointCell, SeveralCell, StatusPill } from '../tables/cells'
import { H, fitHeads, totalWidth } from '../tables/heads'
import { NoResult, type SortKey, type TripTableProps } from '../tables/shared'
import { problemsOf, initials } from './kit'
import '../tables/cells.css'
import './sets2.css'

const uniq = (v: string[]) => [...new Set(v)]
const owners = (t: Trip) => uniq(listedDrivers(t).map((d) => d.owner))
const ownerPhones = (t: Trip) => uniq(listedDrivers(t).map((d) => d.ownerPhone))
const vehicles = (t: Trip) => uniq(listedDrivers(t).map((d) => d.vehicle))
const names = (t: Trip) => listedDrivers(t).map((d) => d.name)
const Time = ({ t }: { t: Trip }) => <span className="sc-main strong sc-num">{fmtTime(t.startTime)}</span>
/** Problem marker: one icon, all reasons on hover. */
function Flag({ t }: { t: Trip }) {
  const p = problemsOf(t)
  const all = [...p.map((x) => `${x.label}: ${x.text}`), ...(t.needsReview ? ['To Review'] : [])]
  if (!all.length) return null
  return <Tooltip title={<>{all.map((x) => <div key={x}>{x}</div>)}</>}><span className="o2t-flag" aria-label={all.join('; ')}>{p.some((x) => x.tone === 'error') ? <ExclamationCircleFilled /> : <WarningFilled />}</span></Tooltip>
}
const Pair = ({ a, b }: { a: ReactNode; b: ReactNode }) => <span className="o2t-stack">{a}{b}</span>
const Crew = ({ t }: { t: Trip }) => {
  const d = listedDrivers(t)
  if (!d.length) return <span className="o2t-none"><WarningFilled /> No Driver Assigned</span>
  return (
    <Tooltip title={d.length > 2 ? d.map((x) => `${x.name} · ${x.vehicle}`).join(', ') : undefined}>
      <span className="o2t-crew"><span className="o2t-avas">{uniq(d.map((x) => x.name)).slice(0, 3).map((n) => <span key={n} className="o2t-ava">{initials(n)}</span>)}</span>
        <span className="o2t-stack"><span className="sc-main">{names(t).slice(0, 2).join(', ')}{d.length > 2 ? `, +${d.length - 2}` : ''}</span><span className="sc-sub">{vehicles(t).slice(0, 2).join(', ')}{vehicles(t).length > 2 ? ` +${vehicles(t).length - 2}` : ''}</span></span>
      </span>
    </Tooltip>
  )
}
const Owner = ({ t }: { t: Trip }) => <SeveralCell values={owners(t)} phones={ownerPhones(t)} />

type Col = ColumnsType<Trip>[number]
type Spec = (s: (k: SortKey) => Partial<Col>) => ColumnsType<Trip>

/* ── O8 Sentence-like rows: 7 columns, each pairs data that read together ── */
const O8: Spec = (s) => [
  { title: <H a="Start Time" b="Route Code" />, key: 'startTime', width: 150, fixed: 'left', ...s('startTime'), render: (_, t) => <Pair a={<span className="o2t-time"><Time t={t} /><Flag t={t} /></span>} b={<span className="sc-sub">{t.route?.code ?? '-'}{t.route?.status === 'Removed' ? ' · Removed from system' : ''}</span>} /> },
  { title: <H a="Customer Code" b="Booking Type" />, key: 'customerCode', width: 200, ...s('customerCode'), render: (_, t) => <Pair a={<span className="sc-main">{t.customerCode ?? '-'}</span>} b={<span className="sc-sub">{t.bookingType ?? '-'}</span>} /> },
  { title: <H a="First Point" b="Last Point" />, key: 'pts', width: 300, render: (_, t) => <Pair a={<PointCell p={t.route?.points[0]} />} b={<PointCell p={t.route?.points[t.route.points.length - 1]} />} /> },
  { title: <H a="Driver" b="Vehicle" />, key: 'crew', width: 240, render: (_, t) => <Crew t={t} /> },
  { title: 'Fleet Owner', key: 'owner', width: 190, render: (_, t) => <Owner t={t} /> },
  { title: 'Next Future Edit', width: 150, ...s('futureEdit'), render: (_, t) => <DateCell iso={nextFutureEdit(t)?.effectiveOn} /> },
  { title: <H a="Status" b="Last Updated On" />, key: 'status', width: 170, fixed: 'right', ...s('status'), render: (_, t) => <Pair a={<StatusPill t={t} />} b={<DateCell iso={t.updated.on} />} /> },
]

function make(spec: Spec, cls: string) {
  return function SetTable({ rows, sort, onSort, onOpen, activeId, onClearFilters }: TripTableProps) {
    const s = (key: SortKey) => ({ key, sorter: true, sortOrder: sort?.key === key ? sort.order : null }) as Partial<Col>
    const cols = fitHeads(spec(s))
    return (
      <div className={`o2t ${cls}`}>
        <Table<Trip>
          columns={cols} dataSource={rows} rowKey="id" pagination={false} scroll={{ x: totalWidth(cols) }} showSorterTooltip={false}
          locale={{ emptyText: <NoResult onClearFilters={onClearFilters} /> }}
          rowClassName={(t) => (t.id === activeId ? 'o2t-active' : '')}
          onChange={(_, __, sorter) => { const x = Array.isArray(sorter) ? sorter[0] : sorter; onSort(x?.order ? { key: (x.columnKey ?? (x.column as Col)?.key) as SortKey, order: x.order } : null) }}
          onRow={(t) => ({ onClick: () => onOpen(t), onKeyDown: (e) => { if (e.key === 'Enter') onOpen(t) }, tabIndex: 0, style: { cursor: 'pointer' } })}
        />
      </div>
    )
  }
}

export const O8Table = make(O8, 'o2t-o8')
