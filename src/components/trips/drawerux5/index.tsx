// Drawer v5 — ATOM deep, A1–A4 (22 Dec 2026, TRIPS_KNOWLEDGE "Drawer v5 ATOM deep").
// User on C7: "saya tidak suka konsep merah border begitu" — so no tinted callout boxes
// with coloured left borders anywhere here. Problems are shown quietly: a Badge status
// in the header, a Badge dot on the day or avatar it belongs to, a Timeline dot colour,
// an icon + text inline. Built from COMPASS atoms only (AntD 5 + theme tokens):
// Descriptions, Avatar / Avatar.Group, Badge, Segmented, Timeline, Statistic, Progress,
// List, Collapse, Tag, Tooltip, Typography. Each drawer has its own page in the same
// style: same header, same order, same labels; the page only adds depth.

import { Act } from '../../detailmix/blocks'
import { useState, type ReactNode } from 'react'
import { Avatar, Badge, Button, Collapse, Descriptions, List, Progress, Segmented, Statistic, Tag, Timeline, Tooltip, Typography } from 'antd'
import type { DescriptionsProps } from 'antd'
import { ArrowRightOutlined, CheckCircleFilled, ExclamationCircleFilled, UserOutlined, WarningFilled } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import { sampleNow } from '../../../sampleDay'
import type { AppPage } from '@/App'
import { WEEKDAYS, describe, everyLabel } from '../pattern'
import { OPEN, agoLabel, fmtDate, fmtEnd, nextFutureEdit, periodOf, type DriverAssignment, type Schedule, type Trip } from '../tripsData'
import { PreviewButton, TripTag } from '../TripParts'
import { away, comingRuns, duration, mainSchedule, nextRun } from '../view'
import type { DrawerBodyProps } from '../figmaclean/F1'
import type { PageProps } from '../designs'
import { FutureEdits } from '../figmaclean/F1-parts'
import { DrawerActions, clashesOf, editText, gapsOf, slotState, sortedSchedules, useRefresh } from '../drawerux/parts'
import { RouteStops, Section } from '../drawerux2/kit'
import { StoryHeader, crew, dayState, timeWindow } from '../drawerux3/kit'
import { allFacts, compactFacts, type Item } from '../drawerux3/compact'
import '../drawerux2/drawerux2.css'
import '../drawerux3/drawerux3.css'
import './drawerux5.css'

type Key = 'a1' | 'a2' | 'a3' | 'a4'
const { Text } = Typography

/* ── Atoms, composed ── */

const PALETTE = ['#1677ff', '#13a8a8', '#722ed1', '#d4380d', '#389e0d', '#c41d7f', '#d48806']
const hue = (name: string) => PALETTE[[...name].reduce((n, c) => n + c.charCodeAt(0), 0) % PALETTE.length]
const initials = (name: string) => name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase()
const uniq = (list: DriverAssignment[]) => { const seen = new Set<string>(); return list.filter((d) => !seen.has(d.name) && seen.add(d.name)) }

const Ava = ({ d, size = 24 }: { d: { name: string }; size?: number }) => (
  <Avatar size={size} style={{ background: hue(d.name), fontSize: size * 0.42, flex: 'none' }}>{initials(d.name)}</Avatar>
)
const NoOne = ({ size = 24 }: { size?: number }) => <Avatar size={size} icon={<UserOutlined />} className="ax-noone" />

/** Drivers as an Avatar.Group; names and plates on hover. */
const Crew = ({ list, size = 24, max = 4 }: { list: DriverAssignment[]; size?: number; max?: number }) => (
  <Avatar.Group size={size} max={{ count: max }}>
    {uniq(list).map((d) => <Tooltip key={d.id} title={`${d.name} · ${d.vehicle} · ${d.owner}`}><span><Ava d={d} size={size} /></span></Tooltip>)}
  </Avatar.Group>
)

