// Product team's Trip design (page and drawer), from their two references:
// a details page with four stat cards, Schedule / Route on the left and
// Trip details / Instructions / Record on the right; and a drawer with a stat
// strip and TRIP / SCHEDULE / INSTRUCTIONS / BLACKOUT DAYS label rows.
// Data and actions are the app's own (tripsData, TripParts, view).

import { useRef, useState, type ReactNode } from 'react'
import { Avatar, Button, Dropdown, Modal, Popover, Segmented, Tag, Typography, message } from 'antd'
import { CalendarOutlined, EllipsisOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import type { AppPage } from '@/App'
import type { PageProps } from '../designs'
import type { DrawerBodyProps } from './F1'
import { WEEKDAYS, isEveryDate, sortSlots, type Pattern } from '../pattern'
import {
  OPEN, agoLabel, deleteTrip, fmtDate, fmtEnd, markReviewed, nextFutureEdit, periodOf, pointTime, tripName, tripStatus,
  type DriverAssignment, type Period, type Range, type Schedule, type Trip,
} from '../tripsData'
import { ConfirmDelete, RoutePointsModal, TripCalendar, TripTag } from '../TripParts'
import { daysText, gapsOf, mainSchedule, patternText, place } from '../view'
import './P1.css'

const { Text } = Typography
const PERIODS: Period[] = ['Current', 'Upcoming', 'Passed']

/* ── Text ── */

const t12 = (hhmm: string) => dayjs(`2026-01-01T${hhmm}`)
/** "7:05 – 8:10 AM", or "11:30 AM – 12:20 PM" across noon. */
function serviceTime(t: Trip) {
  const a = t12(t.startTime), b = t12(t.endTime)
  return a.format('A') === b.format('A') ? `${a.format('h:mm')} – ${b.format('h:mm A')}` : `${a.format('h:mm A')} – ${b.format('h:mm A')}`
}
/** "04 – 11 Dec 2026", "04 Dec – 11 Jan 2027", "From 04 Dec 2026". */
function shortRange(r: Range) {
  if (r.end === OPEN) return `From ${fmtDate(r.start)}`
  const a = dayjs(r.start), b = dayjs(r.end)
  if (a.isSame(b, 'month')) return `${a.format('DD')} – ${b.format('DD MMM YYYY')}`
  if (a.isSame(b, 'year')) return `${a.format('DD MMM')} – ${b.format('DD MMM YYYY')}`
  return `${fmtDate(r.start)} – ${fmtDate(r.end)}`
}
const longRange = (r: Range) => `${fmtDate(r.start)} – ${fmtEnd(r.end)}`
const titleOf = (t: Trip) => `${tripName(t)} · ${t12(t.startTime).format('h:mm A')}`
const subOf = (t: Trip) => [t.customerCode ?? 'No customer', t.tripType, t.bookingType ?? 'Not applicable'].join(' · ')
const stamp = (r: Trip['created']) => `${dayjs(r.on).format('DD MMM YYYY, h:mm A')} · ${r.by}`
const initials = (name: string) => name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
const blackoutDays = (b: Range) => dayjs(b.end).diff(dayjs(b.start), 'day') + 1
const HOLIDAY_PAGE: Record<Pattern['holiday'], string> = { None: 'public holidays excluded', All: 'runs on public holidays', 'Active days only': 'public holidays on active days only' }

/* ── Shared pieces ── */

/** The ⋯ menu: the app's own trip actions, plus Schedule Preview. */
function MoreMenu({ trip, onNavigate, onChanged, onDeleted }: { trip: Trip; onNavigate: (p: AppPage) => void; onChanged: () => void; onDeleted: () => void }) {
  const [confirming, setConfirming] = useState(false)
  const [preview, setPreview] = useState(false)
  return (
    <>
      <Dropdown
        trigger={['click']} placement="bottomRight"
        menu={{
          items: [
            { key: 'preview', label: 'Schedule Preview', icon: <CalendarOutlined />, disabled: !trip.schedules.length },
            { key: 'history', label: 'View Change History' },
            ...(trip.needsReview ? [{ key: 'review', label: 'Mark as Reviewed' }] : []),
            { type: 'divider' as const },
            { key: 'delete', label: 'Delete', danger: true },
          ],
          onClick: ({ key }) => {
            if (key === 'delete') setConfirming(true)
            else if (key === 'preview') setPreview(true)
            else if (key === 'history') onNavigate({ type: 'trip-history', tripId: trip.id })
            else {
              markReviewed(trip)
              message.success(`Changes to ${tripName(trip)} have been reviewed`)
              onChanged()
            }
          },
        }}
      >
        <Button aria-label="More actions" icon={<EllipsisOutlined />} />
      </Dropdown>
      {preview && (
        <Modal open onCancel={() => setPreview(false)} footer={null} width={1150} title="Schedule Preview" style={{ top: 40 }}>
          <div style={{ marginTop: 16 }}><TripCalendar plan={trip} range={trip} /></div>
        </Modal>
      )}
      <ConfirmDelete
        open={confirming} onCancel={() => setConfirming(false)} title={`Are you sure you want to delete ${tripName(trip)}?`}
        onOk={() => {
          deleteTrip(trip.id)
          setConfirming(false)
          message.success(`${tripName(trip)} has been deleted`)
          onDeleted()
        }}
      >
        <p style={{ marginTop: 0 }}>This trip will be permanently deleted. To proceed, please select Delete.</p>
        <p>Are you sure you want to continue?</p>
      </ConfirmDelete>
    </>
  )
}

/** Driver details, opened from View driver. */
function DriverPopover({ s, d, children }: { s: Schedule; d: DriverAssignment; children: ReactNode }) {
  const rows: [string, ReactNode][] = [
    ['Phone', d.phone || '–'], ['Vehicle', d.vehicle], ['Fleet owner', `${d.owner} · ${d.ownerPhone}`], ['Dates', longRange(d)], ['Days', daysText(s, d.slots)],
  ]
  return (
    <Popover
      trigger="click" placement="leftTop" title={d.name}
      content={<dl className="p1-pop">{rows.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>}
    >
      {children}
    </Popover>
  )
}

/** Mon–Sun chips with the active days filled; one row per week of a multi-week cycle, else the pattern in words. */
function DayChips({ s, size }: { s: Schedule; size: 'page' | 'drawer' }) {
  const p = s.pattern
  if (p.unit !== 'week' || isEveryDate(p)) {
    if (isEveryDate(p)) return <div className={`p1-chips ${size}`}>{WEEKDAYS.map((w) => <span key={w} className="on">{w}</span>)}</div>
    return <div className="p1-pattern">{patternText(s)}</div>
  }
  const slots = sortSlots(p.slots)
  const weeks = Array.from({ length: p.every }, (_, i) => i + 1)
  return (
    <div className={`p1-weeks ${size}`}>
      {weeks.map((w) => (
        <div key={w} className="p1-week">
          {p.every > 1 && <span className="wk">Week {w}</span>}
          <div className={`p1-chips ${size}`}>{WEEKDAYS.map((name, i) => <span key={name} className={slots.includes(`${w}:${i + 1}`) ? 'on' : undefined}>{name}</span>)}</div>
        </div>
      ))}
    </div>
  )
}

/* ── Page ── */

const Card = ({ title, extra, children, flush }: { title: string; extra?: ReactNode; children: ReactNode; flush?: boolean }) => (
  <section className="p1-card">
    <header><h2>{title}</h2>{extra}</header>
    <div className={flush ? 'body flush' : 'body'}>{children}</div>
  </section>
)
const Pair = ({ label, children }: { label: string; children?: ReactNode }) => <div className="p1-pair"><span>{label}</span><div>{children || 'None'}</div></div>

function ScheduleTable({ trip, s, onNavigate }: { trip: Trip; s: Schedule; onNavigate: (p: AppPage) => void }) {
  const gaps = gapsOf(s)
  return (
    <table className="p1-table">
      <thead><tr><th style={{ width: '32%' }}>Driver</th><th style={{ width: '24%' }}>Vehicle</th><th>Days</th><th aria-label="Action" /></tr></thead>
      <tbody>
        {s.drivers.map((d) => (
          <tr key={d.id}>
            <td>{d.name}</td><td>{d.vehicle}</td><td>{daysText(s, d.slots)}</td>
            <td className="act"><DriverPopover s={s} d={d}><Button type="link" size="small">View driver</Button></DriverPopover></td>
          </tr>
        ))}
        {(gaps.length > 0 || !s.drivers.length) && (
          <tr className="gap">
            <td className="un">Unassigned</td><td>—</td><td>{daysText(s, gaps.length ? gaps : s.pattern.slots)}</td>
            <td className="act"><Button type="link" size="small" onClick={() => onNavigate({ type: 'trip-edit', tripId: trip.id })}>Assign driver</Button></td>
          </tr>
        )}
      </tbody>
    </table>
  )
}

function ScheduleCard({ trip, onNavigate }: { trip: Trip; onNavigate: (p: AppPage) => void }) {
  const [period, setPeriod] = useState<Period>(() => PERIODS.find((p) => trip.schedules.some((s) => periodOf(s) === p)) ?? 'Current')
  const count = (p: Period) => trip.schedules.filter((s) => periodOf(s) === p).length
  const schedules = trip.schedules.filter((s) => periodOf(s) === period)
  const blackouts = trip.blackouts.filter((b) => periodOf(b) === period)
  const tabs = (
    <Segmented<Period>
      value={period} onChange={setPeriod}
      options={PERIODS.map((p) => ({ value: p, label: p !== 'Current' && count(p) ? `${p} · ${count(p)}` : p }))}
    />
  )
  return (
    <Card title="Schedule" extra={tabs}>
      {schedules.length ? schedules.map((s) => (
        <div key={s.id} className="p1-sched">
          <div className={`p1-sched-top${s.pattern.unit === 'week' && s.pattern.every > 1 ? ' multi' : ''}`}>
            <DayChips s={s} size="page" />
            <span className="muted">{longRange(s)} · {HOLIDAY_PAGE[s.pattern.holiday]}</span>
          </div>
          <ScheduleTable trip={trip} s={s} onNavigate={onNavigate} />
        </div>
      )) : (
        <div className="p1-empty">
          <span>{trip.schedules.length ? `No ${period.toLowerCase()} schedule` : 'No schedule yet'}</span>
          {!trip.schedules.length && <Button type="link" size="small" onClick={() => onNavigate({ type: 'trip-edit', tripId: trip.id })}>Add active days</Button>}
        </div>
      )}
      <h3 className="p1-sub">Blackout days</h3>
      {blackouts.length
        ? <div className="p1-blackouts">{blackouts.map((b) => <div key={b.start}><span>{longRange(b)}</span><span className="muted">{blackoutDays(b)} day{blackoutDays(b) > 1 ? 's' : ''}</span></div>)}</div>
        : <div className="p1-blackouts none"><div><span className="muted">None</span></div></div>}
    </Card>
  )
}

function RouteCard({ trip }: { trip: Trip }) {
  const [open, setOpen] = useState(false)
  const r = trip.route
  if (!r) return <Card title="Route"><span className="muted">No linked route</span></Card>
  const first = r.points[0], last = r.points[r.points.length - 1]
  const mid = r.points.length - 2
  const label = (i: number) => { const p = place(r.points[i]); return `${p.kind ? `(${p.kind}) ` : ''}${p.name}${p.address ? `, ${p.address.split(',')[0]}` : ''}` }
  return (
    <Card title="Route" extra={<Button type="link" className="p1-link" onClick={() => setOpen(true)}>Open route {r.code}</Button>}>
      {r.status === 'Removed' && <Tag color="error" style={{ marginBottom: 12 }}>Route removed from system</Tag>}
      <ol className="p1-stops">
        <li className="first"><b>{label(0)}</b><small>First point · {pointTime(trip.startTime, first)}</small></li>
        {mid > 0 && <li className="mid"><button type="button" onClick={() => setOpen(true)}>{mid} intermediate stop{mid > 1 ? 's' : ''}</button></li>}
        <li className="last"><b>{label(r.points.length - 1)}</b><small>Last point · {pointTime(trip.startTime, last)}</small></li>
      </ol>
      <RoutePointsModal route={r} startTime={trip.startTime} open={open} onClose={() => setOpen(false)} />
    </Card>
  )
}

export function Page({ trip, onNavigate, onChanged }: PageProps) {
  const edit = nextFutureEdit(trip)
  return (
    <div className="p1-page">
      <header className="p1-head">
        <div>
          <div className="p1-title"><h1>{titleOf(trip)}</h1><TripTag status={tripStatus(trip)} /></div>
          <p className="muted">{subOf(trip)}</p>
        </div>
        <div className="p1-actions">
          <MoreMenu trip={trip} onNavigate={onNavigate} onChanged={onChanged} onDeleted={() => onNavigate({ type: 'trips' })} />
          <Button onClick={() => onNavigate({ type: 'trip-history', tripId: trip.id })}>Change history</Button>
          <Button type="primary" onClick={() => onNavigate({ type: 'trip-edit', tripId: trip.id })}>Edit trip</Button>
        </div>
      </header>
      <div className="p1-stats">
        <div><span>Service time</span><b>{serviceTime(trip)}</b></div>
        <div><span>Effective period</span><b>{fmtDate(trip.start)} → {fmtEnd(trip.end)}</b></div>
        <div><span>Capacity</span><b>{trip.capacity} pax</b></div>
        <div><span>Next future edit</span><b className={edit ? undefined : 'none'}>{edit ? fmtDate(edit.effectiveOn) : 'None scheduled'}</b></div>
      </div>
      <div className="p1-cols">
        <div className="p1-main">
          <ScheduleCard trip={trip} onNavigate={onNavigate} />
          <RouteCard trip={trip} />
        </div>
        <aside className="p1-side">
          <Card title="Trip details">
            <div className="p1-grid">
              <Pair label="Customer code">{trip.customerCode}</Pair>
              <Pair label="Contract ID">{trip.contractId && <Text className="p1-code" copyable={{ text: trip.contractId }}>{trip.contractId}</Text>}</Pair>
              <Pair label="Trip type">{trip.tripType}</Pair>
              <Pair label="Booking type">{trip.bookingType ?? 'Not applicable'}</Pair>
              <Pair label="Bus label">{trip.route?.busLabel}</Pair>
              <Pair label="Next future edit">{edit ? fmtDate(edit.effectiveOn) : 'None scheduled'}</Pair>
            </div>
          </Card>
          <Card title="Instructions">
            <div className="p1-list">
              <Pair label="To driver">{trip.instructions}</Pair>
              <Pair label="Customer requests">{trip.customerRequests}</Pair>
            </div>
          </Card>
          <Card title="Record">
            <dl className="p1-record">
              <div><dt>Created</dt><dd>{stamp(trip.created)}</dd></div>
              <div><dt>Last updated</dt><dd>{stamp(trip.updated)}<small>{agoLabel(trip.updated.on)}</small></dd></div>
            </dl>
          </Card>
        </aside>
      </div>
    </div>
  )
}

/* ── Drawer ── */

const Row = ({ label, children }: { label: string; children?: ReactNode }) => <div className="p1-row"><span>{label}</span><div>{children || 'None'}</div></div>

function DrawerSchedule({ trip, onDetails, onEdit, onPreview }: { trip: Trip; onDetails: () => void; onEdit: () => void; onPreview: () => void }) {
  const s = mainSchedule(trip)
  if (!s) return <><h3 className="p1-cap">Schedule</h3><div className="p1-none">No schedule yet <Button type="link" size="small" onClick={onEdit}>Add active days</Button></div></>
  const gaps = gapsOf(s)
  const more = trip.schedules.length - 1
  return (
    <>
      <div className="p1-cap-row">
        <h3 className="p1-cap">Schedule</h3>
        <span className="muted">{shortRange(s)} · Public holidays: {s.pattern.holiday.toLowerCase()}<Button type="link" size="small" icon={<CalendarOutlined />} className="p1-prev" onClick={onPreview}>Preview</Button></span>
      </div>
      <DayChips s={s} size="drawer" />
      <div className="p1-drivers">
        {s.drivers.map((d) => (
          <div key={d.id} className="p1-driver">
            <Avatar size={32} className="av" style={{ fontSize: 12 }}>{initials(d.name)}</Avatar>
            <div className="who"><b>{d.name}</b><span>{d.owner} · {daysText(s, d.slots)}</span></div>
            <Tag className="veh">{d.vehicle}</Tag>
            <DriverPopover s={s} d={d}><Button type="link" size="small">View</Button></DriverPopover>
          </div>
        ))}
        {(gaps.length > 0 || !s.drivers.length) && (
          <div className="p1-driver gap">
            <Avatar size={32} className="av" style={{ fontSize: 12 }}>?</Avatar>
            <div className="who"><b>Unassigned</b><span>{daysText(s, gaps.length ? gaps : s.pattern.slots)}</span></div>
            <Button type="link" size="small" onClick={onEdit}>Assign driver</Button>
          </div>
        )}
      </div>
      {more > 0 && <Button type="link" size="small" className="p1-more" onClick={onDetails}>{more} more schedule{more > 1 ? 's' : ''} on the full page</Button>}
    </>
  )
}

/**
 * The drawer only receives ready-made elements: `actions` (the app's TripActions:
 * Actions menu, Edit, delete confirmation) and `bar` (See full details, close).
 * Both are kept, so delete, history, review, edit, expand and close behave as
 * everywhere else; P1.css restyles them into the ⋮ button, "Edit trip", the
 * expand icon and the close icon of the product design.
 */
export function Drawer({ trip, bar, actions, onDetails }: DrawerBodyProps) {
  const [routeOpen, setRouteOpen] = useState(false)
  const [preview, setPreview] = useState(false)
  const own = useRef<HTMLDivElement>(null)
  const edit = nextFutureEdit(trip)
  const toEdit = () => own.current?.querySelector<HTMLButtonElement>('.p1-acts .ant-btn-primary')?.click()
  const r = trip.route
  const ends = r && `${place(r.points[0]).name} – ${place(r.points[r.points.length - 1]).name}`
  return (
    <div className="p1-drawer" ref={own}>
      <header className="p1-dhead">
        <div className="p1-dtitle">
          <div className="p1-title"><h1>{titleOf(trip)}</h1><TripTag status={tripStatus(trip)} /></div>
          <p className="muted">{subOf(trip)}</p>
        </div>
        <div className="p1-dactions">
          <div className="p1-acts">{actions}</div>
          <span className="p1-vr" />
          {bar}
        </div>
      </header>
      <div className="p1-dscroll">
        <div className="p1-strip">
          <div><span>Service time</span><b>{serviceTime(trip)}</b></div>
          <div><span>Effective</span><b>{shortRange(trip)}</b></div>
          <div><span>Capacity</span><b>{trip.capacity} pax</b></div>
        </div>
        <div className="p1-dbody">
          <section>
            <h3 className="p1-cap">Trip</h3>
            <Row label="Customer">{trip.customerCode}</Row>
            <Row label="Linked route">{r && <span className="p1-ellipsis" title={ends}><button type="button" className="p1-a" onClick={() => setRouteOpen(true)}>{r.code}</button><span className="muted"> · {ends}</span></span>}{r?.status === 'Removed' && <Text type="danger" style={{ fontSize: 12 }}>Removed from system</Text>}</Row>
            <Row label="Trip type">{trip.tripType}</Row>
            <Row label="Booking type">{trip.bookingType ?? 'Not applicable'}</Row>
            <Row label="Contract">{trip.contractId}</Row>
            <Row label="Next future edit">{edit ? fmtDate(edit.effectiveOn) : 'None scheduled'}</Row>
          </section>
          <section><DrawerSchedule trip={trip} onDetails={onDetails} onEdit={toEdit} onPreview={() => setPreview(true)} /></section>
          <section>
            <h3 className="p1-cap">Instructions</h3>
            <Row label="To driver">{trip.instructions}</Row>
            <Row label="Customer requests">{trip.customerRequests}</Row>
          </section>
          <section>
            <h3 className="p1-cap">Blackout days</h3>
            {trip.blackouts.length
              ? trip.blackouts.map((b) => <div key={b.start} className="p1-brow"><span>{longRange(b)}</span><span className="muted">{blackoutDays(b)} day{blackoutDays(b) > 1 ? 's' : ''} · {periodOf(b)}</span></div>)
              : <div className="p1-none">None</div>}
          </section>
        </div>
      </div>
      <RoutePointsModal route={r} startTime={trip.startTime} open={routeOpen} onClose={() => setRouteOpen(false)} />
      {preview && (
        <Modal open onCancel={() => setPreview(false)} footer={null} width={1150} title="Schedule Preview" style={{ top: 40 }}>
          <div style={{ marginTop: 16 }}><TripCalendar plan={trip} range={trip} /></div>
        </Modal>
      )}
    </div>
  )
}
