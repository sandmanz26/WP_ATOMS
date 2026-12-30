import { useContext, useState } from 'react'
// Design sets O6–O10 (22 Dec 2026, TRIPS_KNOWLEDGE "Design sets O1–O10 — brief (O6–O10)").
// Shared atoms for the five sets: what the drawer says about a trip (derived once),
// the header, the crew list, the problem lines and the page-only depth. Every set
// composes these differently; labels stay Figma's word for word.
// Reading rules: values 14 px rgba(0,0,0,.88); labels/meta 12–13 px rgba(0,0,0,.65)
// (#595959, 7:1 on white, AA); never #8c8c8c for text that must be read.

import { Act } from '../../detailmix/blocks'
import type { ReactNode } from 'react'
import { Button, Avatar, Descriptions, Tag, Tooltip, Typography } from 'antd'
import { ExclamationCircleFilled, UserOutlined, WarningFilled } from '@ant-design/icons'
import dayjs from 'dayjs'
import type { AppPage } from '@/App'
import { everyLabel } from '../pattern'
import {
  OPEN, PUBLIC_HOLIDAYS, agoLabel, fmtDate, fmtEnd, fmtTime, listedDrivers, nextFutureEdit, periodOf, pointTime, tripStatus, tripTitle,
  type DriverAssignment, type Schedule, type Trip,
} from '../tripsData'
import { ScheduleBlock, TripTag } from '../TripParts'
import { away, daysText, duration, mainSchedule, nextRun, place } from '../view'
import { clashesOf, editText, gapsOf, sortedSchedules } from '../drawerux/parts'
import { RouteStops } from '../drawerux2/kit'
import { FutureEdits } from '../figmaclean/F1-parts'
import { allFacts } from '../drawerux3/compact'
import type { DrawerBodyProps } from '../figmaclean/F1'
import { FaceLook, faceIn } from './face'
import './sets2.css'

void PUBLIC_HOLIDAYS
const { Paragraph, Text } = Typography

/* ── Derived once per trip ── */

export interface Problem { key: string; label: string; text: string; tone: 'error' | 'warning' }
/** Figma wording: "Schedule Clashed", "No Driver Assigned", "To Review", "Removed from system". */
export function problemsOf(t: Trip): Problem[] {
  const out: Problem[] = []
  clashesOf(t).forEach((c, i) => out.push({ key: `c${i}`, label: 'Schedule Clashed', text: c.text, tone: 'error' }))
  gapsOf(t).forEach((g, i) => out.push({ key: `g${i}`, label: 'No Driver Assigned', text: g.slots.length ? `${daysText(g.schedule, g.slots)} · ${fmtDate(g.schedule.start)} – ${fmtEnd(g.schedule.end)}` : `No driver on any day · ${fmtDate(g.schedule.start)} – ${fmtEnd(g.schedule.end)}`, tone: 'warning' }))
  if (t.route?.status === 'Removed') out.push({ key: 'r', label: 'Removed from system', text: `Route ${t.route.code} was removed`, tone: 'error' })
  return out
}

export const window_ = (t: Trip) => `${fmtTime(t.startTime)} – ${fmtTime(t.endTime)}`
export const dates = (t: Trip) => (t.end === OPEN ? `From ${fmtDate(t.start)}` : `${fmtDate(t.start)} – ${fmtDate(t.end)}`)
export function repeatText(t: Trip) {
  const s = mainSchedule(t)
  if (!s) return 'No schedule'
  return s.pattern.unit === 'week' ? `${everyLabel(s.pattern)} · ${daysText(s, s.pattern.slots)}` : everyLabel(s.pattern)
}
export const uniqBy = (list: DriverAssignment[]) => { const seen = new Set<string>(); return list.filter((d) => !seen.has(d.name) && seen.add(d.name)) }
export const crewOf = (t: Trip) => { const s = mainSchedule(t); return s ? uniqBy(s.drivers) : uniqBy(listedDrivers(t)) }
export const first = (t: Trip) => t.route?.points[0]
export const last = (t: Trip) => t.route?.points[t.route.points.length - 1]
export const runText = (t: Trip) => { const r = nextRun(t); return r ? `${r.date.format('ddd, DD MMM')} · ${away(r.date)}` : 'No coming run' }
export const nextEdit = (t: Trip) => { const e = nextFutureEdit(t); return e && { date: fmtDate(e.effectiveOn), when: away(dayjs(e.effectiveOn)), what: editText(t) } }

