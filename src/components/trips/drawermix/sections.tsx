// Trip pieces used by both the mixed drawer (MixBody) and the mixed details page (PageBody).
import { HEAD_DATA, type HeadKey } from './headstore'
import type { ReactNode } from 'react'
import dayjs from 'dayjs'
import { Tag, Tooltip } from 'antd'
import {
  ArrowRightOutlined, CalendarOutlined, CarOutlined, ClockCircleOutlined, EnvironmentOutlined, FileTextOutlined, ForwardOutlined,
  HistoryOutlined, ScheduleOutlined, TagOutlined, TeamOutlined, UserOutlined,
} from '@ant-design/icons'
import { everyLabel } from '../pattern'
import { OPEN, fmtDate, fmtEnd, fmtTime, periodOf, pointTime, tripStatus, type Schedule, type Trip } from '../tripsData'
import { TripTag } from '../TripParts'
import { WeekStrip, timeWindow, weekTitle } from '../drawerux3/kit'
import { CycleGrid } from '../drawerux3/ScheduleSection'
import { DotGrid } from '../drawerux5'
import { Ava, crewOf, dates, nextEdit } from '../sets2/kit'
import { RouteLink, daysText, duration, mainSchedule, place, progress, stampText } from '../view'
import { DateLine, Leaf, Model, Mono, Slim, isModel, takeUnder, useCap, type Fact, type FieldItem, type HeadFacts } from '../../detailmix/blocks'
import { hasStops, type DrawerMix, type ScheduleName } from './mix'
import { DayBlocks, DriverMatrix } from './boards'
import { DayRanges, DriverTable, NextRuns, TodayNext, WeekBar } from './looks'
import { NextRun } from './nextrun'
import { NOTE_LABELS } from './notes'
import { COMPACT, Compact, CompactBody, type CompactLook } from './compact'
import { Cards, SCARDS, type CardLook } from './cards'
import { Inside, type InsideLook } from './inside'
import { Roster } from './roster'
import { dateNote, sameDates, upNext } from './view'

export const ICON: Record<string, ReactNode> = {
  schedule: <ScheduleOutlined />, driver: <CarOutlined />, route: <EnvironmentOutlined />, next: <ForwardOutlined />, detail: <FileTextOutlined />, edits: <HistoryOutlined />, info: <FileTextOutlined />,
}

const repeat = (t: Trip) => { const s = mainSchedule(t); return s ? everyLabel(s.pattern) : 'No Active Day' }

/** Chips are the module's own: TripTag for the status, the same AntD Tag as before for To Review. */
export const Chips = ({ trip }: { trip: Trip }) => <><TripTag status={tripStatus(trip)} />{trip.needsReview && <Tag color="warning" style={{ margin: 0 }}>To Review</Tag>}</>

/** The key facts, minus what the headline already says. How often it repeats is told by the schedule. */
export function factsOf(trip: Trip, headline: DrawerMix['headline'], route?: boolean): Fact[] {
  const all5 = ['customer', 'time', 'pax', 'booking', 'dates']
  const said: Record<DrawerMix['headline'], string[]> = {
    name: [], route: ['time'], next: ['time'], sentence: ['time', 'pax', 'dates', 'booking'],
    slim: all5, duo: all5, pair: ['time', 'dates'], track: ['time'], dates: ['dates'], leaf: ['time'], customer: ['customer'],
    three: ['time', 'dates', 'customer'], trio: ['time', 'dates', 'customer'], rows: ['time', 'dates', 'customer'], banner: ['time', 'dates'],
    text: ['time', 'dates', 'customer'], tiles: ['dates'], above: ['customer', 'time', 'dates'],
  }
  const note = dateNote(trip)
  const all: Fact[] = [
    ...(trip.customerCode ? [{ key: 'customer', label: 'Customer Code', icon: <UserOutlined />, value: trip.customerCode }] : []),
    { key: 'time', label: 'Start Time – End Time', icon: <ClockCircleOutlined />, value: timeWindow(trip), note: duration(trip) },
    { key: 'pax', label: 'Capacity', icon: <TeamOutlined />, value: `${trip.capacity} pax` },
    ...(trip.bookingType ? [{ key: 'booking', label: 'Booking Type', icon: <TagOutlined />, value: trip.bookingType, named: trip.bookingType === 'Not applicable' }] : []),
    { key: 'dates', label: 'Start Date – End Date', icon: <CalendarOutlined />, value: dates(trip), note, now: !!note },
    // Route as a code only: the code opens the stops.
    ...(route && trip.route ? [{ key: 'route', label: 'Linked Route', icon: <EnvironmentOutlined />, value: <RouteLink trip={trip} />, named: true }] : []),
  ]
  return all.filter((f) => !said[headline].includes(f.key))
}

