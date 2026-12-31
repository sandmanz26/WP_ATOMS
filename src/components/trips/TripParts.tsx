// Pieces shared by the trips drawer, details page and form: status tag,
// schedule block, route table and points, schedule preview and the actions.

import { useState, type ReactNode } from 'react'
import { Badge, Button, Dropdown, Modal, Select, Tag, Tooltip, Typography, message, type ModalProps } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import dayjs from 'dayjs'
import { sampleNow } from '../../sampleDay'
import {
  CalendarOutlined, CarOutlined, CaretDownFilled, CaretRightFilled, DeleteOutlined, DisconnectOutlined, DownOutlined, EditOutlined, ExclamationCircleFilled, EyeOutlined, UserOutlined,
} from '@ant-design/icons'
import type { AppPage } from '@/App'
import { describe, everyLabel, slotLabel } from './pattern'
import {
  OPEN, agoLabel, assignmentProblem, deleteTrip, fmtRange, markReviewed, periodOf, planFor, pointTime, tripName,
  type DriverAssignment, type Period, type Plannable, type Range, type Route, type Schedule, type Trip, type TripStatus,
} from './tripsData'
import './trips.css'

const { Text } = Typography

const COLOR: Record<TripStatus | Period, string> = {
  Active: 'success', Current: 'success', Upcoming: 'processing', Inactive: 'default', Passed: 'default',
}
export const TripTag = ({ status }: { status: TripStatus | Period }) => <Tag color={COLOR[status]} style={{ margin: 0, fontWeight: 400 }}>{status}</Tag>

export const Field = ({ label, children }: { label: string; children?: ReactNode }) => (
  <div className="tr-field"><span>{label}</span><div>{children || '-'}</div></div>
)

/** Date and time, with how long ago under it. */
export const when = (iso: string) => <>{dayjs(iso).format('DD MMM YYYY, h:mma')}<small>{agoLabel(iso)}</small></>

/** The design puts Cancel on the left and the main action on the right. */
export const splitFooter: ModalProps['footer'] = (_, { OkBtn, CancelBtn }) => (
  <div style={{ display: 'flex', justifyContent: 'space-between' }}><CancelBtn /><OkBtn /></div>
)

/** Deleting something: warning icon, the text lined up under the title. */
export function ConfirmDelete({ open, title, children, onCancel, onOk }: { open: boolean; title: string; children: ReactNode; onCancel: () => void; onOk: () => void }) {
  return (
    <Modal
      open={open} width={684} onCancel={onCancel} onOk={onOk} okText="Delete" okButtonProps={{ danger: true }} styles={{ body: { paddingInlineStart: 36, paddingBlock: 16 }, footer: { paddingInlineStart: 36 } }}
      footer={splitFooter} title={<><ExclamationCircleFilled style={{ color: '#faad14', fontSize: 22, marginInlineEnd: 14, verticalAlign: -3 }} />{title}</>}
    >
      {children}
    </Modal>
  )
}

/** A driver's days in a chip. */
export function DayChips({ schedule, slots }: { schedule: Schedule; slots: string[] }) {
  const labels = describe(schedule.pattern, slots)
  return <div className="tr-chips">{(labels.length ? labels : ['All active days']).map((w) => <span key={w}>{w}</span>)}</div>
}

/** "Week 1, Mon" with the week in bold. */
function SlotText({ text }: { text: string }) {
  const at = text.indexOf(', ')
  return <span>{at > 0 && <b>{text.slice(0, at)}</b>}{at > 0 ? text.slice(at) : text}</span>
}

function DriverCard({ schedule, driver: d, problem, compact }: { schedule: Schedule; driver: DriverAssignment; problem?: string; compact?: boolean }) {
  // The drawer uses a smaller card: no icon, date under the name, one bullet per day.
  if (compact)
    return (
      <div className="tr-driver">
        <div className="body">
          <div className="name">{d.name}</div>
          <div className="line">{fmtRange(d)}</div>
          <div style={{ color: 'rgba(0,0,0,0.65)' }}>{d.owner} <span className="dot" /> {d.vehicle}</div>
          <div className="tr-bullets">{describe(schedule.pattern, d.slots).length ? d.slots.map((s) => <SlotText key={s} text={slotLabel(schedule.pattern, s)} />) : <span>All active days</span>}</div>
        </div>
      </div>
    )
  return (
    <div className={`tr-driver${problem ? ' bad' : ''}`}>
      <span className="who"><UserOutlined /></span>
      <div className="body">
        <div className="name">{d.name} {problem && <ExclamationCircleFilled />}</div>
        <div className="line"><span>{d.vehicle}</span><span>{fmtRange(d)}</span></div>
        <div className="owner">{d.owner}</div>
        <DayChips schedule={schedule} slots={d.slots} />
        {problem && <div style={{ color: '#cf1322', marginTop: 8 }}>{problem}</div>}
      </div>
    </div>
  )
}

