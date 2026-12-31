// Drawer + page v3, E1–E4 (22 Dec 2026, TRIPS_KNOWLEDGE "Drawer + page v3 E1–E4").
// Same five-slot template as D1–D4 (../drawerux2/kit), with visual devices that carry
// real data: a story header with summary chips, a week strip, a route line, a period
// timeline and stat tiles. Field labels stay Figma's (14343:177242), word for word;
// chips and visuals are derived and added on top, never instead of a field.

import { Act } from '../../detailmix/blocks'
import type { ReactNode } from 'react'
import { Tag, Tooltip } from 'antd'
import {
  CalendarOutlined, ClockCircleOutlined, ExclamationCircleFilled, EnvironmentOutlined, SyncOutlined, TeamOutlined, WarningFilled,
} from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import { sampleNow } from '../../../sampleDay'
import type { AppPage } from '@/App'
import { ALL, everyLabel, slotOn } from '../pattern'
import {
  OPEN, fmtDate, fmtEnd, fmtTime, nextFutureEdit, periodOf, planFor, pointTime, tripStatus, tripTitle, within,
  type DriverAssignment, type Trip,
} from '../tripsData'
import { PreviewButton, TripTag } from '../TripParts'
import { away, duration, driversOn, mainSchedule, nextRun, place } from '../view'
import type { DrawerBodyProps } from '../figmaclean/F1'
import type { PageProps } from '../designs'
import { FutureEdits } from '../figmaclean/F1-parts'
import { DrawerActions, RouteSummary, clashesOf, editOf, gapsOf, useRefresh } from '../drawerux/parts'
import {
  Grid, Problems, RouteStops, ScheduleFull, ScheduleSummary, Section, additionalFields, keyFacts, recordFields, type Layout,
} from '../drawerux2/kit'
import { ScheduleSection } from './ScheduleSection'
import { CompactGrid, UpdatedLine, capEditInChip, compactFacts } from './compact'
import '../drawerux2/drawerux2.css'
import './drawerux3.css'

/* ── Derived facts ── */

/** "6:40 – 7:30 AM"; the meridiem is written once when both times share it. */
export function timeWindow(t: Trip) {
  const a = fmtTime(t.startTime), b = fmtTime(t.endTime)
  return a.slice(-2) === b.slice(-2) ? `${a.slice(0, -3)} – ${b}` : `${a} – ${b}`
}

/** Drivers of the schedule a short view shows, once each. */
export function crew(t: Trip): DriverAssignment[] {
  const s = mainSchedule(t)
  const seen = new Set<string>()
  return (s?.drivers ?? []).filter((d) => !seen.has(d.name) && seen.add(d.name))
}

const PALETTE = ['#1677ff', '#13a8a8', '#722ed1', '#d4380d', '#389e0d', '#c41d7f', '#d48806']
const hue = (name: string) => PALETTE[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % PALETTE.length]
const initials = (name: string) => name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()

export const Avatar = ({ name, size = 22, ring }: { name: string; size?: number; ring?: boolean }) => (
  <Tooltip title={name}><span className={`ex-ava${ring ? ' ring' : ''}`} style={{ width: size, height: size, background: hue(name), fontSize: size * 0.42 }}>{initials(name)}</span></Tooltip>
)
export const Avatars = ({ list, size }: { list: { name: string }[]; size?: number }) => (
  <span className="ex-avas">{list.slice(0, 4).map((d) => <Avatar key={d.name} name={d.name} size={size} />)}{list.length > 4 && <span className="ex-ava more" style={{ width: size ?? 22, height: size ?? 22 }}>+{list.length - 4}</span>}</span>
)

/* ── Header: story line + summary chips ── */

type Tone = 'blue' | 'grey' | 'red' | 'orange'
export const Chip = ({ icon, children, tone = 'grey', title }: { icon?: ReactNode; children: ReactNode; tone?: Tone; title?: string }) => (
  <span className={`ex-chip ${tone}`} title={title}>{icon}{children}</span>
)