/** Problems as quiet Badge statuses (dot + text). Nothing when the trip is fine. */
function ProblemBadges({ trip, ok }: { trip: Trip; ok?: boolean }) {
  const c = clashesOf(trip).length, g = gapsOf(trip).length
  if (!c && !g) return ok ? <Badge status="success" text="All days covered" /> : null
  return (
    <span className="ax-badges">
      {c > 0 && <Badge status="error" text={`${c} Schedule Clashed`} />}
      {g > 0 && <Badge status="warning" text={`${g} No Driver Assigned`} />}
    </span>
  )
}

/** Problems of one period only. */
const periodProblems = (trip: Trip, s: Schedule) => ({ c: clashesOf(trip).filter((x) => x.schedule === s).length, g: gapsOf(trip).filter((x) => x.schedule === s).length })
const PeriodBadges = ({ trip, s }: { trip: Trip; s: Schedule }) => <ProblemBadges trip={{ ...trip, schedules: [s] }} />

/** Header chips: plain Tags, only facts the body does not show bigger. */
function Chips({ trip, show }: { trip: Trip; show: ('time' | 'pax' | 'booking' | 'repeat' | 'problems')[] }) {
  const s = mainSchedule(trip)
  const e = nextFutureEdit(trip)
  return (
    <div className="ax-chips">
      {show.includes('time') && <Tag bordered={false} color="blue">{timeWindow(trip)} · {duration(trip)}</Tag>}
      {show.includes('pax') && <Tag bordered={false}>{trip.capacity} pax{e?.field === 'capacity' && ` → ${e.value} from ${dayjs(e.effectiveOn).format('DD MMM')}`}</Tag>}
      {show.includes('booking') && trip.bookingType && <Tag bordered={false}>{trip.bookingType}</Tag>}
      {show.includes('repeat') && s && <Tag bordered={false}>{everyLabel(s.pattern)}</Tag>}
      {show.includes('problems') && <ProblemBadges trip={trip} />}
    </div>
  )
}

/** Trips Detail as AntD Descriptions. Drawer: filled fields only, minus those shown elsewhere. Page: all, "-" when empty. */
const LONG = ['Instructions to Driver', 'Customer Requests', 'Next Future Edit']
function Facts({ trip, page, skip = [], cols = 3 }: { trip: Trip; page?: boolean; skip?: string[]; cols?: number }) {
  const list: Item[] = page ? allFacts(trip).filter(([l]) => !skip.includes(l)).map(([l, v]) => [l, v === undefined || v === null || v === '' ? '-' : v]) : compactFacts(trip, skip)
  const items: DescriptionsProps['items'] = list.map(([label, value]) => ({
    key: label, label,
    span: LONG.includes(label) && label !== 'Next Future Edit' ? 'filled' : 1,
    children: !page && LONG.includes(label) ? <Typography.Paragraph ellipsis={{ rows: 2, tooltip: value }} className="ax-clamp">{value}</Typography.Paragraph> : value,
  }))
  return <Descriptions className="ax-desc" layout="vertical" size="small" colon={false} column={cols} items={items} />
}

const Updated = ({ trip }: { trip: Trip }) => (
  <Text type="secondary" className="ax-updated">Updated {agoLabel(trip.updated.on).toLowerCase()} by {trip.updated.by} · Created {fmtDate(trip.created.on)}</Text>
)

function Additional({ trip, onNavigate }: { trip: Trip; onNavigate?: (p: AppPage) => void }) {
  const stamp = (r: Trip['created']) => <>{dayjs(r.on).format('DD MMM YYYY, h:mma')}<Text type="secondary"> · {agoLabel(r.on).toLowerCase()}</Text></>
  return (
    <Section title="Additional Information" extra={<Act onClick={() => onNavigate?.({ type: 'trip-history', tripId: trip.id })}>View Change History</Act>}>
      <Descriptions className="ax-desc" layout="vertical" size="small" colon={false} column={4} items={[
        { key: 'cb', label: 'Created By', children: trip.created.by }, { key: 'co', label: 'Created On', children: stamp(trip.created) },
        { key: 'ub', label: 'Last Updated By', children: trip.updated.by }, { key: 'uo', label: 'Last Updated On', children: stamp(trip.updated) },
      ]} />
    </Section>
  )
}

