// Create and edit a trip. Figma "🧩 Trips": create 13194:450657, 13692:139170,
// 13776:203810; edit 15361:210845, 15355:206017, 14431:849621.
//
// Creating fills the fields directly. Editing opens a dialog per field with an
// effective date: today changes the trip, a later date becomes a future edit.
//
// State, rules and dialogs are here for both looks: UAT's, below, and the one the user mixes (./form).

import { useMemo, useState, type ReactNode } from 'react'
import { Alert, Button, DatePicker, Form, Input, Modal, Result, Select, Tabs, Typography, message } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import dayjs from 'dayjs'
import { sampleNow } from '../../sampleDay'
import { ClockCircleOutlined, DeleteOutlined, DownOutlined, EditOutlined } from '@ant-design/icons'
import type { AppPage } from '@/App'
import AppLayout from '../layout/AppLayout'
import { CURRENT_USER } from '../leave/leaveData'
import { fmtBlackout,
  FIELD_LABEL, OPEN, TRIPS, assignmentProblem, clashElsewhere, createTrip, fieldText, fmtDate, fmtRange, newId, periodOf, routeMinutes, scheduleProblems, tripName, tripTitle, updateTrip,
  type EditableField, type FutureEdit, type Period, type Blackout, type Range, type Route, type Schedule, type TripInput,
} from './tripsData'
import { sortSlots } from './pattern'
import { ConfirmDelete, PreviewButton, RouteTable, ScheduleBlock, splitFooter } from './TripParts'
import { ActiveDaysModal, BlackoutModal, DATE_FORMAT, EditFieldModal, FieldInput, Item, LinkRouteModal, Tall, ThemeSize, dayOf, isoOf } from './TripModals'
import { AssignDriver } from './assign'
import { DesignPanel } from '../detailmix/MixPanel'
import { FormTheme } from '../formmix/FormFrame'
import { PERIODS, TripForm, type Draft } from './form/TripForm'
import { TRIP_FORM, tripAudit } from './form/mix'
import { useUrlParam } from '@/url'

const { Text } = Typography
const END_FIRST = 'End Date must be later than Start Date'
const SAME_TIME = 'End Time must be different from Start Time'
const MISSING = 'Some required fields are missing. Please check the trip information and try again.'

const EMPTY: Draft = { tripType: 'Internal Ops', end: OPEN, schedules: [], blackouts: [], futureEdits: [] }

type Dialog =
  | { type: 'field'; field: EditableField }
  | { type: 'days'; schedule: Schedule }
  | { type: 'delete-days'; schedule: Schedule }
  | { type: 'blackout'; range?: Blackout }
  | { type: 'route' }
  | { type: 'discard' }

type TimeField = 'startTime' | 'endTime'
/** A time moved by the length of the route. */
const shift = (time: string, minutes: number) => dayjs(`2026-01-01T${time}`).add(minutes, 'minute').format('HH:mm')

const byStart = <T extends Range>(list: T[]) => [...list].sort((a, b) => a.start.localeCompare(b.start))

