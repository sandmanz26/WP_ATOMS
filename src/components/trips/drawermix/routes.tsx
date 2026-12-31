// The stops of the route on the details page (user, 24 Dec 2026: "route detail buatkan beberapa variasi dong, karena bisa
// jadi route detail tidak selalu ditampilkan disitu"). A route can have 32 stops, and most readers only need the route code.
//   fold  opens in place    side  opens beside the page    key  first, last, waiting and busiest    cols  next to each other    hours  a line per hour
// More answers (user, 28 Dec 2026: "untuk route berikan lebih banyak variant"):
//   short  how does it start and end    facts  start, end, wait and most pax without a list    pax  where do most people get on    step  one stop at a time, in little height
//   tips  only where it starts and ends (user, 29 Dec 2026: "ada variant dimana hanya start dan end saja")
import { usePages } from '../../detailmix/rows'
import { AllCols, useAllCols } from '../../detailmix/AllCols'
import { Fragment, useState, type ComponentProps, type CSSProperties, type ReactNode } from 'react'
import { Button, Drawer, Modal } from 'antd'
import { ArrowRightOutlined, DownOutlined, EyeOutlined, LeftOutlined, NodeIndexOutlined, RightOutlined } from '@ant-design/icons'
import { pointTime, tripTitle, type RoutePoint, type Trip } from '../tripsData'
import { StopRail } from '../sets2/kit'
import { duration, place } from '../view'
import { Fields, Head, More, Shell } from '../../detailmix/blocks'
import { DrawerWays, LinkBar } from '../../detailmix/ways'
import { SecAct } from '../../detailmix/secacts'
import { THEME } from '../../detailmix/theme'
import { RoutePointsModal } from '../TripParts'
import { StopTimeline } from './StopTimeline'
import './routelooks.css'
import './routeone.css'

export const ROUTES = { fold: 'Opens on click', side: 'In a side panel', key: 'Key stops', cols: 'In columns', hours: 'Per hour', short: 'Timeline, folded', facts: 'Start, end, wait, most pax', pax: 'Most pax first', step: 'One stop at a time', tips: 'Start and end only' } as const
export type RouteLook = keyof typeof ROUTES
/** The linked route itself. A trip has one, so a table is a header for a single row (user, 28 Dec 2026: "route detail ini
 *  ternyata cuman 1 data tolong berikan beberapa variasi lain"). The stops below are the part `route`. */
export const LINKED = { table: 'Table, as UAT', fields: 'Fields in a row', rows: 'Label rows', title: 'Code as title', line: 'One line', card: 'Soft card', path: 'Areas as a path', ends: 'Start and end', size: 'With stops and duration', sign: 'Bus label first' } as const
export type LinkedLook = keyof typeof LINKED

/** "Start and end" set out (user, 29 Dec 2026: "maka bisa ada beberapa opsi harusnya seperti timeline, 2 column"). */
export const ENDS = { row: 'Side by side', down: 'Timeline, down', across: 'Timeline, across', two: 'Two columns', boxes: 'Two boxes', line: 'One line', fields: 'Fields, as Basic Information', table: 'Table',
  right: 'Timeline, time on the right', over: 'Timeline, time above the name', under: 'Timeline, time below the name', marks: 'Start and End as labels' } as const
/** The same looks for the stops themselves; a list in the order of time comes first. */
export const TIPS = { down: ENDS.down, right: ENDS.right, over: ENDS.over, under: ENDS.under, marks: ENDS.marks, across: ENDS.across, row: ENDS.row, two: ENDS.two, boxes: ENDS.boxes, line: ENDS.line, fields: ENDS.fields, table: ENDS.table } as const
/** What else stands there ("apakah data lain masih mau dibutuhkan atau tidak"). */
export const ENDS_MORE = { all: 'All shown', area: 'Route code and area', code: 'Route code only', none: 'Hidden' } as const

type Opens = 'dialog' | 'side'
/** The only control for the stops, so there are never two (user, 28 Dec 2026: "harusnya cukup 1 saja"). The section's
 *  button, beside its title like Schedule Preview; "Section title" in the theme decides its place and look (user, 29 Dec 2026:
 *  "karena dia section makanya harusnya mengikuti aturan global"). So UAT's table has no Actions column here. */