const pageMore = (trip: Trip, onNavigate?: (p: AppPage) => void) => (
  <>
    <Section title="Route Details"><RouteStops trip={trip} /></Section>
    <Section title="Future Edits"><FutureEdits trip={trip} /></Section>
    <Additional trip={trip} onNavigate={onNavigate} />
  </>
)

const short = (iso: string) => (iso === OPEN ? 'Ongoing' : dayjs(iso).format('DD MMM YYYY'))
const span = (s: { start: string; end: string }) => `${short(s.start)} – ${short(s.end)}`

/** Cycle grid built from Avatars: rows = weeks of the cycle, columns Mon–Sun. A problem is a Badge dot on its day. */
export function DotGrid({ trip, s, size = 24 }: { trip: Trip; s: Schedule; size?: number }) {
  if (s.pattern.unit !== 'week') {
    const lines = describe(s.pattern, s.pattern.slots)
    return <div className="ax-plist"><span>{lines.length ? lines.join(' · ') : 'All active days'}</span>{s.drivers.length ? <Crew list={s.drivers} size={20} /> : <Badge status="warning" text="No Driver Assigned" />}</div>
  }
  const today = sampleNow().startOf('day')
  const iso = (d: Dayjs) => ((d.day() + 6) % 7) + 1
  const live = periodOf(s) === 'Current'
  const mon = (d: Dayjs) => d.startOf('day').subtract(iso(d) - 1, 'day')
  const thisWeek = live ? (s.pattern.every > 1 ? (mon(today).diff(mon(dayjs(s.start)), 'week') % s.pattern.every) + 1 : 1) : 0
  const rows = Array.from({ length: s.pattern.every }, (_, i) => i + 1)
  const label = (w: number) => (s.pattern.every === 1 ? 'Weekly' : `Week ${w}`)
  void trip
  return (
    <div className="ax-grid" role="table" aria-label="Cycle" style={{ ['--ax-cell' as string]: `${size + 12}px` }}>
      <div className="ax-gr head" role="row"><span />{WEEKDAYS.map((d, i) => <span key={d} role="columnheader" className={live && thisWeek && i + 1 === iso(today) ? 'now' : ''}>{d}</span>)}</div>
      {rows.map((w) => (
        <div key={w} className={`ax-gr${w === thisWeek && s.pattern.every > 1 ? ' this' : ''}`} role="row">
          <span className="ax-wk" role="rowheader">{label(w)}</span>
          {WEEKDAYS.map((d, i) => {
            const slot = `${w}:${i + 1}`
            const isToday = w === thisWeek && i + 1 === iso(today)
            if (!s.pattern.slots.includes(slot)) return <span key={d} role="cell" className={`ax-c off${isToday ? ' today' : ''}`} aria-label={`${label(w)} ${d}: no trip`}><i /></span>
            const st = slotState(s, slot)
            const tip = st.empty ? 'No Driver Assigned' : `${st.clash ? 'Schedule Clashed\n' : ''}${st.drivers.map((x) => `${x.name} · ${x.vehicle}`).join('\n')}`
            return (
              <Tooltip key={d} title={<span style={{ whiteSpace: 'pre-line' }}>{`${label(w)}, ${d}\n${tip}`}</span>}>
                <span role="cell" className={`ax-c${isToday ? ' today' : ''}`} aria-label={`${label(w)} ${d}: ${st.empty ? 'No Driver Assigned' : st.drivers.map((x) => x.name).join(' and ')}`}>
                  <Badge dot={st.empty || st.clash} status={st.clash ? 'error' : 'warning'} offset={[-3, 3]}>
                    {st.empty ? <NoOne size={size} /> : st.clash ? <Avatar.Group size={size}>{st.drivers.slice(0, 2).map((x) => <Ava key={x.id} d={x} size={size} />)}</Avatar.Group> : <Ava d={st.drivers[0]} size={size} />}
                  </Badge>
                </span>
              </Tooltip>
            )
          })}
        </div>
      ))}
    </div>
  )
}

