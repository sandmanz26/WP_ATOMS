// Drawer + page options D1–D4 (22 Dec 2026, TRIPS_KNOWLEDGE "Drawer + page options D1–D4").
// One template, five slots: Header, Key facts, Problem area, Main section (Schedule),
// Reference info. Each option is a layout of the same slots (order, container, density);
// the drawer and its page are built from the same sections so they stay aligned.
// Labels are Figma's (drawer 14343:177242, page 14183:196848), word for word.

import { useState, type ReactNode } from 'react'
import { Button } from 'antd'
import { ExclamationCircleFilled, HistoryOutlined, WarningFilled } from '@ant-design/icons'
import type { AppPage } from '@/App'
import { everyLabel } from '../pattern'
import { fmtBlackout,
  fmtDate, fmtEnd, fmtRange, fmtTime, nextFutureEdit, periodOf, pointTime, tripStatus, tripTitle,
  type Schedule, type Trip,
} from '../tripsData'
import { PreviewButton, RoutePointsModal, TripTag, when } from '../TripParts'
import { mainSchedule, ownDates, place } from '../view'
import type { DrawerBodyProps } from '../figmaclean/F1'
import type { PageProps } from '../designs'
import { FutureEdits } from '../figmaclean/F1-parts'
import { DrawerActions, DrawerHead, RouteSummary, chipText, clashesOf, editText, gapsOf, slotGroups, slotsText, sortedSchedules, useRefresh } from '../drawerux/parts'
import './drawerux2.css'

/* ── Option definition ── */

export interface Layout {
  cls: 'd1' | 'd2' | 'd3' | 'd4'
  /** facts: Trips Detail before Schedule. schedule: compact key facts, then Schedule, then the other fields. */
  order: 'facts' | 'schedule'
  /** White cards on a grey body (D3). */
  cards?: boolean
  /** Empty optional fields: "-" in place, or one muted line at the end of the block. */
  empties: 'dash' | 'collapse'
  /** Problems: a list (top of Schedule, or own block at the top), or flags with actions on the schedule rows. */
  problems: 'schedule' | 'top' | 'inline'
}

type Item = [label: string, value: ReactNode]
const isEmpty = (v: ReactNode) => v === undefined || v === null || v === ''

/* ── Fields ── */

/** Key facts: what is checked on every open (time, dates, capacity, route). */
export const keyFacts = (trip: Trip): Item[] => [
  ['Start Time', fmtTime(trip.startTime)], ['End Time', fmtTime(trip.endTime)],
  ['Start Date', fmtDate(trip.start)], ['End Date', fmtEnd(trip.end)],
  ['Capacity', trip.capacity], ['Linked Route', trip.route && <RouteSummary trip={trip} />],
]

/** The rest of Trips Detail: who it is for, contract, notes, next change. */
export function recordFields(trip: Trip): Item[] {
  const e = nextFutureEdit(trip)
  return [
    ['Customer Code', trip.customerCode], ['Trip Type', trip.tripType],
    ['Contract ID', trip.contractId], ['Booking Type', trip.bookingType],
    ['Instructions to Driver', trip.instructions], ['Customer Requests', trip.customerRequests],
    ['Next Future Edit', e && <>{fmtDate(e.effectiveOn)}<small className="dz-next">{editText(trip)}</small></>],
  ]
}

export const additionalFields = (trip: Trip): Item[] => [
  ['Created On', when(trip.created.on)], ['Created By', trip.created.by],
  ['Updated On', when(trip.updated.on)], ['Updated By', trip.updated.by],
]

/** Label over value, two columns. */
export function Grid({ items, empties = 'dash' }: { items: Item[]; empties?: Layout['empties'] }) {
  const shown = empties === 'dash' ? items : items.filter(([, v]) => !isEmpty(v))
  const hidden = empties === 'dash' ? [] : items.filter(([, v]) => isEmpty(v))
  return (
    <>
      <div className="dz-grid">
        {shown.map(([label, value]) => (
          <div key={label} className={`dz-pair${isEmpty(value) ? ' empty' : ''}`}><span>{label}</span><div>{isEmpty(value) ? '-' : value}</div></div>
        ))}
      </div>
      {hidden.length > 0 && <div className="dz-empties">{hidden.map(([label]) => <span key={label}>{label} <b>-</b></span>)}</div>}
    </>
  )
}

