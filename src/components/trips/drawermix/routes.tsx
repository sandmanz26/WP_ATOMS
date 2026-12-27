// The stops of the route on the details page (user, 24 Dec 2026: "route detail buatkan beberapa variasi dong, karena bisa
// jadi route detail tidak selalu ditampilkan disitu"). A route can have 32 stops, and most readers only need the route code.
//   fold  opens in place    side  opens beside the page    key  first, last, waiting and busiest    cols  next to each other    hours  a line per hour
import { Fragment, useState } from 'react'
import { Button, Drawer } from 'antd'
import { DownOutlined, EyeOutlined, UnorderedListOutlined } from '@ant-design/icons'
import { pointTime, tripTitle, type RoutePoint, type Trip } from '../tripsData'
import { StopRail } from '../sets2/kit'
import { duration, place } from '../view'
import { Fields, More } from '../../detailmix/blocks'
import { RoutePointsModal } from '../TripParts'

export const ROUTES = { fold: 'Opens on click', side: 'In a side panel', key: 'Key stops', cols: 'In columns', hours: 'Per hour' } as const
export type RouteLook = keyof typeof ROUTES

/** What UAT shows for the linked route (24 Dec 2026): five columns, and the stops in a dialog behind the eye. */
export function RouteRow({ trip, slim }: { trip: Trip; /** A narrow box: the same as fields. */ slim: boolean }) {
  const [open, setOpen] = useState(false)
  const r = trip.route!
  const show = () => setOpen(true)
  const code = r.id ? <a href={`#/routes?page=detail&id=${r.id}`}>{r.code}</a> : <Button type="link" className="r-link" onClick={show}>{r.code}</Button>
  const customer = r.customer ?? trip.customerCode ?? '-', overview = r.overview ?? '-'
  return (
    <>
      {slim
        ? <><Fields look="columns" items={[['Route Code', code], ['Customer Code', customer], ['Bus Label', r.busLabel], ['Route Overview', overview]]} /><Button size="small" icon={<EyeOutlined />} style={{ marginTop: 12 }} onClick={show}>View Route Details</Button></>
        : (
          <table className="dm-table dm-route">
            <thead><tr><th>Route Code</th><th>Customer Code</th><th>Bus Label</th><th>Route Overview</th><th>Actions</th></tr></thead>
            <tbody><tr><td>{code}</td><td>{customer}</td><td>{r.busLabel}</td><td>{overview}</td><td><Button type="text" size="small" aria-label="View Route Details" icon={<EyeOutlined />} onClick={show} /></td></tr></tbody>
          </table>
        )}
      <RoutePointsModal route={r} startTime={trip.startTime} open={open} onClose={() => setOpen(false)} />
    </>
  )
}

const stops = (n: number) => `${n} stop${n === 1 ? '' : 's'}`
const about = (p: RoutePoint, address = true) => [place(p).kind, address && place(p).address, p.waitMinutes && `Wait time: ${p.waitMinutes} min`].filter(Boolean).join(' · ')

export function Stops({ trip, all }: { trip: Trip; /** Nothing behind a button. */ all?: boolean }) {
  const pts = trip.route!.points
  const [open, setOpen] = useState(false)
  // The last stop always shows; the ones between wait behind a button.
  const cut = !all && !open && pts.length > 11
  return (
    <table className="dm-table dm-stops">
      <thead><tr><th>Timestamp</th><th>Point Description</th><th className="num">Pax</th></tr></thead>
      <tbody>
        {pts.map((p, i) => {
          if (cut && i > 8 && i < pts.length - 1) return i === 9 ? <tr key={i}><td /><td colSpan={2}><Button type="link" className="dm-cap-more flat" onClick={() => setOpen(true)}>Show {pts.length - 10} more stops</Button></td></tr> : null
          return <tr key={i}><td>{pointTime(trip.startTime, p)}</td><td><b>{place(p).name}</b><span className="dm-sub">{about(p)}</span></td><td className="num">{p.pax ?? '-'}</td></tr>
        })}
      </tbody>
    </table>
  )
}

const Line = ({ trip, p, address }: { trip: Trip; p: RoutePoint; address?: boolean }) => (
  <li><span className="t">{pointTime(trip.startTime, p)}</span><span className="p"><b>{place(p).name}</b><span className="dm-sub">{about(p, address)}</span></span>{p.pax !== undefined && <span className="n">{p.pax} pax</span>}</li>
)

/** First, last, every stop with waiting time and the one with the most people. */
function KeyStops({ trip }: { trip: Trip }) {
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
function Hours({ trip }: { trip: Trip }) {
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

export function RouteStops({ trip, look, slim }: { trip: Trip; look: RouteLook; /** A narrow box. */ slim: boolean }) {
  const [open, setOpen] = useState(false)
  const pts = trip.route!.points
  const sum = <span className="dm-sub">{stops(pts.length)}, {duration(trip)}</span>
  if (look === 'key') return <KeyStops trip={trip} />
  if (look === 'hours') return <Hours trip={trip} />
  if (look === 'cols') return <ul className="rt-list cols">{pts.map((p, i) => <Line key={i} trip={trip} p={p} />)}</ul>
  if (look === 'fold') return <More label={`Show ${stops(pts.length)}, ${duration(trip)}`}>{slim ? <StopRail trip={trip} /> : <Stops trip={trip} all />}</More>
  return (
    <div className="rt-open">
      <Button icon={<UnorderedListOutlined />} onClick={() => setOpen(true)}>View stops</Button>{sum}
      <Drawer open={open} onClose={() => setOpen(false)} title={tripTitle(trip)} width={560} rootClassName="rt-panel"><div className="dm ax rt-in"><p className="dm-sub">{stops(pts.length)}, {duration(trip)}</p><Stops trip={trip} all /></div></Drawer>
    </div>
  )
}