/** Problems of one period: icon + text inline, the fix as a link. No box. */
function Issues({ trip, s, onFix }: { trip: Trip; s: Schedule; onFix: () => void }) {
  const c = clashesOf(trip).filter((x) => x.schedule === s), g = gapsOf(trip).filter((x) => x.schedule === s)
  if (!c.length && !g.length) return null
  return (
    <ul className="ax-issues">
      {c.map((x) => <li key={x.text}><ExclamationCircleFilled className="ax-err" /><span><b>Schedule Clashed</b> · {x.text}</span><Act onClick={onFix}>Manage Driver</Act></li>)}
      {g.map((x) => <li key={x.schedule.id}><WarningFilled className="ax-warn" /><span><b>No Driver Assigned</b> · {x.slots.length ? describe(s.pattern, x.slots).join(', ') : 'All active days'}</span><Act onClick={onFix}>Assign Driver</Act></li>)}
    </ul>
  )
}

/** What changes next: next future edit, next new schedule, next blackout, end date (≤ 60 days). */
function nextChanges(trip: Trip, all?: boolean) {
  const today = sampleNow().startOf('day')
  const out: { when: string; title: string; text: ReactNode; tone: string }[] = []
  const edits = [...trip.futureEdits].sort((a, b) => a.effectiveOn.localeCompare(b.effectiveOn))
  for (const e of all ? edits : edits.slice(0, 1)) out.push({ when: e.effectiveOn, title: 'Future Edit', text: e === edits[0] ? editText(trip) : `${e.field}: to ${e.value}`, tone: 'blue' })
  const ups = sortedSchedules(trip).filter((s) => periodOf(s) === 'Upcoming' && s !== mainSchedule(trip))
  for (const s of all ? ups : ups.slice(0, 1)) {
    const p = periodProblems(trip, s)
    out.push({ when: s.start, title: 'New schedule', text: <>{everyLabel(s.pattern)}{(p.c || p.g) ? <span className="ax-inline"><PeriodBadges trip={trip} s={s} /></span> : null}</>, tone: p.c ? 'red' : p.g ? 'orange' : 'blue' })
  }
  const bos = [...trip.blackouts].filter((b) => !dayjs(b.end).isBefore(today)).sort((a, b) => a.start.localeCompare(b.start))
  for (const b of all ? bos : bos.slice(0, 1)) out.push({ when: b.start, title: 'Blackout Days', text: b.end !== b.start ? `No trips to ${fmtDate(b.end)}` : 'No trips', tone: 'gray' })
  if (trip.end !== OPEN && !dayjs(trip.end).isBefore(today) && (all || dayjs(trip.end).diff(today, 'day') <= 60)) out.push({ when: trip.end, title: 'End Date', text: 'Trip ends', tone: 'gray' })
  return out.sort((a, b) => a.when.localeCompare(b.when))
}

const when = (iso: string) => <><b>{fmtDate(iso)}</b><Text type="secondary"> · {dayjs(iso).isAfter(sampleNow()) ? away(dayjs(iso)) : 'Now'}</Text></>

/* ── A1 — Descriptions sheet ── */

function SchedulePane({ trip, s, onFix, page }: { trip: Trip; s: Schedule; onFix: () => void; page?: boolean }) {
  const people = uniq(s.drivers)
  return (
    <div className="ax-pane">
      <Descriptions className="ax-desc" layout="vertical" size="small" colon={false} column={page ? 4 : 3} items={[
        { key: 'r', label: 'Repeat', children: everyLabel(s.pattern) },
        { key: 'p', label: 'Period', children: <span className="ax-row"><TripTag status={periodOf(s)} />{span(s)}</span>, span: 2 },
        ...(page && !people.length ? [{ key: 'd', label: 'Drivers', children: <Badge status="warning" text="No Driver Assigned" /> }] : []),
      ]} />
      <DotGrid trip={trip} s={s} size={page ? 28 : 22} />
      {page && people.length > 0 && (
        <List size="small" className="ax-list" dataSource={people} renderItem={(d) => (
          <List.Item><List.Item.Meta avatar={<Ava d={d} />} title={d.name} description={`${d.vehicle} · ${d.owner}${d.phone && ` · ${d.phone}`}`} /></List.Item>
        )} />
      )}
      <Issues trip={trip} s={s} onFix={onFix} />
    </div>
  )
}

