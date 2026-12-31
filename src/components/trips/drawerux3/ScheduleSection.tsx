// Schedule section v2 for E1–E4 (22 Dec 2026, TRIPS_KNOWLEDGE "Schedule section redesign").
// Answers three questions, in this order: who drives which day of the current cycle;
// is any day uncovered or clashing; what changes next (next period, next blackout).
// The cycle grid IS the pattern, so the pattern chip and the per-week text rows are gone.
// Plate and fleet owner live in tooltips in the drawer and in the legend on the page.

import type { ReactNode } from 'react'
import { Button, Tooltip } from 'antd'
import { ExclamationCircleFilled, RightOutlined, WarningFilled } from '@ant-design/icons'
import dayjs from 'dayjs'
import { sampleNow } from '../../../sampleDay'
import { WEEKDAYS, describe, everyLabel } from '../pattern'
import { OPEN, fmtDate, periodOf, type DriverAssignment, type Range, type Schedule, type Trip } from '../tripsData'
import { TripTag } from '../TripParts'
import { away, driversOn } from '../view'
import { clashesOf, gapsOf, slotState, sortedSchedules } from '../drawerux/parts'
import { Avatar, Avatars } from './kit'

const short = (iso: string) => (iso === OPEN ? 'Ongoing' : dayjs(iso).format('DD MMM YYYY'))
const span = (r: Range) => `${short(r.start)} – ${short(r.end)}`
const boSpan = (r: Range) => (r.start === r.end ? dayjs(r.start).format('DD MMM') : `${dayjs(r.start).format('DD MMM')} – ${dayjs(r.end).format('DD MMM')}`)
const isoDay = (d: dayjs.Dayjs) => ((d.day() + 6) % 7) + 1
const monday = (d: dayjs.Dayjs) => d.startOf('day').subtract(isoDay(d) - 1, 'day')
const uniq = (list: DriverAssignment[]) => { const seen = new Set<string>(); return list.filter((d) => !seen.has(d.name) && seen.add(d.name)) }

/** Short pattern for one line: "Every 2 weeks · Mon–Fri, Sat–Sun". Long ones become a day count. */
function shortPattern(s: Schedule) {
  const days = describe(s.pattern, s.pattern.slots).map((x) => x.replace(/^(Week|Month) \d+ \| /, '').replace(/ to /g, '–'))
  const text = days.join(' · ')
  if (!days.length) return everyLabel(s.pattern)
  return text.length <= 26 ? `${everyLabel(s.pattern)} · ${text}` : `${everyLabel(s.pattern)} · ${s.pattern.slots.length} days per cycle`
}

const who = (d: DriverAssignment) => `${d.name} · ${d.vehicle} · ${d.owner}`

/* ── Cycle grid: rows = weeks of the cycle, columns = Mon–Sun ── */

export function CycleGrid({ s, size = 'md' }: { s: Schedule; size?: 'sm' | 'md' }) {
  if (s.pattern.unit !== 'week') return <PatternList s={s} />
  const today = sampleNow().startOf('day')
  const live = periodOf(s) === 'Current'
  const thisWeek = live && s.pattern.every > 1 ? (monday(today).diff(monday(dayjs(s.start)), 'week') % s.pattern.every) + 1 : 0
  const rows = Array.from({ length: s.pattern.every }, (_, i) => i + 1)
  const label = (w: number) => (s.pattern.every === 1 ? 'Weekly' : `Week ${w}`)
  return (
    <div className={`sx-grid ${size}`} role="table" aria-label="Cycle">
      <div className="sx-row head" role="row">
        <span />
        {WEEKDAYS.map((d, i) => <span key={d} role="columnheader" className={live && i + 1 === isoDay(today) ? 'now' : ''}>{d}</span>)}
      </div>
      {rows.map((w) => !s.pattern.slots.some((x) => x.startsWith(`${w}:`)) ? (
        <div key={w} className={`sx-row rest${w === thisWeek ? ' this' : ''}`} role="row">
          <span className="sx-wk" role="rowheader">{label(w)}{w === thisWeek && size === 'md' && <em>This week</em>}</span>
          <span className="sx-rest" role="cell">No trips this week of the cycle</span>
        </div>
      ) : (
        <div key={w} className={`sx-row${w === thisWeek ? ' this' : ''}`} role="row">
          <span className="sx-wk" role="rowheader">{label(w)}{w === thisWeek && size === 'md' && <em>This week</em>}</span>
          {WEEKDAYS.map((d, i) => {
            const slot = `${w}:${i + 1}`
            const on = s.pattern.slots.includes(slot)
            const isToday = w === thisWeek && i + 1 === isoDay(today)
            if (!on) return <span key={d} className={`sx-cell off${isToday ? ' today' : ''}`} role="cell" aria-label={`${label(w)} ${d}: no trip`} />
            const st = slotState(s, slot)
            const state = st.empty ? 'gap' : st.clash ? 'clash' : 'ok'
            const tip = st.empty ? 'No Driver Assigned' : st.drivers.map(who).join('\n')
            return (
              <Tooltip key={d} title={<span style={{ whiteSpace: 'pre-line' }}>{`${label(w)}, ${d}\n${st.clash ? 'Schedule Clashed\n' : ''}${tip}`}</span>}>
                <span className={`sx-cell ${state}${isToday ? ' today' : ''}`} role="cell" aria-label={`${label(w)} ${d}: ${st.empty ? 'No Driver Assigned' : st.drivers.map((x) => x.name).join(' and ')}`}>
                  {state === 'gap' ? <WarningFilled /> : <span className="ex-avas">{st.drivers.slice(0, 2).map((x) => <Avatar key={x.id} name={x.name} size={size === 'sm' ? 16 : 22} ring={st.clash} />)}</span>}
                </span>
              </Tooltip>
            )
          })}
        </div>
      ))}
    </div>
  )
}