/** Trip Details, with Figma's labels and order. Left out: what the headline already says. */
/** What the row below the header takes first. */
const UNDER_FIRST: HeadKey[] = ['time', 'dates', 'pax', 'customer', 'booking']
/** The row below the header: the items the user chose, the automatic ones filled up in the usual order. An item this trip
 *  does not have leaves no gap: the next one takes its place. */
export function underOf(trip: Trip, headline: DrawerMix['headline'], route?: boolean) {
  const list = factsOf(trip, headline, route)
  const { n, slots } = HEAD_DATA.get()
  const has = (k: string) => list.some((f) => f.key === k)
  const wanted = slots.slice(0, n).map((k) => (k && has(k) ? k : ''))
  const free = UNDER_FIRST.filter((k) => has(k) && !wanted.includes(k))
  return takeUnder(list, wanted.map((k) => k || free.shift() || '').filter(Boolean), n)
}
export function detailsOf(trip: Trip, headline: DrawerMix['headline'], /** False where the notes for the driver stand elsewhere, or nowhere. */ notes = true): FieldItem[] {
  const left = underOf(trip, headline).rest.map((f) => f.key)
  const edit = nextEdit(trip)
  const note = dateNote(trip)
  const upcoming = tripStatus(trip) === 'Upcoming'
  const all: [string | undefined, ...FieldItem][] = [
    [undefined, 'Contract ID', trip.contractId], ['booking', 'Booking Type', trip.bookingType],
    [undefined, 'Trip Type', trip.tripType], ['pax', 'Capacity', trip.capacity],
    ['customer', 'Customer Code', trip.customerCode], [undefined, 'Linked Route', trip.route && <RouteLink trip={trip} />],
    // The note goes with the date it is about.
    ['dates', 'Start Date', <>{fmtDate(trip.start)}{upcoming && note && <small className="now">{note}</small>}</>], ['dates', 'End Date', <>{fmtEnd(trip.end)}{!upcoming && note && <small className="now">{note}</small>}</>],
    ['time', 'Start Time', fmtTime(trip.startTime)], ['time', 'End Time', fmtTime(trip.endTime)],
    [undefined, 'Instructions to Driver', trip.instructions], [undefined, 'Next Future Edit', edit && <>{edit.date}<small>{edit.what}</small></>],
    [undefined, 'Customer Requests', trip.customerRequests],
  ]
  return all.filter(([k]) => !k || left.includes(k) || (k === 'booking' && !trip.bookingType) || (k === 'customer' && !trip.customerCode)).map(([, ...f]) => f as FieldItem).filter(([l]) => notes || !(NOTE_LABELS as readonly string[]).includes(l))
}

const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5))
const howLong = (t: Trip) => `${duration(t)}${minutes(t.endTime) <= minutes(t.startTime) ? ', ends the next day' : ''}`
const Note = ({ trip }: { trip: Trip }) => { const n = dateNote(trip); return n ? <span className="dm-now">{n}</span> : null }

/** How far the trip is between its first and last day. Without a last day there is no share to show. */
function DateProgress({ trip }: { trip: Trip }) {
  const { headline, share, open } = progress(trip)
  return <DateLine from={['Start Date', fmtDate(trip.start)]} to={['End Date', fmtEnd(trip.end)]} text={headline} now={!!dateNote(trip)} share={share} state={open ? 'open' : tripStatus(trip) === 'Inactive' ? 'over' : undefined} />
}