function A1Schedule({ trip, onFix, page }: { trip: Trip; onFix: () => void; page?: boolean }) {
  const list = sortedSchedules(trip)
  const main = mainSchedule(trip)
  const options = page
    ? list.map((s) => ({ value: s.id, label: `${periodOf(s)} · ${dayjs(s.start).format('DD MMM')}` }))
    : [main, list.find((s) => periodOf(s) === 'Upcoming' && s !== main)].filter(Boolean).map((s, i) => {
      const p = periodProblems(trip, s!)
      const text = i ? 'Next period' : 'This cycle'
      return { value: s!.id, label: p.c || p.g ? <Badge dot status={p.c ? 'error' : 'warning'} offset={[4, 2]}>{text}</Badge> : text }
    })
  const [id, setId] = useState(main?.id)
  const s = list.find((x) => x.id === id) ?? main
  return (
    <Section title="Schedule" extra={options.length > 1 ? <Segmented size="small" value={id} onChange={(v) => setId(v as string)} options={options} /> : page ? <PreviewButton plan={trip} range={trip} /> : undefined}>
      {s ? <SchedulePane trip={trip} s={s} onFix={onFix} page={page} /> : <Text type="secondary">No Active Day</Text>}
      {page && (
        <Descriptions className="ax-desc ax-bo" layout="vertical" size="small" colon={false} column={2} items={[
          { key: 'b', label: 'Blackout Days', children: trip.blackouts.length ? <span className="ax-tags">{trip.blackouts.map((b) => <Tag key={b.start} bordered={false}>{b.start === b.end ? fmtDate(b.start) : `${fmtDate(b.start)} – ${fmtDate(b.end)}`}</Tag>)}</span> : '-' },
          { key: 'h', label: 'Public Holiday', children: s?.pattern.holiday ?? '-' },
        ]} />
      )}
    </Section>
  )
}

/* ── A2 — Timeline ── */

export function A2Timeline({ trip, onFix, page }: { trip: Trip; onFix: () => void; page?: boolean }) {
  const main = mainSchedule(trip)
  const runs = (s: Schedule) => {
    const c = clashesOf(trip).filter((x) => x.schedule === s).length, g = gapsOf(trip).filter((x) => x.schedule === s).length
    return { c, g, color: periodOf(s) === 'Passed' ? 'gray' : c ? 'red' : g ? 'orange' : 'green' }
  }
  const period = (s: Schedule, now: boolean) => {
    const r = runs(s)
    return {
      color: r.color,
      dot: now ? <Badge status={r.c ? 'error' : r.g ? 'warning' : 'success'} className="ax-now" /> : undefined,
      children: (
        <div className="ax-tl">
          <div className="ax-tl-h"><b>{now ? 'Now' : periodOf(s)}</b><Text type="secondary">{span(s)}</Text></div>
          <div className="ax-row"><Tag bordered={false}>{everyLabel(s.pattern)}</Tag>{s.drivers.length ? <Crew list={s.drivers} size={22} /> : null}
            {periodOf(s) !== 'Passed' && (r.c || r.g ? <PeriodBadges trip={trip} s={s} /> : <Text type="secondary"><CheckCircleFilled className="ax-ok" /> All days covered</Text>)}
          </div>
          {(page || now) && <DotGrid trip={trip} s={s} size={page ? 24 : 20} />}
          {page && <Issues trip={trip} s={s} onFix={onFix} />}
        </div>
      ),
    }
  }
  const changes = nextChanges(trip, page).filter((x) => !(x.title === 'New schedule' && page))
  const items = page
    ? [
      ...sortedSchedules(trip).map((s) => ({ at: s.start, item: period(s, s === main && periodOf(s) === 'Current') })),
      ...changes.map((x) => ({ at: x.when, item: { color: x.tone, children: <div className="ax-tl"><div className="ax-tl-h">{when(x.when)}</div><span><b>{x.title}</b> · {x.text}</span></div> } })),
    ].sort((a, b) => a.at.localeCompare(b.at)).map((x) => x.item)
    : [
      ...(main ? [period(main, periodOf(main) === 'Current')] : []),
      ...changes.slice(0, 3).map((x) => ({ color: x.tone, children: <div className="ax-tl"><div className="ax-tl-h">{when(x.when)}</div><span><b>{x.title}</b> · {x.text}</span></div> })),
    ]
  return (
    <Section title="Schedule" extra={page ? <PreviewButton plan={trip} range={trip} /> : <ProblemBadges trip={trip} ok />}>
      {items.length ? <Timeline className="ax-timeline" items={items} /> : <Text type="secondary">No Active Day</Text>}
      {!page && !changes.length && <Text type="secondary" className="ax-small">Nothing changes: no Future Edit, new schedule or Blackout Days ahead.</Text>}
    </Section>
  )
}

