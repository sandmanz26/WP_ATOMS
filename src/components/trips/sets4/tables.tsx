// Table of set P10 (22 Dec 2026; P6–P9 tables removed the same day at the user's request, their drawers and pages stay). All 12 original data stay (Start Time, Customer Code,
// Booking Type, Route Code, First Point, Last Point, Fleet Owner (+phone), Vehicle, Driver (+phone),
// Next Future Edit, Status, Last Updated On); merged columns name both data in the header.
// Only Start Time is pinned, so no merged cell is cut by a pinned column (O1 roast).

import type { ReactNode } from 'react'
import { Table, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { ExclamationCircleFilled, WarningFilled } from '@ant-design/icons'
import { fmtTime, listedDrivers, nextFutureEdit, tripStatus, type Trip } from '../tripsData'
import { DateCell, Dash, PointCell, SeveralCell, StatusPill } from '../tables/cells'
import { H, fitHeads, totalWidth } from '../tables/heads'
import { NoResult, type SortKey, type TripTableProps } from '../tables/shared'
import { problemsOf } from '../sets2/kit'
import '../tables/cells.css'
import './sets4.css'

const uniq = (v: string[]) => [...new Set(v)]
const ds = (t: Trip) => listedDrivers(t)
const Pair = ({ a, b }: { a: ReactNode; b: ReactNode }) => <span className="p4t-stack">{a}{b}</span>
const Status = ({ t }: { t: Trip }) => <StatusPill t={t} own={<span className={`p4-status ${tripStatus(t).toLowerCase()}`}>{tripStatus(t)}</span>} />
const Time = ({ t }: { t: Trip }) => <span className="p4t-time">{fmtTime(t.startTime)}<Flag t={t} /></span>
function Flag({ t }: { t: Trip }) {
  const p = problemsOf(t)
  const all = [...p.map((x) => `${x.label}: ${x.text}`), ...(t.needsReview ? ['To Review'] : [])]
  if (!all.length) return null
  return <Tooltip title={<>{all.map((x) => <div key={x}>{x}</div>)}</>}><span className={`p4t-flag${p.some((x) => x.tone === 'error') ? ' err' : ''}`} aria-label={all.join('; ')}>{p.some((x) => x.tone === 'error') ? <ExclamationCircleFilled /> : <WarningFilled />}</span></Tooltip>
}
const Cust = ({ t }: { t: Trip }) => <span className="sc-main">{t.customerCode ?? '-'}</span>
const Book = ({ t }: { t: Trip }) => (t.bookingType ? <span className={`sc-bk${t.bookingType === 'Ad-hoc' ? ' adhoc' : ''}`}>{t.bookingType}</span> : <Dash />)
const Route = ({ t }: { t: Trip }) => (t.route ? <span className="p4t-stack"><span className="sc-main strong">{t.route.code}</span>{t.route.status === 'Removed' && <span className="sc-danger">Removed from system</span>}</span> : <Dash />)
const First = ({ t }: { t: Trip }) => <PointCell p={t.route?.points[0]} />
const Last = ({ t }: { t: Trip }) => <PointCell p={t.route?.points[t.route.points.length - 1]} />
const Driver = ({ t }: { t: Trip }) => <SeveralCell values={ds(t).map((d) => d.name)} phones={ds(t).map((d) => d.phone)} />
const Owner = ({ t }: { t: Trip }) => <SeveralCell values={uniq(ds(t).map((d) => d.owner))} phones={uniq(ds(t).map((d) => d.ownerPhone))} />
/** Driver (+phone) over Vehicle in one cell. */
const Crew = ({ t }: { t: Trip }) => (ds(t).length ? <Pair a={<Driver t={t} />} b={<span className="sc-sub">{uniq(ds(t).map((d) => d.vehicle)).join(', ')}</span>} /> : <span className="p4t-none"><WarningFilled /> No Driver Assigned</span>)
const Edit = ({ t }: { t: Trip }) => <DateCell iso={nextFutureEdit(t)?.effectiveOn} />
const Upd = ({ t }: { t: Trip }) => <DateCell iso={t.updated.on} />

type Col = ColumnsType<Trip>[number]
type Spec = (s: (k: SortKey) => Partial<Col>) => ColumnsType<Trip>

/* P10 Now · Next · Later: time-related data paired at the end ("what changes") */
const P10: Spec = (s) => [
  { title: <H a="Start Time" b="Status" />, key: 'startTime', width: 130, fixed: 'left', ...s('startTime'), render: (_, t) => <Pair a={<Time t={t} />} b={<Status t={t} />} /> },
  { title: <H a="Driver" b="Vehicle" />, key: 'crew', width: 250, render: (_, t) => <Crew t={t} /> },
  { title: <H a="Customer Code" b="Booking Type" />, key: 'customerCode', width: 190, ...s('customerCode'), render: (_, t) => <Pair a={<Cust t={t} />} b={<Book t={t} />} /> },
  { title: 'Route Code', width: 140, ...s('routeCode'), render: (_, t) => <Route t={t} /> },
  { title: <H a="First Point" b="Last Point" />, key: 'pts', width: 300, render: (_, t) => <Pair a={<First t={t} />} b={<Last t={t} />} /> },
  { title: 'Fleet Owner', key: 'owner', width: 200, render: (_, t) => <Owner t={t} /> },
  { title: <H a="Next Future Edit" b="Last Updated On" />, key: 'futureEdit', width: 170, ...s('futureEdit'), render: (_, t) => <Pair a={<Edit t={t} />} b={<Upd t={t} />} /> },
]

function make(spec: Spec, cls: string) {
  return function SetTable({ rows, sort, onSort, onOpen, activeId, onClearFilters }: TripTableProps) {
    const s = (key: SortKey) => ({ key, sorter: true, sortOrder: sort?.key === key ? sort.order : null }) as Partial<Col>
    const cols = fitHeads(spec(s), 7.3)
    return (
      <div className={`p4t ${cls}`}>
        <Table<Trip>
          columns={cols} dataSource={rows} rowKey="id" pagination={false} scroll={{ x: totalWidth(cols) }} showSorterTooltip={false}
          locale={{ emptyText: <NoResult onClearFilters={onClearFilters} /> }}
          rowClassName={(t) => `tone-${tripStatus(t).toLowerCase()}${t.id === activeId ? ' p4t-active' : ''}`}
          onChange={(_, __, sorter) => { const x = Array.isArray(sorter) ? sorter[0] : sorter; onSort(x?.order ? { key: (x.columnKey ?? (x.column as Col)?.key) as SortKey, order: x.order } : null) }}
          onRow={(t) => ({ onClick: () => onOpen(t), onKeyDown: (e) => { if (e.key === 'Enter') onOpen(t) }, tabIndex: 0, style: { cursor: 'pointer' } })}
        />
      </div>
    )
  }
}

export const P10Table = make(P10, 'p4t-p10')
