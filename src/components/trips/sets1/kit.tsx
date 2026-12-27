// Design sets O1–O5 (22 Dec 2026, TRIPS_KNOWLEDGE "Design sets O1–O10 — brief (O1–O5)").
// Shared vocabulary for the five drawers and pages: header, merged fact values,
// crew, journey, health, notes, next change, page-only sections. COMPASS atoms
// (AntD 5 + theme tokens) only; no tinted callouts, no coloured left borders.
// Values 14 px, meta 12 px, labels 12/13 px.

import type { ReactNode } from 'react'
import { Avatar, Badge, Button, Descriptions, Tag, Tooltip, Typography } from 'antd'
import type { DescriptionsProps } from 'antd'
import { ExclamationCircleFilled, HistoryOutlined, WarningFilled } from '@ant-design/icons'
import dayjs from 'dayjs'
import type { AppPage } from '@/App'
import { everyLabel } from '../pattern'
import { OPEN, agoLabel, fmtDate, fmtEnd, fmtTime, nextFutureEdit, pointTime, tripStatus, tripTitle, type DriverAssignment, type Trip } from '../tripsData'
import { TripTag } from '../TripParts'
import { away, daysText, duration, mainSchedule, nextRun, place } from '../view'
import { DrawerActions, clashesOf, editText, gapsOf, useRefresh } from '../drawerux/parts'
import type { DrawerBodyProps } from '../figmaclean/F1'
import type { PageProps } from '../designs'
import { FutureEdits } from '../figmaclean/F1-parts'
import { RouteStops } from '../drawerux2/kit'
import { crew, dayState, timeWindow } from '../drawerux3/kit'
import { ScheduleSection } from '../drawerux3/ScheduleSection'
import '../drawerux2/drawerux2.css'
import '../drawerux3/drawerux3.css'
import './sets1.css'

const { Text, Paragraph } = Typography

/* ── People ── */

const PALETTE = ['#1677ff', '#08979c', '#722ed1', '#d4380d', '#389e0d', '#c41d7f', '#d48806']
const hue = (name: string) => PALETTE[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % PALETTE.length]
const initials = (name: string) => name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
export const Ava = ({ name, size = 28 }: { name: string; size?: number }) => (
  <Avatar size={size} style={{ background: hue(name), fontSize: Math.round(size * 0.4), flex: 'none' }}>{initials(name)}</Avatar>
)

/** Drivers of this cycle: avatar, name, vehicle, the days they drive. Owner and phones on hover (drawer) or shown (page). */
export function CrewList({ trip, page, cols = 1 }: { trip: Trip; page?: boolean; cols?: 1 | 2 }) {
  const s = mainSchedule(trip)
  const people = crew(trip)
  if (!people.length) return <span className="o-warn"><WarningFilled /> No Driver Assigned</span>
  return (
    <ul className={`o-crew c${cols}`}>
      {people.map((d: DriverAssignment) => {
        const slots = s ? [...new Set(s.drivers.filter((x) => x.name === d.name).flatMap((x) => x.slots))] : []
        const row = (
          <li key={d.id}>
            <Ava name={d.name} size={page ? 36 : 32} />
            <span className="o-crew-t">
              <b>{d.name}</b>
              <span className="o-meta">{d.vehicle}{s && slots.length ? ` · ${daysText(s, slots)}` : ''}</span>
              {page && <span className="o-meta">{d.owner}{d.phone && ` · ${d.phone}`} · Fleet Owner {d.ownerPhone}</span>}
            </span>
          </li>
        )
        return page ? row : <Tooltip key={d.id} placement="left" title={`${d.owner}${d.phone && ` · ${d.phone}`}`}>{row}</Tooltip>
      })}
    </ul>
  )
}

/* ── Merged values (drawer) ── */

export const timeValue = (t: Trip) => <span className="o-num">{timeWindow(t)}<span className="o-meta-inline"> · {duration(t)}</span></span>
export const datesValue = (t: Trip) => <span className="o-num">{fmtDate(t.start)} – {fmtEnd(t.end)}</span>
export function capValue(t: Trip) {
  const e = nextFutureEdit(t)
  return <span className="o-num">{t.capacity} pax{e?.field === 'capacity' && <span className="o-meta-inline"> → {e.value} from {dayjs(e.effectiveOn).format('DD MMM')}</span>}</span>
}
export function routeValue(t: Trip) {
  const r = t.route
  if (!r) return <Text type="secondary">No Linked Route</Text>
  const a = r.points[0], b = r.points[r.points.length - 1]
  return (
    <span className="o-route-v">
      <span><b>{r.code}</b><span className="o-meta-inline"> · {r.type}</span>{r.status === 'Removed' && <Text type="danger"> · Removed from system</Text>}</span>
      <Tooltip title={`${a.description} → ${b.description}`}><span className="o-meta o-ell">{place(a).name} → {place(b).name}</span></Tooltip>
    </span>
  )
}
export function editValue(t: Trip) {
  const e = nextFutureEdit(t)
  if (!e) return undefined
  return <span><span className="o-num">{fmtDate(e.effectiveOn)}</span><span className="o-meta"> {editText(t)} · {away(dayjs(e.effectiveOn)).toLowerCase()}</span></span>
}

