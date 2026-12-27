// The Daily Schedule timeline (DSC-01…06): a sticky left column (Timeline / Unassigned / one row
// per driver) beside a horizontally scrolling 30-minute grid from 12:00 AM to 6:00 AM next day.
// Trips stack into lanes per row; a red line with an HH:mm tag marks "now" on today's date.

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Button, Tag, Tooltip } from 'antd'
import { DownOutlined, ExclamationCircleOutlined, PushpinOutlined, RightOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import {
  DAY_END, LANE_GAP, LANE_H, LEFT_W, PX_PER_MIN, ROW_PAD, SLOT_MIN, SLOT_W, TODAY,
  fmtMin, packLanes, rowHeight, tripLabel, type Driver, type ScheduleTrip,
} from './dailyScheduleData'

const TIMELINE_W = (DAY_END / SLOT_MIN) * SLOT_W
/** Where "now" sits from the grid's left edge after load (measured on DSC-02…06). */
const NOW_OFFSET = 185
/** The "n Trips Hidden" chip's distance from the visible timeline's left edge. */
const CHIP_OFFSET = 205

const nowMinutes = () => { const d = dayjs(); return d.hour() * 60 + d.minute() }

function useNow(): number {
  const [now, setNow] = useState(nowMinutes)
  useEffect(() => { const id = window.setInterval(() => setNow(nowMinutes()), 30_000); return () => window.clearInterval(id) }, [])
  return now
}

export function StatusTag({ status }: { status: ScheduleTrip['status'] }) {
  return status === 'Pending Confirmation'
    ? <Tag className="dsc-tag dsc-tag-pending">{status}</Tag>
    : <Tag className="dsc-tag" color="success">{status}</Tag>
}

function TripBlock({ trip, lane }: { trip: ScheduleTrip; lane: number }) {
  return (
    <div
      className="dsc-trip"
      style={{ left: trip.start * PX_PER_MIN, width: (trip.end - trip.start) * PX_PER_MIN, top: ROW_PAD + lane * (LANE_H + LANE_GAP), height: LANE_H }}
    >
      <div className="dsc-trip-inner">
        <div className="dsc-trip-time">{fmtMin(trip.start)}</div>
        <div className="dsc-trip-label">{tripLabel(trip)}</div>
        <StatusTag status={trip.status} />
      </div>
    </div>
  )
}

function Lanes({ trips }: { trips: ScheduleTrip[] }) {
  const { lane } = packLanes(trips)
  return <>{trips.map((x) => <TripBlock key={x.id} trip={x} lane={lane[x.id]} />)}</>
}

export default function ScheduleGrid({ date, drivers, trips, unassignedCount, pinned, onTogglePin, pinLocked, unassignedOpen, onToggleUnassigned, footer }: {
  date: string
  drivers: Driver[]
  /** Trips shown (already filtered). */
  trips: ScheduleTrip[]
  /** Unassigned count for the label (the day's total, not the filtered one). */
  unassignedCount: number
  pinned: string[]
  onTogglePin?: (id: string) => void
  /** Edit page: pins show their state but cannot be changed. */
  pinLocked?: boolean
  unassignedOpen: boolean
  onToggleUnassigned: () => void
  footer?: ReactNode
}) {
  const scroller = useRef<HTMLDivElement>(null)
  const [scrollLeft, setScrollLeft] = useState(0)
  const now = useNow()
  const isToday = date === TODAY

  // Bring "now" (or 6:00 AM on other days) into view when the date changes.
  useLayoutEffect(() => {
    const el = scroller.current
    if (el) { el.scrollLeft = Math.max(0, (isToday ? now : 6 * 60) * PX_PER_MIN - NOW_OFFSET); setScrollLeft(el.scrollLeft) }
  }, [date]) // eslint-disable-line react-hooks/exhaustive-deps

  const unassigned = trips.filter((x) => !x.driverId)
  const uLanes = packLanes(unassigned).lanes
  const slots = Array.from({ length: DAY_END / SLOT_MIN }, (_, i) => i * SLOT_MIN)

  return (
    <div className="dsc-grid">
      <div className="dsc-scroll" ref={scroller} onScroll={(e) => setScrollLeft(e.currentTarget.scrollLeft)}>
        <div className="dsc-canvas" style={{ width: LEFT_W + TIMELINE_W }}>
          {/* Header */}
          <div className="dsc-row">
            <div className="dsc-left dsc-head-left">Timeline</div>
            <div className="dsc-time" style={{ width: TIMELINE_W }}>
              <div className="dsc-head-labels">
                {slots.map((m) => <div key={m} className="dsc-head-slot" style={{ width: SLOT_W }}>{fmtMin(m)}</div>)}
              </div>
              <div className="dsc-head-sub">
                {isToday && now * PX_PER_MIN >= scrollLeft && <span className="dsc-now-tag" style={{ left: now * PX_PER_MIN }}>{dayjs().format('HH:mm')}</span>}
              </div>
            </div>
          </div>

          {/* Unassigned */}
          <div className="dsc-row dsc-unassigned" style={{ height: unassignedOpen ? rowHeight(uLanes) : 49 }}>
            <div className="dsc-left dsc-u-left">
              <span className="dsc-u-tag" role="button" tabIndex={0} onClick={onToggleUnassigned} onKeyDown={(e) => e.key === 'Enter' && onToggleUnassigned()}>
                {unassignedOpen ? <DownOutlined /> : <RightOutlined />}
                Unassigned ({unassignedCount} trips)
              </span>
            </div>
            <div className="dsc-time dsc-lines" style={{ width: TIMELINE_W }}>
              {unassignedOpen
                ? <Lanes trips={unassigned} />
                : unassigned.length > 0 && (
                  <span className="dsc-hidden-chip" role="button" tabIndex={0} onClick={onToggleUnassigned} style={{ left: LEFT_W + CHIP_OFFSET }}>
                    <ExclamationCircleOutlined /> {unassigned.length} Trips Hidden
                  </span>
                )}
            </div>
          </div>

          {/* Drivers */}
          {drivers.map((d) => {
            const own = trips.filter((x) => x.driverId === d.id)
            const on = pinned.includes(d.id)
            return (
              <div key={d.id} className="dsc-row dsc-driver" style={{ height: rowHeight(packLanes(own).lanes) }}>
                <div className="dsc-left dsc-d-left">
                  <div className="dsc-d-text">
                    <div className="dsc-d-name">{d.name}</div>
                    <div>{d.vehicle ? `${d.vehicle} (${d.capacity})` : 'No Vehicle'} • {d.phone}</div>
                    <div className="dsc-ellipsis">{d.fleetOwner}</div>
                  </div>
                  <Tooltip title={pinLocked ? undefined : on ? 'Unpin driver' : 'Pin driver'}>
                    <Button
                      size="small" type="text" aria-label={`Pin ${d.name}`} aria-pressed={on}
                      className={`dsc-pin${on ? ' dsc-pin-on' : ''}`} icon={<PushpinOutlined />}
                      onClick={pinLocked ? undefined : () => onTogglePin?.(d.id)}
                      style={pinLocked ? { cursor: 'default' } : undefined}
                    />
                  </Tooltip>
                </div>
                <div className="dsc-time dsc-lines dsc-nextday" style={{ width: TIMELINE_W }}>
                  <Lanes trips={own} />
                </div>
              </div>
            )
          })}

          {/* Hidden once scrolled behind the sticky left column. */}
          {isToday && now * PX_PER_MIN >= scrollLeft && <div className="dsc-now-line" style={{ left: LEFT_W + now * PX_PER_MIN }} />}
        </div>
      </div>
      {footer && <div className="dsc-footer">{footer}</div>}
    </div>
  )
}