/** The next run as a calendar page; without one, the trip's first or last day. */
function leafOf(trip: Trip) {
  const up = upNext(trip)
  const over = tripStatus(trip) === 'Inactive' && trip.end !== OPEN
  return { date: up?.date ?? dayjs(over ? trip.end : trip.start), text: up ? `Next run, ${up.when.toLowerCase()}` : over ? 'Last day' : 'First day' }
}

/** What the shared header models show of a trip. */
function modelOf(trip: Trip): HeadFacts {
  const note = dateNote(trip)
  const left = note ? <span className="dm-now">{note}</span> : <span className="dm-sub">{progress(trip).headline}</span>
  return {
    sides: [
      { label: 'Start Time – End Time', icon: <ClockCircleOutlined />, main: timeWindow(trip), sub: howLong(trip) },
      { label: 'Start Date – End Date', icon: <CalendarOutlined />, main: dates(trip), sub: left },
      ...(trip.customerCode ? [{ label: 'Customer Code', icon: <UserOutlined />, main: trip.customerCode }] : []),
    ],
    days: ['Start Date', dayjs(trip.start), 'End Date', trip.end === OPEN ? null : dayjs(trip.end)], daysNote: left,
  }
}

/** What a headline puts at the title itself: a line above it, a picture before it, a line under it. */
export function headOf(trip: Trip, look: DrawerMix['headline']): { kicker?: ReactNode; media?: ReactNode; lead?: ReactNode } {
  if (look === 'above') return { kicker: trip.customerCode && <><span className="sr">Customer Code: </span>{trip.customerCode}</>, lead: <><b>{timeWindow(trip)}</b><span>{dates(trip)}<Note trip={trip} /></span></> }
  if (look === 'leaf') {
    const { date, text } = leafOf(trip)
    return {
      media: <Leaf date={date} />,
      lead: <><b>{text}</b><span>{timeWindow(trip)}</span><span className="dm-sub">{howLong(trip)}</span></>,
    }
  }
  if (look === 'customer') {
    return { media: <Mono name={trip.customerCode} icon={<UserOutlined />} />, lead: <><span className="dm-sub">Customer Code</span><b>{trip.customerCode ?? '-'}</b></> }
  }
  return {}
}