export const Section = ({ title, extra, children, className }: { title?: string; extra?: ReactNode; children: ReactNode; className?: string }) => (
  <section className={`dz-sec${className ? ` ${className}` : ''}`}>
    {title && <div className="dz-sec-head"><h2>{title}</h2>{extra}</div>}
    {children}
  </section>
)

/* ── Problem area ── */

export function Problems({ trip, onFix }: { trip: Trip; onFix: () => void }) {
  const clashes = clashesOf(trip)
  const gaps = gapsOf(trip)
  if (!clashes.length && !gaps.length) return null
  return (
    <div className="dz-problems" role="list" aria-label="Problems">
      {clashes.map((c) => (
        <div key={c.text} className="dz-problem bad" role="listitem">
          <ExclamationCircleFilled /><div><b>Schedule Clashed</b><span>{c.text} · {fmtRange(c.schedule)}</span></div>
          <Button type="link" className="dz-link" onClick={onFix}>Manage Driver</Button>
        </div>
      ))}
      {gaps.map((g) => (
        <div key={g.schedule.id} className="dz-problem warn" role="listitem">
          <WarningFilled /><div><b>No Driver Assigned</b><span>{slotsText(g.schedule, g.slots)} · {fmtRange(g.schedule)}</span></div>
          <Button type="link" className="dz-link" onClick={onFix}>Assign Driver</Button>
        </div>
      ))}
    </div>
  )
}

/** Clashes with another trip (one driver) cannot sit on a day row; inline layouts list them under the schedule. */
function OtherClashes({ trip, onFix }: { trip: Trip; onFix: () => void }) {
  const list = clashesOf(trip).filter((c) => c.drivers.length === 1)
  if (!list.length) return null
  return (
    <div className="dz-problems">
      {list.map((c) => (
        <div key={c.text} className="dz-problem bad"><ExclamationCircleFilled /><div><b>Schedule Clashed</b><span>{c.text}</span></div><Button type="link" className="dz-link" onClick={onFix}>Manage Driver</Button></div>
      ))}
    </div>
  )
}

/* ── Main section: Schedule ── */

