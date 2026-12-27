// Operations Calendar page body (OPC-01, OPC-02, OPC-06): toolbar card (month navigation,
// month picker, Search Events, filter popover, Create Event, event-type legend) and a Monday-first month grid
// in the AntD fullscreen Calendar look. Events open a popover with their date.

import { useMemo, useState } from 'react'
import { Button, DatePicker, Input, Popover, Select } from 'antd'
import { CalendarOutlined, LeftOutlined, PlusOutlined, RightOutlined, SearchOutlined } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import { FilterButton, FilterField, ListPage } from '../uat'
import {
  DRIVERS, EVENT_TYPES, TODAY, VEHICLES, typeDef,
  type EventTypeKey, type OpsEvent,
} from './opsCalendarData'
import EventTypeBadge from './EventTypeBadge'
import { fmtDate } from './CreateEventDrawer'

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su']

interface Filters { type?: EventTypeKey; driverId?: string; vehicleId?: string }

/** Monday-first 6×7 (or 5×7) grid of days covering the month. */
function monthGrid(month: Dayjs): Dayjs[][] {
  const first = month.startOf('month')
  const start = first.subtract((first.day() + 6) % 7, 'day')
  const last = month.endOf('month')
  const weeks: Dayjs[][] = []
  for (let d = start; !d.isAfter(last, 'day'); ) {
    const week: Dayjs[] = []
    for (let i = 0; i < 7; i++) { week.push(d); d = d.add(1, 'day') }
    weeks.push(week)
  }
  return weeks
}

const covers = (e: OpsEvent, day: string) => e.startDate <= day && (e.endDate ?? e.startDate) >= day

function EventPopoverContent({ e }: { e: OpsEvent }) {
  const date = e.endDate ? `${fmtDate(e.startDate)} - ${fmtDate(e.endDate)}` : fmtDate(e.startDate)
  const time = !e.fullDay && e.startTime ? `, ${e.startTime} - ${e.endTime}` : ''
  const names = e.impacted.map((i) => [
    DRIVERS.find((d) => d.id === i.driverId)?.name, VEHICLES.find((v) => v.id === i.vehicleId)?.plate,
  ].filter(Boolean).join(' / '))
  return (
    <div className="opc-pop">
      <div className="opc-pop-title"><EventTypeBadge type={e.type} />{e.title}</div>
      <div className="opc-pop-section">
        <div className="opc-pop-label">Event Date</div>
        <div className="opc-pop-value"><CalendarOutlined style={{ fontSize: 12 }} />{date}{time}</div>
      </div>
      {names.length > 0 && (
        <div className="opc-pop-section">
          <div className="opc-pop-label">Impacted Drivers and Vehicles</div>
          {names.map((n, i) => <div key={i} className="opc-pop-value">{n}</div>)}
        </div>
      )}
    </div>
  )
}

export default function OpsCalendarPage({ events, month, onMonthChange, onCreate }: {
  events: OpsEvent[]
  month: Dayjs
  onMonthChange: (m: Dayjs) => void
  onCreate: () => void
}) {
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<Filters>({})
  const [openEvent, setOpenEvent] = useState<string | null>(null)
  const today = dayjs(TODAY)

  const visible = useMemo(() => {
    const q = search.trim().toLowerCase()
    return events
      .filter((e) => !q || e.title.toLowerCase().includes(q) || typeDef(e.type).label.toLowerCase().includes(q))
      .filter((e) => !filters.type || e.type === filters.type)
      .filter((e) => !filters.driverId || e.impacted.some((i) => i.driverId === filters.driverId))
      .filter((e) => !filters.vehicleId || e.impacted.some((i) => i.vehicleId === filters.vehicleId))
  }, [events, search, filters])

  return (
    <ListPage top={16}>
      <div className="opc-card opc-toolbar-card">
        <div className="opc-toolbar">
          <Button className="u-icon" aria-label="Previous month" icon={<LeftOutlined />} onClick={() => onMonthChange(month.subtract(1, 'month'))} />
          <span className="opc-month">{month.format('MMMM YYYY')}</span>
          <Button className="u-icon" aria-label="Next month" icon={<RightOutlined />} onClick={() => onMonthChange(month.add(1, 'month'))} />
          <DatePicker
            picker="month" aria-label="Select month" className="opc-picker" placeholder="" format={() => ''} inputReadOnly allowClear={false}
            value={month} onChange={(m) => m && onMonthChange(m.startOf('month'))}
            presets={[{ label: 'Go to current month', value: today.startOf('month') }]}
          />
          <Input prefix={<SearchOutlined />} placeholder="Search Events" allowClear value={search} onChange={(e) => setSearch(e.target.value)} />
          <FilterButton gap={8} count={Object.values(filters).filter(Boolean).length}>
            <FilterField label="Event Type">
              <Select
                aria-label="Event Type" allowClear value={filters.type} options={EVENT_TYPES.map((t) => ({ value: t.key, label: t.label }))}
                onChange={(type) => setFilters((f) => ({ ...f, type }))}
              />
            </FilterField>
            <FilterField label="Driver">
              <Select
                aria-label="Driver" allowClear showSearch optionFilterProp="label" value={filters.driverId}
                options={DRIVERS.map((d) => ({ value: d.id, label: d.name }))} onChange={(driverId) => setFilters((f) => ({ ...f, driverId }))}
              />
            </FilterField>
            <FilterField label="Vehicle">
              <Select
                aria-label="Vehicle" allowClear showSearch optionFilterProp="label" value={filters.vehicleId}
                options={VEHICLES.map((v) => ({ value: v.id, label: v.plate }))} onChange={(vehicleId) => setFilters((f) => ({ ...f, vehicleId }))}
              />
            </FilterField>
          </FilterButton>
          <Button type="primary" icon={<PlusOutlined />} onClick={onCreate}>Create Event</Button>
        </div>
        <div className="opc-legend">
          {EVENT_TYPES.map((t) => (
            <span key={t.key} className="opc-chip"><EventTypeBadge type={t.key} />{t.label}</span>
          ))}
        </div>
      </div>

      <div className="opc-card opc-cal">
        <div className="opc-cal-head">{WEEKDAYS.map((w) => <div key={w}>{w}</div>)}</div>
        {monthGrid(month).map((week) => (
          <div className="opc-cal-week" key={week[0].format('YYYY-MM-DD')}>
            {week.map((d) => {
              const key = d.format('YYYY-MM-DD')
              const dayEvents = visible.filter((e) => covers(e, key))
              const cls = ['opc-cell', d.isSame(today, 'day') ? 'opc-cell-today' : '', d.isSame(month, 'month') ? '' : 'opc-cell-out'].join(' ')
              return (
                <div className={cls} key={key} data-date={key}>
                  <div className="opc-cell-date">{d.format('DD')}</div>
                  <div className="opc-cell-events">
                    {dayEvents.map((e) => {
                      const id = `${e.id}@${key}`
                      return (
                        <Popover
                          key={id} content={<EventPopoverContent e={e} />} trigger="click" arrow={false}
                          placement="topLeft" open={openEvent === id} onOpenChange={(o) => setOpenEvent(o ? id : null)}
                          styles={{ body: { padding: 24 } }}
                        >
                          <button type="button" className="opc-event" title={e.title}>
                            <EventTypeBadge type={e.type} size={16} />
                            <span className="opc-event-title">{e.title}</span>
                          </button>
                        </Popover>
                      )
                    })}
                  </div>
                </div>
              )
            })}
          </div>
        ))}
      </div>
    </ListPage>
  )
}
