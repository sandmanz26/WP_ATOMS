// The header of a service and maintenance record, its alerts and what Basic Information holds. Facts: ./view.
import { stamp } from '../../detailmix/wording'
import type { ReactNode } from 'react'
import dayjs from 'dayjs'
import { CalendarOutlined, CarOutlined, CheckSquareOutlined, DashboardOutlined, EnvironmentOutlined, FieldNumberOutlined, FileTextOutlined, InfoCircleOutlined, PaperClipOutlined, SwapOutlined, ToolOutlined, UserOutlined, WarningOutlined } from '@ant-design/icons'
import { Model, Pair, takeUnder, type Fact, type FieldItem, type HeadFacts, type Issue, type Side } from '../../detailmix/blocks'
import type { RecEvent } from '../../detailmix/Record'
import { ago, fmtDate, fmtTime, type SmRecord } from '../smData'
import { HEAD_DATA } from './headstore'
import type { Shared } from './mix'
import { count, endOf, has, missing, startOf, toReplace } from './view'

export const ICON: Record<string, ReactNode> = {
  basic: <ToolOutlined />, notes: <FileTextOutlined />, files: <PaperClipOutlined />, check: <CheckSquareOutlined />, tyres: <DashboardOutlined />, damage: <WarningOutlined />, replacement: <SwapOutlined />, record: <InfoCircleOutlined />,
}

/* ── Header ── */

/** What title and headline say themselves. */
export const toldBy = (headline: string, noSub?: boolean): string[] => [
  ...(headline === 'sno' ? ['sno', ...(noSub ? [] : ['job', 'vehicle'])] : ['job', 'vehicle']),
  ...(['pair', 'track', 'banner', 'tiles'].includes(headline) ? ['start', 'end'] : []),
]
const factsOf = (r: SmRecord): Fact[] => [
  { key: 'start', label: 'Start Date', icon: <CalendarOutlined />, value: startOf(r) },
  ...(endOf(r) ? [{ key: 'end', label: 'End Date', icon: <CalendarOutlined />, value: endOf(r) }] : []),
  { key: 'location', label: 'Location', icon: <EnvironmentOutlined />, value: r.location },
  { key: 'driver', label: 'Driver', icon: <UserOutlined />, value: r.driver },
  { key: 'vehicle', label: 'Vehicle', icon: <CarOutlined />, value: r.vehicle },
  { key: 'job', label: 'Job Type', icon: <ToolOutlined />, value: r.jobType },
  { key: 'sno', label: 'S/No', icon: <FieldNumberOutlined />, value: r.sno },
].filter((f) => has(String(f.value)))
export const UNDER_KEYS = Object.keys(HEAD_DATA.data) as (keyof typeof HEAD_DATA.data)[]
/** The row below the header: the items the user chose, the automatic ones filled up in the usual order. */
export function topOf(r: SmRecord, told: string[]) {
  const list = factsOf(r).filter((f) => !told.includes(f.key))
  const there = (k: string) => list.some((f) => f.key === k)
  const { n, slots } = HEAD_DATA.get()
  const wanted: string[] = slots.slice(0, n)
  const free = ['start', 'end', 'location', 'driver', 'sno'].filter((k) => there(k) && !wanted.includes(k))
  return takeUnder(list, wanted.map((k) => k || free.shift() || '').filter(there), n)
}
export function Headline({ r, look }: { r: SmRecord; look: string }) {
  const sides: Side[] = [
    { label: 'Start Date', icon: <CalendarOutlined />, main: fmtDate(r.startDate), sub: has(r.startTime) && fmtTime(r.startTime) },
    { label: 'End Date', icon: <CalendarOutlined />, main: fmtDate(r.endDate), sub: r.endTime && fmtTime(r.endTime) },
  ]
  if (look === 'pair') return <Pair list={sides} />
  if (look === 'track') return (
    <div className="dm-track">
      <span><b>{sides[0].main}</b><span className="dm-sub">Start Date{sides[0].sub && <>, {sides[0].sub}</>}</span></span>
      <span className="way"><i aria-hidden /></span>
      <span><b>{sides[1].main}</b><span className="dm-sub">End Date{sides[1].sub && <>, {sides[1].sub}</>}</span></span>
    </div>
  )
  const f: HeadFacts = { sides, days: ['Start Date', dayjs(r.startDate), 'End Date', r.endDate ? dayjs(r.endDate) : null], daysNote: <span className="dm-sub">{[has(r.startTime) && fmtTime(r.startTime), r.endTime && fmtTime(r.endTime)].filter(Boolean).join(' to ')}</span> }
  return <Model look={look} f={f} />
}