export function RouteButton({ trip, opens, body, mix }: { trip: Trip; opens: Opens; /** The stops in another form, see ./fullroute. */ body?: ReactNode; /** The look of the drawer, for the side panel. */ mix: PanelMix }) {
  const [open, setOpen] = useState(false)
  const show = () => setOpen(true), close = () => setOpen(false)
  return (
    <>
      <SecAct label="View Route Details" icon={<EyeOutlined />} iconed onClick={show} now={<Button icon={<EyeOutlined />} onClick={show}>View Route Details</Button>} />
      {opens === 'dialog' ? body ? <Modal open={open} onCancel={close} footer={null} width={800} title="Route Details" destroyOnHidden>{body}</Modal> : <RoutePointsModal route={trip.route!} startTime={trip.startTime} open={open} onClose={close} />
        : <RoutePanel trip={trip} mix={mix} open={open} onClose={close}>{body ?? <StopTimeline trip={trip} />}</RoutePanel>}
    </>
  )
}
type PanelMix = ComponentProps<typeof Shell>['mix']
/** The side panel has the header of the drawer: same title, same cross, and the bar that stays while scrolling (user,
 *  31 Dec 2026: "harusnya sama dengan yang kita punya sekarang dimana bisa sticky dan ada tombol silang nya"). There is no
 *  details page of its own, so no "See full details". */
function RoutePanel({ trip, mix, open, onClose, children }: { trip: Trip; mix: PanelMix; open: boolean; onClose: () => void; children: ReactNode }) {
  return (
    <Drawer open={open} onClose={onClose} width={560} closable={false} aria-label={tripTitle(trip)} styles={{ body: { padding: 0 } }} destroyOnHidden>
      <DrawerWays.Provider value={{ onClose }}>
        <Shell mix={mix} className="rt-side" head={<Head bar={<LinkBar onClose={onClose} />} title={tripTitle(trip)} status={null} sub={sumOf(trip)} actions={null} />}>{children}</Shell>
      </DrawerWays.Provider>
    </Drawer>
  )
}
export const sumOf = (trip: Trip) => `${stops(trip.route!.points.length)}, ${duration(trip)}`

/** The first and the last stop. `sum` is left out where the stops below say it. The timelines down can also hold a control in
 *  its place, `mid`, and every stop, `full`. */