/* ── A3 — Statistic header ── */

function A3Stats({ trip, page }: { trip: Trip; page?: boolean }) {
  const run = nextRun(trip)
  const people = crew(trip)
  const onRoute = trip.route?.points.reduce((n, p) => n + (p.pax ?? 0), 0) ?? 0
  const share = trip.capacity ? Math.round((onRoute / trip.capacity) * 100) : 0
  const e = nextFutureEdit(trip)
  const runState = run && dayState(trip, run.date)
  return (
    <div className={`ax-stats${page ? ' page' : ''}`}>
      <Statistic title="Start Time – End Time" value={timeWindow(trip)} valueStyle={{ fontSize: page ? 22 : 18 }} />
      <div>
        <Statistic title="Capacity" value={trip.capacity} suffix="pax" valueStyle={{ fontSize: page ? 22 : 18 }} />
        {onRoute ? <Tooltip title={`${onRoute} pax picked up on the Linked Route stops`}><Progress percent={share} size="small" showInfo={false} status={share > 100 ? 'exception' : 'normal'} className="ax-prog" /></Tooltip> : null}
        {e?.field === 'capacity' && <Text type="secondary" className="ax-small">→ {e.value} from {dayjs(e.effectiveOn).format('DD MMM')}</Text>}
      </div>
      <div>
        <div className="ant-statistic-title ax-stat-t">Drivers</div>
        <div className="ax-stat-v">{people.length ? <Crew list={people} size={page ? 28 : 24} /> : <Badge status="warning" text="None" />}</div>
      </div>
      <div>
        <Statistic title="Next run" value={run ? run.date.format('ddd, DD MMM') : 'No Active Day'} valueStyle={{ fontSize: page ? 22 : 18 }} />
        {run && <Text type="secondary" className="ax-small">{away(run.date)}</Text>}
        {runState?.state === 'gap' && <Badge status="warning" text="No Driver Assigned" />}
        {runState?.state === 'clash' && <Badge status="error" text="Schedule Clashed" />}
      </div>
    </div>
  )
}

function A3Schedule({ trip, onFix, page }: { trip: Trip; onFix: () => void; page?: boolean }) {
  const main = mainSchedule(trip)
  const list = page ? sortedSchedules(trip) : main ? [main] : []
  const next = !page && sortedSchedules(trip).find((s) => periodOf(s) === 'Upcoming' && s !== main)
  return (
    <Section title="Schedule" extra={page ? <PreviewButton plan={trip} range={trip} /> : <ProblemBadges trip={trip} ok />}>
      {list.map((s) => (
        <div key={s.id} className="ax-pane">
          <div className="ax-row"><TripTag status={periodOf(s)} /><b>{everyLabel(s.pattern)}</b><Text type="secondary">{span(s)}</Text></div>
          <DotGrid trip={trip} s={s} size={page ? 28 : 22} />
          {page && <Issues trip={trip} s={s} onFix={onFix} />}
        </div>
      ))}
      {!list.length && <Text type="secondary">No Active Day</Text>}
      {next && <span className="ax-row ax-small"><Text type="secondary" className="ax-small">Next period from {fmtDate(next.start)} · {everyLabel(next.pattern)}</Text><PeriodBadges trip={trip} s={next} /></span>}
      {page && trip.blackouts.length > 0 && <div className="ax-row ax-bo"><Text type="secondary">Blackout Days</Text>{trip.blackouts.map((b) => <Tag key={b.start} bordered={false}>{b.start === b.end ? fmtDate(b.start) : `${fmtDate(b.start)} – ${fmtDate(b.end)}`}</Tag>)}</div>}
    </Section>
  )
}

