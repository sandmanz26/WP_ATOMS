// The Trip details page built from the user's own page mix (./mix.ts PAGE). Not the drawer made wide: the week, the
// stops and the changes take the main area, what is looked up sits in the info column, and every fact is said once.

import { nothing } from '../../detailmix/wording'
import { PerRow } from '../../detailmix/PerRow'
import { useRows } from '../../detailmix/rows'
import { AllCols, useAllCols } from '../../detailmix/AllCols'
import { useState, type ReactNode } from 'react'
import { Button } from 'antd'
import { CalendarOutlined } from '@ant-design/icons'
import { periodOf, pointTime, tripTitle, type Period, type Schedule, type Trip } from '../tripsData'
import type { PageProps } from '../designs'
import type { DrawerBodyProps } from '../figmaclean/F1'
import { DrawerActions, useRefresh } from '../drawerux/parts'
import { RouteLine } from '../drawerux3/kit'
import { PreviewButton, TripTag } from '../TripParts'
import { StopRail, crewOf, fix } from '../sets2/kit'
import { mainSchedule, place } from '../view'
import { BentoArea, rowsOfSpans } from '../../detailmix/bentomap'
import { Act, Arrange, DetailGrid, Fields, Head, Issues, Sec, Shell, Long, TabBar, type FieldItem, type SecDef } from '../../detailmix/blocks'
import { useMainTable } from '../tables/tableStore'
import { DRAWER, FIELDS, FROM_TODAY, LINK, NAMELESS, PAGE_ALERTS, ROSTER, SECTIONS, WORDS, fit, hasStops, pageOff, type PageMix } from './mix'
import { HistoryLink, recordSec } from '../../detailmix/Record'
import { SecAct } from '../../detailmix/secacts'
import { Caption, Chips, Crew, Headline, ICON, ScheduleLook, underOf, detailsOf, recEvents, recordOf } from './sections'
import { Notes, notesOf } from './notes'
import { Cut } from '../../detailmix/Cut'
import { BlackoutDays } from './blackouts'
import { FaceLook } from '../sets2/face'
import { Saying } from './saying'
import { PICKS, Several } from './several'
import { Bento, NARROW_ROUTE, BOXES } from './bento'
import { ROUTES, RouteButton, RouteRow, RouteStops, Stops, type RouteLook } from './routes'
import { RouteOne } from './routeone'
import { FullPanel, TipStops, hasMore } from './fullroute'
import { Schedules } from './schedules'
import { WideSchedule } from './widelooks'
import { SchedulePreview } from './preview'
import { soloDriver, editRows, issuesOf, upNext } from './view'

/** "12 to 45"; written text gets a line limit. */
const made = (e: { from: string; to: string }) => (`${e.from}${e.to}`.length < 120 ? <>{e.from} to <b>{e.to}</b></> : <Long rows={3}>{`${e.from} to ${e.to}`}</Long>)

function Edits({ trip, look }: { trip: Trip; look: PageMix['edits'] }) {
  const [rows, more] = useRows(editRows(trip), 6, 'future edits', look !== 'rows')
  const every = useAllCols()
  if (look === 'rows') return <><ul className="dm-edits">{rows.map((e) => <li key={e.id}><span className="top"><b>{e.date}</b><span className="dm-sub">{e.when}</span></span><span>{e.field}: {made(e)}</span><span className="dm-sub">{e.by}, {e.on}</span></li>)}</ul>{more}</>
  if (every) return (
    <>
      <AllCols name="Future edits">
        <table className="dm-table">
          <thead><tr><th>Edit Effective Date</th><th>Field Edited</th><th>Edit Made</th><th>Created By</th><th>Created On</th></tr></thead>
          <tbody>{rows.map((e) => <tr key={e.id}><td><b>{e.date}</b></td><td>{e.field}</td><td className="w">{made(e)}</td><td>{e.by}</td><td>{e.on}</td></tr>)}</tbody>
        </table>
      </AllCols>
      {more}
    </>
  )
  return (
    <div className="dm-edittable">
    {/* In a narrow box field and author stand in the third column, see drawermix.css. */}
    <table className="dm-table">
      <thead><tr><th>Edit Effective Date</th><th className="far">Field Edited</th><th>Edit Made</th><th className="far">Created By</th></tr></thead>
      <tbody>{rows.map((e) => <tr key={e.id}><td><b>{e.date}</b></td><td className="far">{e.field}</td><td className="made"><span className="near">{e.field}: </span>{made(e)}<span className="near dm-sub">{e.by}, {e.on}</span></td><td className="far"><Cut name={e.by} /><span className="dm-sub">{e.on}</span></td></tr>)}</tbody>
    </table>
    {more}
    </div>
  )
}