/** Day, month and no-repeat patterns have no week grid: one line per part of the cycle. */
function PatternList({ s }: { s: Schedule }) {
  const lines = describe(s.pattern, s.pattern.slots)
  const people = uniq(s.drivers)
  return (
    <div className="sx-plist">
      <span>{lines.length ? lines.join(' · ') : 'All active days'}</span>
      {people.length ? <Avatars list={people} size={20} /> : <span className="sx-warn"><WarningFilled /> No Driver Assigned</span>}
    </div>
  )
}

/** Each driver once, with how many days of the cycle they cover. Page adds plate, fleet owner and phone. */
function Legend({ s, page }: { s: Schedule; page?: boolean }) {
  const people = uniq(s.drivers)
  if (!people.length) return null
  const total = s.pattern.slots.length
  return (
    <div className={`sx-legend${page ? ' page' : ''}`}>
      {people.map((d) => {
        const n = s.pattern.unit === 'none' || (s.pattern.unit === 'day' && s.pattern.every === 1) ? 0 : s.pattern.slots.filter((x) => driversOn(s, x).some((y) => y.name === d.name)).length
        const share = n && n !== total ? `${n} of ${total} days` : ''
        return (
          <Tooltip key={d.id} title={page ? undefined : `${d.vehicle} · ${d.owner}`}>
            <span className="sx-person">
              <Avatar name={d.name} size={20} />
              <b>{d.name}</b>
              {page ? <span className="sx-meta">{d.vehicle} · {d.owner}{d.phone && ` · ${d.phone}`}{share && ` · ${share}`}</span> : share && <span className="sx-meta">{share}</span>}
            </span>
          </Tooltip>
        )
      })}
    </div>
  )
}

/** Problems of one period, one line each, with the fix next to it. */
function Issues({ trip, s, onFix }: { trip: Trip; s: Schedule; onFix: () => void }) {
  const clashes = clashesOf(trip).filter((c) => c.schedule === s)
  const gaps = gapsOf(trip).filter((g) => g.schedule === s)
  if (!clashes.length && !gaps.length) return null
  return (
    <div className="sx-issues">
      {clashes.map((c) => (
        <div key={c.text} className="sx-issue bad"><ExclamationCircleFilled /><span><b>Schedule Clashed</b> {c.text.replace(/ are both on /, ' both on ')}</span><Button type="link" className="dz-link" onClick={onFix}>Manage Driver</Button></div>
      ))}
      {gaps.map((g) => (
        <div key={g.schedule.id} className="sx-issue warn"><WarningFilled /><span><b>No Driver Assigned</b> {g.slots.length ? describe(s.pattern, g.slots).join(' · ') : 'All active days'}</span><Button type="link" className="dz-link" onClick={onFix}>Assign Driver</Button></div>
      ))}
    </div>
  )
}

/** One later (or earlier) period on one line: dates, short pattern, who drives. */
export function PeriodRow({ trip, s, onFix, page }: { trip: Trip; s: Schedule; onFix: () => void; page?: boolean }) {
  const people = uniq(s.drivers)
  const gap = gapsOf(trip).some((g) => g.schedule === s)
  return (
    <div className={`sx-prow${page ? ' page' : ''}`}>
      <div className="sx-prow-main">
        <span className="sx-dates">{span(s)}</span>
        <span className="sx-pat">{shortPattern(s)}</span>
      </div>
      <span className="sx-prow-who">
        {people.length > 0 && <Avatars list={people} size={20} />}
        {page && people.length > 0 && <span className="sx-names">{people.map((d) => d.name).join(', ')}</span>}
        {gap && periodOf(s) !== 'Passed' && (
          page || !people.length
            ? <span className="sx-warn"><WarningFilled /> No Driver Assigned</span>
            : <Tooltip title="No Driver Assigned on some days"><WarningFilled className="sx-warn" /></Tooltip>
        )}
        {gap && periodOf(s) !== 'Passed' && page && <Button type="link" className="dz-link" onClick={onFix}>Assign Driver</Button>}
      </span>
      {page && s.pattern.unit === 'week' && <div className="sx-prow-grid"><CycleGrid s={s} size="sm" /></div>}
    </div>
  )
}