type Pair = [label: string, value: ReactNode]
const filled = (v: ReactNode) => v !== undefined && v !== null && v !== ''

/** Label over value, AntD Descriptions. Drawer: filled values only. */
export function Facts({ items, cols = 2, page }: { items: Pair[]; cols?: number; page?: boolean }) {
  const list: DescriptionsProps['items'] = items
    .filter(([, v]) => page || filled(v))
    .map(([label, v]) => ({ key: label, label, children: filled(v) ? v : '-', span: ['Instructions to Driver', 'Customer Requests'].includes(label) && cols > 2 ? 'filled' as const : 1 }))
  return <Descriptions className="o-facts" layout="vertical" colon={false} column={cols} items={list} />
}

/** Every Trips Detail field, Figma labels, one per row: the page. */
export const allFacts = (t: Trip): Pair[] => [
  ['Start Time', fmtTime(t.startTime)], ['End Time', fmtTime(t.endTime)], ['Start Date', fmtDate(t.start)], ['End Date', fmtEnd(t.end)],
  ['Capacity', t.capacity], ['Booking Type', t.bookingType], ['Customer Code', t.customerCode], ['Trip Type', t.tripType],
  ['Contract ID', t.contractId], ['Linked Route', t.route && routeValue(t)], ['Next Future Edit', editValue(t)],
  ['Instructions to Driver', t.instructions], ['Customer Requests', t.customerRequests],
]

/** Long free text: 2 lines with the rest on hover (drawer); whole (page). */
export function Notes({ trip, page }: { trip: Trip; page?: boolean }) {
  const items = ([['Instructions to Driver', trip.instructions], ['Customer Requests', trip.customerRequests]] as const).filter(([, v]) => page || v)
  if (!items.length) return null
  return (
    <dl className="o-notes">
      {items.map(([l, v]) => (
        <div key={l}><dt>{l}</dt><dd>{page ? v ?? '-' : <Paragraph ellipsis={{ rows: 2, tooltip: v }} className="o-clamp">{v}</Paragraph>}</dd></div>
      ))}
    </dl>
  )
}

/* ── Health: problems as icon + text + fix link; quiet tick when fine ── */

export function Health({ trip, onFix, quiet }: { trip: Trip; onFix: () => void; quiet?: boolean }) {
  const c = clashesOf(trip), g = gapsOf(trip)
  if (!c.length && !g.length) return quiet ? null : <Badge status="success" text="All days covered" className="o-ok" />
  return (
    <ul className="o-issues">
      {c.map((x) => <li key={x.text}><ExclamationCircleFilled className="o-err-i" /><span><b>Schedule Clashed</b> <span className="o-meta-inline">{x.text}</span></span><a onClick={onFix}>Manage Driver</a></li>)}
      {g.map((x) => <li key={x.schedule.id}><WarningFilled className="o-warn-i" /><span><b>No Driver Assigned</b> <span className="o-meta-inline">{x.slots.length ? daysText(x.schedule, x.slots) : 'All active days'} · from {fmtDate(x.schedule.start)}</span></span><a onClick={onFix}>Assign Driver</a></li>)}
    </ul>
  )
}
export const problemCount = (t: Trip) => clashesOf(t).length + gapsOf(t).length

/** Next run: date, who drives it, its state. */
export function NextRun({ trip }: { trip: Trip }) {
  const r = nextRun(trip)
  if (!r) return <Text type="secondary">No Active Day</Text>
  const st = dayState(trip, r.date)
  return (
    <span className="o-next">
      <span className="o-num"><b>{r.date.format('ddd, DD MMM')}</b><span className="o-meta-inline"> · {away(r.date).toLowerCase()}</span></span>
      <span className="o-meta">{st.state === 'gap' ? <span className="o-warn">No Driver Assigned</span> : st.drivers.map((d) => d.name).join(' + ')}{st.holiday ? ` · ${st.holiday}` : ''}</span>
    </span>
  )
}

/** "Every week · Mon–Fri" as plain text. */
export const repeatText = (t: Trip) => { const s = mainSchedule(t); return s ? everyLabel(s.pattern) : 'No Active Day' }

/* ── Journey: first stop → last stop, with times; page shows every stop ── */

export function Journey({ trip, all }: { trip: Trip; all?: boolean }) {
  const r = trip.route
  if (!r) return <Text type="secondary">No Linked Route</Text>
  const pts = all ? r.points : [r.points[0], r.points[r.points.length - 1]]
  const between = r.points.length - 2
  return (
    <ol className="o-journey">
      {pts.map((p, i) => (
        <li key={i} className={i === 0 ? 'a' : i === pts.length - 1 ? 'b' : 'm'}>
          <span className="o-j-time o-num">{pointTime(trip.startTime, p)}</span>
          <span className="o-j-dot" aria-hidden />
          <span className="o-j-t">
            <Tooltip title={p.description} placement="topLeft"><b className="o-ell">{place(p).name}</b></Tooltip>
            <span className="o-meta o-ell">{[place(p).kind, p.pax !== undefined && `${p.pax} pax`, p.waitMinutes && `Wait time: ${p.waitMinutes} min`].filter(Boolean).join(' · ')}</span>
          </span>
          {!all && i === 0 && between > 0 && <span className="o-j-via">{between} stop{between > 1 ? 's' : ''} between</span>}
        </li>
      ))}
    </ol>
  )
}