/* ── Alerts ── */

export function issuesOf(r: SmRecord, onEdit: () => void): Issue[] {
  const [bad, open] = [toReplace(r), missing(r)]
  return [
    ...(bad.length ? [{ key: 'tyres', tone: 'warning' as const, label: `${count(bad.length, 'tyre')} to replace`, text: bad.map((t) => t.name).join(', ') }] : []),
    ...(open.length ? [{ key: 'gaps', tone: 'info' as const, label: 'Not filled in', text: open.join(', '), action: { label: 'Edit', onClick: onEdit } }] : []),
  ]
}

/* ── Basic Information ── */

export interface Basic { group: 'Job' | 'Date and time' | 'Notes'; item: FieldItem }
/** UAT's labels in UAT's order; a long text takes the full width. Left out: what the header says, and what has a section of its own. */
export function basicOf(r: SmRecord, m: Pick<Shared, 'joined' | 'apart' | 'attach'>, told: string[], off: string[]): Basic[] {
  const one = m.joined === 'one'
  const all: [string | undefined, Basic['group'], ...FieldItem][] = [
    ['sno', 'Job', 'S/No', r.sno],
    ['start', 'Date and time', 'Start Date', one ? startOf(r) : fmtDate(r.startDate)], ...(one ? [] : [['start', 'Date and time', 'Start Time', fmtTime(r.startTime)]] as [string, Basic['group'], ...FieldItem][]),
    ['end', 'Date and time', 'End Date', one ? endOf(r) : fmtDate(r.endDate)], ...(one ? [] : [['end', 'Date and time', 'End Time', fmtTime(r.endTime)]] as [string, Basic['group'], ...FieldItem][]),
    ['driver', 'Job', 'Driver', r.driver], ['location', 'Job', 'Location', r.location], ['vehicle', 'Job', 'Vehicle', r.vehicle], ['job', 'Job', 'Job Type', r.jobType],
    // An empty one stays a field, so "Empty fields" decides about it.
    ...(m.apart === 'own' && has(r.remarks) ? [] : [[undefined, 'Notes', 'Remarks', r.remarks, r.remarks.length > 40]] as [undefined, Basic['group'], ...FieldItem][]),
    ...(m.attach !== 'in' && has(r.attachment) ? [] : [[undefined, 'Notes', 'Attachment', r.attachment, (r.attachment ?? '').length > 40]] as [undefined, Basic['group'], ...FieldItem][]),
  ]
  return all.filter(([k, , l]) => !(k && told.includes(k)) && !off.includes(l)).map(([, group, ...item]) => ({ group, item }))
}

/* ── Additional Information ── */

const events = (r: SmRecord) => [{ name: 'Last Updated', ...r.updated }, { name: 'Created', ...r.created }, ...(r.reviewed ? [{ name: 'Reviewed', ...r.reviewed }] : [])]
/** Newest first, created last. */
export const recEvents = (r: SmRecord): RecEvent[] => { const [updated, created, ...rest] = events(r); return [...[updated, ...rest].sort((a, b) => b.on.localeCompare(a.on)), created].map((e) => ({ name: e.name, at: stamp(e.on), ago: ago(e.on), by: e.by })) }
export const recFields = (r: SmRecord, withAgo: boolean): FieldItem[] => events(r).flatMap((e): FieldItem[] => [[`${e.name} On`, withAgo ? <>{stamp(e.on)}<small>{ago(e.on)}</small></> : stamp(e.on)], [`${e.name} By`, e.by]])