export function Headline({ trip, look }: { trip: Trip; look: DrawerMix['headline'] }) {
  if (isModel(look)) return <Model look={look} f={modelOf(trip)} />
  const pts = hasStops(trip) ? trip.route!.points : undefined
  if (look === 'route') {
    if (!pts) return <p className="dm-headline">{timeWindow(trip)}</p>
    const end = (i: number) => <span><b>{pointTime(trip.startTime, pts[i])}</b><Tooltip title={pts[i].description}><span>{place(pts[i]).name}</span></Tooltip></span>
    return <div className="dm-fromto">{end(0)}<ArrowRightOutlined aria-label="to" />{end(pts.length - 1)}</div>
  }
  if (look === 'next') {
    const up = upNext(trip)
    if (!up) { const { date, text } = leafOf(trip); return <div className="dm-up"><div><span className="dm-lab">{text}</span><b>{date.format('ddd, DD MMM')}, {timeWindow(trip)}</b></div></div> }
    return (
      <div className="dm-up">
        <div><span className="dm-lab">Next run{up.when !== 'Today' && up.when !== 'Tomorrow' && `, ${up.when.toLowerCase()}`}</span><b>{up.when === 'Today' || up.when === 'Tomorrow' ? up.when : up.date.format('ddd, DD MMM')}, {timeWindow(trip)}</b></div>
        <div className="who"><span className="dm-lab">{up.drivers.length > 1 ? 'Drivers' : 'Driver'}</span><b>{up.drivers.map((d) => d.name).join(', ') || 'No driver'}</b></div>
      </div>
    )
  }
  if (look === 'slim') {
    return <Slim list={factsOf(trip, 'name')} />
  }
  if (look === 'duo') {
    return (
      <div className="dm-duo">
        <div><span className="dm-lab">When</span><p className="dm-strong">{timeWindow(trip)}{' '}<span className="dm-sub">{howLong(trip)}</span></p><p>{dates(trip)}<Note trip={trip} /></p></div>
        <div><span className="dm-lab">Who</span><p className="dm-strong"><span className="sr">Customer Code: </span>{trip.customerCode ?? 'No Customer Code'}</p><p>{trip.capacity} pax{trip.bookingType && <span className="also"><span className="dm-sub">Booking Type:</span> {trip.bookingType}</span>}</p></div>
      </div>
    )
  }
  if (look === 'pair') {
    return (
      <dl className="dm-pair">
        <div><dt><ClockCircleOutlined aria-hidden /> Start Time – End Time</dt><dd>{timeWindow(trip)}</dd><dd className="dm-sub">{howLong(trip)}</dd></div>
        <div><dt><CalendarOutlined aria-hidden /> Start Date – End Date</dt><dd>{dates(trip)}</dd><dd className="dm-sub">{dateNote(trip) ? <span className="dm-now">{dateNote(trip)}</span> : progress(trip).headline}</dd></div>
      </dl>
    )
  }
  if (look === 'track') {
    const stop = (i: number) => pts && <Tooltip title={pts[i].description}><span className="dm-sub">{place(pts[i]).name}</span></Tooltip>
    return (
      <div className="dm-track">
        <span><b>{fmtTime(trip.startTime)}</b>{stop(0)}</span>
        <span className="way"><span className="dm-sub">{duration(trip)}</span><i aria-hidden /></span>
        <span><b>{fmtTime(trip.endTime)}</b>{pts && stop(pts.length - 1)}</span>
      </div>
    )
  }
  if (look === 'dates') return <DateProgress trip={trip} />
  if (look === 'sentence') {
    const ends = pts ? [place(pts[0]).name.trim(), place(pts[pts.length - 1]).name.trim()] : []
    return (
      <p className="dm-sentence">
        {/* One thing stands out, the time; dates and times never break in the middle. "Not applicable" says nothing. */}
        {mainSchedule(trip) ? <>Runs {repeat(trip).replace(/^Every/, 'every')}</> : <>No Active Day yet, planned</>}, <b className="dm-nb">{timeWindow(trip)}</b>, <span className="dm-nb">{trip.end === OPEN ? `from ${fmtDate(trip.start)}` : `${fmtDate(trip.start)} – ${fmtDate(trip.end)}`}</span>.
        {' '}<span className="dm-nb">{trip.capacity} pax</span>{pts && (ends[0] === ends[1] ? <>, starts and ends at {ends[0]}</> : <> from {ends[0]} to {ends[1]}</>)}.
        {trip.bookingType && trip.bookingType !== 'Not applicable' && ` ${trip.bookingType} booking.`}
      </p>
    )
  }
  return null
}

/** Who created and last changed the trip. */
export const recordOf = (trip: Trip): FieldItem[] => [['Last Updated On', stampText(trip.updated)], ['Last Updated By', trip.updated.by], ['Created On', stampText(trip.created)], ['Created By', trip.created.by]]

/** Period chip only when it is not the current one, dates only when they differ from the trip's. */
export const Caption = ({ trip, s, children, told }: { trip: Trip; s: Schedule; children?: ReactNode; /** Status and dates stand right above. */ told?: boolean }) => (
  <p className="dm-cap">{!told && periodOf(s) !== 'Current' && !sameDates(trip, s) && <TripTag status={periodOf(s)} />}<b>{everyLabel(s.pattern)}</b>{!told && !sameDates(trip, s) && <span className="dm-sub">{fmtDate(s.start)} – {fmtEnd(s.end)}</span>}{children}</p>
)