export interface ScheduleSectionProps {
  trip: Trip
  page?: boolean
  onFix: () => void
  /** Drawer: opens the page at the full schedule. */
  onDetails?: () => void
  /** Drawer only: hide the problem lines (E4 lists problems above). */
  issues?: boolean
  /** Drawer only: hide the next-period rows and the blackout line (E3's timeline carries them). */
  later?: boolean
  /** Visual shown above the section body (E3 timeline). */
  lead?: ReactNode
  extra?: ReactNode
}

export function ScheduleSection({ trip, page, onFix, onDetails, issues = true, later = true, lead, extra }: ScheduleSectionProps) {
  const all = sortedSchedules(trip)
  const current = all.find((s) => periodOf(s) === 'Current')
  const upcoming = all.filter((s) => periodOf(s) === 'Upcoming')
  const passed = all.filter((s) => periodOf(s) === 'Passed')
  // Before the trip starts, the first upcoming period takes the hero spot.
  const hero = current ?? upcoming[0]
  const next = upcoming.filter((s) => s !== hero)
  const today = sampleNow().startOf('day')
  const comingBo = trip.blackouts.filter((b) => !dayjs(b.end).isBefore(today)).sort((a, b) => a.start.localeCompare(b.start))
  const shownNext = page ? next : next.slice(0, 2)
  const hidden = (next.length - shownNext.length) + passed.length

  return (
    <section className={`dz-sec dz-main sx${page ? ' page' : ''}`}>
      <div className="dz-sec-head"><h2>Schedule</h2>{extra}</div>
      {lead}
      {hero ? (
        <div className="sx-hero">
          <div className="sx-cap">
            <TripTag status={periodOf(hero)} />
            <span><b>{everyLabel(hero.pattern)}</b> · {span(hero)}</span>
            {page && <span className="sx-meta">Public Holiday: {hero.pattern.holiday}</span>}
          </div>
          <CycleGrid s={hero} />
          <Legend s={hero} page={page} />
          {(page || issues) && <Issues trip={trip} s={hero} onFix={onFix} />}
        </div>
      ) : (
        <span className="dz-muted">No Active Day</span>
      )}

      {(page || later) && shownNext.length > 0 && (
        <div className="sx-group">
          <span className="sx-label">Upcoming</span>
          {shownNext.map((s) => <PeriodRow key={s.id} trip={trip} s={s} onFix={onFix} page={page} />)}
        </div>
      )}

      {page && passed.length > 0 && (
        <div className="sx-group passed">
          <span className="sx-label">Passed</span>
          {passed.map((s) => <PeriodRow key={s.id} trip={trip} s={s} onFix={onFix} page />)}
        </div>
      )}

      {page ? (
        <div className="sx-group">
          <span className="sx-label">Blackout Days</span>
          {trip.blackouts.length ? (
            <div className="sx-bos">{[...trip.blackouts].sort((a, b) => a.start.localeCompare(b.start)).map((b) => (
              <span key={b.start} className="sx-bo"><b>{fmtDate(b.start)}{b.end !== b.start && ` – ${fmtDate(b.end)}`}</b><TripTag status={periodOf(b)} /></span>
            ))}</div>
          ) : <span className="dz-muted">No Blackout Day</span>}
        </div>
      ) : later && comingBo.length > 0 && (
        <div className="sx-boline">
          <span className="sx-bo-mark" aria-hidden />
          <span><b>Blackout Days</b> · No trips {boSpan(comingBo[0])}{!dayjs(comingBo[0].start).isAfter(today) ? ' (now)' : ` (${away(dayjs(comingBo[0].start)).toLowerCase()})`}</span>
          {comingBo.length > 1 && <span className="sx-meta">+{comingBo.length - 1} more</span>}
        </div>
      )}

      {!page && onDetails && (hidden > 0 || comingBo.length > 1 || !later) && (
        <button type="button" className="sx-more" onClick={onDetails}>
          {[
            passed.length + upcoming.length + (current ? 1 : 0) > 1 && `All ${all.length} periods`,
            trip.blackouts.length > 0 && `${trip.blackouts.length} Blackout Days range${trip.blackouts.length > 1 ? 's' : ''}`,
          ].filter(Boolean).join(' and ') || 'Full schedule'} on the details page <RightOutlined />
        </button>
      )}
    </section>
  )
}