/** The next run with its driver, beside the key facts. */
function NextCard({ trip }: { trip: Trip }) {
  const up = upNext(trip)
  if (!up) return <div className="dm-nextcard"><span className="dm-lab">Next run</span><b>No coming run</b></div>
  return <div className="dm-nextcard"><span className="dm-lab">Next run, {up.when.toLowerCase()}</span><b>{up.date.format('ddd, DD MMM YYYY')}</b><span>{up.drivers.map((d) => d.name).join(', ') || 'No Driver Assigned'}</span></div>
}

const PERIODS: Period[] = ['Current', 'Upcoming', 'Passed']

export function MixPage({ trip, onNavigate, onChanged }: PageProps) {
  const mix = fit(trip, LINK.use().mix)
  const details = mix.facts === 'details'
  const switched = SECTIONS.use('page')
  const on = (k: string) => SECTIONS.shown(switched, k)
  const { under, top } = underOf(trip, mix.headline, mix.route === 'code')
  // A long name needs the full width, so nothing stands beside it.
  const long = Math.max(tripTitle(trip).length, trip.customerCode?.length ?? 0) > 32
  const below = long && ['beside', 'slim', 'cards'].includes(mix.top)
  // Without a route section and with a short schedule the info column would stand beside an empty one: rows then.
  const small = (!trip.route || mix.route === 'code' || !on('route')) && !(trip.futureEdits.length && on('edits')) && trip.schedules.length < 2 && (crewOf(trip).length < 3 || WORDS(mix))
  const rows = small && (mix.layout === 'side' || mix.layout === 'left')
  const m = { ...mix, ...(below && { top: 'below' as const }), ...((rows || mix.grid !== 'same') && { layout: 'bento' as const }) }
  const black = pageOff(mix, DRAWER.use().mix)
  // The side panel of the route has the header of the drawer.
  const panel = fit(trip, DRAWER.use().mix)
  const mainTable = useMainTable()
  const refresh = useRefresh()
  const props: DrawerBodyProps = { trip, bar: null, actions: null, onDetails: () => {}, onNavigate, onChanged, onDeleted: () => onNavigate({ type: 'trips' }) }
  const onFix = fix(trip, onNavigate)
  const issues = PAGE_ALERTS.keep(issuesOf(trip, onFix), PAGE_ALERTS.use(), m.problems)
  // One period at a time, as in UAT: the schedule and its drivers follow the tab.
  const pick = PICKS.includes(m.periods)
  const byPeriod = m.periods !== 'list' && !pick && (trip.schedules.length > 0 || trip.blackouts.length > 0)
  const count = (p: Period) => trip.schedules.filter((x) => periodOf(x) === p).length
  const [picked, setPeriod] = useState<Period>()
  const period = picked ?? PERIODS.find(count) ?? 'Current'
  // The blackout days as a tab beside the periods; the Driver section stays with the period.
  const [offTab, setOffTab] = useState(false)
  // Or one schedule at a time. With a single schedule there is nothing to choose.
  const [chosen, choose] = useState<string>()
  const single = pick && trip.schedules.length > 0 ? trip.schedules.find((x) => x.id === chosen) ?? mainSchedule(trip) : undefined
  const many = !!single && trip.schedules.length > 1
  const view = single ? { ...trip, schedules: [single] } : byPeriod ? { ...trip, schedules: trip.schedules.filter((x) => periodOf(x) === period) } : trip
  // These count from today, so they have nothing to say about another period.
  const away = (byPeriod && period !== 'Current') || (!!single && periodOf(single) !== 'Current' && single !== mainSchedule(trip))
  const past = away && FROM_TODAY.includes(m.schedule)
  const look = past ? 'plain' : m.schedule
  const inside = past ? 'lines' : m.inside
  const s = mainSchedule(view)
  const card = m.top === 'next'
  const up = !away && !card && m.wide !== 'brief' && !FROM_TODAY.includes(m.schedule) ? upNext(trip) : undefined
  const r = trip.route
  const none = [!r && on('route') && 'Linked Route', !trip.futureEdits.length && on('edits') && 'Future Edits', !trip.blackouts.length && on('schedule') && 'Blackout Days'].filter(Boolean) as string[]
  const every = useAllCols()
  const slim = NARROW_ROUTE.includes(m.grid)
  const field = FIELDS.use()
  const notes = on('notes') ? notesOf(trip, details && field.place === 'both' ? field.hidden : []) : []
  const asFields = m.notes === 'in'
  const noteLayout = m.noteLayout === 'auto' ? undefined : m.noteLayout
  const info = m.layout === 'side' || m.layout === 'left' ? 'left' : 'columns'
  // A short schedule (one weekly period) gets a short row of its own; a tall one gets the look-ups stacked beside it.
  const short = !s || (s.pattern.every === 1 && trip.schedules.length === 1 && m.wide === 'same')
  const third = trip.futureEdits.length > 0 && on('edits') ? 4 : 6
  // These name each driver with vehicle, owner and phone, so a Driver section would repeat them.
  const wide = m.wide === 'same' ? undefined : m.wide
  const named = wide ? wide !== 'brief' : ROSTER.includes(look) && !WORDS({ schedule: look, inside })
  // More than one on screen: all of them in the same look, see ./schedules.
  const each = !single && view.schedules.length > 1
  // Three or four in a row need the full width of the page.
  const four = each && Number(m.per) > 2
  // What is made for the width, or lists the schedules, gets the full row.
  const full = !!wide || many || four
  const crewList = !named && !!s && crewOf(view).length > 0 && <Crew trip={view} look={m.drivers} days={['dots', 'week', ...NAMELESS].includes(look)} full />
  const withDriver = m.notes === 'driver' && on('driver') && !!crewList
  const captionOf = (s?: Schedule, first = true) => <>{s && wide !== 'split' && <span className="dm-sub">Public Holiday: {s.pattern.holiday}</span>}{first && up && <span className="dm-sub">Next run: {up.date.format('ddd, DD MMM YYYY')}</span>}</>
  const caption = captionOf(s)
  const wideOf = (s: Schedule, view: Trip, told: boolean, caption: ReactNode, up: boolean) => <>{wide === 'split' || wide === 'brief' ? (up || wide === 'brief') && <p className="dm-cap">{caption}</p> : <Caption trip={view} s={s} told={told} days={wide !== 'days'}>{caption}</Caption>}<WideSchedule s={s} look={wide!} /></>
  const body = wide && s
    ? wideOf(s, view, many, caption, !!up)
    : <ScheduleLook trip={view} look={look} inside={inside} page onFix={onFix} caption={caption} told={many} />
  // The side panel opens from the button of the route itself; the other looks draw the stops below it.
  const aside = m.route === 'side' && hasStops(trip)
  const opens = m.route === 'row' ? 'dialog' as const : aside ? 'side' as const : undefined
  // The full route of "Start and end only": the section's button, or on the page. The button is there with two stops as well:
  // the card leaves out pax, kind of point, address and waiting time, and UAT always has the eye (user, 31 Dec 2026).
  const extra = m.route === 'tips' && (m.full === 'dialog' || m.full === 'side') && hasStops(trip) ? m.full : undefined
  const tipsIn = (slim: boolean, told?: boolean) => <TipStops trip={trip} tips={m.tipsAs} full={m.full} as={m.fullAs} slim={slim} told={told} />
  const routeIn = (slim: boolean) => r && m.route !== 'code' && (m.route === 'tips' && m.linked === 'card' && m.routeAs !== 'now' && r.points.length > 1 ? <RouteOne trip={trip} as={m.routeAs} tips={m.tipsAs}>{tipsIn(slim)}</RouteOne> : (
    <>
      <RouteRow trip={trip} slim={slim} look={m.linked} opens={opens} folded={m.route === 'fold' && hasStops(trip)} ends={m.endsAs} more={m.endsMore} />
      {m.route !== 'row' && !aside && <div className="dm-stopbox">{!hasStops(trip) ? <span className="dm-sub">No stops yet</span> : m.route === 'tips' && r.points.length > 1 ? <div className="rl"><div className="rl-in ends stack">{tipsIn(slim, m.linked === 'ends' || m.linked === 'size')}</div></div> : m.route in ROUTES ? <RouteStops trip={trip} look={m.route as Exclude<RouteLook, 'side'>} slim={slim} /> : m.route === 'table' && (!slim || every) ? <Stops trip={trip} /> : m.route === 'line' && !slim && r.points.length <= 8 ? <RouteLine trip={trip} large /> : <StopRail trip={trip} max={10} />}</div>}
    </>
  ))
  const tabbed = byPeriod && black.off === 'own' && trip.blackouts.length > 0
  const periodTabs = <TabBar look={m.periods} items={[...PERIODS.map((p) => ({ key: p as string, label: p as string, count: count(p) })), ...(tabbed ? [{ key: 'off', label: 'Blackout Days', count: trip.blackouts.length }] : [])]} active={tabbed && offTab ? 'off' : period} onChange={(p) => { setOffTab(p === 'off'); if (p !== 'off') setPeriod(p as Period) }} label="Schedules" />
  const schedules = tabbed && offTab ? <BlackoutDays trip={trip} count={black.offWhen} cols={m.offCols} look={m.offTab} old={m.offOld} bare /> : (
    <>
      {many ? <Several trip={trip} how={m.periods} sel={single!} onSel={choose}>{body}</Several> : each ? <Schedules trip={view} look={look} inside={inside} per={m.per} onFix={onFix} flat={byPeriod} caption={(x) => captionOf(x, x === s)} next={captionOf(undefined)} drawOne={wide && ((x, one) => wideOf(x, one, true, captionOf(x, x === s), x === s && !!up))} /> : body}
      {!tabbed && <BlackoutDays trip={trip} count={black.offWhen} cols={black.offCols} look={black.off} />}
    </>
  )
  const list: SecDef[] = ([
    {
      key: 'schedule', title: 'Schedule', span: full || (named && (short || details)) ? 12 : 8, size: (s && soloDriver(s) ? 2 : 3) + (s?.pattern.every ?? 0) - 1 + 2 * Math.min(trip.schedules.length - 1, 4), actions: <PreviewButton plan={trip} range={trip} draw={(plan, range) => (m.preview === 'now' ? undefined : <SchedulePreview plan={plan} range={range} look={m.preview} say={m.prevSay} tone={m.prevTone} nav={m.prevNav} />)} as={(now, open, disabled) => <SecAct label="Schedule Preview" icon={<CalendarOutlined />} iconed onClick={open} disabled={disabled} now={now} />} />,
      node: (
        <>
          {byPeriod && m.periods !== 'side' && periodTabs}
          {byPeriod && m.periods === 'side' ? <div className="dm-sidetabs">{periodTabs}<div>{schedules}</div></div> : schedules}
        </>
      ),
    },
    { key: 'driver', title: 'Driver', side: true, status: (many || byPeriod || each) && s && <TripTag status={periodOf(s)} />, span: 4, cell: short ? undefined : 'who', size: 1 + Math.min(crewOf(trip).length, 9), node: withDriver && notes.length > 0 ? <div className="dm-withnotes">{crewList}<Notes list={notes} look="driver" layout={noteLayout} /></div> : crewList },
    {
      key: 'route', title: 'Route Details', span: short ? 12 : 8, size: m.route === 'row' || aside ? 2 : m.route === 'tips' && !(m.full === 'always' && hasMore(trip)) ? 3 : 5,
      node: routeIn(slim), actions: r && (opens ? <RouteButton trip={trip} opens={opens} mix={panel} /> : extra && <RouteButton trip={trip} opens={extra} mix={panel} body={extra === 'dialog' && m.fullAs === 'table' ? undefined : <FullPanel trip={trip} as={m.fullAs} side={extra === 'side'} />} />),
    },
    { key: 'detail', title: 'Trips Detail', side: true, span: short ? third : 4, cell: short ? undefined : 'who', size: 3, node: !details && <Fields look={info} empties items={[['Contract ID', trip.contractId], ['Trip Type', trip.tripType], ...(asFields && on('notes') ? [['Instructions to Driver', trip.instructions], ['Customer Requests', trip.customerRequests]] as FieldItem[] : [])]} /> },
    { key: 'notes', title: notes.length === 1 ? notes[0].label : 'Notes for the driver', side: true, span: short ? 12 : 4, cell: short ? undefined : 'who', size: 3, node: !asFields && !withDriver && notes.length > 0 && <Notes list={notes} look={m.notes} layout={noteLayout} bare={notes.length === 1} /> },
    { key: 'edits', title: 'Future Edits', span: 4, cell: short ? undefined : 'log', size: 2, node: trip.futureEdits.length > 0 && <Edits trip={trip} look={m.edits} /> },
    {
      key: 'info', title: 'Additional Information', side: true, span: short ? third : 4, cell: short ? undefined : 'log', size: 3,
      ...recordSec({ as: m.recHere, events: recEvents(trip), fields: <Fields look={info} items={recordOf(trip)} />, link: <HistoryLink onClick={() => onNavigate({ type: 'trip-history', tripId: trip.id })} /> }),
    },
  ] as SecDef[]).map((x) => ({ ...x, node: on(x.key) && x.node, icon: ICON[x.key] ?? ICON.detail }))
  const about: SecDef = { key: 'about', title: 'Trip Details', icon: ICON.detail, span: 12, node: details && on('detail') && <PerRow n={m.aboutPer}><DetailGrid fields={FIELDS} wide items={detailsOf(trip, m.headline, asFields && on('notes'))} /></PerRow> }
  const grid = m.grid !== 'same'
  // Outside the info column of the page layout, which leaves too little room.
  const lead = four && !grid && m.layout !== 'bento' ? list.find((x) => x.key === 'schedule' && x.node) : undefined
  // In the user's own bento the width of the box decides how the stops are drawn.
  const adapt = (x: SecDef, w: number): SecDef => (x.key === 'route' && x.node ? { ...x, node: routeIn(w < 6) } : x)
  const pageRows = <>{about.node && <Sec s={about} />}{lead && <Sec s={lead} />}{(!(about.node || lead) || list.some((x) => x.node && x !== lead)) && <Arrange list={list.filter((x) => x !== lead)} layout={m.layout} />}</>
  return (
    <FaceLook.Provider value={m}><Saying.Provider value={m}>
    <Shell heads={SECTIONS.heads.page}
      mix={m} page under={under} pin={top} mainTable={mainTable}
      head={(
        <Head title={tripTitle(trip)} status={<Chips trip={trip} />} actions={<DrawerActions mixed props={props} refresh={refresh} reviewButton />}>
          {(m.headline !== 'name' || card) && <><Headline trip={trip} look={m.headline} />{card && <NextCard trip={trip} />}</>}
        </Head>
      )}
    >
      {issues.length > 0 && <div className="dm-top dm-box"><Issues look={m.problems} list={issues} max={9} /></div>}
      {grid ? <Bento list={[about, ...list]} look={m.grid} wideSchedule={four || many} short={trip.schedules.length < 2} adapt={adapt} /> : mix.layout === 'bento' ? <BentoArea def={BOXES} list={[about, ...list]} rows={rowsOfSpans([about, ...list])} adapt={adapt}>{pageRows}</BentoArea> : pageRows}
      {none.length > 0 && <p className="dm-sub dm-foot">{nothing(none)}</p>}
    </Shell>
    </Saying.Provider></FaceLook.Provider>
  )
}