/** The chips: time window, pax, booking type, repeat, drivers, and problems when there are any. */
export function SummaryChips({ trip, show = ['time', 'pax', 'booking', 'repeat', 'drivers', 'issues'] }: { trip: Trip; show?: string[] }) {
  const s = mainSchedule(trip)
  const people = crew(trip)
  const clashes = clashesOf(trip).length
  const gaps = gapsOf(trip).length
  const cap = editOf(trip, 'capacity')
  return (
    <div className="ex-chips">
      {show.includes('time') && <Chip tone="blue" icon={<ClockCircleOutlined />} title="Start Time – End Time">{timeWindow(trip)}<i>{duration(trip)}</i></Chip>}
      {show.includes('pax') && <Chip icon={<TeamOutlined />} title="Capacity">{trip.capacity} pax{cap && <i>→ {cap.to} from {cap.on.slice(0, 6)}</i>}</Chip>}
      {show.includes('booking') && trip.bookingType && <Chip icon={<CalendarOutlined />} title="Booking Type">{trip.bookingType}</Chip>}
      {show.includes('repeat') && s && <Chip icon={<SyncOutlined />} title="Repeat">{everyLabel(s.pattern)}</Chip>}
      {show.includes('drivers') && (people.length ? <Chip title="Drivers"><Avatars list={people} size={18} />{people.length} driver{people.length > 1 ? 's' : ''}</Chip> : <Chip tone="orange" icon={<WarningFilled />}>No driver</Chip>)}
      {show.includes('issues') && clashes > 0 && <Chip tone="red" icon={<ExclamationCircleFilled />}>{clashes} Schedule Clashed</Chip>}
      {show.includes('issues') && gaps > 0 && <Chip tone="orange" icon={<WarningFilled />}>{gaps} No Driver Assigned</Chip>}
    </div>
  )
}

/** Drawer head: bar, route code over the customer name, tags, actions, chips. */
export function StoryHeader({ trip, bar, actions, page, chips }: { trip: Trip; bar?: ReactNode; actions: ReactNode; page?: boolean; chips?: ReactNode }) {
  return (
    <header className={`ex-head${page ? ' page' : ''}`}>
      {bar}
      <div className="ex-title">
        <div className="ex-name">
          <span className="ex-eyebrow">Customer Code: {trip.customerCode ?? '-'}</span>
          <div className="ex-h1"><h1>{tripTitle(trip)}</h1><TripTag status={tripStatus(trip)} />{trip.needsReview && <Tag color="warning" style={{ margin: 0 }}>To Review</Tag>}</div>
        </div>
        {actions}
      </div>
      {chips ?? <SummaryChips trip={trip} />}
    </header>
  )
}

/* ── Week strip: Mon–Sun, who drives, gaps, clashes, blackouts ── */

type DayState = 'out' | 'off' | 'blackout' | 'gap' | 'clash' | 'ok'
export function dayState(trip: Trip, d: Dayjs): { state: DayState; drivers: DriverAssignment[]; holiday?: string } {
  if (!within(trip, d)) return { state: 'out', drivers: [] }
  const plan = planFor(trip, d)
  if (plan.blackout) return { state: 'blackout', drivers: [], holiday: plan.holiday }
  if (!plan.active) return { state: 'off', drivers: [], holiday: plan.holiday }
  const s = trip.schedules.find((x) => within(x, d))!
  const slot = slotOn(s.pattern, dayjs(s.start), d)
  const drivers = (slot && slot !== ALL ? driversOn(s, slot) : s.drivers).filter((a) => within(a, d))
  if (!drivers.length) return { state: 'gap', drivers, holiday: plan.holiday }
  return { state: drivers.length > 1 ? 'clash' : 'ok', drivers, holiday: plan.holiday }
}

/** The week to show: this week, or the first week of a trip that has not started, or its last week when over. */
function anchorWeek(trip: Trip) {
  const today = sampleNow().startOf('day')
  const run = nextRun(trip)?.date.startOf('day')
  const base = today.isBefore(dayjs(trip.start)) ? run ?? dayjs(trip.start) : trip.end !== OPEN && today.isAfter(dayjs(trip.end)) ? dayjs(trip.end) : today
  return base.subtract((base.day() + 6) % 7, 'day').startOf('day')
}