export interface ScheduleControls { onDrivers: () => void; onEdit: () => void; onDelete: () => void }

export function ScheduleBlock({ schedule, look = 'page', limit = 6, startOpen, controls, clashes = {} }: {
  schedule: Schedule
  /** page: grey block in a white card; form: white block on the page; drawer: compact. */
  look?: 'page' | 'form' | 'drawer'
  limit?: number
  /** Whether it starts open; by default only the current one does. */
  startOpen?: boolean
  controls?: ScheduleControls
  /** Clashes with other trips, by assignment id. */
  clashes?: Record<string, string>
}) {
  const drawer = look === 'drawer'
  const period = periodOf(schedule)
  const problemOf = (d: DriverAssignment) => assignmentProblem(schedule, d) ?? clashes[d.id]
  const count = schedule.drivers.length
  const broken = schedule.drivers.some(problemOf)
  const [opened, setOpen] = useState(drawer || (startOpen ?? period === 'Current'))
  const open = opened || broken
  const [all, setAll] = useState(false)
  const drivers = all ? schedule.drivers : schedule.drivers.slice(0, limit)
  const groups = describe(schedule.pattern, schedule.pattern.slots)
  return (
    <div className={`tr-schedule ${look}`} data-schedule>
      <div className="top">
        {!drawer && (
          <Button
            type="text" size="small" aria-label={open ? 'Hide drivers' : 'Show drivers'} aria-expanded={open} style={{ marginTop: 4 }}
            icon={open ? <CaretDownFilled style={{ color: '#1677ff' }} /> : <CaretRightFilled style={{ color: '#1677ff' }} />} onClick={() => setOpen(!open)}
          />
        )}
        <div className="text">
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div className="range">{fmtRange(schedule)}<TripTag status={period} /></div>
            {controls ? (
              <div style={{ display: 'flex', gap: 8 }}>
                <Button type={count ? 'default' : 'primary'} danger={broken} icon={<CarOutlined />} onClick={controls.onDrivers}>
                  Manage Driver {count > 0 && <Badge count={count} color={broken ? undefined : '#1677ff'} />}
                </Button>
                <Button aria-label="Edit active days" icon={<EditOutlined />} onClick={controls.onEdit} />
                <Button aria-label="Delete active days" icon={<DeleteOutlined />} onClick={controls.onDelete} />
              </div>
            ) : !drawer && <span className="tr-assigned"><CarOutlined /> {count} Driver Assigned</span>}
          </div>
          <Tooltip title={!open && groups.join('  •  ').length > 80 ? groups.join('  •  ') : undefined}>
            <div className={`pattern${open ? '' : ' closed'}`}>
              {look === 'form' && <CalendarOutlined style={{ marginInlineEnd: 8 }} />}
              <b>{everyLabel(schedule.pattern)}</b>
              {groups.map((g, i) => {
                const [head, tail] = g.split(' | ')
                return <span key={g}>{i === 0 ? ' — ' : ' • '}{tail ? <>{look === 'form' ? <b>{head} |</b> : `${head} |`} {tail}</> : head}</span>
              })}
            </div>
          </Tooltip>
          {!drawer && <div className="holiday">Public Holiday : {schedule.pattern.holiday}</div>}
        </div>
      </div>
      {open && count > 0 && <div className="tr-cards">{drivers.map((d) => <DriverCard key={d.id} schedule={schedule} driver={d} problem={problemOf(d)} compact={drawer} />)}</div>}
      {open && !drawer && count > limit && <Button type="link" style={{ padding: 0, marginTop: 8 }} onClick={() => setAll(!all)}>{all ? 'Show less data' : 'See all assignment'}</Button>}
    </div>
  )
}

