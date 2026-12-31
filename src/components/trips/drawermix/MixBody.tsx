// The Trip drawer built from the user's mix (./mix.ts). A quick check: ./view.ts decides what is worth showing.

import { PerRow } from '../../detailmix/PerRow'
import { tripTitle, type Trip } from '../tripsData'
import type { DrawerBodyProps } from '../figmaclean/F1'
import { DrawerActions, useRefresh } from '../drawerux/parts'
import { StopRail, crewOf, fix } from '../sets2/kit'
import { Act, AlsoOnPage, DetailGrid, Fields, Head, Issues, Shell, Stack, type SecDef } from '../../detailmix/blocks'
import { useMainTable } from '../tables/tableStore'
import { ALERTS, FIELDS, DRAWER, NOTE_BOXES, SECTIONS, TELLS_ROUTE, fit, hasStops, type DrawerMix } from './mix'
import { Chips, Crew, Headline, ICON, ScheduleLook, detailsOf, underOf, recEvents, recordOf } from './sections'
import { HistoryLink, recordSec } from '../../detailmix/Record'
import { Notes, notesOf } from './notes'
import { OtherSchedules } from './others'
import { Schedules } from './schedules'
import { BlackoutDays } from './blackouts'
import { FaceLook } from '../sets2/face'
import { Saying } from './saying'
import { coming, issuesOf, onThePage } from './view'

const ORDER: Record<DrawerMix['order'], string[]> = {
  schedule: ['schedule', 'driver', 'route', 'next', 'detail', 'record'], notes: ['detail', 'schedule', 'driver', 'route', 'next', 'record'],
}

