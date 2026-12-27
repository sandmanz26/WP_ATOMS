// Shared by F1 (Refined) and F2 (One sheet) only: the Figma content (same
// labels, facts and formats as FigmaDesign / FigmaDrawer), laid out by each version.

import { useState, type ReactNode } from 'react'
import { Button, Table, Tabs, Typography } from 'antd'
import { EyeOutlined } from '@ant-design/icons'
import { fmtBlackout,
  FIELD_LABEL, fieldText, fmtDate, fmtEnd, fmtTime, nextFutureEdit, periodOf, tripStatus, tripTitle,
  type FutureEdit, type Period, type Route, type Trip,
} from '../tripsData'
import { Field, RoutePointsModal, ScheduleBlock, TripTag, when } from '../TripParts'
import { mainSchedule } from '../view'

const { Text } = Typography
export const PERIODS: Period[] = ['Current', 'Upcoming', 'Passed']

/** Trip Details on the page: Figma's three rows of four, in Figma's order. */
export function pageDetails(trip: Trip): ReactNode[] {
  const edit = nextFutureEdit(trip)
  return [
    <Field key="cc" label="Customer Code">{trip.customerCode}</Field>,
    <Field key="tt" label="Trip Type">{trip.tripType}</Field>,
    <Field key="bt" label="Booking Type">{trip.bookingType}</Field>,
    <Field key="ci" label="Contract ID">{trip.contractId}</Field>,
    <Field key="st" label="Start Time">{fmtTime(trip.startTime)}</Field>,
    <Field key="et" label="End Time">{fmtTime(trip.endTime)}</Field>,
    <Field key="ca" label="Capacity">{trip.capacity}</Field>,
    <Field key="cr" label="Customer Requests">{trip.customerRequests}</Field>,
    <Field key="sd" label="Start Date">{fmtDate(trip.start)}</Field>,
    <Field key="ed" label="End Date">{fmtEnd(trip.end)}</Field>,
    <Field key="nf" label="Next Future Edit">{edit && fmtDate(edit.effectiveOn)}</Field>,
    <Field key="in" label="Instructions to Driver">{trip.instructions}</Field>,
  ]
}

/** Trip Details in the drawer: Figma's pairs, in Figma's order. */
export function drawerDetails(trip: Trip, onSeeDetail: () => void): ReactNode[] {
  const edit = nextFutureEdit(trip)
  return [
    <Field key="ci" label="Contract ID">{trip.contractId}</Field>,
    <Field key="bt" label="Booking Type">{trip.bookingType}</Field>,
    <Field key="tt" label="Trip Type">{trip.tripType}</Field>,
    <Field key="ca" label="Capacity">{trip.capacity}</Field>,
    <Field key="cc" label="Customer Code">{trip.customerCode}</Field>,
    <Field key="lr" label="Linked Route">
      {trip.route && <span style={{ fontWeight: 400 }}>{trip.route.code}<Button type="link" size="small" style={{ display: 'block', height: 'auto', padding: 0, fontSize: 12, fontWeight: 700 }} onClick={onSeeDetail}>See detail</Button></span>}
    </Field>,
    <Field key="sd" label="Start Date">{fmtDate(trip.start)}</Field>,
    <Field key="ed" label="End Date">{fmtEnd(trip.end)}</Field>,
    <Field key="st" label="Start Time">{fmtTime(trip.startTime)}</Field>,
    <Field key="et" label="End Time">{fmtTime(trip.endTime)}</Field>,
    <Field key="in" label="Instructions to Driver">{trip.instructions}</Field>,
    <Field key="nf" label="Next Future Edit">{edit && fmtDate(edit.effectiveOn)}</Field>,
    <Field key="cr" label="Customer Requests">{trip.customerRequests}</Field>,
  ]
}

export const additional = (trip: Trip): ReactNode[] => [
  <Field key="co" label="Created On">{when(trip.created.on)}</Field>,
  <Field key="cb" label="Created By">{trip.created.by}</Field>,
  <Field key="uo" label="Updated On">{when(trip.updated.on)}</Field>,
  <Field key="ub" label="Updated By">{trip.updated.by}</Field>,
]

