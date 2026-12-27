// Design sets P1 and P5: listing; the P2, P3 and P4 tables removed at the user's request (22 Dec 2026, TRIPS_KNOWLEDGE "Sets P1–P5").
// All 12 original columns' data stay on every row (phones and "N days ago" included);
// pairs share a column with both labels in the header. Sort, search, filters,
// pagination and row click → drawer are the page's, unchanged.

import type { ReactNode } from 'react'
import { Table, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { ArrowDownOutlined, ArrowUpOutlined, ExclamationCircleFilled, WarningFilled } from '@ant-design/icons'
import { agoLabel, fmtDate, fmtTime, listedDrivers, nextFutureEdit, type RoutePoint, type Trip } from '../tripsData'
import { nextRun, place } from '../view'
import { H, fitHeads, totalWidth } from '../tables/heads'
import { NoResult, flagsOf, type SortKey, type TripTableProps } from '../tables/shared'
import { StatusPill, Dash } from '../tables/cells'
import { Ava, short, uniq, firstPoint, lastPoint } from './kit'
import '../tables/cells.css'
import '../sets1/sets1.css'
import './sets3.css'

const Main = ({ children, strong }: { children: ReactNode; strong?: boolean }) => <span className={`ot-main${strong ? ' strong' : ''}`}>{children}</span>
const Sub = ({ children }: { children: ReactNode }) => <span className="ot-sub">{children}</span>

const ds = (t: Trip) => listedDrivers(t)
const names = (t: Trip) => short(ds(t).map((d) => d.name))
const phones = (t: Trip) => short(ds(t).map((d) => d.phone))
const vehicles = (t: Trip) => short(uniq(ds(t).map((d) => d.vehicle)))
const owners = (t: Trip) => short(uniq(ds(t).map((d) => d.owner)))
const ownerPhones = (t: Trip) => short(uniq(ds(t).map((d) => d.ownerPhone)))
const tip = (t: Trip) => <span style={{ whiteSpace: 'pre-line' }}>{ds(t).map((d) => `${d.name}${d.phone && ` · ${d.phone}`} · ${d.vehicle} · ${d.owner} ${d.ownerPhone}`).join('\n')}</span>

function Pt({ p, mark }: { p?: RoutePoint; mark: 'a' | 'b' }) {
  if (!p) return <Dash />
  const { kind, name, address } = place(p)
  return (
    <Tooltip title={p.description} mouseEnterDelay={0.3}>
      <span className={`ot-pt m-${mark}`}>
        <i className="ot-pt-dot" aria-hidden />
        <span className="ot-pt-t">
          <span className="ot-main">{kind && <span className="ot-kind">{kind}</span>}{name}</span>{address && <span className="ot-sub">{address}</span>}
        </span>
      </span>
    </Tooltip>
  )
}
const Points = ({ t }: { t: Trip }) => (t.route ? <span className="ot-route p-route"><Pt p={firstPoint(t)} mark="a" /><Pt p={lastPoint(t)} mark="b" /></span> : <Dash />)
const Booking = ({ t }: { t: Trip }) => (t.bookingType ? <span className={`sc-bk${t.bookingType === 'Ad-hoc' ? ' adhoc' : ''}`}>{t.bookingType}</span> : <Dash />)
const RouteCode = ({ t }: { t: Trip }) => (t.route ? <span className="ot-two"><Main strong>{t.route.code}</Main>{t.route.status === 'Removed' && <span className="ot-danger">Removed from system</span>}</span> : <Dash />)
const DateTwo = ({ iso }: { iso?: string }) => (iso ? <span className="ot-two"><Main><span className="ot-num">{fmtDate(iso)}</span></Main><Sub>{agoLabel(iso)}</Sub></span> : <Dash />)
function Flags({ t, icon }: { t: Trip; icon?: boolean }) {
  const f = flagsOf(t).filter((x) => x.key === 'clash' || (x.key === 'noDriver' && ds(t).length > 0))
  if (!f.length) return null
  if (icon) return <Tooltip title={f.map((x) => `${x.label}: ${x.why}`).join(' · ')}><span className={`p-ficon ${f[0].color}`} aria-label={f.map((x) => x.label).join(', ')}><ExclamationCircleFilled /></span></Tooltip>
  return <span className="ot-flags">{f.map((x) => <Tooltip key={x.key} title={x.why}><span className={`ot-flag ${x.color}`}><ExclamationCircleFilled />{x.label}</span></Tooltip>)}</span>
}
function Crew({ t, avatars, owner }: { t: Trip; avatars?: boolean; owner?: boolean }) {
  if (!ds(t).length) return <span className="ot-nod"><WarningFilled /> -</span>
  return (
    <Tooltip mouseEnterDelay={0.3} title={tip(t)}>
      <span className="ot-crew">
        {avatars && <span className="ot-avas">{uniq(ds(t).map((d) => d.name)).slice(0, 2).map((x) => <Ava key={x} name={x} size={24} />)}</span>}
        <span className="ot-two">
          <Main>{names(t)}<span className="p-dim p-ph"> {phones(t)}</span></Main>
          <Sub><span className="ot-lab">Vehicle</span> {vehicles(t)}</Sub>
          {owner && <Sub><span className="ot-lab">Fleet Owner</span> {owners(t)} · {ownerPhones(t)}</Sub>}
        </span>
      </span>
    </Tooltip>
  )
}
const Owner = ({ t }: { t: Trip }) => (ds(t).length ? <span className="ot-two"><Main>{owners(t)}</Main><Sub>{ownerPhones(t)}</Sub></span> : <Dash />)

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
export const Sorts = ({ p, items }: { p: Pick<TripTableProps, 'sort' | 'onSort'>; items: [SortKey | null, string][] }) => (
  <span className="p-sorts">{items.map(([k, l], i) => <span key={l} className="p-sorts-i">{k ? <SortBtn p={p} k={k} label={l} /> : <span className="p-nosort">{l}</span>}{i < items.length - 1 && <i>·</i>}</span>)}</span>
)

/* ── Shell ── */
function SetTable({ p, columns, cls }: { p: TripTableProps; columns: ColumnsType<Trip>; cls: string }) {
  const cols = fitHeads(columns)
  return (
    <div className={`ot p-t ${cls}`}>
      <Table<Trip>
        rowKey="id" columns={cols} dataSource={p.rows} pagination={false} scroll={cols.some((c) => !c.width) ? undefined : { x: totalWidth(cols) }} tableLayout="fixed"
        locale={{ emptyText: <NoResult onClearFilters={p.onClearFilters} /> }}
        onChange={(_, __, sorter) => { const s = Array.isArray(sorter) ? sorter[0] : sorter; p.onSort(s?.order ? { key: s.columnKey as SortKey, order: s.order } : null) }}
        rowClassName={(t) => (t.id === p.activeId ? 'ot-active' : '')}
        onRow={(t) => ({ onClick: () => p.onOpen(t), onKeyDown: (e) => { if (e.key === 'Enter') p.onOpen(t) }, tabIndex: 0, 'aria-label': `Open ${t.route?.code ?? t.customerCode ?? 'trip'}` } as React.HTMLAttributes<HTMLElement>)}
      />
    </div>
  )
}
const sorter = (p: TripTableProps, key: SortKey) => ({ key, sorter: true, sortOrder: p.sort?.key === key ? p.sort.order : null, showSorterTooltip: false })
const nextLabel = (t: Trip) => { const r = nextRun(t); return r ? `Next ${r.date.format('ddd DD MMM')}` : 'No Active Day' }

/* P1 — Ledger + next run. Driver · Vehicle sits beside the route (never under the pinned column at 1440). */
export function P1Table(p: TripTableProps) {
  return <SetTable p={p} cls="pt-p1" columns={[
    { title: 'Start Time', width: 128, fixed: 'left', ...sorter(p, 'startTime'), render: (_, t) => <span className="ot-two"><span className="ot-time">{fmtTime(t.startTime)}</span><Sub>{nextLabel(t)}</Sub></span> },
    { title: <H a="Route Code" b="Customer Code" />, width: 230, ...sorter(p, 'routeCode'), render: (_, t) => <span className="ot-two"><RouteCode t={t} /><Sub>{t.customerCode ?? '-'}</Sub></span> },
    { title: <H a="Driver" b="Vehicle" />, key: 'drv', width: 250, render: (_, t) => <span className="ot-inline-col"><Crew t={t} /><Flags t={t} /></span> },
    { title: 'Booking Type', width: 128, ...sorter(p, 'bookingType'), render: (_, t) => <Booking t={t} /> },
    { title: <H a="First Point" b="Last Point" />, key: 'pts', width: 300, render: (_, t) => <Points t={t} /> },
    { title: 'Fleet Owner', key: 'own', width: 180, render: (_, t) => <Owner t={t} /> },
    { title: 'Next Future Edit', width: 140, ...sorter(p, 'futureEdit'), render: (_, t) => <DateTwo iso={nextFutureEdit(t)?.effectiveOn} /> },
    { title: <Sorts p={p} items={[['status', 'Status'], ['updated', 'Last Updated On']]} />, key: 'su', width: 210, fixed: 'right', render: (_, t) => <span className="ot-two"><StatusPill t={t} /><Sub>{fmtDate(t.updated.on)} · {agoLabel(t.updated.on)}</Sub></span> },
  ]} />
}

/* P5 — Attention first: Status and problems lead, pinned left. */
export function P5Table(p: TripTableProps) {
  return <SetTable p={p} cls="pt-p5" columns={[
    { title: <Sorts p={p} items={[['status', 'Status'], ['updated', 'Last Updated On']]} />, key: 'su', width: 210, fixed: 'left', render: (_, t) => <span className="ot-two p-gap"><span className="ot-inline"><StatusPill t={t} /><Flags t={t} icon /></span><Sub>{fmtDate(t.updated.on)} · {agoLabel(t.updated.on)}</Sub></span> },
    { title: 'Start Time', width: 104, ...sorter(p, 'startTime'), render: (_, t) => <span className="ot-time">{fmtTime(t.startTime)}</span> },
    { title: <H a="Route Code" b="Customer Code" />, width: 170, ...sorter(p, 'routeCode'), render: (_, t) => <span className="ot-two"><RouteCode t={t} /><Sub>{t.customerCode ?? '-'}</Sub></span> },
    { title: 'Booking Type', width: 128, ...sorter(p, 'bookingType'), render: (_, t) => <Booking t={t} /> },
    { title: <H a="First Point" b="Last Point" />, key: 'pts', width: 300, render: (_, t) => <Points t={t} /> },
    { title: <H a="Driver" b="Vehicle" />, key: 'drv', width: 250, render: (_, t) => <Crew t={t} avatars /> },
    { title: 'Fleet Owner', key: 'own', width: 170, render: (_, t) => <Owner t={t} /> },
    { title: 'Next Future Edit', width: 140, ...sorter(p, 'futureEdit'), render: (_, t) => <DateTwo iso={nextFutureEdit(t)?.effectiveOn} /> },
  ]} />
}
