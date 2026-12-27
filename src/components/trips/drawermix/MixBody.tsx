// The Trip drawer built from the user's mix (./mix.ts). A quick check: ./view.ts decides what is worth showing.

import { fmtDate, tripTitle, type Trip } from '../tripsData'
import type { DrawerBodyProps } from '../figmaclean/F1'
import { DrawerActions, useRefresh } from '../drawerux/parts'
import { StopRail, crewOf, fix } from '../sets2/kit'
import { Act, AlsoOnPage, DetailGrid, Facts, Fields, Head, Issues, More, Shell, Stack, filled, type FieldItem, type SecDef } from '../../detailmix/blocks'
import { useMainTable } from '../tables/tableStore'
import { ALERTS, FIELDS, DRAWER, NOTE_BOXES, ROSTER, SECTIONS, TELLS_NEXT, TELLS_ROUTE, WORDS, fit, hasStops, type DrawerMix } from './mix'
import { Chips, Crew, Headline, ICON, headOf, ScheduleLook, detailsOf, underOf, recordOf } from './sections'
import { Notes, notesOf } from './notes'
import { OtherSchedules } from './others'
import { Schedules } from './schedules'
import { coming, issuesOf, onThePage } from './view'

const ORDER: Record<DrawerMix['order'], string[]> = {
  schedule: ['schedule', 'driver', 'route', 'next', 'detail', 'record'], route: ['route', 'schedule', 'driver', 'next', 'detail', 'record'],
  next: ['next', 'schedule', 'driver', 'route', 'detail', 'record'], notes: ['detail', 'schedule', 'driver', 'route', 'next', 'record'],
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
  const told = (TELLS_ROUTE.includes(m.headline) || m.headline === 'sentence') && trip.route?.points.length === 2
  // "Details section": facts, notes and references stand together in one section, as in UAT.
  const details = m.facts === 'details'
  const { under, rest, top } = underOf(trip, m.headline, false)
  const left = details ? [] : rest
  const facts = <Facts look={m.facts} list={left} />
  // These looks say who drives which day; the driver list then only adds vehicle and phone.
  const named = ROSTER.includes(m.schedule)
  const crew = named && !WORDS(m) && m.drivers !== 'contact' ? undefined : m.drivers === 'none' ? (named ? undefined : 'list') : m.drivers
  const next = coming(trip, !TELLS_NEXT.includes(m.headline)).filter((x) => !details || x.label !== 'Next Future Edit')
  // The notes for the driver: fields of the details section, a section of their own, or below the driver.
  const field = FIELDS.use()
  const notes = on('notes') ? notesOf(trip, details ? field.hidden : []) : []
  const asFields = m.notes === 'in'
  // Without the details section they get a section of their own.
  const boxed = m.notes in NOTE_BOXES && details && on('detail')
  const withDriver = m.notes === 'driver' && on('driver') && !!crew && people.length > 0
  const extra = filled([...(details ? [] : [['Contract ID', trip.contractId], ['Trip Type', trip.tripType]]), ['Bus Label', on('route') && trip.route?.busLabel], ['Last Updated', !on('record') && `${fmtDate(trip.updated.on)} by ${trip.updated.by}`]] as FieldItem[])
  const crewList = crew && people.length > 0 && <Crew trip={trip} look={crew} days={!named} />
  // Named once instead of an empty box each.
  const empty = [!trip.customerCode && 'Customer Code', !trip.route && on('route') && 'Linked Route'].filter(Boolean)
  const byKey: Record<string, SecDef> = Object.fromEntries(([
    {
      key: 'schedule', title: 'Schedule', half: !trip.schedules.length,
      node: m.others === 'same' && trip.schedules.length > 1 ? <Schedules drawer trip={trip} look={m.schedule} inside={m.inside} per={m.per} onFix={onFix} caption={() => null} /> : <><ScheduleLook trip={trip} look={m.schedule} inside={m.inside} onFix={onFix} /><OtherSchedules trip={trip} look={m.others} per={m.per} /></>,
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
    { key: 'record', title: 'Additional Information', half: true, bottom: true, node: on('record') && <><Fields look="columns" items={recordOf(trip)} />{props.onNavigate && <p className="dm-end"><Act onClick={() => props.onNavigate?.({ type: 'trip-history', tripId: trip.id })}>View Change History</Act></p>}</> },
  ] as SecDef[]).map((s) => [s.key, { ...s, node: (['schedule', 'driver', 'route', 'next'].includes(s.key) ? on(s.key) : true) && s.node, icon: ICON[s.key] ?? ICON.detail }]))
  return (
    <Shell
      mix={m} under={under} pin={top} mainTable={mainTable}
      head={(
        <Head bar={props.bar} title={tripTitle(trip)} status={<Chips trip={trip} />} actions={<DrawerActions mixed props={props} refresh={refresh} reviewButton />} {...headOf(trip, m.headline)}>
          {(!['name', 'above'].includes(m.headline) || left.length > 0) && <><Headline trip={trip} look={m.headline} />{facts}</>}
        </Head>
      )}
    >
      {issues.length > 0 && <div className="dm-top dm-box"><Issues look={m.problems} list={issues} /></div>}
      <Stack layout={m.layout} two order={SECTIONS.order} list={[...(details && on('detail') ? [{ key: 'about', title: 'Trip Details', icon: ICON.detail, node: <><DetailGrid fields={FIELDS} items={detailsOf(trip, m.headline, asFields && on('notes'))} />{boxed && notes.length > 0 && <div className={`dm-inbox ${m.notes}`}>{m.notes === 'bar' && <h3>{notes.length === 1 ? notes[0].label : 'Notes for the driver'}</h3>}<Notes list={notes} look="own" layout={m.fields} bare={m.notes === 'bar' && notes.length === 1} /></div>}</> }] : []), ...(m.layout === 'bento' && m.order === 'schedule' ? ['schedule', 'driver', 'next', 'route', 'detail', 'record'] : ORDER[m.order]).flatMap((k) => byKey[k] ?? [])]} />
      <div className="dm-foot">
        {!details && empty.length > 0 && <p className="dm-sub">Not filled in: {empty.join(', ')}</p>}
        {m.extras === 'expand' ? <More label="Show more"><Fields look="columns" items={extra} /></More> : (
          <AlsoOnPage what={onThePage(trip, {
            schedules: !on('schedule') || m.others !== 'page', stops: !on('route') || TELLS_ROUTE.includes(m.headline), blackouts: !on('schedule'), edits: !on('edits'),
            details: details || !on('detail'), record: on('record') || !on('info'),
          })} />
        )}
      </div>
    </Shell>
  )
}