export default function TripFormPage({ tripId, onNavigate }: { tripId?: string; onNavigate: (page: AppPage) => void }) {
  const trip = TRIPS.find((t) => t.id === tripId)
  const editing = !!tripId
  const [initial] = useState<Draft>(() => {
    if (!trip) return EMPTY
    const { customerCode, contractId, bookingType, tripType, capacity, startTime, endTime, start, end, instructions, route, schedules, blackouts, futureEdits } = trip
    return { customerCode, contractId, bookingType, tripType, capacity, startTime, endTime, start, end, instructions, route, schedules, blackouts, futureEdits }
  })
  const [draft, setDraft] = useState(initial)
  const [tried, setTried] = useState(false)
  /** Goes up with every Save that was refused. */
  const [attempt, setAttempt] = useState(0)
  const { on, mix } = TRIP_FORM.use()
  /** The time that was filled in from the route, until the user changes it. */
  const [auto, setAuto] = useState<TimeField>()
  const [dialog, setDialog] = useState<Dialog | null>(null)
  /** Assign Driver is open for this schedule (1 = the earliest). In the address, so a link opens the dialog. */
  const [assigning, setAssigning] = useUrlParam('drivers')
  const [period, setPeriod] = useState<Period>(() => PERIODS.find((p) => initial.schedules.some((s) => periodOf(s) === p)) ?? 'Current')
  const patch = (p: Partial<Draft>) => setDraft((d) => ({ ...d, ...p }))
  const close = () => setDialog(null)

  const schedules = byStart(draft.schedules)
  const range = draft.start ? { start: draft.start, end: draft.end } : undefined
  const problems = [
    ...scheduleProblems(schedules, { start: draft.start, end: draft.end }),
    ...draft.blackouts.filter((b) => (draft.start && b.start < draft.start) || b.end > draft.end).map((b) => `Blackout days ${fmtRange(b)} are outside the trip dates.`),
  ]
  const clashes = useMemo(() => {
    const out: Record<string, string> = {}
    for (const d of draft.schedules.flatMap((s) => s.drivers)) {
      const clash = clashElsewhere(tripId, draft, draft, d)
      if (clash) out[d.id] = clash
    }
    return out
  }, [draft, tripId])

  if (editing && !trip) return <Result status="404" title="Trip not found" />

  const today = isoOf(sampleNow())
  const running = editing && initial.start! <= today
  const back: AppPage = trip ? { type: 'trip-detail', tripId: trip.id } : { type: 'trips' }
  const cancel = () => (JSON.stringify(draft) === JSON.stringify(initial) ? onNavigate(back) : setDialog({ type: 'discard' }))
  const need = (v: unknown, label: string) => (tried && v === undefined ? `${label} is required` : undefined)

  /** Shown at the field. */
  const wrong = {
    capacity: need(draft.capacity, 'Capacity'), startTime: need(draft.startTime, 'Start Time'), endTime: need(draft.endTime, 'End Time'), start: need(draft.start, 'Start Date'),
    end: draft.start && draft.end < draft.start ? END_FIRST : undefined,
  }

  /* ── Basic information ── */

  const setStart = (start?: string) => {
    // The first active days always start with the trip.
    const [first, ...rest] = schedules
    patch({ start, schedules: first && start && start <= first.end ? [{ ...first, start }, ...rest] : schedules })
  }

  /** With a linked route, changing one time moves the other by the route's duration (MOVE-1055). UAT's look does not
   *  do this. */
  const change = (field: EditableField, value: string | number | undefined) => {
    // The time picker reports the same time again when it closes.
    if (value === draft[field]) return
    const p: Partial<Draft> = { [field]: value }
    if (field === 'startTime' || field === 'endTime') {
      const other: TimeField = field === 'startTime' ? 'endTime' : 'startTime'
      const follows = on && !!draft.route && typeof value === 'string'
      if (follows) p[other] = shift(value, field === 'startTime' ? routeMinutes(draft.route!) : -routeMinutes(draft.route!))
      setAuto(follows && p[other] !== draft[other] ? other : undefined)
    }
    patch(p)
  }

  const control = (field: EditableField, id?: string): ReactNode => {
    const value = draft[field]
    if (!editing) return <FieldInput id={id} field={field} value={value} onChange={(v) => change(field, v)} />
    const open = () => setDialog({ type: 'field', field })
    const props = {
      id, 'aria-label': FIELD_LABEL[field], readOnly: true, value: value === undefined ? '' : fieldText(field, value), onClick: open, style: { cursor: 'pointer' },
      onKeyDown: (e: React.KeyboardEvent) => { if (e.key === 'Enter') { e.preventDefault(); open() } },
    }
    if (field === 'instructions') return <Input.TextArea {...props} rows={2} maxLength={120} showCount={{ formatter: ({ count, maxLength }) => `${count} / ${maxLength}` }} />
    const icon = field === 'customerCode' ? <DownOutlined /> : field === 'capacity' ? null : <ClockCircleOutlined />
    return <Input {...props} suffix={<span style={{ color: 'rgba(0,0,0,0.25)' }}>{icon}</span>} />
  }

  const saveField = (field: EditableField, value: string | number | undefined, futureOn?: string) => {
    if (futureOn) {
      const edit: FutureEdit = { id: newId(), effectiveOn: futureOn, field, value: value!, by: CURRENT_USER, on: sampleNow().format('YYYY-MM-DDTHH:mm:ss') }
      // One future edit per field: a new one takes the place of the old.
      patch({ futureEdits: [...draft.futureEdits.filter((e) => e.field !== field), edit].sort((a, b) => a.effectiveOn.localeCompare(b.effectiveOn)) })
      message.success(`Future edit to ${FIELD_LABEL[field]} has been added`)
    } else change(field, value)
    close()
  }

  /* ── Schedule ── */

  const needsStart = () => {
    if (draft.start) return false
    message.error('Please add Start Date first')
    return true
  }
  /** The next active days, without a pattern yet: from the start of the trip or right after the last ones. */
  const nextDays = (): Schedule | undefined => {
    if (needsStart()) return
    const last = schedules[schedules.length - 1]
    if (last && last.end >= draft.end) { message.error('Active days already run until the end of the trip. Shorten the last ones first.'); return }
    const start = last ? dayjs(last.end).add(1, 'day').format('YYYY-MM-DD') : draft.start!
    return { id: newId(), start, end: draft.end, pattern: { unit: 'week', every: 1, slots: [], holiday: 'None' }, drivers: [] }
  }
  const addDays = () => { const schedule = nextDays(); if (schedule) setDialog({ type: 'days', schedule }) }
  const saveDays = (s: Schedule) => {
    const exists = schedules.some((x) => x.id === s.id)
    const next = exists ? schedules.map((x) => (x.id === s.id ? s : x)) : [...schedules, s]
    patch({ schedules: byStart(next) })
    // Kept on screen like the design: the problem is listed and saving stays blocked.
    if (scheduleProblems(next, { start: draft.start, end: draft.end }).length || s.drivers.some((d) => assignmentProblem(s, d))) message.error('There is a problem in the active days, please check the schedule')
    if (editing) setPeriod(periodOf(s))
    close()
  }
  /** A click in the week of the form: the same change as in the dialog, by the same rules. */
  const toggleDay = (slot: string, s = nextDays()) => {
    if (!s) return
    const slots = s.pattern.slots.includes(slot) ? s.pattern.slots.filter((x) => x !== slot) : sortSlots([...s.pattern.slots, slot])
    if (!slots.length) { message.error('Select at least one active day'); return }
    saveDays({ ...s, pattern: { ...s.pattern, slots } })
  }
  const saveBlackout = (r: Blackout, old?: Blackout) => { patch({ blackouts: byStart([...draft.blackouts.filter((b) => b !== old), r]) }); if (editing) setPeriod(periodOf(r)); close() }

  /* ── Route ── */

  const linkRoute = (route: Route) => {
    if (draft.startTime) {
      const endTime = shift(draft.startTime, routeMinutes(route))
      patch({ route, endTime })
      setAuto(endTime === draft.endTime ? undefined : 'endTime')
      message.success('End Time has been updated based on duration of linked route')
    } else if (on && draft.endTime) {
      patch({ route, startTime: shift(draft.endTime, -routeMinutes(route)) })
      setAuto('startTime')
      message.success('Start Time has been updated based on duration of linked route')
    } else patch({ route })
    close()
  }

  const save = () => {
    setTried(true)
    const refuse = (text: string) => { setAttempt((n) => n + 1); message.error(text) }
    const { capacity, startTime, endTime, start } = draft
    if (capacity === undefined || !startTime || !endTime || !start) return refuse(MISSING)
    if (draft.end < start) return refuse(END_FIRST)
    if (startTime === endTime) return refuse(SAME_TIME)
    if (problems.length || Object.keys(clashes).length || schedules.some((s) => s.drivers.some((d) => assignmentProblem(s, d)))) return refuse('There is a problem in the schedule, please check and try again')
    const input: TripInput = { ...draft, capacity, startTime, endTime, start, schedules }
    if (trip) {
      if (updateTrip(trip, input)) message.success(`${tripName(trip)} has been saved`)
      onNavigate({ type: 'trips', openTripId: trip.id })
    } else {
      const created = createTrip(input)
      message.success(`${tripName(created)} has been created`)
      onNavigate({ type: 'trips', openTripId: created.id })
    }
  }

  /* ── Parts of the right column ── */

  const shown = editing ? schedules.filter((s) => periodOf(s) === period) : schedules
  const blackouts = editing ? draft.blackouts.filter((b) => periodOf(b) === period) : draft.blackouts
  const alert = problems.length > 0 && (
    <Alert type="error" showIcon style={{ marginBottom: 12 }} message="Please check the schedule" description={problems.map((p) => <div key={p}>{p}</div>)} />
  )
  const controls = (s: Schedule) => ({
    onDrivers: () => setAssigning(String(schedules.indexOf(s) + 1)), onEdit: () => setDialog({ type: 'days', schedule: s }), onDelete: () => setDialog({ type: 'delete-days', schedule: s }),
  })
  const addBlackout = () => { if (!needsStart()) setDialog({ type: 'blackout' }) }
  const dropBlackout = (b: Blackout) => patch({ blackouts: draft.blackouts.filter((x) => x !== b) })
  const openRoutes = () => { if (draft.customerCode) setDialog({ type: 'route' }); else message.error('Please add customer code first before add route') }
  const scheduleList = (
    <div className="tr-stack">
      {shown.map((s, i) => (
        <ScheduleBlock
          key={s.id} schedule={s} look={editing ? 'page' : 'form'} startOpen={i === 0} clashes={clashes}
          // What has passed stays as it was.
          controls={editing && period === 'Passed' ? undefined : controls(s)}
        />
      ))}
    </div>
  )
  const blackoutList = (
    <div className="tr-blackouts">
      {blackouts.map((b) => (
        <div key={b.start}>
          {fmtBlackout(b)}
          {!(editing && period === 'Passed') && (
            <span style={{ display: 'flex', gap: 8 }}>
              <Button aria-label="Edit blackout days" icon={<EditOutlined />} onClick={() => setDialog({ type: 'blackout', range: b })} />
              <Button aria-label="Delete blackout days" icon={<DeleteOutlined />} onClick={() => dropBlackout(b)} />
            </span>
          )}
        </div>
      ))}
    </div>
  )
  const empty = !editing && !schedules.length && !draft.blackouts.length
  const big = empty ? { size: 'large' as const, style: { width: 193 } } : {}
  const addButtons = (
    <>
      <Button type="primary" {...big} onClick={addDays}>Add Active Days</Button>
      <Button type="primary" {...big} onClick={addBlackout}>Add Blackout Days</Button>
    </>
  )
  const preview = <PreviewButton plan={draft} range={range} />
  const route = draft.route
    ? <RouteTable route={draft.route} startTime={draft.startTime} onUnlink={() => patch({ route: undefined })} />
    : (
      <Button
        type="primary" size="large" style={{ width: 193 }}
        onClick={openRoutes}
      >
        Link Route
      </Button>
    )

  // What has passed can't be opened from an address either.
  const picked = assigning ? schedules[Number(assigning) - 1] : undefined
  const active = picked && !(editing && periodOf(picked) === 'Passed') ? picked : undefined

  // The design panel opens Assign Driver for the schedule in view, or else the first one that can still change.
  const open = schedules.filter((s) => !(editing && periodOf(s) === 'Passed'))
  const first = open.find((s) => periodOf(s) === period) ?? open[0]

  // UAT's page.
  const uat = (
    <div style={{ padding: `8px 32px 96px` }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, marginBottom: 24 }}>
        <h1 className="tr-title">{trip ? tripTitle(trip) : 'Create Trip'}</h1>
        <div style={{ display: 'flex', gap: 4 }}>
          <Button onClick={cancel}>Cancel</Button>
          <Button type="primary" onClick={save}>{editing ? 'Save' : 'Create'}</Button>
        </div>
      </div>

      <div className="tr-form">
        <Form layout="vertical">
          <h2 className="tr-h" style={{ marginBottom: 16 }}>Basic Information</h2>
          <Tall>
            <Item label="Trip Type"><Select aria-label="Trip Type" disabled value={draft.tripType} options={[{ value: draft.tripType, label: draft.tripType === 'Internal Ops' ? 'Internal Operations' : draft.tripType }]} /></Item>
            <Item label="Customer Code">{control('customerCode')}</Item>
            <Item label="Capacity" required error={wrong.capacity}>{control('capacity')}</Item>
            <Item label="Start Time" required error={wrong.startTime}>{control('startTime')}</Item>
            <Item label="End Time" required error={wrong.endTime}>{control('endTime')}</Item>
            <Item label="Start Date" required error={wrong.start}>
              <DatePicker aria-label="Start Date" format={DATE_FORMAT} placeholder="" style={{ width: '100%' }} disabled={running} value={dayOf(draft.start)} disabledDate={(d) => d.isBefore(sampleNow(), 'day')} onChange={(d) => setStart(d ? isoOf(d) : undefined)} />
            </Item>
            <Item label="End Date" error={wrong.end}>
              <DatePicker
                aria-label="End Date" format={DATE_FORMAT} placeholder="" style={{ width: '100%' }} value={dayOf(draft.end)}
                disabledDate={(d) => d.isBefore(sampleNow(), 'day') || (!!draft.start && !d.isAfter(dayjs(draft.start), 'day'))} onChange={(d) => patch({ end: d ? isoOf(d) : OPEN })}
              />
            </Item>
            <div style={{ marginBottom: 32 }}><Item label="Instructions to Driver">{control('instructions')}</Item></div>
            {/* Both come from the customer's contract, so they stay closed for internal trips. */}
            <Item label="Contract ID"><Select aria-label="Contract ID" disabled placeholder="Select" value={draft.contractId} /></Item>
            <Item label="Booking Type"><Select aria-label="Booking Type" disabled placeholder="Select" value={draft.bookingType} /></Item>
          </Tall>
        </Form>

        {editing ? (
          <div style={{ minWidth: 0 }}>
            <section className="tr-section">
              <div className="head">
                <h2 className="tr-h">Schedule</h2>
                <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>{preview}{addButtons}</div>
              </div>
              {alert}
              <Tabs className="tr-tabs" activeKey={period} onChange={(k) => setPeriod(k as Period)} items={PERIODS.map((p) => ({ key: p, label: p }))} />
              <span className="tr-label">Active Days</span>
              {shown.length ? scheduleList : <Text>No Active Day</Text>}
              <span className="tr-label" style={{ marginTop: 16 }}>Blackout Days</span>
              {blackouts.length ? blackoutList : <Text>No Blackout Day</Text>}
            </section>
            <section className="tr-section"><div className="head"><h2 className="tr-h">Route Details</h2></div>{route}</section>
            {draft.futureEdits.length > 0 && (
              <section className="tr-section">
                <div className="head"><h2 className="tr-h">Future Edits</h2></div>
                <Table<FutureEdit>
                  rowKey="id" pagination={false} dataSource={draft.futureEdits} scroll={{ x: 700 }}
                  columns={[
                    { title: 'Edit Effective Date', width: 180, render: (_, e) => fmtDate(e.effectiveOn) },
                    { title: 'Field Edited', width: 180, render: (_, e) => FIELD_LABEL[e.field] },
                    { title: 'Edit Made', render: (_, e) => fieldText(e.field, e.value) },
                    { title: 'Added By', width: 160, render: (_, e) => <>{e.by}<Text style={{ display: 'block', fontSize: 12, color: 'rgba(0,0,0,0.45)' }}>{fmtDate(e.on)}</Text></> },
                    { title: 'Action', width: 80, align: 'center', fixed: 'right', render: (_, e) => <Button type="link" aria-label={`Delete future edit to ${FIELD_LABEL[e.field]}`} icon={<DeleteOutlined />} onClick={() => patch({ futureEdits: draft.futureEdits.filter((x) => x !== e) })} /> },
                  ]}
                />
              </section>
            )}
          </div>
        ) : (
          <div className="form" style={{ minWidth: 0 }}>
            <h2 className="tr-h" style={{ marginBottom: 16 }}>Schedule</h2>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 16 }}>{addButtons}<span style={{ flex: 1 }} />{!empty && preview}</div>
            {alert}
            {schedules.length > 0 && <><span className="tr-label">Active Days</span>{scheduleList}</>}
            {blackouts.length > 0 && <><span className="tr-label" style={{ marginTop: 16 }}>Blackout Days</span>{blackoutList}</>}
            <h2 className="tr-h" style={{ margin: '24px 0 16px' }}>Route Details</h2>
            {route}
          </div>
        )}
      </div>
    </div>
  )
  const themed = () => (
    <TripForm
      mix={mix}
      f={{
        title: trip ? tripTitle(trip) : 'Create Trip', editing, running, draft, patch, auto: draft.route ? auto : undefined, setStart, tried, attempt, problems, clashes, schedules, period, setPeriod, control, controls,
        // UAT only says this one in the message.
        wrong: { ...wrong, endTime: wrong.endTime ?? (tried && draft.startTime && draft.startTime === draft.endTime ? SAME_TIME : undefined) },
        onAddDays: addDays, onDay: toggleDay, onAddBlackout: addBlackout, onEditBlackout: (b) => setDialog({ type: 'blackout', range: b }), onDeleteBlackout: dropBlackout, onLinkRoute: openRoutes, onCancel: cancel, onSave: save,
      }}
    />
  )
  const dialogs = (
    <>
      {dialog?.type === 'field' && range && (
        <EditFieldModal
          field={dialog.field} value={draft[dialog.field]} trip={range} planned={draft.futureEdits.find((e) => e.field === dialog.field)}
          onClose={close} onSave={(v, futureOn) => saveField(dialog.field, v, futureOn)}
        />
      )}
      {dialog?.type === 'days' && (
        <ActiveDaysModal
          initial={dialog.schedule} trip={{ start: draft.start, end: draft.end }} onClose={close} onSave={saveDays}
          lockStart={!schedules.some((s) => s.id !== dialog.schedule.id && s.start < dialog.schedule.start) || (editing && dialog.schedule.start <= today)}
        />
      )}
      <ConfirmDelete
        open={dialog?.type === 'delete-days'} onCancel={close} title={`Are you sure you want to delete schedule ${dialog?.type === 'delete-days' ? fmtRange(dialog.schedule) : ''}?`}
        onOk={() => { if (dialog?.type === 'delete-days') patch({ schedules: schedules.filter((s) => s.id !== dialog.schedule.id) }); close() }}
      >
        This schedule will be permanently deleted and your assignment will be reverted. Are you sure you want to continue?
      </ConfirmDelete>
      {dialog?.type === 'blackout' && (
        <BlackoutModal
          initial={dialog.range} trip={{ start: editing && draft.start! < today ? today : draft.start, end: draft.end }} existing={draft.blackouts.filter((b) => b !== dialog.range)}
          onClose={close} onSave={(r) => saveBlackout(r, dialog.range)}
        />
      )}
      {dialog?.type === 'route' && <LinkRouteModal onClose={close} onPick={linkRoute} />}
      <Modal
        open={dialog?.type === 'discard'} onCancel={close} title={editing ? 'Discard your changes?' : 'Discard this trip?'} footer={splitFooter}
        okText="Discard" okButtonProps={{ danger: true }} cancelText="Back to editing" onOk={() => onNavigate(back)}
      >
        {trip ? `Changes to ${tripName(trip)} will not be saved.` : 'The details you entered will not be saved.'}
      </Modal>
    </>
  )

  return (
    <AppLayout activeKey="trips" breadcrumbItems={['Trips', editing ? 'Edit Trip' : 'Create Trip']} back={on ? { label: 'Back', onClick: cancel, inHead: true } : undefined} onNavigate={onNavigate}>
      {on ? themed() : uat}
      {/* The dialogs do not say which of their fields are required, so "Mark the optional ones" stays out of them. */}
      {on ? <ThemeSize.Provider value><FormTheme mix={{ need: 'star' }}>{dialogs}</FormTheme></ThemeSize.Provider> : dialogs}
      {active && (
        <AssignDriver
          key={active.id} schedule={active} tripId={tripId} times={draft} plan={draft} onClose={() => setAssigning(null)}
          onChange={(drivers) => patch({ schedules: schedules.map((s) => (s.id === active.id ? { ...s, drivers } : s)) })}
        />
      )}
      {/* One bar at a time: Assign Driver brings its own when it is open. */}
      {!active && (
        <DesignPanel
          def={TRIP_FORM} floating what="Trip form" audit={tripAudit(mix)} store="trips.form.panel"
          top={<p className="dmx-note"><Button size="small" disabled={!first} onClick={() => first && setAssigning(String(schedules.indexOf(first) + 1))}>Open Assign Driver</Button> {first ? 'It has its own design panel.' : 'Add active days first.'}</p>}
        />
      )}
    </AppLayout>
  )
}