/* ── Sections and shells ── */

export const Sec = ({ title, extra, children, className }: { title?: string; extra?: ReactNode; children: ReactNode; className?: string }) => (
  <section className={`o-sec${className ? ` ${className}` : ''}`}>
    {(title || extra) && <div className="o-sec-h">{title && <h2>{title}</h2>}{extra}</div>}
    {children}
  </section>
)

export const UpdatedLine = ({ trip }: { trip: Trip }) => (
  <p className="o-updated">Updated {agoLabel(trip.updated.on).toLowerCase()} by {trip.updated.by}</p>
)

export function Additional({ trip, onNavigate }: { trip: Trip; onNavigate?: (p: AppPage) => void }) {
  const at = (iso: string) => <><span className="o-num">{dayjs(iso).format('DD MMM YYYY, h:mma')}</span><span className="o-meta-inline"> · {agoLabel(iso).toLowerCase()}</span></>
  return (
    <Sec title="Additional Information" extra={<Button icon={<HistoryOutlined />} onClick={() => onNavigate?.({ type: 'trip-history', tripId: trip.id })}>View Change History</Button>}>
      <Facts page cols={4} items={[['Created By', trip.created.by], ['Created On', at(trip.created.on)], ['Last Updated By', trip.updated.by], ['Last Updated On', at(trip.updated.on)]]} />
    </Sec>
  )
}

/** The page-only depth every set shares, in the same order. */
export const PageSchedule = ({ trip, onFix }: { trip: Trip; onFix: () => void }) => <div className="o-schedule"><ScheduleSection trip={trip} page onFix={onFix} /></div>
export const PageRoute = ({ trip }: { trip: Trip }) => <Sec title="Route Details"><div className="o-stops"><RouteStops trip={trip} /></div></Sec>
export const PageEdits = ({ trip }: { trip: Trip }) => <Sec title="Future Edits"><FutureEdits trip={trip} /></Sec>

export interface Ctx { trip: Trip; page?: boolean; onFix: () => void; onNavigate?: (p: AppPage) => void; onDetails?: () => void }

/** Header: eyebrow (route code or customer), title, tags, actions, an optional line under it. */
function Head({ trip, page, bar, actions, sub }: { trip: Trip; page?: boolean; bar?: ReactNode; actions: ReactNode; sub?: ReactNode }) {
  return (
    <header className="o-head">
      {bar}
      <div className="o-title">
        <div className="o-name">
          <span className="o-eyebrow">Customer Code: {trip.customerCode ?? '-'}</span>
          <div className="o-h1"><h1>{tripTitle(trip)}</h1><TripTag status={tripStatus(trip)} />{trip.needsReview && <Tag color="warning" style={{ margin: 0 }}>To Review</Tag>}</div>
        </div>
        {actions}
      </div>
      {sub && <div className="o-head-sub">{sub}</div>}
    </header>
  )
}

export interface SetDef { key: string; Sub?: (c: Ctx) => ReactNode; Body: (c: Ctx) => ReactNode }
const fix = (trip: Trip, nav?: (p: AppPage) => void) => () => nav?.({ type: 'trip-edit', tripId: trip.id })

export function makeDrawer(def: SetDef) {
  return function Drawer(props: DrawerBodyProps) {
    const refresh = useRefresh()
    const { trip } = props
    const c: Ctx = { trip, onFix: fix(trip, props.onNavigate), onNavigate: props.onNavigate, onDetails: props.onDetails }
    return (
      <div className={`o o-drawer o-${def.key}`}>
        <Head trip={trip} bar={props.bar} actions={<DrawerActions props={props} refresh={refresh} reviewButton />} sub={def.Sub?.(c)} />
        <div className="o-body">{def.Body(c)}</div>
      </div>
    )
  }
}

export function makePage(def: SetDef) {
  return function Page({ trip, onNavigate, onChanged }: PageProps) {
    const refresh = useRefresh()
    const props: DrawerBodyProps = { trip, bar: null, actions: null, onDetails: () => {}, onNavigate, onChanged, onDeleted: () => onNavigate({ type: 'trips' }) }
    const c: Ctx = { trip, page: true, onFix: fix(trip, onNavigate), onNavigate }
    return (
      <div className={`o o-page o-${def.key}`}>
        <Head trip={trip} page actions={<DrawerActions props={props} refresh={refresh} reviewButton />} sub={def.Sub?.(c)} />
        <div className="o-body">{def.Body(c)}</div>
      </div>
    )
  }
}

export { OPEN }