/* ── A4 — List of days ── */

export function A4Days({ trip, onFix, page }: { trip: Trip; onFix: () => void; page?: boolean }) {
  const runs = comingRuns(trip, page ? 40 : 14, true)
  const weeks = new Map<string, typeof runs>()
  const mon = (d: Dayjs) => d.startOf('day').subtract((d.day() + 6) % 7, 'day')
  for (const r of runs) { const k = mon(r.date).format('YYYY-MM-DD'); if (!weeks.has(k)) weeks.set(k, []); weeks.get(k)!.push(r) }
  const keys = [...weeks.keys()].slice(0, page ? 6 : 2)
  const thisMon = mon(sampleNow()).format('YYYY-MM-DD')
  const weekLabel = (k: string) => k === thisMon ? 'This week' : k === mon(sampleNow()).add(7, 'day').format('YYYY-MM-DD') ? 'Next week' : `Week of ${dayjs(k).format('DD MMM')}`
  const problemsIn = (list: typeof runs) => list.filter((r) => !r.blackout && ['gap', 'clash'].includes(dayState(trip, r.date).state)).length
  const row = (r: (typeof runs)[number]) => {
    if (r.blackout) return (
      <List.Item className="ax-day off"><span className="ax-date"><b>{r.date.format('ddd DD')}</b><Text type="secondary">{r.date.format('MMM')}</Text></span><Tag bordered={false}>Blackout Days</Tag><Text type="secondary">No trips{r.blackout.end !== r.blackout.start ? ` to ${fmtDate(r.blackout.end)}` : ''}</Text></List.Item>
    )
    const st = dayState(trip, r.date)
    return (
      <List.Item className="ax-day" actions={st.state === 'gap' ? [<Act key="f" onClick={onFix}>Assign Driver</Act>] : st.state === 'clash' ? [<Act key="f" onClick={onFix}>Manage Driver</Act>] : undefined}>
        <span className="ax-date"><b>{r.date.format('ddd DD')}</b><Text type="secondary">{r.date.format('MMM')}</Text></span>
        {st.state === 'gap' ? <Badge dot status="warning" offset={[-3, 3]}><NoOne /></Badge> : st.state === 'clash' ? <Badge dot status="error" offset={[-3, 3]}><Crew list={st.drivers} /></Badge> : <Ava d={st.drivers[0]} />}
        <span className="ax-who">
          {st.state === 'gap' ? <Text type="warning">No Driver Assigned</Text> : <b>{st.drivers.map((d) => d.name).join(' + ')}</b>}
          {st.state === 'clash' ? <Text type="danger" className="ax-small">Schedule Clashed</Text> : st.drivers[0] && <Text type="secondary" className="ax-small">{st.drivers[0].vehicle}{page ? ` · ${st.drivers[0].owner}` : ''}</Text>}
        </span>
        {st.holiday && <Tag bordered={false} color="purple">{st.holiday}</Tag>}
      </List.Item>
    )
  }
  return (
    <Section title="Schedule" extra={page ? <PreviewButton plan={trip} range={trip} /> : <ProblemBadges trip={trip} ok />}>
      {keys.length ? (
        <Collapse ghost size="small" className="ax-weeks" defaultActiveKey={keys.slice(0, page ? 2 : 1)} items={keys.map((k) => {
          const list = weeks.get(k)!
          const n = problemsIn(list)
          return {
            key: k,
            label: <span className="ax-row"><b>{weekLabel(k)}</b><Text type="secondary">{dayjs(k).format('DD MMM')} – {dayjs(k).add(6, 'day').format('DD MMM')} · {list.filter((r) => !r.blackout).length} runs</Text></span>,
            extra: n ? <Badge count={n} size="small" color="#fa8c16" title={`${n} day(s) with a problem`} /> : undefined,
            children: <List size="small" split={false} dataSource={list} renderItem={row} />,
          }
        })} />
      ) : <Text type="secondary">No Active Day</Text>}
    </Section>
  )
}