export function WeekStrip({ trip, weeks = 1, compact }: { trip: Trip; weeks?: number; compact?: boolean }) {
  const start = anchorWeek(trip)
  const today = sampleNow().startOf('day')
  const dates = Array.from({ length: 7 * weeks }, (_, i) => start.add(i, 'day'))
  return (
    <div className={`ex-week${compact ? ' compact' : ''}`} style={{ gridTemplateColumns: `repeat(7, minmax(0, 1fr))` }}>
      {dates.map((d) => {
        const { state, drivers, holiday } = dayState(trip, d)
        const isToday = d.isSame(today, 'day')
        const label = state === 'ok' || state === 'clash' ? drivers.map((x) => x.name).join(' + ') : state === 'gap' ? 'No Driver Assigned' : state === 'blackout' ? 'Blackout Day' : state === 'off' ? 'No trip' : 'Outside trip dates'
        return (
          <Tooltip key={d.format('YYYY-MM-DD')} title={`${d.format('ddd, DD MMM')} · ${label}${holiday ? ` · ${holiday}` : ''}`}>
            <div className={`ex-day ${state}${isToday ? ' today' : ''}`}>
              <span className="ex-day-name">{isToday ? 'Today' : d.format('ddd')} <b>{d.format('D')}</b></span>
              <span className="ex-day-body">
                {state === 'ok' && <><Avatar name={drivers[0].name} size={22} />{!compact && <em>{drivers[0].name.split(' ')[0]}</em>}</>}
                {state === 'clash' && <><span className="ex-avas">{drivers.slice(0, 2).map((x) => <Avatar key={x.id} name={x.name} size={22} ring />)}</span></>}
                {state === 'gap' && <><WarningFilled />{!compact && <em>No driver</em>}</>}
                {state === 'blackout' && <em>Blackout</em>}
                {(state === 'off' || state === 'out') && <em className="dash">{state === 'off' && holiday ? 'Holiday' : '–'}</em>}
              </span>
            </div>
          </Tooltip>
        )
      })}
    </div>
  )
}
export const weekTitle = (trip: Trip) => {
  const w = anchorWeek(trip)
  return w.isSame(sampleNow().startOf('day').subtract((sampleNow().day() + 6) % 7, 'day'), 'day') ? 'This week' : `Week of ${w.format('DD MMM')}`
}

/* ── Route line: first → last stop with stop dots, times and pax ── */

export function RouteLine({ trip, large }: { trip: Trip; large?: boolean }) {
  const r = trip.route
  if (!r) return <span className="dz-muted">No Linked Route</span>
  return (
    <div className={`ex-route${large ? ' large' : ''}`} style={{ gridTemplateColumns: `repeat(${r.points.length}, minmax(0, 1fr))` }}>
      {r.points.map((p, i) => {
        const pl = place(p)
        const edge = i === 0 ? 'first' : i === r.points.length - 1 ? 'last' : ''
        return (
          <div key={i} className={`ex-stop ${edge}`}>
            <span className="ex-stop-dot" />
            <b>{pointTime(trip.startTime, p)}</b>
            <Tooltip title={p.description}><span className="ex-stop-name">{pl.name}</span></Tooltip>
            <span className="ex-stop-meta">{pl.kind}{p.pax ? ` · ${p.pax} pax` : ''}{large && p.waitMinutes ? ` · Wait time: ${p.waitMinutes} min` : ''}</span>
          </div>
        )
      })}
    </div>
  )
}

/* ── Period timeline: every schedule on the trip's dates, today, blackouts, next future edit ── */

export function PeriodBar({ trip }: { trip: Trip }) {
  const today = sampleNow().startOf('day')
  const from = dayjs(trip.start)
  const lastSched = trip.schedules.reduce((m, s) => (s.end > m ? s.end : m), trip.start)
  const to = trip.end === OPEN ? dayjs(lastSched === OPEN ? today.add(180, 'day') : lastSched).add(30, 'day') : dayjs(trip.end)
  const span = Math.max(1, to.diff(from, 'day'))
  const pos = (iso: string | Dayjs) => `${Math.max(0, Math.min(100, (dayjs(iso).diff(from, 'day') / span) * 100))}%`
  const edit = nextFutureEdit(trip)
  return (
    <div className="ex-tl">
      <div className="ex-tl-track">
        {[...trip.schedules].sort((a, b) => a.start.localeCompare(b.start)).map((s) => {
          const left = pos(s.start)
          const width = `calc(${pos(s.end === OPEN ? to : s.end)} - ${left})`
          const bad = gapsOf(trip).some((g) => g.schedule === s) || clashesOf(trip).some((c) => c.schedule === s)
          return (
            <Tooltip key={s.id} title={`${fmtDate(s.start)} - ${fmtEnd(s.end)} · ${everyLabel(s.pattern)}`}>
              <span className={`ex-tl-seg ${periodOf(s).toLowerCase()}${bad ? ' bad' : ''}`} style={{ left, width }}><span>{everyLabel(s.pattern)}</span></span>
            </Tooltip>
          )
        })}
        {trip.blackouts.map((b) => <Tooltip key={b.start} title={`Blackout Days ${fmtDate(b.start)} - ${fmtDate(b.end)}`}><span className="ex-tl-bo" style={{ left: pos(b.start) }} /></Tooltip>)}
        {within(trip, today) && <span className="ex-tl-today" style={{ left: pos(today) }}><b>Today</b></span>}
        {edit && <Tooltip title={`Next Future Edit · ${fmtDate(edit.effectiveOn)}`}><span className="ex-tl-edit" style={{ left: pos(edit.effectiveOn) }} /></Tooltip>}
      </div>
      <div className="ex-tl-ends"><span>{fmtDate(trip.start)}</span><span>{fmtEnd(trip.end)}</span></div>
    </div>
  )
}