export function ScheduleLook({ trip, look, inside, page, onFix, caption, told, holiday }: { told?: boolean; /** Cards name the Public Holiday rule themselves. */ holiday?: boolean; trip: Trip; look: ScheduleName; inside: InsideLook; page?: boolean; onFix: () => void; caption?: ReactNode }) {
  const s = mainSchedule(trip)
  if (!s) return <span className="dm-sub">No Active Day</span>
  if (look === 'week') return <><p className="dm-cap">{weekTitle(trip)}{caption}</p><WeekStrip trip={trip} weeks={page ? 2 : 1} compact={!page} /></>
  const drivers = <Inside key={s.id} s={s} look={inside} page={page} />
  if (look === 'slip') return <>{caption && <p className="dm-cap">{caption}</p>}<Compact s={s} onFix={onFix} full={!(inside in COMPACT)}>{inside in COMPACT ? <CompactBody key={s.id} s={s} look={inside as CompactLook} /> : drivers}</Compact></>
  if (look in SCARDS) return <>{caption && <p className="dm-cap">{caption}</p>}<Cards s={s} look={look as CardLook} holiday={holiday}>{drivers}</Cards></>
  if (look === 'card') return <>{caption && <p className="dm-cap">{caption}</p>}<Roster s={s} look="card" page={page} holiday={holiday}>{inside !== 'rows' && drivers}</Roster></>
  return (
    <>
      <Caption trip={trip} s={s} told={told}>{['runs', 'now', 'n1', 'n2', 'n3', 'n4', 'plain'].includes(look) && <span className="dm-sub">{daysText(s, s.pattern.slots)}</span>}{caption}</Caption>
      {look === 'plain' && drivers}
      {look === 'matrix' && <DriverMatrix trip={trip} s={s} page={page} />}
      {look === 'blocks' && <DayBlocks trip={trip} s={s} />}
      {look === 'runs' && <NextRuns trip={trip} s={s} />}
      {look === 'now' && <TodayNext trip={trip} />}
      {(look === 'n1' || look === 'n2' || look === 'n3' || look === 'n4') && <NextRun trip={trip} look={look} />}
      {look === 'ranges' && <DayRanges s={s} />}
      {look === 'bar' && <WeekBar s={s} />}
      {look === 'table' && <DriverTable s={s} />}
      {look === 'grid' && <CycleGrid s={s} />}
      {look === 'dots' && <DotGrid trip={trip} s={s} size={page ? 28 : 24} />}
      {look === 'text' && <p className="dm-text">{daysText(s, s.pattern.slots)}</p>}
    </>
  )
}

/** `days` false where the schedule beside it already says who drives when. */
export function Crew({ trip, look, days = true, full }: { trip: Trip; look: string; days?: boolean; full?: boolean }) {
  const s = mainSchedule(trip)
  const [people, more] = useCap(crewOf(trip), full ? 8 : 6, 'drivers')
  if (!people.length) return null
  const when = (name: string) => (days && s && s.pattern.unit === 'week' ? daysText(s, [...new Set(s.drivers.filter((x) => x.name === name).flatMap((x) => x.slots))]) : '')
  const tel = (p: string) => <a href={`tel:${p.replace(/\s/g, '')}`} aria-label={`Call ${p}`}>{p}</a>
  return (
    <>
    <ul className={`dm-crew ${look}`}>
      {people.map((d) => {
        const line = <>{d.vehicle}{when(d.name) && ` · ${when(d.name)}`}</>
        const item = (
          <li key={d.id}>
            {look !== 'inline' && <Ava name={d.name} size={32} />}
            {look === 'contact' || full ? (
              <span><span className="top"><b>{d.name}</b>{look === 'contact' && d.phone && tel(d.phone)}</span><span className="dm-sub">{line}</span>{full && <span className="dm-sub">{d.owner}{look !== 'contact' && d.phone && <> · {tel(d.phone)}</>}</span>}</span>
            ) : <span><b>{d.name}</b><span className="dm-sub">{line}</span></span>}
          </li>
        )
        return look === 'contact' || full ? item : <Tooltip key={d.id} title={`${d.owner}${d.phone && ` · ${d.phone}`}`} placement="topLeft">{item}</Tooltip>
      })}
    </ul>
    {more}
    </>
  )
}

export const endsOf = (trip: Trip) => {
  const pts = trip.route!.points
  // No times: headline or key facts already give start and end.
  const end = (i: number) => ({ name: place(pts[i]).name, sub: [place(pts[i]).kind, pts[i].pax !== undefined && `${pts[i].pax} pax`].filter(Boolean).join(' · '), tip: pts[i].description })
  return { from: end(0), to: end(pts.length - 1), mid: <>{duration(trip)}{pts.length > 2 && `, ${pts.length - 2} stop${pts.length === 3 ? '' : 's'} between`}</> }
}
export const timeText = (t: Trip) => `${fmtTime(t.startTime)} – ${fmtTime(t.endTime)}`
