// Design set O2: listing table; the tables of O1, O3, O4 and O5 were removed at the user's request (22 Dec 2026, TRIPS_KNOWLEDGE "Design sets O1–O10").
// Every one of the 12 original columns' data stays (phones and "N days ago" included);
// some columns are merged, both labels in the header. AntD Table; the page passes
// rows already searched, filtered, sorted and paged.

import type { ReactNode } from 'react'
import { Table, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { WarningFilled, ExclamationCircleFilled } from '@ant-design/icons'
import { agoLabel, fmtDate, fmtTime, listedDrivers, nextFutureEdit, type RoutePoint, type Trip } from '../tripsData'
import { place } from '../view'
import { H, fitHeads, totalWidth } from '../tables/heads'
import { NoResult, flagsOf, type SortKey, type TripTableProps } from '../tables/shared'
import { StatusPill, Dash } from '../tables/cells'
import { Ava } from './kit'
import '../tables/cells.css'
import './sets1.css'

const uniq = (v: string[]) => [...new Set(v)]
const short = (l: string[]) => (l.length > 2 ? `${l.slice(0, 2).join(', ')}, +${l.length - 2} more` : l.join(', '))

/* ── Cells ── */
const Main = ({ children, strong }: { children: ReactNode; strong?: boolean }) => <span className={`ot-main${strong ? ' strong' : ''}`}>{children}</span>
const Sub = ({ children }: { children: ReactNode }) => <span className="ot-sub">{children}</span>

function Point({ p, mark }: { p?: RoutePoint; mark?: 'a' | 'b' }) {
  if (!p) return <Dash />
  const { kind, name, address } = place(p)
  return (
    <Tooltip title={p.description} mouseEnterDelay={0.3}>
      <span className={`ot-pt${mark ? ` m-${mark}` : ''}`}>
        {mark && <i className="ot-pt-dot" aria-hidden />}
        <span className="ot-pt-t"><span className="ot-main">{kind && <span className="ot-kind">{kind}</span>}{name}</span>{address && <span className="ot-sub">{address}</span>}</span>
      </span>
    </Tooltip>
  )
}
const Route2 = ({ t }: { t: Trip }) => { const pts = t.route?.points; return pts ? <span className="ot-route"><Point p={pts[0]} mark="a" /><Point p={pts[pts.length - 1]} mark="b" /></span> : <Dash /> }

const drivers = (t: Trip) => listedDrivers(t)
const names = (t: Trip) => drivers(t).map((d) => d.name)
const driverPhones = (t: Trip) => drivers(t).map((d) => d.phone)
const vehicles = (t: Trip) => uniq(drivers(t).map((d) => d.vehicle))
const owners = (t: Trip) => uniq(drivers(t).map((d) => d.owner))
const ownerPhones = (t: Trip) => uniq(drivers(t).map((d) => d.ownerPhone))

/** Driver (+ phone) with avatars; vehicle and, optionally, fleet owner under it. */
function Crew({ t, owner, avatars = true }: { t: Trip; owner?: boolean; avatars?: boolean }) {
  const n = names(t)
  if (!n.length) return <span className="ot-nod"><WarningFilled /> -</span>
  return (
    <Tooltip mouseEnterDelay={0.3} title={<span style={{ whiteSpace: 'pre-line' }}>{drivers(t).map((d) => `${d.name}${d.phone && ` · ${d.phone}`} · ${d.vehicle} · ${d.owner}`).join('\n')}</span>}>
      <span className="ot-crew">
        {avatars && <span className="ot-avas">{uniq(n).slice(0, 2).map((x) => <Ava key={x} name={x} size={24} />)}</span>}
        <span className="ot-two">
          <Main>{short(n)}</Main>
          <Sub>{short(driverPhones(t))}</Sub>
          <Sub><span className="ot-lab">Vehicle</span> {short(vehicles(t))}</Sub>
          {owner && <Sub><span className="ot-lab">Fleet Owner</span> {short(owners(t))} · {short(ownerPhones(t))}</Sub>}
        </span>
      </span>
    </Tooltip>
  )
}
const DateTwo = ({ iso }: { iso?: string }) => (iso ? <span className="ot-two"><Main><span className="ot-num">{fmtDate(iso)}</span></Main><Sub>{agoLabel(iso)}</Sub></span> : <Dash />)
const Booking = ({ t }: { t: Trip }) => (t.bookingType ? <span className={`sc-bk${t.bookingType === 'Ad-hoc' ? ' adhoc' : ''}`}>{t.bookingType}</span> : <Dash />)
const RouteCode = ({ t }: { t: Trip }) => (t.route ? <span className="ot-two"><Main strong>{t.route.code}</Main>{t.route.status === 'Removed' && <span className="ot-danger">Removed from system</span>}</span> : <Dash />)
const Customer = ({ t }: { t: Trip }) => (t.customerCode ? <Main>{t.customerCode}</Main> : <Dash />)
function Flags({ t }: { t: Trip }) {
  const f = flagsOf(t).filter((x) => x.key !== 'removed')
  if (!f.length) return null
  return <span className="ot-flags">{f.map((x) => <Tooltip key={x.key} title={x.why}><span className={`ot-flag ${x.color}`}>{x.color === 'error' ? <ExclamationCircleFilled /> : <WarningFilled />}{x.label}</span></Tooltip>)}</span>
}

/* ── Shell ── */
function SetTable({ p, columns, cls }: { p: TripTableProps; columns: ColumnsType<Trip>; cls: string }) {
  const cols = fitHeads(columns)
  return (
    <div className={`ot ${cls}`}>
      <Table<Trip>
        rowKey="id" columns={cols} dataSource={p.rows} pagination={false} scroll={{ x: totalWidth(cols) }} tableLayout="fixed"
        locale={{ emptyText: <NoResult onClearFilters={p.onClearFilters} /> }}
        onChange={(_, __, sorter) => { const s = Array.isArray(sorter) ? sorter[0] : sorter; p.onSort(s?.order ? { key: s.columnKey as SortKey, order: s.order } : null) }}
        rowClassName={(t) => (t.id === p.activeId ? 'ot-active' : '')}
        onRow={(t) => ({ onClick: () => p.onOpen(t), onKeyDown: (e) => { if (e.key === 'Enter') p.onOpen(t) }, tabIndex: 0, 'aria-label': `Open ${t.route?.code ?? t.customerCode ?? 'trip'}` } as React.HTMLAttributes<HTMLElement>)}
      />
    </div>
  )
}
const sorter = (p: TripTableProps, key: SortKey) => ({ key, sorter: true, sortOrder: p.sort?.key === key ? p.sort.order : null, showSorterTooltip: false })
const time = (p: TripTableProps, w = 104) => ({ title: 'Start Time', width: w, fixed: 'left' as const, ...sorter(p, 'startTime'), render: (_: unknown, t: Trip) => <span className="ot-time">{fmtTime(t.startTime)}</span> })

/* O2 — Operations console: dense, problems beside status, crew with avatars. 7 columns. */
export function O2Table(p: TripTableProps) {
  return <SetTable p={p} cls="ot-o2" columns={[
    time(p, 96),
    { title: <H a="Customer Code" b="Booking Type" />, width: 210, ...sorter(p, 'customerCode'), render: (_, t) => <span className="ot-inline"><Customer t={t} /><Booking t={t} /></span> },
    { title: 'Route Code', width: 140, ...sorter(p, 'routeCode'), render: (_, t) => <RouteCode t={t} /> },
    { title: <H a="First Point" b="Last Point" />, key: 'pts', width: 300, render: (_, t) => <Route2 t={t} /> },
    { title: <H a="Driver" b="Vehicle · Fleet Owner" />, key: 'drv', width: 300, render: (_, t) => <Crew t={t} owner /> },
    { title: 'Next Future Edit', width: 140, ...sorter(p, 'futureEdit'), render: (_, t) => <DateTwo iso={nextFutureEdit(t)?.effectiveOn} /> },
    { title: <H a="Status" b="Last Updated On" />, width: 230, fixed: 'right', ...sorter(p, 'status'), render: (_, t) => <span className="ot-two"><span className="ot-inline"><StatusPill t={t} /><Flags t={t} /></span><Sub>Updated {fmtDate(t.updated.on)} · {agoLabel(t.updated.on)}</Sub></span> },
  ]} />
}