/* ── Stat tiles (E4) ── */

export function StatTiles({ trip }: { trip: Trip }) {
  const people = crew(trip)
  const gaps = gapsOf(trip).length
  const run = nextRun(trip)
  const cap = editOf(trip, 'capacity')
  return (
    <div className="ex-tiles">
      <div className="ex-tile"><span>Start Time – End Time</span><b>{timeWindow(trip)}</b><small>{duration(trip)}</small></div>
      <div className="ex-tile"><span>Capacity</span><b>{trip.capacity} <em>pax</em></b><small className={cap ? 'next' : ''}>{cap ? `${cap.to} pax from ${cap.on}` : trip.route ? `${trip.route.points.length} stops` : 'No Linked Route'}</small></div>
      <div className="ex-tile"><span>Drivers</span><b>{people.length ? <Avatars list={people} size={24} /> : '0'}</b><small className={gaps ? 'warn' : ''}>{gaps ? 'Days without driver' : `${people.length} on current schedule`}</small></div>
      <div className="ex-tile"><span>Next run</span><b>{run ? away(run.date) : '-'}</b><small>{run ? run.date.format('ddd, DD MMM') : 'No Active Day'}</small></div>
    </div>
  )
}

/* ── Shared bodies ── */

export type Concept = 'e1' | 'e2' | 'e3' | 'e4'
const edit = (trip: Trip, nav?: (p: AppPage) => void) => () => nav?.({ type: 'trip-edit', tripId: trip.id })
const L = (problems: Layout['problems']): Layout => ({ cls: 'd1', order: 'facts', empties: 'dash', problems })

/** Trips Detail. Page: every field. Drawer (compact, 22 Dec): minus facts shown in the title, chips, tiles or visuals, minus empty fields, long text clamped. */
function TripsDetail({ trip, skip = [], page }: { trip: Trip; skip?: string[]; page?: boolean }) {
  if (!page) return <Section title="Trips Detail"><CompactGrid items={compactFacts(trip, [...skip, ...capEditInChip(trip)])} /></Section>
  return (
    <Section title="Trips Detail">
      <Grid items={keyFacts(trip)} />
      <div className="dz-rule" />
      <Grid items={recordFields(trip)} />
    </Section>
  )
}

/** Drawer only: facts already on screen elsewhere (title = Customer Code; chips/tiles/visuals per concept). */
const drawerSkip: Record<Concept, string[]> = {
  e1: ['Customer Code', 'Start Time', 'End Time', 'Capacity', 'Booking Type'],
  e2: ['Customer Code', 'Start Time', 'End Time', 'Capacity', 'Booking Type', 'Linked Route'],
  e3: ['Customer Code', 'Start Time', 'End Time', 'Capacity', 'Booking Type', 'Start Date', 'End Date'],
  e4: ['Customer Code', 'Start Time', 'End Time', 'Capacity', 'Booking Type'],
}