/** One period: dates and tag, Figma's pattern chip, then one row per group of days with the same drivers. */
function Period({ s, inline, onFix, page }: { s: Schedule; inline: boolean; onFix: () => void; page?: boolean }) {
  return (
    <div className="dz-period">
      <div className="dz-period-head"><b>{fmtRange(s)}</b><TripTag status={periodOf(s)} /></div>
      <span className="dz-chip">{chipText(s)}</span>
      {page && <span className="dz-meta">Public Holiday : {s.pattern.holiday}</span>}
      <div className="dz-days">
        {slotGroups(s).map(({ key, label, state: st }) => (
          <div key={key + label} className={`dz-day${st.clash ? ' bad' : st.empty ? ' warn' : ''}`}>
            <span className="day">{label}</span>
            {st.empty ? (
              <span className="who row"><span className="dz-flag warn"><WarningFilled /> No Driver Assigned</span>{inline && <Button type="link" className="dz-link" onClick={onFix}>Assign Driver</Button>}</span>
            ) : (
              <span className="who">
                {st.drivers.map((d) => (
                  <span key={d.id} className="driver">
                    <b>{d.name}</b> <span className="dz-muted">{d.vehicle} · {d.owner}</span>
                    {page && <span className="dz-muted dz-sub">{d.phone && `${d.phone} · `}{d.owner} {d.ownerPhone}{ownDates(s, d) ? ` · ${fmtRange(d)}` : ''}</span>}
                  </span>
                ))}
                {st.clash && <span className="dz-flag bad"><ExclamationCircleFilled /> Schedule Clashed{inline && <Button type="link" className="dz-link" onClick={onFix}>Manage Driver</Button>}</span>}
              </span>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}

/** A later period in the drawer: one line. */
function PeriodLine({ s, trip, inline }: { s: Schedule; trip: Trip; inline: boolean }) {
  const gap = gapsOf(trip).find((g) => g.schedule === s)
  return (
    <div className="dz-line">
      <b>{fmtRange(s)}</b><TripTag status={periodOf(s)} />
      <span className="dz-muted dz-ellipsis">{[everyLabel(s.pattern), ...new Set(s.drivers.map((d) => d.name))].join(' · ')}</span>
      {gap && <span className="dz-flag warn"><WarningFilled /> No Driver Assigned</span>}
    </div>
  )
}

function Blackouts({ trip, page }: { trip: Trip; page?: boolean }) {
  const list = page ? trip.blackouts : trip.blackouts.filter((b) => periodOf(b) !== 'Passed')
  if (!list.length && !page) return null
  return (
    <div className="dz-grid dz-blackouts">
      <div className="dz-pair wide">
        <span>Blackout Days</span>
        <div>{list.length ? list.map((b) => <div key={b.start} className="dz-bo">{fmtBlackout(b)} {page && <TripTag status={periodOf(b)} />}</div>) : 'No Blackout Day'}</div>
      </div>
    </div>
  )
}

/** Drawer: the running period in full, later ones one line each, Blackout Days, link to the page for the passed ones. */
export function ScheduleSummary({ trip, layout, onFix, onDetails }: { trip: Trip; layout: Layout; onFix: () => void; onDetails: () => void }) {
  const inline = layout.problems === 'inline'
  const main = mainSchedule(trip)
  const shown = main && periodOf(main) !== 'Passed' ? main : undefined
  const later = sortedSchedules(trip).filter((s) => s !== shown && periodOf(s) !== 'Passed')
  const passed = trip.schedules.filter((s) => s !== shown && periodOf(s) === 'Passed').length
  return (
    <>
      {layout.problems === 'schedule' && <Problems trip={trip} onFix={onFix} />}
      {shown ? <Period s={shown} inline={inline} onFix={onFix} /> : <span className="dz-muted">No Active Day</span>}
      {later.length > 0 && <div className="dz-lines">{later.map((s) => <PeriodLine key={s.id} s={s} trip={trip} inline={inline} />)}</div>}
      {inline && <OtherClashes trip={trip} onFix={onFix} />}
      <Blackouts trip={trip} />
      {passed > 0 && <Button type="link" className="dz-more" onClick={onDetails}>See {passed} more schedule</Button>}
    </>
  )
}

/** Page: every period in full, in date order, and every blackout range. */
export function ScheduleFull({ trip, layout, onFix }: { trip: Trip; layout: Layout; onFix: () => void }) {
  const inline = layout.problems === 'inline'
  const order = { Current: 0, Upcoming: 1, Passed: 2 }
  const list = sortedSchedules(trip).sort((a, b) => order[periodOf(a)] - order[periodOf(b)])
  return (
    <>
      {layout.problems === 'schedule' && <Problems trip={trip} onFix={onFix} />}
      {list.length ? <div className="dz-periods">{list.map((s) => <Period key={s.id} s={s} inline={inline} onFix={onFix} page />)}</div> : <span className="dz-muted">No Active Day</span>}
      {inline && <OtherClashes trip={trip} onFix={onFix} />}
      <Blackouts trip={trip} page />
    </>
  )
}

/* ── Page only: Route Details stops ── */

export function RouteStops({ trip }: { trip: Trip }) {
  const [open, setOpen] = useState(false)
  const r = trip.route
  if (!r) return <span className="dz-muted">No Linked Route</span>
  return (
    <>
      <Grid items={[['Route Code', <Button key="c" type="link" className="dz-link" onClick={() => setOpen(true)}>{r.code}</Button>], ['Bus Label', r.busLabel], ['Route Type', r.type], ['Route Status', <>{r.status}{r.status === 'Removed' && <small className="dz-bad">Removed from system</small>}</>]]} />
      <table className="dz-stops">
        <thead><tr><th>Point Description</th><th>Pax</th><th>Timestamp</th></tr></thead>
        <tbody>
          {r.points.map((p, i) => (
            <tr key={i}>
              <td><span className="n">{i + 1}</span><span><b>{place(p).name}</b><span className="dz-muted dz-sub">{place(p).kind && `(${place(p).kind}) `}{place(p).address}{p.waitMinutes ? ` · Wait time: ${p.waitMinutes} min` : ''}</span></span></td>
              <td>{p.pax ?? '-'}</td><td>{pointTime(trip.startTime, p)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <RoutePointsModal route={r} startTime={trip.startTime} open={open} onClose={() => setOpen(false)} />
    </>
  )
}

/* ── Drawer and page, built from the layout ── */

const edit = (trip: Trip, nav?: (p: AppPage) => void) => () => nav?.({ type: 'trip-edit', tripId: trip.id })

/** The sections in the layout's order. `page` adds depth; order, grouping and labels stay the drawer's. */
function Sections({ trip, layout, page, onFix, onDetails, onNavigate }: { trip: Trip; layout: Layout; page?: boolean; onFix: () => void; onDetails: () => void; onNavigate?: (p: AppPage) => void }) {
  const problemsTop = layout.problems === 'top' && <Problems trip={trip} onFix={onFix} />
  const schedule = (
    <Section key="s" title="Schedule" className="dz-main" extra={page && <PreviewButton plan={trip} range={trip} />}>
      {page ? <ScheduleFull trip={trip} layout={layout} onFix={onFix} /> : <ScheduleSummary trip={trip} layout={layout} onFix={onFix} onDetails={onDetails} />}
    </Section>
  )
  const reference = (
    <Section key="a" title="Additional Information" className="dz-ref" extra={page && <Button icon={<HistoryOutlined />} onClick={() => onNavigate?.({ type: 'trip-history', tripId: trip.id })}>View Change History</Button>}>
      <Grid items={additionalFields(trip)} />
    </Section>
  )
  const pageOnly = page && [
    <Section key="r" title="Route Details"><RouteStops trip={trip} /></Section>,
    <Section key="f" title="Future Edits"><FutureEdits trip={trip} /></Section>,
  ]
  if (layout.order === 'schedule') {
    return (
      <>
        <Section key="k" className="dz-keys"><Grid items={keyFacts(trip)} /></Section>
        {schedule}
        <Section key="d" title="Trips Detail"><Grid items={recordFields(trip)} empties={layout.empties} /></Section>
        {pageOnly}
        {reference}
      </>
    )
  }
  return (
    <>
      {problemsTop && <Section key="p" className="dz-top-problems">{problemsTop}</Section>}
      <Section key="d" title="Trips Detail">
        <Grid items={keyFacts(trip)} />
        <div className="dz-rule" />
        <Grid items={recordFields(trip)} empties={layout.empties} />
      </Section>
      {schedule}
      {pageOnly}
      {reference}
    </>
  )
}

export function makeDrawer(layout: Layout) {
  return function Drawer(props: DrawerBodyProps) {
    const { trip } = props
    const refresh = useRefresh()
    return (
      <div className={`dz dz-drawer dz-${layout.cls}${layout.cards ? ' dz-cards' : ''}`}>
        <DrawerHead props={props} actions={<DrawerActions props={props} refresh={refresh} reviewButton />} />
        <div className="dz-body"><Sections trip={trip} layout={layout} onFix={edit(trip, props.onNavigate)} onDetails={props.onDetails} onNavigate={props.onNavigate} /></div>
      </div>
    )
  }
}

export function makePage(layout: Layout) {
  return function Page({ trip, onNavigate, onChanged }: PageProps) {
    const refresh = useRefresh()
    const props: DrawerBodyProps = { trip, bar: null, actions: null, onDetails: () => {}, onNavigate, onChanged, onDeleted: () => onNavigate({ type: 'trips' }) }
    return (
      <div className={`dz dz-page dz-${layout.cls}${layout.cards ? ' dz-cards' : ''}`}>
        <header className="dz-page-head">
          <div>
            <h1 className="tr-title">{tripTitle(trip)}</h1>
            <div className="dx-tags"><TripTag status={tripStatus(trip)} />{trip.needsReview && <span className="ant-tag ant-tag-warning" style={{ margin: 0 }}>To Review</span>}</div>
          </div>
          <DrawerActions props={props} refresh={refresh} reviewButton />
        </header>
        <div className="dz-body"><Sections trip={trip} layout={layout} page onFix={edit(trip, onNavigate)} onDetails={() => {}} onNavigate={onNavigate} /></div>
      </div>
    )
  }
}
