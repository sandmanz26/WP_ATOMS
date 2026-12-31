// Listing table explorations X1–X5 (22 Dec 2026, TRIPS_KNOWLEDGE "Listing table
// explorations X1–X5"). Data layer in ../shared, but rows are built
// from CSS grid instead of AntD Table, so each concept can carry the drawer v3
// visual language (chips, avatars, week dots, route line). Here: the small
// pieces every concept shares — sortable header, status edge, week dots, mini
// route, crew, capacity, flags, quick actions and row behaviour.

import type { KeyboardEvent, ReactNode } from 'react'
import { Tooltip } from 'antd'
import { CaretDownFilled, CaretUpFilled, EditOutlined, EyeOutlined, TeamOutlined, WarningFilled } from '@ant-design/icons'
import { sampleNow } from '../../../../sampleDay'
import { fmtTime, pointTime, tripStatus, type Trip, type TripStatus } from '../../tripsData'
import { place } from '../../view'
import { Avatar, crew, dayState, timeWindow } from '../../drawerux3/kit'
import { flagsOf, type SortKey, type TableSort, type TripTableProps } from '../shared'
import './explore.css'

/* ── Sort: a header label that cycles ascend → descend → off, like AntD ── */

export function SortHead({ k, label, sort, onSort, align }: { k: SortKey; label: ReactNode; sort: TableSort; onSort: (s: TableSort) => void; align?: 'end' }) {
  const order = sort?.key === k ? sort.order : null
  const next = () => onSort(order === null ? { key: k, order: 'ascend' } : order === 'ascend' ? { key: k, order: 'descend' } : null)
  return (
    <button type="button" className={`tx-sort${order ? ' on' : ''}${align ? ' end' : ''}`} onClick={next} aria-sort={order ? `${order}ing` as 'ascending' : 'none'} title={`Sort by ${label}`}>
      <span>{label}</span>
      <span className="tx-caret"><CaretUpFilled className={order === 'ascend' ? 'on' : ''} /><CaretDownFilled className={order === 'descend' ? 'on' : ''} /></span>
    </button>
  )
}

/* ── Status: one colour per status, used as the row's left edge and the dot ── */

export const STATUS_COLOR: Record<TripStatus, string> = { Active: '#52c41a', Upcoming: '#1677ff', Inactive: '#bfbfbf' }
export const StatusDot = ({ t }: { t: Trip }) => {
  const s = tripStatus(t)
  return <span className="tx-status" style={{ ['--c' as string]: STATUS_COLOR[s] }}>{s}</span>
}

/* ── Week dots: this week, Mon–Sun, one dot per day ── */

const monday = () => { const d = sampleNow().startOf('day'); return d.subtract((d.day() + 6) % 7, 'day') }
export const weekDates = () => Array.from({ length: 7 }, (_, i) => monday().add(i, 'day'))

export function WeekDots({ t, labels }: { t: Trip; labels?: boolean }) {
  const today = sampleNow().startOf('day')
  return (
    <span className="tx-week" aria-label="This week">
      {weekDates().map((d) => {
        const { state, drivers, holiday } = dayState(t, d)
        const what = state === 'ok' || state === 'clash' ? drivers.map((x) => x.name).join(' + ') : state === 'gap' ? 'No Driver Assigned' : state === 'blackout' ? 'Blackout Day' : state === 'off' ? 'No trip' : 'Outside trip dates'
        return (
          <Tooltip key={d.format('YYYY-MM-DD')} title={`${d.format('ddd, DD MMM')} · ${what}${holiday ? ` · ${holiday}` : ''}`}>
            <span className={`tx-wd ${state}${d.isSame(today, 'day') ? ' today' : ''}`}>{labels && <em>{d.format('dd')[0]}</em>}<i /></span>
          </Tooltip>
        )
      })}
    </span>
  )
}

/* ── Mini route: first stop ─●─●─ last stop ── */