function Sections({ trip, concept, page, onFix, onDetails, onNavigate }: { trip: Trip; concept: Concept; page?: boolean; onFix: () => void; onDetails: () => void; onNavigate?: (p: AppPage) => void }) {
  const schedule = (opts: { issues?: boolean; later?: boolean; lead?: ReactNode } = {}) => (
    <ScheduleSection trip={trip} page={page} onFix={onFix} onDetails={onDetails} extra={page && <PreviewButton plan={trip} range={trip} />} {...opts} />
  )
  const additional = !page ? <UpdatedLine trip={trip} /> : (
    <Section title="Additional Information" className="dz-ref" extra={page && <Act className="ex-link" onClick={() => onNavigate?.({ type: 'trip-history', tripId: trip.id })}>View Change History</Act>}>
      <Grid items={additionalFields(trip)} />
    </Section>
  )
  const route = page && <Section title="Route Details"><RouteStops trip={trip} /></Section>
  const future = page && <Section title="Future Edits"><FutureEdits trip={trip} /></Section>
  if (concept === 'e1') return <>{schedule({ later: !!page })}<TripsDetail trip={trip} page={page} skip={drawerSkip[concept]} />{route}{future}{additional}</>
  if (concept === 'e2') {
    const r = trip.route
    return (
      <>
        <Section title="Linked Route" className="ex-sec-route" extra={r && <span className="ex-route-meta"><RouteSummary trip={trip} oneLine /> · {r.type} · {r.points.length} stops · {duration(trip)}{r.status !== 'Approved' && <Tag color={r.status === 'Removed' ? 'error' : 'default'} style={{ margin: '0 0 0 8px' }}>{r.status}</Tag>}</span>}>
          <RouteLine trip={trip} large={page} />
        </Section>
        <TripsDetail trip={trip} page={page} skip={drawerSkip.e2} />
        {schedule({ later: !!page })}{route}{future}{additional}
      </>
    )
  }
  if (concept === 'e3') {
    return (
      <>
        {schedule({ later: !!page, lead: <div className="ex-tl-wrap"><PeriodBar trip={trip} /><span className="ex-legend"><i className="current" />Current<i className="upcoming" />Upcoming<i className="passed" />Passed<i className="bo" />Blackout Days<i className="edit" />Next Future Edit</span></div> })}
        <TripsDetail trip={trip} page={page} skip={drawerSkip[concept]} />{route}{future}{additional}
      </>
    )
  }
  return (
    <>
      <StatTiles trip={trip} />
      <Problems trip={trip} onFix={onFix} />
      <TripsDetail trip={trip} page={page} skip={drawerSkip.e4} />
      {schedule({ issues: false, later: !!page })}
      {route}{future}{additional}
    </>
  )
}

/** E1–E3 carry the time and pax big elsewhere or in chips; E4 tiles repeat them, so its chips drop them. */
const chipSet: Record<Concept, string[]> = {
  e1: ['time', 'pax', 'booking', 'drivers', 'issues'],
  e2: ['time', 'pax', 'booking', 'drivers', 'issues'],
  e3: ['time', 'pax', 'booking', 'drivers', 'issues'],
  e4: ['booking'],
}

export function makeDrawer(concept: Concept) {
  return function Drawer(props: DrawerBodyProps) {
    const { trip } = props
    const refresh = useRefresh()
    return (
      <div className={`dz dz-drawer ex ex-${concept}`}>
        <StoryHeader trip={trip} bar={props.bar} actions={<DrawerActions props={props} refresh={refresh} reviewButton />} chips={<SummaryChips trip={trip} show={chipSet[concept]} />} />
        <div className="dz-body"><Sections trip={trip} concept={concept} onFix={edit(trip, props.onNavigate)} onDetails={props.onDetails} onNavigate={props.onNavigate} /></div>
      </div>
    )
  }
}

export function makePage(concept: Concept) {
  return function Page({ trip, onNavigate, onChanged }: PageProps) {
    const refresh = useRefresh()
    const props: DrawerBodyProps = { trip, bar: null, actions: null, onDetails: () => {}, onNavigate, onChanged, onDeleted: () => onNavigate({ type: 'trips' }) }
    return (
      <div className={`dz dz-page ex ex-${concept}`}>
        <StoryHeader trip={trip} page actions={<DrawerActions props={props} refresh={refresh} reviewButton />} chips={<SummaryChips trip={trip} show={chipSet[concept]} />} />
        <div className="dz-body"><Sections trip={trip} concept={concept} page onFix={edit(trip, onNavigate)} onDetails={() => {}} onNavigate={onNavigate} /></div>
      </div>
    )
  }
}

export const EnvironmentIcon = EnvironmentOutlined