/* ── Bodies ── */

const PAGE_TEXT = 'Route stops, all periods, Future Edits and history on the details page'

function Body({ k, trip, onFix, page, onNavigate }: { k: Key; trip: Trip; onFix: () => void; page?: boolean; onNavigate?: (p: AppPage) => void }) {
  const tail = page ? pageMore(trip, onNavigate) : <Updated trip={trip} />
  const facts = (skip: string[]) => <Section title="Trips Detail"><Facts trip={trip} page={page} skip={page ? skip.filter((x) => !['Start Date', 'End Date', 'Customer Code', 'Booking Type', 'Linked Route', 'Next Future Edit'].includes(x)) : skip} cols={page ? 4 : 3} /></Section>
  switch (k) {
    case 'a1': return <>{facts(['Start Time', 'End Time', 'Capacity', 'Booking Type', 'Customer Code'])}<A1Schedule trip={trip} onFix={onFix} page={page} />{tail}</>
    case 'a2': return <><A2Timeline trip={trip} onFix={onFix} page={page} />{facts(['Start Time', 'End Time', 'Capacity', 'Booking Type', 'Customer Code', 'Next Future Edit'])}{tail}</>
    case 'a3': return <><A3Stats trip={trip} page={page} /><A3Schedule trip={trip} onFix={onFix} page={page} />{facts(['Start Time', 'End Time', 'Capacity', 'Customer Code'])}{tail}</>
    case 'a4': return <><A4Days trip={trip} onFix={onFix} page={page} />{facts(['Start Time', 'End Time', 'Capacity', 'Booking Type', 'Customer Code'])}{tail}</>
  }
}

const CHIPS: Record<Key, Parameters<typeof Chips>[0]['show']> = {
  a1: ['time', 'pax', 'booking', 'problems'],
  a2: ['time', 'pax', 'booking'],
  a3: ['booking', 'repeat'],
  a4: ['time', 'pax', 'booking', 'repeat'],
}
const fix = (trip: Trip, nav?: (p: AppPage) => void) => () => nav?.({ type: 'trip-edit', tripId: trip.id })

function make(k: Key) {
  return function Drawer(props: DrawerBodyProps) {
    const { trip } = props
    const refresh = useRefresh()
    return (
      <div className={`dz dz-drawer ex ax ax-${k}`}>
        <StoryHeader trip={trip} bar={props.bar} actions={<DrawerActions props={props} refresh={refresh} reviewButton />} chips={<Chips trip={trip} show={CHIPS[k]} />} />
        <div className="dz-body">
          <Body k={k} trip={trip} onFix={fix(trip, props.onNavigate)} onNavigate={props.onNavigate} />
          <Button type="link" className="ax-full" onClick={props.onDetails}>{PAGE_TEXT} <ArrowRightOutlined /></Button>
        </div>
      </div>
    )
  }
}

function makePage(k: Key) {
  return function Page({ trip, onNavigate, onChanged }: PageProps) {
    const refresh = useRefresh()
    const props: DrawerBodyProps = { trip, bar: null, actions: null, onDetails: () => {}, onNavigate, onChanged, onDeleted: () => onNavigate({ type: 'trips' }) }
    return (
      <div className={`dz dz-page ex ax ax-${k}`}>
        <StoryHeader trip={trip} page actions={<DrawerActions props={props} refresh={refresh} reviewButton />} chips={<Chips trip={trip} show={CHIPS[k]} />} />
        <div className="dz-body"><Body k={k} trip={trip} page onFix={fix(trip, onNavigate)} onNavigate={onNavigate} /></div>
      </div>
    )
  }
}

const KEYS: Key[] = ['a1', 'a2', 'a3', 'a4']
export const A = Object.fromEntries(KEYS.map((k) => [k, make(k)])) as Record<Key, (p: DrawerBodyProps) => JSX.Element>
export const APage = Object.fromEntries(KEYS.map((k) => [k, makePage(k)])) as Record<Key, (p: PageProps) => JSX.Element>