export function RoutePointsModal({ route, startTime, open, onClose }: { route?: Route; startTime?: string; open: boolean; onClose: () => void }) {
  return (
    <Modal open={open && !!route} onCancel={onClose} footer={null} width={800} title="Route Details">
      <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: 16 }}>
        <thead>
          <tr style={{ textAlign: 'left', fontSize: 12 }}><th style={{ paddingBottom: 8 }}>Point Description</th><th style={{ width: 64, paddingBottom: 8 }}>Pax</th><th style={{ width: 96, paddingBottom: 8 }}>{startTime ? 'Timestamp' : 'Minutes'}</th></tr>
        </thead>
        <tbody>
          {route?.points.map((p, i) => (
            <tr key={i} style={{ borderBottom: i < route.points.length - 1 ? '1px solid #f0f0f0' : undefined }}>
              <td style={{ padding: '14px 16px 14px 0' }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <span style={{ width: 24, height: 24, borderRadius: '50%', background: '#1677ff', color: '#fff', display: 'grid', placeItems: 'center', flexShrink: 0 }}>{i + 1}</span>
                  <div>{p.description}{p.waitMinutes && <div style={{ fontSize: 12, color: 'rgba(0,0,0,0.45)' }}>Wait time: {p.waitMinutes} min</div>}</div>
                </div>
              </td>
              <td>{p.pax ?? '-'}</td>
              <td>{startTime ? pointTime(startTime, p) : `+${p.offset}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </Modal>
  )
}

/** The linked route; the form adds an unlink button. */
export function RouteTable({ route, startTime, onUnlink }: { route: Route; startTime?: string; onUnlink?: () => void }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <Table<Route>
        rowKey="code" pagination={false} dataSource={[route]} scroll={{ x: 1060 }}
        columns={[
          {
            title: 'Route Code', width: 150, fixed: onUnlink ? undefined : 'left',
            render: () => <>
              <Button type="link" style={{ padding: 0, height: 'auto', textDecoration: 'underline', whiteSpace: 'normal', textAlign: 'start' }} onClick={() => setOpen(true)}>{route.code}</Button>
              {route.status === 'Removed' && <Text type="danger" strong style={{ display: 'block', fontSize: 12 }}>Removed from system</Text>}
            </>,
          },
          { title: 'Bus Label', width: 150, dataIndex: 'busLabel' },
          { title: 'First Point', width: 210, render: () => <Text style={{ fontSize: 12 }}>{route.points[0].description}</Text> },
          { title: 'Last Point', width: 210, render: () => <Text style={{ fontSize: 12 }}>{route.points[route.points.length - 1].description}</Text> },
          { title: 'Route Type', width: 115, dataIndex: 'type' },
          { title: 'Route Status', width: 130, dataIndex: 'status' },
          {
            title: 'Action', width: 95, align: onUnlink ? 'left' : 'center', fixed: onUnlink ? 'right' : undefined,
            render: () => <>
              <Button type="text" aria-label="View route points" icon={<EyeOutlined />} onClick={() => setOpen(true)} />
              {onUnlink && <Tooltip title="Unlink route"><Button type="text" aria-label="Unlink route" icon={<DisconnectOutlined />} onClick={onUnlink} /></Tooltip>}
            </>,
          },
        ]}
      />
      <RoutePointsModal route={route} startTime={startTime} open={open} onClose={() => setOpen(false)} />
    </>
  )
}

const swatch = (color: string, label: string) => (
  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><span style={{ width: 24, height: 24, borderRadius: 6, background: color }} />{label}</span>
)

/** A month with what runs on each day and who drives. Shared by the preview and the calendar look. */
export function TripCalendar({ plan, range }: { plan: Plannable; range: Range }) {
  const first = dayjs(range.start)
  // A trip without an end date can still be browsed two years ahead.
  const last = range.end === OPEN ? first.add(2, 'year') : dayjs(range.end)
  const [month, setMonth] = useState(() => {
    const now = sampleNow()
    return (now.isBefore(first) ? first : now.isAfter(last) ? last : now).startOf('month')
  })
  const top = month.startOf('week')
  const weeks = Math.ceil((month.day() + month.daysInMonth()) / 7)
  const days = Array.from({ length: weeks * 7 }, (_, i) => top.add(i, 'day'))
  const years = Array.from({ length: last.year() - first.year() + 1 }, (_, i) => first.year() + i)
  return (
    <>
      <div style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', margin: '0 0 16px' }}>
        <div style={{ display: 'flex', gap: 16, border: '1px solid #f0f0f0', borderRadius: 6, padding: '3px 8px' }}>{swatch('#e6f4ff', 'Active days')}{swatch('#d9d9d9', 'Blackout days')}</div>
        <div style={{ display: 'flex', gap: 8 }}>
          <Select aria-label="Year" value={month.year()} onChange={(y) => setMonth(month.year(y))} options={years.map((y) => ({ value: y, label: y }))} />
          <Select aria-label="Month" style={{ width: 80 }} value={month.month()} onChange={(m) => setMonth(month.month(m))} options={Array.from({ length: 12 }, (_, m) => ({ value: m, label: dayjs('2026-01-01').month(m).format('MMM') }))} />
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: '0 8px' }}>
        {['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => <Text key={d} strong style={{ textAlign: 'right', padding: '2px 8px' }}>{d}</Text>)}
        {days.map((d) => {
          const p = planFor(plan, d)
          const today = d.isSame(sampleNow(), 'day')
          return (
            <div
              key={d.format('YYYY-MM-DD')} data-date={d.format('YYYY-MM-DD')} data-plan={p.blackout ? 'blackout' : p.active ? 'active' : 'none'}
              style={{ minHeight: 88, borderTop: `2px solid ${today ? '#1677ff' : '#f0f0f0'}`, padding: '4px 8px', background: p.blackout ? '#f0f0f0' : p.active ? '#e6f4ff' : undefined, opacity: d.month() === month.month() ? 1 : 0.4 }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', gap: 4 }}>
                <span style={{ fontSize: 11, color: '#cf1322', lineHeight: '14px', paddingTop: 4 }}>{p.holiday}</span><span style={today ? { color: '#1677ff', fontWeight: 600 } : undefined}>{d.format('DD')}</span>
              </div>
              {p.active && (p.driver
                ? (
                  <div style={{ fontSize: 12, lineHeight: '18px' }}>
                    <Text strong style={{ fontSize: 12 }}>{p.driver.name}</Text>
                    <div style={{ color: 'rgba(0,0,0,0.65)' }}>{p.driver.vehicle}</div>
                    <div style={{ color: 'rgba(0,0,0,0.45)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.driver.owner}</div>
                  </div>
                )
                : <Text style={{ fontSize: 12, color: '#ad6800' }}>No driver</Text>)}
            </div>
          )
        })}
      </div>
    </>
  )
}

export function PreviewButton({ plan, range, as, draw }: { /** What stands in the dialog; the calendar without it. */ draw?: (plan: Plannable, range: Range) => ReactNode; plan: Plannable; range?: Range; /** Draws the button another way. */ as?: (now: ReactNode, open: () => void, disabled: boolean) => ReactNode }) {
  const [open, setOpen] = useState(false)
  const button = <Button icon={<CalendarOutlined />} disabled={!range} onClick={() => setOpen(true)}>Schedule Preview</Button>
  return (
    <>
      {as ? as(button, () => setOpen(true), !range) : button}
      {/* Mounted on open, so it always starts on the right month. */}
      {open && range && (
        <Modal open onCancel={() => setOpen(false)} footer={null} width={1150} title="Schedule Preview" style={{ top: 40 }} rootClassName="tp-dialog">
          {draw?.(plan, range) ?? <div style={{ marginTop: 16 }}><TripCalendar plan={plan} range={range} /></div>}
        </Modal>
      )}
    </>
  )
}

/** Actions menu and Edit button (drawer 13296:160716), with the delete confirmation (13671:162579). */
export function TripActions({ trip, onNavigate, onChanged, onDeleted }: { trip: Trip; onNavigate: (page: AppPage) => void; onChanged: () => void; onDeleted: () => void }) {
  const [confirming, setConfirming] = useState(false)
  return (
    <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
      <Dropdown
        trigger={['click']} placement="bottomLeft"
        menu={{
          items: [
            { key: 'delete', label: 'Delete', danger: true }, { type: 'divider' }, { key: 'history', label: 'View Change History' },
            ...(trip.needsReview ? [{ key: 'review', label: 'Mark as Reviewed' }] : []),
          ],
          onClick: ({ key }) => {
            if (key === 'delete') setConfirming(true)
            else if (key === 'history') onNavigate({ type: 'trip-history', tripId: trip.id })
            else {
              markReviewed(trip)
              message.success(`Changes to ${tripName(trip)} have been reviewed`)
              onChanged()
            }
          },
        }}
      >
        <Button style={{ width: 136, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>Actions <DownOutlined style={{ fontSize: 10, color: 'rgba(0,0,0,0.25)' }} /></Button>
      </Dropdown>
      <Button type="primary" onClick={() => onNavigate({ type: 'trip-edit', tripId: trip.id })}>Edit</Button>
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
    </div>
  )
}