export function Ends({ trip, as, sum, mid, full }: { trip: Trip; as: keyof typeof ENDS; sum?: string; mid?: ReactNode; full?: 'all' | 'folded' }) {
  const [open, setOpen] = useState(false)
  const { detail } = THEME.use().mix
  const pts = trip.route!.points
  const both: [string, RoutePoint][] = [['Start', pts[0]], ['End', pts[pts.length - 1]]]
  const time = (p: RoutePoint) => pointTime(trip.startTime, p)
  const more = (p: RoutePoint) => [place(p).kind, place(p).address].filter(Boolean).join(' · ')
  const at = ([label, p]: [string, RoutePoint], full = true) => <div key={label} className="at"><span className="dm-sub">{label}</span><b className="time">{time(p)}</b><span className="nm" title={p.description}>{place(p).name}</span>{full && more(p) && <span className="dm-sub nm">{more(p)}</span>}</div>
  const total = sum && <p className="dm-sub">{sum}</p>
  if (as === 'row') return <div className="run">{at(both[0], false)}<span className="mid"><ArrowRightOutlined aria-hidden />{sum && sum.split(', ').map((x) => <span key={x} className="dm-sub">{x}</span>)}</span>{at(both[1], false)}</div>
  // In a timeline: the two stops, or all of them. Folded, two stay at each end, as in ./StopTimeline.
  const inside = mid ?? (sum && <span className="dm-sub">{sum}</span>)
  const hidden = pts.length - 4, folds = full === 'folded' && hidden >= 3
  const all: [string, RoutePoint][] = full ? pts.map((p, i) => [i === 0 ? 'Start' : i === pts.length - 1 ? 'End' : '', p]) : both
  // Without the words Start and End: the dots, the order and the times say it (user, 31 Dec 2026).
  const say = (p: RoutePoint) => [full ? about(p) : more(p), full && p.pax !== undefined && `${p.pax}\u00a0pax`].filter(Boolean)
  const told = (p: RoutePoint) => say(p).length > 0 && <span className="dm-sub">{say(p).join(' · ')}</span>
  const rows = (li: (l: string, p: RoutePoint, i: number) => ReactNode) => all.map(([l, p], i) => (
    <Fragment key={i}>
      {folds && i === 2 && <li className={`rf-fold${open ? '' : ' shut'}`}><span className="p"><Button type="link" size="small" className="rf-more" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show fewer stops' : `Show ${hidden} more stops`} <DownOutlined aria-hidden /></Button></span></li>}
      {folds && !open && i > 1 && i < all.length - 2 ? null : li(l, p, i)}
    </Fragment>
  ))
  const cls = full ? ' full' : ''
  if (as === 'down') return <ol className={`re down${cls}`}>{rows((_, p, i) => <li><span className="t"><b>{time(p)}</b></span><span className="p"><b className="nm" title={p.description}>{place(p).name}</b>{told(p)}{i === 0 && inside && <span className="mid">{inside}</span>}</span></li>)}</ol>
  if (as === 'right' || as === 'over' || as === 'under' || as === 'marks') return (
    <ol className={`re rail at-${as}${cls}`}>
      {rows((l, p, i) => (
        <li>
          {as === 'marks' && <span className="lab">{l || i + 1}</span>}
          <span className="p">
            {as === 'over' && <span className="t">{time(p)}</span>}
            <b className="nm" title={p.description}>{place(p).name}</b>
            {as === 'under' || as === 'marks' ? <span className="dm-sub"><b className="t">{time(p)}</b>{say(p).map((x) => ` · ${x}`)}</span> : told(p)}
            {i === 0 && inside && <span className="mid">{inside}</span>}
          </span>
          {as === 'right' && <b className="t">{time(p)}</b>}
        </li>
      ))}
    </ol>
  )
  if (as === 'across') return <div className="re across"><div className="bar">{sum && <span className="dm-sub">{sum}</span>}</div>{both.map((x) => at(x))}</div>
  if (as === 'two' || as === 'boxes') return <div><div className={`re ${as}`}>{both.map((x) => at(x))}</div>{total}</div>
  if (as === 'line') return <p className="re line"><span><b>{time(both[0][1])}</b> {place(both[0][1]).name}</span> <span><ArrowRightOutlined aria-label="to" /> <b>{time(both[1][1])}</b> {place(both[1][1]).name}</span>{sum && <span className="dm-sub">{sum}</span>}</p>
  if (as === 'fields') return <div className="dm-detail" data-look={detail}><dl>{([...both.flatMap(([l, p]) => [[`${l} Time`, time(p)], [`${l} Point`, place(p).name]]), ['Stops', pts.length], ['Duration', duration(trip)]] as [string, ReactNode][]).map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl></div>
  return <div><table className="dm-table"><thead><tr><th>Point</th><th>Timestamp</th><th>Point Description</th><th className="num">Pax</th></tr></thead><tbody>{both.map(([l, p]) => <tr key={l}><td>{l}</td><td>{time(p)}</td><td className="w"><b>{place(p).name}</b>{more(p) && <span className="dm-sub">{more(p)}</span>}</td><td className="num">{p.pax ?? '-'}</td></tr>)}</tbody></table>{total}</div>
}

/** What UAT shows for the linked route (24 Dec 2026). The button for the stops is `RouteButton`, in the title row. */
export function RouteRow({ trip, slim, look = 'table', opens, folded, ends = 'row', more = 'all' }: {
  trip: Trip; /** A narrow box: the table becomes fields. */ slim: boolean; look?: LinkedLook
  /** Where the section's button shows the stops. Without it the stops are on the page already, or `folded` below. */
  opens?: Opens; folded?: boolean; ends?: keyof typeof ENDS; more?: keyof typeof ENDS_MORE
}) {
  const every = useAllCols()
  const r = trip.route!
  // A route that is not in the Routes module has no page to go to. The code does not open the stops: the button does.
  const code = r.id ? <a href={`#/routes?page=detail&id=${r.id}`}>{r.code}</a> : r.code
  const customer = r.customer ?? trip.customerCode ?? '-', overview = r.overview ?? '-'
  const sum = sumOf(trip)
  const view = opens === 'side' && look !== 'ends' && look !== 'size' && <span className="dm-sub">{sum}</span>
  if (look !== 'table') {
    const facts = (list: [string, ReactNode][]) => <dl>{list.map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
    const who: [string, ReactNode][] = [['Customer Code', customer], ['Bus Label', r.busLabel]]
    // Areas are written with a hyphen in between, as in "Marina-Queenstown".
    const areas = overview.split('-').map((x) => x.trim()).filter(Boolean)
    const told = overview !== '-' && <span className="over">{overview}</span>
    const pax = r.points.reduce((n, p) => n + (p.pax ?? 0), 0)
    const size: [string, ReactNode][] = [['Stops', r.points.length], ['Duration', duration(trip)], ...(pax ? [['Pax, all stops', pax] as [string, ReactNode]] : [])]
    const label = r.busLabel && r.busLabel !== '-'
    if (look === 'ends') {
      // With the stops on the page their first and last one are there already: only the total is left to tell.
      const drawn = r.points.length > 1 && (opens || folded)
      const rest = drawn ? more : more === 'none' ? 'code' : more
      const main = rest !== 'none' && <div className="main"><b className="big">{code}</b>{rest !== 'code' && told}</div>
      return (
        <div className="rl">
          <div className={`rl-in ends${ends !== 'row' && drawn ? ' stack' : ''}`}>
            {ends !== 'row' && drawn ? (main || rest === 'all') && <div className="top">{main}{rest === 'all' && facts(who)}</div> : main}
            {drawn ? <Ends trip={trip} as={ends} sum={folded ? undefined : sum} /> : r.points.length > 0 && !folded && <p className="dm-sub">{sum}</p>}
            {(ends === 'row' || !drawn) && rest === 'all' && facts(who)}
            {view && <div className="act rt-open">{view}</div>}
          </div>
        </div>
      )
    }
    return (
      <div className="rl">
        <div className={`rl-in ${look}`}>
          {look === 'fields' || look === 'rows' ? facts([['Route Code', code], ...who, ['Route Overview', overview]])
            : look === 'title' ? <><div className="main"><b className="big">{code}</b>{told}</div>{facts(who)}</>
            : look === 'line' ? <p>{[['c', <b>{code}</b>], ['o', told], ...who.map(([l, v]) => [l, v !== '-' && <><i>{l}</i> {v}</>])].filter(([, v]) => v).map(([k, v]) => <span key={k as string}>{v}</span>)}</p>
            : look === 'card' ? <><span className="ico" aria-hidden><NodeIndexOutlined /></span><div className="main"><b>{code}</b>{told}</div>{facts(who)}</>
            : look === 'size' ? <><div className="main"><b className="big">{code}</b>{told}</div>{facts(size)}{facts(who)}</>
            : look === 'sign' ? <>{label && <div className="plate"><span className="dm-sub">Bus Label</span><b className="big">{r.busLabel}</b></div>}{facts([['Route Code', code], who[0], ...(told ? [['Route Overview', overview] as [string, ReactNode]] : [])])}</>
            : <><p className="areas" aria-label={`Route Overview: ${overview}`}>{areas.length ? areas.map((a, i) => <span key={i}>{i > 0 && <ArrowRightOutlined aria-hidden />}<b>{a}</b></span>) : <span className="dm-sub">No route overview</span>}</p>{facts([['Route Code', code], ...who])}</>}
          {view && <div className="act rt-open">{view}</div>}
        </div>
      </div>
    )
  }
  if (slim && !every) return <><Fields look="columns" items={[['Route Code', code], ['Customer Code', customer], ['Bus Label', r.busLabel], ['Route Overview', overview]]} />{view && <div className="rt-open under">{view}</div>}</>
  return (
    <>
      <AllCols on={every} name="Linked route"><table className="dm-table dm-route">
        <thead><tr><th>Route Code</th><th>Customer Code</th><th>Bus Label</th><th>Route Overview</th></tr></thead>
        <tbody><tr><td>{code}</td><td>{customer}</td><td>{r.busLabel}</td><td className="w">{overview}</td></tr></tbody>
      </table></AllCols>
      {opens === 'side' && <div className="rt-open under"><span className="dm-sub">{sum}</span></div>}
    </>
  )
}

export const stops = (n: number) => `${n} stop${n === 1 ? '' : 's'}`
const about = (p: RoutePoint, address = true) => [place(p).kind, address && place(p).address, p.waitMinutes && `Wait time: ${p.waitMinutes}\u00a0min`].filter(Boolean).join(' · ')

export function Stops({ trip, all }: { trip: Trip; /** Nothing behind a button. */ all?: boolean }) {
  const pts = trip.route!.points
  const [open, setOpen] = useState(false)
  const every = useAllCols()
  // The last stop always shows; the ones between wait behind a button.
  const paged = usePages(pts.map((p, i) => ({ p, i })), all ? undefined : 10)
  const cut = !paged && !all && !open && pts.length > 11
  return (
    <>
    <AllCols on={every} name="Route points"><table className="dm-table dm-stops">
      <thead><tr><th>Timestamp</th><th>Point Description</th>{every && <><th>Type</th><th>Address</th><th>Wait time</th></>}<th className="num">Pax</th></tr></thead>
      <tbody>
        {(paged ? paged[0] : pts.map((p, i) => ({ p, i }))).map(({ p, i }) => {
          if (cut && i > 8 && i < pts.length - 1) return i === 9 ? <tr key={i}><td /><td colSpan={every ? 5 : 2}><Button type="link" className="dm-cap-more flat" onClick={() => setOpen(true)}>Show {pts.length - 10} more stops</Button></td></tr> : null
          return <tr key={i}><td>{pointTime(trip.startTime, p)}</td><td><b>{place(p).name}</b>{!every && <span className="dm-sub">{about(p)}</span>}</td>{every && <><td>{place(p).kind || '-'}</td><td className="w">{place(p).address || '-'}</td><td>{p.waitMinutes ? `${p.waitMinutes} min` : '-'}</td></>}<td className="num">{p.pax ?? '-'}</td></tr>
        })}
      </tbody>
    </table></AllCols>
    {paged?.[1]}
    </>
  )
}

export const Line = ({ trip, p, address }: { trip: Trip; p: RoutePoint; address?: boolean }) => (
  <li><span className="t">{pointTime(trip.startTime, p)}</span><span className="p"><b>{place(p).name}</b><span className="dm-sub">{about(p, address)}</span></span>{p.pax !== undefined && <span className="n">{p.pax} pax</span>}</li>
)

/** First, last, every stop with waiting time and the one with the most people. */
export function KeyStops({ trip }: { trip: Trip }) {
  const pts = trip.route!.points
  const [open, setOpen] = useState<number[]>([])
  const most = Math.max(0, ...pts.map((p) => p.pax ?? 0))
  const busiest = most ? pts.findIndex((p) => p.pax === most) : -1
  const parts: ({ i: number } | { from: number; list: RoutePoint[] })[] = []
  pts.forEach((p, i) => {
    if (i === 0 || i === pts.length - 1 || p.waitMinutes || i === busiest) { parts.push({ i }); return }
    const last = parts[parts.length - 1]
    if (last && 'list' in last) last.list.push(p); else parts.push({ from: i, list: [p] })
  })
  return (
    <ul className="rt-list">
      {parts.map((x) => ('i' in x
        ? <Line key={x.i} trip={trip} p={pts[x.i]} address />
        // One stop takes no more room than the button for it.
        : x.list.length === 1 || open.includes(x.from)
          ? <Fragment key={x.from}>{x.list.map((p, n) => <Line key={n} trip={trip} p={p} address />)}</Fragment>
          : <li key={x.from} className="gap"><Button type="link" size="small" onClick={() => setOpen([...open, x.from])}>{x.list.length} stops in between <DownOutlined /></Button></li>))}
    </ul>
  )
}

/** One line per hour that opens. */
export function Hours({ trip }: { trip: Trip }) {
  const groups: { hour: string; list: RoutePoint[] }[] = []
  trip.route!.points.forEach((p) => {
    const hour = pointTime(trip.startTime, p).replace(/:\d+/, '')
    const last = groups[groups.length - 1]
    if (last?.hour === hour) last.list.push(p); else groups.push({ hour, list: [p] })
  })
  const [open, setOpen] = useState<number[]>(groups.length === 1 ? [0] : [])
  return (
    <div className="rt-hours">
      {groups.map((g, i) => {
        const on = open.includes(i), a = place(g.list[0]).name, b = place(g.list[g.list.length - 1]).name
        return (
          <section key={i}>
            <button type="button" aria-expanded={on} onClick={() => setOpen(on ? open.filter((x) => x !== i) : [...open, i])}>
              <b>{g.hour}</b><span className="p">{a === b ? a : `${a} to ${b}`}</span><span className="dm-sub">{stops(g.list.length)}</span><DownOutlined aria-hidden />
            </button>
            {on && <ul className="rt-list">{g.list.map((p, n) => <Line key={n} trip={trip} p={p} address />)}</ul>}
          </section>
        )
      })}
    </div>
  )
}

/** Where it starts and ends, where the bus waits and where most people get on. A fact that is not known is left out. */
function Facts({ trip }: { trip: Trip }) {
  const pts = trip.route!.points
  const waits = pts.filter((p) => p.waitMinutes)
  const most = Math.max(0, ...pts.map((p) => p.pax ?? 0))
  const top = most ? pts.filter((p) => p.pax === most) : []
  const names = (list: RoutePoint[]) => <>{list.slice(0, 2).map((p, i) => <span key={i} className="nm" title={p.description}><span className="dm-sub">{pointTime(trip.startTime, p)}</span> {place(p).name}</span>)}{list.length > 2 && <span className="dm-sub">and {list.length - 2} more</span>}</>
  const end = (p: RoutePoint) => <><b>{pointTime(trip.startTime, p)}</b><span className="nm" title={p.description}>{place(p).name}</span>{(place(p).kind || place(p).address) && <span className="dm-sub">{[place(p).kind, place(p).address].filter(Boolean).join(' · ')}</span>}</>
  const items: [string, ReactNode][] = [['Start', end(pts[0])]]
  if (pts.length > 1) items.push(['End', end(pts[pts.length - 1])])
  if (waits.length) items.push(['Wait time', <><b>{waits.reduce((n, p) => n + p.waitMinutes!, 0)} min at {stops(waits.length)}</b>{names(waits)}</>])
  if (top.length) items.push(['Most pax', <><b>{most} pax{top.length > 1 && ' each'}</b>{names(top)}</>])
  return (
    <div className="rk-facts">
      <dl>{items.map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
      {/* With one or two stops everything is above. */}
      {pts.length > 2 && <More label={`Show all ${stops(pts.length)}`}><StopTimeline trip={trip} all /></More>}
    </div>
  )
}

/** The stops by the number of people, not by time. */
export function ByPax({ trip }: { trip: Trip }) {
  const [open, setOpen] = useState(false)
  const list = trip.route!.points.map((p, i) => ({ p, i })).sort((a, b) => (b.p.pax ?? -1) - (a.p.pax ?? -1) || a.i - b.i)
  const most = list[0].p.pax ?? 0
  if (!most) return <><p className="dm-sub rk-none">No pax for these stops yet</p><StopTimeline trip={trip} /></>
  const TOP = 5, rest = list.length - TOP, cut = rest > 1
  return (
    <div className="rk-pax">
      <ol>
        {(cut && !open ? list.slice(0, TOP) : list).map(({ p, i }) => (
          <li key={i}>
            <span className="p"><b title={p.description}>{place(p).name}</b><span className="dm-sub">Stop {i + 1} · {pointTime(trip.startTime, p)}{p.waitMinutes ? ` · Wait time: ${p.waitMinutes} min` : ''}</span></span>
            <span className="bar" aria-hidden><i style={{ width: `${((p.pax ?? 0) / most) * 100}%` }} /></span>
            <span className="n">{p.pax === undefined ? '-' : `${p.pax} pax`}</span>
          </li>
        ))}
      </ol>
      {cut && <Button type="link" size="small" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show less' : `Show ${rest} more stops`} <DownOutlined className={open ? 'up' : ''} aria-hidden /></Button>}
    </div>
  )
}

/** The whole route on one line, with the chosen stop below it. The line is a slider: click, drag or arrow keys. */
export function Stepper({ trip }: { trip: Trip }) {
  const pts = trip.route!.points
  const [picked, setPicked] = useState(0)
  const last = pts.length - 1, i = Math.min(picked, last), p = pts[i]
  const text = (n: number) => `Stop ${n + 1} of ${pts.length}, ${pointTime(trip.startTime, pts[n])}, ${place(pts[n]).name}`
  // Not `disabled`: that would drop the keyboard focus on the first and the last stop.
  const step = (to: number, label: string, icon: ReactNode) => <button type="button" aria-label={label} aria-disabled={to < 0 || to > last} onClick={() => to >= 0 && to <= last && setPicked(to)}>{icon}</button>
  return (
    <div className="rk-step">
      {last > 0 && (
        <>
          <div className="line" style={{ '--n': last } as CSSProperties}>
            <span className="dots" aria-hidden>{pts.map((x, n) => <i key={n} className={`${x.waitMinutes ? 'wait' : ''}${n === i ? ' on' : ''}`} style={{ insetInlineStart: `${(n / last) * 100}%` }} />)}</span>
            <input type="range" min={0} max={last} value={i} aria-label="Stop" aria-valuetext={text(i)} onChange={(e) => setPicked(Number(e.target.value))} />
          </div>
          <div className="ends dm-sub"><span>{pointTime(trip.startTime, pts[0])}</span>{pts.some((x) => x.waitMinutes) && <span className="key"><i aria-hidden />Wait time</span>}<span>{pointTime(trip.startTime, pts[last])}</span></div>
        </>
      )}
      <div className="now">
        {last > 0 && step(i - 1, 'Previous stop', <LeftOutlined aria-hidden />)}
        <div className="what" aria-live="polite">
          <span className="dm-sub">Stop {i + 1} of {pts.length}</span>
          <span><b>{pointTime(trip.startTime, p)}</b> {place(p).name}</span>
          <span className="dm-sub">{[about(p), p.pax !== undefined && `${p.pax} pax`].filter(Boolean).join(' · ')}</span>
        </div>
        {last > 0 && step(i + 1, 'Next stop', <RightOutlined aria-hidden />)}
      </div>
    </div>
  )
}

export function RouteStops({ trip, look, slim }: { trip: Trip; look: Exclude<RouteLook, 'side'>; /** A narrow box. */ slim: boolean }) {
  const every = useAllCols()
  const pts = trip.route!.points
  // "Start and end only" with two stops or more is TipStops in ./fullroute.
  if (look === 'short' || look === 'tips') return <StopTimeline trip={trip} />
  if (look === 'key') return <KeyStops trip={trip} />
  if (look === 'facts') return <Facts trip={trip} />
  if (look === 'pax') return <ByPax trip={trip} />
  if (look === 'step') return <Stepper trip={trip} />
  if (look === 'hours') return <Hours trip={trip} />
  if (look === 'cols') return <ul className="rt-list cols">{pts.map((p, i) => <Line key={i} trip={trip} p={p} />)}</ul>
  return <More label={`Show ${stops(pts.length)}, ${duration(trip)}`}>{slim && !every ? <StopRail trip={trip} /> : <Stops trip={trip} all />}</More>
}