export function MixDrawer(props: DrawerBodyProps) {
  const { trip } = props
  const m = fit(trip, DRAWER.use().mix)
  const switched = SECTIONS.use('drawer')
  const on = (k: string) => SECTIONS.shown(switched, k)
  const mainTable = useMainTable()
  const refresh = useRefresh()
  const onFix = fix(trip, props.onNavigate)
  const issues = ALERTS.keep(issuesOf(trip, onFix), ALERTS.use(), m.problems)
  const people = crewOf(trip)
  // Two stops, and the headline names both: a route section would only repeat them.
  const told = TELLS_ROUTE.includes(m.headline) && trip.route?.points.length === 2
  // "Details section": facts, notes and references stand together in one section, as in UAT.
  const details = m.facts === 'details'
  const { under, top } = underOf(trip, m.headline, false)
  const crew = m.drivers === 'none' ? undefined : m.drivers
  // The schedule names the blackout days.
  const next = coming(trip, true).filter((x) => (!details || x.label !== 'Next Future Edit') && (!on('schedule') || x.label !== 'Blackout Days'))
  // The notes for the driver: fields of the details section, a section of their own, or below the driver.
  const field = FIELDS.use()
  const notes = on('notes') ? notesOf(trip, details ? field.hidden : []) : []
  const asFields = m.notes === 'in'
  // Without the details section they get a section of their own.
  const boxed = m.notes in NOTE_BOXES && details && on('detail')
  const withDriver = m.notes === 'driver' && !!crew && people.length > 0
  const crewList = crew && people.length > 0 && <Crew trip={trip} look={crew} days={false} />
  // Named once instead of an empty box each.
  const empty = [!trip.customerCode && 'Customer Code', !trip.route && on('route') && 'Linked Route'].filter(Boolean)
  const byKey: Record<string, SecDef> = Object.fromEntries(([
    {
      key: 'schedule', title: 'Schedule', half: !trip.schedules.length,
      node: <>{m.others === 'same' && trip.schedules.length > 1 ? <Schedules drawer trip={trip} look={m.schedule} inside={m.inside} per={m.per} onFix={onFix} caption={() => null} /> : <><ScheduleLook trip={trip} look={m.schedule} inside={m.inside} onFix={onFix} /><OtherSchedules trip={trip} look={m.others} per={m.per} /></>}<BlackoutDays trip={trip} count={m.offWhen} cols={m.offCols} look={m.off} /></>,
    },
    { key: 'driver', title: 'Driver', half: true, node: withDriver && notes.length > 0 ? <div className="dm-withnotes">{crewList}<Notes list={notes} look="driver" /></div> : crewList },
    { key: 'route', title: 'Route Details', half: !TELLS_ROUTE.includes(m.headline), bottom: true, node: hasStops(trip) && !told && <StopRail trip={trip} compact={trip.route!.points.length > 3 && !TELLS_ROUTE.includes(m.headline)} max={6} /> },
    {
      key: 'next', title: 'Coming up', half: true, bottom: true,
      node: next.length > 0 && <ul className={`dm-next ${m.next}`} style={{ '--n': next.length } as React.CSSProperties}>{next.map((x) => <li key={x.label}><span className="dm-lab">{x.label}</span><b>{x.date}</b><span className="dm-sub">{x.note}</span></li>)}</ul>,
    },
    // As fields without a details section, they still need a place.
    {
      key: 'detail', title: asFields ? 'Trips Detail' : notes.length === 1 ? notes[0].label : 'Notes for the driver', half: m.noteWidth === 'half', full: m.noteWidth === 'full', bottom: true,
      node: notes.length > 0 && !withDriver && !boxed && (asFields ? !details && <Fields look={m.fields} items={notes.map((n) => [n.label, n.text])} /> : <Notes list={notes} look={m.notes} layout={m.fields} bare={notes.length === 1} />),
    },
    { key: 'record', title: 'Additional Information', half: true, bottom: true, ...(on('record') ? recordSec({ events: recEvents(trip), fields: <Fields look="columns" items={recordOf(trip)} />, link: props.onNavigate && <HistoryLink onClick={() => props.onNavigate?.({ type: 'trip-history', tripId: trip.id })} /> }) : { node: null }) },
  ] as SecDef[]).map((s) => [s.key, { ...s, node: (['schedule', 'route', 'next'].includes(s.key) ? on(s.key) : true) && s.node, icon: ICON[s.key] ?? ICON.detail }]))
  return (
    <FaceLook.Provider value={m}><Saying.Provider value={m}>
    <Shell heads={SECTIONS.heads.drawer}
      mix={m} under={under} pin={top} mainTable={mainTable}
      head={(
        <Head bar={props.bar} title={tripTitle(trip)} status={<Chips trip={trip} />} actions={<DrawerActions mixed props={props} refresh={refresh} reviewButton />}>
          {m.headline !== 'name' && <Headline trip={trip} look={m.headline} />}
        </Head>
      )}
    >
      {issues.length > 0 && <div className="dm-top dm-box"><Issues look={m.problems} list={issues} /></div>}
      <Stack layout={m.layout} two order={SECTIONS.order} list={[...(details && on('detail') ? [{ key: 'about', title: 'Trip Details', icon: ICON.detail, node: <><PerRow n={m.aboutPer}><DetailGrid fields={FIELDS} items={detailsOf(trip, m.headline, asFields && on('notes'))} /></PerRow>{boxed && notes.length > 0 && <div className={`dm-inbox ${m.notes}`}>{m.notes === 'bar' && <h3>{notes.length === 1 ? notes[0].label : 'Notes for the driver'}</h3>}<Notes list={notes} look="own" layout={m.fields} bare={m.notes === 'bar' && notes.length === 1} /></div>}</> }] : []), ...(m.layout === 'bento' && m.order === 'schedule' ? ['schedule', 'driver', 'next', 'route', 'detail', 'record'] : ORDER[m.order]).flatMap((k) => byKey[k] ?? [])]} />
      <div className="dm-foot">
        {!details && empty.length > 0 && <p className="dm-sub">Not filled in: {empty.join(', ')}</p>}
        {m.extras === 'page' && (
          <AlsoOnPage what={onThePage(trip, {
            schedules: !on('schedule') || m.others !== 'page', stops: !on('route') || TELLS_ROUTE.includes(m.headline), blackouts: true, edits: !on('edits'),
            details: details || !on('detail'), record: on('record') || !on('info'),
          })} />
        )}
      </div>
    </Shell>
    </Saying.Provider></FaceLook.Provider>
  )
}