export function MiniRoute({ t, times, stack }: { t: Trip; times?: boolean; stack?: boolean }) {
  const r = t.route
  if (!r) return <span className="tx-muted">No Linked Route</span>
  const a = r.points[0], b = r.points[r.points.length - 1]
  const mid = r.points.length - 2
  if (stack) return (
    <span className="tx-route stack">
      <Tooltip title={a.description}><span className="tx-stop"><i className="a" />{place(a).name}</span></Tooltip>
      <span className="tx-via">{mid > 0 ? `${mid} stop${mid > 1 ? 's' : ''} between` : 'Direct'}</span>
      <Tooltip title={b.description}><span className="tx-stop"><i className="b" />{place(b).name}</span></Tooltip>
    </span>
  )
  return (
    <span className="tx-route">
      <Tooltip title={a.description}><span className="tx-stop">{times && <b>{pointTime(t.startTime, a)}</b>}{place(a).name}</span></Tooltip>
      <span className="tx-line" aria-label={`${mid} stops between`}>
        <i className="a" />{Array.from({ length: Math.min(mid, 4) }, (_, i) => <i key={i} className="m" />)}<i className="b" />
      </span>
      <Tooltip title={b.description}><span className="tx-stop end">{times && <b>{pointTime(t.startTime, b)}</b>}{place(b).name}</span></Tooltip>
    </span>
  )
}

/* ── Crew: avatars + first name, or the gap ── */

export function Crew({ t, names = true, size = 22 }: { t: Trip; names?: boolean; size?: number }) {
  const people = crew(t)
  if (!people.length) return <span className="tx-nodriver"><WarningFilled />No driver</span>
  return (
    <Tooltip title={people.map((d) => `${d.name} · ${d.vehicle} · ${d.owner}`).join('\n')}>
      <span className="tx-crew">
        <span className="ex-avas">{people.slice(0, 3).map((d) => <Avatar key={d.name} name={d.name} size={size} />)}</span>
        {names && <span className="tx-crew-name">{people[0].name}{people.length > 1 && <em> +{people.length - 1}</em>}</span>}
      </span>
    </Tooltip>
  )
}

export const Pax = ({ t }: { t: Trip }) => <span className="tx-pax"><TeamOutlined />{t.capacity}<em>pax</em></span>
export const Window = ({ t }: { t: Trip }) => <span className="tx-window"><b>{fmtTime(t.startTime)}</b><em>{timeWindow(t).split('–')[1]?.trim() ? `→ ${fmtTime(t.endTime)}` : ''}</em></span>

/** Problem badges with the Figma wording; short tone, full reason on hover. */
export function Flags({ t, max = 2, compact }: { t: Trip; max?: number; compact?: boolean }) {
  // "No driver" already shows in the Driver cell when nobody is on the schedule: don't say it twice.
  const f = flagsOf(t).filter((x) => !(x.key === 'noDriver' && !crew(t).length))
  if (!f.length) return null
  return (
    <span className="tx-flags">
      {f.slice(0, max).map((x) => (
        <Tooltip key={x.key} title={x.why}><span className={`tx-flag ${x.color}`}>{compact ? <WarningFilled /> : null}{x.label}</span></Tooltip>
      ))}
      {f.length > max && <Tooltip title={f.slice(max).map((x) => `${x.label}: ${x.why}`).join(' · ')}><span className="tx-flag more">+{f.length - max}</span></Tooltip>}
    </span>
  )
}

/** Hover / focus reveal: View (drawer) and Edit (edit page). Clicks don't bubble to the row. */
export function QuickActions({ t, p }: { t: Trip; p: TripTableProps }) {
  const stop = (fn: () => void) => (e: React.MouseEvent) => { e.stopPropagation(); fn() }
  return (
    <span className="tx-qa">
      <Tooltip title="View"><button type="button" aria-label="View" onClick={stop(() => p.onOpen(t))}><EyeOutlined /></button></Tooltip>
      {p.onEdit && <Tooltip title="Edit"><button type="button" aria-label="Edit" onClick={stop(() => p.onEdit!(t))}><EditOutlined /></button></Tooltip>}
    </span>
  )
}

/** Row behaviour: click or Enter opens the drawer; open trip marked. */
export function rowA11y(t: Trip, p: TripTableProps, extra = '') {
  return {
    role: 'row',
    tabIndex: 0,
    className: `tx-row${extra ? ` ${extra}` : ''}${t.id === p.activeId ? ' is-active' : ''}`,
    'data-id': t.id,
    onClick: () => p.onOpen(t),
    onKeyDown: (e: KeyboardEvent) => { if (e.key === 'Enter' && e.target === e.currentTarget) p.onOpen(t) },
    'aria-label': `${t.route?.code ?? t.customerCode ?? 'Trip'}, ${fmtTime(t.startTime)}`,
    style: { ['--edge' as string]: STATUS_COLOR[tripStatus(t)] },
  }
}
