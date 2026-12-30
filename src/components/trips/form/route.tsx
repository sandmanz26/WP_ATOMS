// The linked route in the Trip form. View and Unlink are in every look.
import { useState } from 'react'
import { Button, Tooltip } from 'antd'
import { DisconnectOutlined, DownOutlined, EyeOutlined } from '@ant-design/icons'
import { pointTime, type Route, type RoutePoint } from '../tripsData'
import { RoutePointsModal } from '../TripParts'
import { Fields, useCap } from '../../detailmix/blocks'
import { place } from '../view'
import type { TripFormMix } from './mix'

/** Times once there is a Start Time, minutes until then. */
function Stops({ route, startTime, short, closed }: { route: Route; startTime?: string; /** First, last, waiting and busiest; the others on request. */ short: boolean; /** None until asked for. */ closed?: boolean }) {
  const [all, setAll] = useState(false)
  const pts = route.points, most = Math.max(0, ...pts.map((p) => p.pax ?? 0))
  const busiest = most ? pts.findIndex((p) => p.pax === most) : -1
  const main = (p: RoutePoint, i: number) => i === 0 || i === pts.length - 1 || !!p.waitMinutes || i === busiest
  const [list, more] = useCap(pts.map((p, i) => ({ p, i })), short ? pts.length : 12, 'stops')
  const shown = short && !all ? list.filter(({ p, i }) => main(p, i)) : list
  if (closed) return (
    <>
      <Button type="link" className="tf-fold" aria-expanded={all} onClick={() => setAll(!all)}><DownOutlined aria-hidden /> {all ? 'Hide stops' : `Show ${pts.length} stops`}</Button>
      {all && <Stops route={route} startTime={startTime} short={false} />}
    </>
  )
  const rest = pts.filter((p, i) => !main(p, i)).length
  return (
    <>
      <ol className="tf-stops">
        {shown.map(({ p, i }) => (
          <li key={i}><i aria-hidden>{i + 1}</i><span className="at">{startTime ? pointTime(startTime, p) : `+${p.offset} min`}</span><span className="p"><b>{place(p).name}</b><span className="dm-sub">{[place(p).kind, place(p).address, p.waitMinutes && `Wait time: ${p.waitMinutes} min`].filter(Boolean).join(' · ')}</span></span>{p.pax !== undefined && <span>{p.pax} pax</span>}</li>
        ))}
      </ol>
      {short ? rest > 0 && <Button type="link" className="tf-fold" aria-expanded={all} onClick={() => setAll(!all)}><DownOutlined aria-hidden /> {all ? 'Show less' : `Show ${rest} other stop${rest === 1 ? '' : 's'}`}</Button> : more}
    </>
  )
}

export function LinkedRoute({ route: r, startTime, look, onUnlink }: { route: Route; startTime?: string; look: TripFormMix['route']; onUnlink: () => void }) {
  const [open, setOpen] = useState(false)
  const first = r.points[0].description, last = r.points[r.points.length - 1].description
  const removed = r.status === 'Removed' && <span className="tf-err">Removed from system</span>
  const code = <><Button type="link" className="r-link" style={{ padding: 0 }} onClick={() => setOpen(true)}>{r.code}</Button>{removed}</>
  const acts = (text: boolean) => (
    <span className="tf-acts">
      <Button aria-label="View route points" icon={<EyeOutlined />} onClick={() => setOpen(true)}>{text && 'View route points'}</Button>
      <Tooltip title={text ? undefined : 'Unlink route'}><Button aria-label="Unlink route" icon={<DisconnectOutlined />} onClick={onUnlink}>{text && 'Unlink route'}</Button></Tooltip>
    </span>
  )
  const stops = look === 'stops' || look === 'key'
  return (
    <>
      {look === 'table'
        ? (
          <div className="tf-x">
            <table className="dm-table tf-route">
              <thead><tr>{['Route Code', 'Bus Label', 'First Point', 'Last Point', 'Route Type', 'Route Status', 'Action'].map((h) => <th key={h}>{h}</th>)}</tr></thead>
              <tbody><tr><td>{code}</td><td>{r.busLabel}</td><td>{first}</td><td>{last}</td><td>{r.type}</td><td>{r.status}</td><td>{acts(false)}</td></tr></tbody>
            </table>
          </div>
        )
        : (
          <div className="tf-routebox">
            {/* The stops name the first and last point themselves. */}
            <Fields look={stops ? 'four' : 'three'} items={[['Route Code', code], ['Bus Label', r.busLabel], ...(stops ? [] : [['First Point', first], ['Last Point', last]] as [string, string][]), ['Route Type', r.type], ['Route Status', r.status]]} />
            {stops && <Stops route={r} startTime={startTime} short={look === 'key'} />}
            {look === 'fold' && <Stops route={r} startTime={startTime} short={false} closed />}
            {acts(true)}
          </div>
        )}
      <RoutePointsModal route={r} startTime={startTime} open={open} onClose={() => setOpen(false)} />
    </>
  )
}