/* ── Atoms ── */

const PALETTE = ['#1677ff', '#08979c', '#722ed1', '#d4380d', '#389e0d', '#c41d7f', '#ad6800']
export const hue = (name: string) => PALETTE[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % PALETTE.length]
export const initials = (name: string) => name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
/** Light step and text step of each color above, for the soft looks. */
const SOFT: Record<string, [string, string]> = { '#1677ff': ['#bae0ff', '#003eb3'], '#08979c': ['#b5f5ec', '#006d75'], '#722ed1': ['#efdbff', '#531dab'], '#d4380d': ['#ffd8bf', '#ad2102'], '#389e0d': ['#d9f7be', '#237804'], '#c41d7f': ['#ffd6e7', '#9e1068'], '#ad6800': ['#fff1b8', '#874d00'] }
/** `head`: in the head of a schedule. `must`: nothing else tells who it is, so it never goes. */
export function Ava({ name, size = 28, mono, head, must }: { name: string; size?: number; mono?: boolean; head?: boolean; must?: boolean }) {
  const chosen = faceIn(useContext(FaceLook), head)
  const look = mono ? 'grey' : must && ['icon', 'dot', 'none'].includes(chosen) ? 'color' : chosen
  if (look === 'none') return <span className="no-ava" aria-hidden />
  if (look === 'dot') return <span className="dot-ava" style={{ height: size }} aria-hidden><i style={{ background: hue(name) }} /></span>
  const [bg, ink] = look === 'soft' || look === 'tile' ? SOFT[hue(name)] : look === 'blue' ? ['#bae0ff', '#003eb3'] : look === 'line' ? ['#fff', '#434343'] : look === 'grey' || look === 'icon' ? ['#f0f0f0', '#262626'] : [hue(name), '#fff']
  const square = look === 'square' || look === 'tile'
  return <Avatar size={size} className={look === 'line' ? 'line-ava' : undefined} icon={look === 'icon' ? <UserOutlined /> : undefined} style={{ background: bg, color: ink, fontSize: Math.round(size * (look === 'icon' ? 0.5 : 0.4)), flex: 'none', fontWeight: 600, ...(square && { borderRadius: size > 24 ? 8 : 6 }), ...(look === 'line' && { border: '1px solid #bfbfbf', boxSizing: 'border-box' }) }}>{look === 'icon' ? null : initials(name)}</Avatar>
}