/** Schedule tabs with Active Days and Blackout Days, as on the Figma page. */
export function ScheduleTabs({ trip, labelClass }: { trip: Trip; labelClass: string }) {
  const [period, setPeriod] = useState<Period>(() => PERIODS.find((p) => trip.schedules.some((s) => periodOf(s) === p)) ?? 'Current')
  const schedules = trip.schedules.filter((s) => periodOf(s) === period)
  const blackouts = trip.blackouts.filter((b) => periodOf(b) === period)
  return (
    <>
      <Tabs className="tr-tabs fc-tabs" activeKey={period} onChange={(k) => setPeriod(k as Period)} items={PERIODS.map((p) => ({ key: p, label: p }))} />
      <div className="fc-sub">
        <span className={labelClass}>Active Days</span>
        {schedules.length
          ? <div className="tr-stack">{schedules.map((s, i) => <ScheduleBlock key={s.id} schedule={s} startOpen={i === 0} />)}</div>
          : <Text className="fc-empty">No Active Day</Text>}
      </div>
      <div className="fc-sub">
        <span className={labelClass}>Blackout Days</span>
        {blackouts.length
          ? <div className="tr-blackouts">{blackouts.map((b) => <div key={b.start}>{fmtBlackout(b)}</div>)}</div>
          : <Text className="fc-empty">No Blackout Day</Text>}
      </div>
    </>
  )
}

/** Route Details: UAT's five columns (read 24 Dec 2026); the stops are in the dialog behind the eye. */
export function RouteDetails({ route, startTime, customer }: { route?: Route; startTime?: string; customer?: string }) {
  const [open, setOpen] = useState(false)
  if (!route) return <Text className="fc-empty">No Linked Route</Text>
  return (
    <>
      <Table<Route>
        className="fc-table" rowKey="code" pagination={false} dataSource={[route]} tableLayout="auto" scroll={{ x: 820 }}
        columns={[
          {
            title: 'Route Code', className: 'fc-code',
            render: () => <>
              {route.id ? <a href={`#/routes?page=detail&id=${route.id}`}>{route.code}</a> : <Button type="link" style={{ padding: 0, height: 'auto', textDecoration: 'underline', whiteSpace: 'normal', textAlign: 'start' }} onClick={() => setOpen(true)}>{route.code}</Button>}
              {route.status === 'Removed' && <Text type="danger" strong style={{ display: 'block', fontSize: 12 }}>Removed from system</Text>}
            </>,
          },
          { title: 'Customer Code', className: 'fc-code', render: () => route.customer ?? customer ?? '-' },
          { title: 'Bus Label', className: 'fc-code', dataIndex: 'busLabel' },
          { title: 'Route Overview', className: 'fc-point', render: () => route.overview ?? '-' },
          { title: 'Actions', className: 'fc-nw', align: 'center', render: () => <Button type="text" aria-label="View route points" icon={<EyeOutlined />} onClick={() => setOpen(true)} /> },
        ]}
      />
      <RoutePointsModal route={route} startTime={startTime} open={open} onClose={() => setOpen(false)} />
    </>
  )
}

export function FutureEdits({ trip }: { trip: Trip }) {
  if (!trip.futureEdits.length) return <Text className="fc-empty">No Future Edit</Text>
  return (
    <Table<FutureEdit>
      className="fc-table" rowKey="id" pagination={false} dataSource={trip.futureEdits} tableLayout="fixed" scroll={{ x: 640 }}
      columns={[
        { title: 'Edit Effective Date', width: '18%', render: (_, e) => fmtDate(e.effectiveOn) },
        { title: 'Field Edited', width: '22%', render: (_, e) => FIELD_LABEL[e.field] },
        { title: 'Edit Made', render: (_, e) => `${fieldText(e.field, trip[e.field])} to ${fieldText(e.field, e.value)}` },
        { title: 'Created By', width: '20%', render: (_, e) => <>{e.by}<Text style={{ display: 'block', fontSize: 12, color: 'rgba(0,0,0,0.45)' }}>{fmtDate(e.on)}</Text></> },
      ]}
    />
  )
}

/** The drawer's schedule: Figma's current block and "See N more schedule". */
export function DrawerSchedule({ trip, onDetails }: { trip: Trip; onDetails: () => void }) {
  const shown = mainSchedule(trip)
  const more = trip.schedules.length - 1
  return (
    <>
      {shown ? <ScheduleBlock key={shown.id} schedule={shown} look="drawer" limit={4} /> : <Text className="fc-empty">No Active Day</Text>}
      {more > 0 && <Button type="link" className="fc-more" onClick={onDetails}>See {more} more schedule</Button>}
    </>
  )
}

/** Drawer head: Figma's title (customer code) with status tag, actions on the right. */
export const DrawerTitle = ({ trip, actions }: { trip: Trip; actions: ReactNode }) => (
  <div className="fc-dhead">
    <div className="fc-dtitle"><h1>{tripTitle(trip)}</h1><TripTag status={tripStatus(trip)} /></div>
    {actions}
  </div>
)