/** Who drives: one line per driver, avatar + name, plate and days muted. */
export function CrewList({ trip, mono, days = true }: { trip: Trip; mono?: boolean; days?: boolean }) {
  const s = mainSchedule(trip)
  const list = crewOf(trip)
  if (!list.length) return <span className="o2-warn"><WarningFilled /> No Driver Assigned</span>
  return (
    <ul className="o2-crew">
      {list.map((d) => (
        <li key={d.id}>
          <Ava name={d.name} mono={mono} />
          <span className="o2-crew-txt">
            <span className="o2-v">{d.name}</span>
            <span className="o2-meta">{d.vehicle}{days && s && s.pattern.unit === 'week' ? ` · ${daysText(s, s.drivers.filter((x) => x.name === d.name).flatMap((x) => x.slots))}` : ''}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

/** Problems: icon + label + what, the fix as a link. No tinted box, no coloured border. */
export function ProblemLines({ trip, onFix, max = 3 }: { trip: Trip; onFix?: () => void; max?: number }) {
  const list = problemsOf(trip)
  if (!list.length) return null
  return (
    <ul className="o2-problems" aria-label="Problems">
      {list.slice(0, max).map((p) => (
        <li key={p.key}>
          {p.tone === 'error' ? <ExclamationCircleFilled className="o2-ic err" /> : <WarningFilled className="o2-ic warn" />}
          <span><b>{p.label}</b> <span className="o2-meta">{p.text}</span></span>
          {onFix && p.key !== 'r' && <Act onClick={onFix}>{p.label === 'No Driver Assigned' ? 'Assign Driver' : 'Manage Driver'}</Act>}
        </li>
      ))}
      {list.length > max && <li className="o2-meta">+{list.length - max} more on the details page</li>}
    </ul>
  )
}

/** Label over value; value 14 px. */
export const KV = ({ label, children, wide }: { label: string; children: ReactNode; wide?: boolean }) => (
  <div className={`o2-kv${wide ? ' wide' : ''}`}><dt>{label}</dt><dd>{children}</dd></div>
)
export const Clamp = ({ text, rows = 2 }: { text?: string; rows?: number }) => (text ? <Paragraph className="o2-clamp" ellipsis={{ rows, tooltip: text }}>{text}</Paragraph> : <span>-</span>)

export const PointLine = ({ trip, which }: { trip: Trip; which: 'first' | 'last' }) => {
  const p = which === 'first' ? first(trip) : last(trip)
  if (!p) return <span>-</span>
  const { kind, name, address } = place(p)
  return (
    <Tooltip title={p.description} mouseEnterDelay={0.3}>
      <span className="o2-point"><span className="o2-v">{name}</span><span className="o2-meta">{kind ? `${kind} · ` : ''}{address}</span></span>
    </Tooltip>
  )
}

/** One muted line in place of Additional Information (the four fields live on the page). */
export const UpdatedLine = ({ trip }: { trip: Trip }) => (
  <Text className="o2-updated">Updated {agoLabel(trip.updated.on).toLowerCase()} by {trip.updated.by}</Text>
)

/* ── Header shared by drawer and page ── */

export function Head({ trip, bar, actions, page, kicker, children, className = '' }: { trip: Trip; bar?: ReactNode; actions: ReactNode; page?: boolean; kicker?: ReactNode; children?: ReactNode; className?: string }) {
  return (
    <header className={`o2-head${page ? ' page' : ''} ${className}`}>
      {bar}
      <div className="o2-title">
        <div className="o2-name">
          {kicker && <span className="o2-kicker">{kicker}</span>}
          <div className="o2-h1"><h1>{tripTitle(trip)}</h1><TripTag status={tripStatus(trip)} />{trip.needsReview && <Tag color="warning" style={{ margin: 0 }}>To Review</Tag>}</div>
        </div>
        {actions}
      </div>
      {children}
    </header>
  )
}

/* ── Page-only depth, same in all five sets ── */

export const Sec = ({ title, extra, children, className = '' }: { title: string; extra?: ReactNode; children: ReactNode; className?: string }) => (
  <section className={`o2-sec ${className}`}><div className="o2-sec-head"><h2>{title}</h2>{extra}</div>{children}</section>
)

/** Every Trips Detail field, Figma labels, "-" when empty. */
export function AllFacts({ trip, skip = [], cols = 3 }: { trip: Trip; skip?: string[]; cols?: number }) {
  return (
    <Descriptions className="o2-desc" layout="vertical" size="small" colon={false} column={cols}
      items={allFacts(trip).filter(([l]) => !skip.includes(l)).map(([label, v]) => ({ key: label, label, span: ['Instructions to Driver', 'Customer Requests'].includes(label) ? 'filled' : 1, children: v === undefined || v === null || v === '' ? '-' : v }))} />
  )
}

export function Periods({ trip }: { trip: Trip }) {
  return <div className="o2-periods">{sortedSchedules(trip).map((s: Schedule) => <div key={s.id}><ScheduleBlock schedule={s} look="page" startOpen={periodOf(s) !== 'Passed'} /></div>)}</div>
}

export function Blackouts({ trip }: { trip: Trip }) {
  if (!trip.blackouts.length) return <span className="o2-meta">No Blackout Days</span>
  return <div className="o2-tags">{trip.blackouts.map((b) => <Tag key={b.start} style={{ margin: 0 }}>{fmtDate(b.start)}{b.end !== b.start ? ` – ${fmtDate(b.end)}` : ''}</Tag>)}</div>
}

export function Additional({ trip, onNavigate }: { trip: Trip; onNavigate?: (p: AppPage) => void }) {
  const stamp = (r: Trip['created']) => <>{dayjs(r.on).format('DD MMM YYYY, h:mma')} <span className="o2-meta">· {agoLabel(r.on).toLowerCase()}</span></>
  return (
    <Sec title="Additional Information" extra={<Act onClick={() => onNavigate?.({ type: 'trip-history', tripId: trip.id })}>View Change History</Act>}>
      <Descriptions className="o2-desc" layout="vertical" size="small" colon={false} column={4} items={[
        { key: 'cb', label: 'Created By', children: trip.created.by }, { key: 'co', label: 'Created On', children: stamp(trip.created) },
        { key: 'ub', label: 'Last Updated By', children: trip.updated.by }, { key: 'uo', label: 'Last Updated On', children: stamp(trip.updated) },
      ]} />
    </Sec>
  )
}

export const RouteDetails = ({ trip }: { trip: Trip }) => <Sec title="Route Details"><RouteStops trip={trip} /></Sec>
export const FutureEditsSec = ({ trip }: { trip: Trip }) => <Sec title="Future Edits"><FutureEdits trip={trip} /></Sec>

/** Stops as a vertical rail: time, name, pax. `compact` shows first, "+N stops", last. */
/** `max`: on a longer route the stops between wait behind a button; the last stop always shows. */
export function StopRail({ trip, compact, max }: { trip: Trip; compact?: boolean; max?: number }) {
  const [open, setOpen] = useState(false)
  const r = trip.route
  if (!r) return <span className="o2-meta">No Linked Route</span>
  const pts = r.points
  const cut = !!max && !open && pts.length > max + 1
  const shown = compact && pts.length > 2 ? [pts[0], null, pts[pts.length - 1]] : cut ? [...pts.slice(0, max - 1), null, pts[pts.length - 1]] : pts
  return (
    <ol className="o2-rail">
      {shown.map((p, i) => p ? (
        <li key={i} className={i === 0 ? 'start' : i === shown.length - 1 ? 'end' : ''}>
          <span className="o2-rail-t">{pointTime(trip.startTime, p)}</span>
          <span className="o2-rail-dot" aria-hidden />
          <Tooltip title={p.description} mouseEnterDelay={0.3}><span className="o2-rail-p"><span className="o2-v">{place(p).name}</span><span className="o2-meta">{[place(p).kind, p.pax !== undefined && `${p.pax} pax`, p.waitMinutes && `wait ${p.waitMinutes} min`].filter(Boolean).join(' · ')}</span></span></Tooltip>
        </li>
      ) : (
        <li key="mid" className="mid"><span className="o2-rail-t" /><span className="o2-rail-dot hollow" aria-hidden />{cut ? <Button type="link" size="small" style={{ padding: 0, justifySelf: 'start' }} onClick={() => setOpen(true)}>Show {pts.length - max} more stops</Button> : <span className="o2-meta">{pts.length - 2} more stop{pts.length - 2 === 1 ? '' : 's'} · {duration(trip)}</span>}</li>
      ))}
    </ol>
  )
}

export const fix = (trip: Trip, nav?: (p: AppPage) => void) => () => nav?.({ type: 'trip-edit', tripId: trip.id })
export type { DrawerBodyProps }
