// The stops of a route as a timeline, for the side panel and for the page itself (user, 28 Dec 2026: "drawer harusnya
// content dibuat timeline saja"). A route is an order in time, which a line shows better than a table. The first two and the
// last two stops show; the ones between wait on the line behind one button (user, 28 Dec 2026: "ada first dan prev yang
// sisanya bisa semacam di tengah ada show more x route point").
import { useState } from 'react'
import { Button } from 'antd'
import { ClockCircleOutlined, DownOutlined } from '@ant-design/icons'
import { pointTime, type Trip } from '../tripsData'
import { place } from '../view'
import './stoptimeline.css'

/** Stops that stay at each end, and the fewest worth hiding: the button takes the room of one stop. */
const ENDS = 2, WORTH = 3

export function StopTimeline({ trip, all }: { trip: Trip; /** Nothing behind a button. */ all?: boolean }) {
  const [open, setOpen] = useState(false)
  if (!trip.route) return null
  const pts = trip.route.points
  const hidden = pts.length - 2 * ENDS
  const folds = !all && hidden >= WORTH
  const waits = pts.slice(ENDS, -ENDS).filter((p) => p.waitMinutes).length
  const stop = (i: number) => {
    const p = pts[i]
    const { kind, name, address } = place(p)
    const about = [kind, address].filter(Boolean).join(' · ')
    return (
      <li key={i} className="stl-stop">
        <span className="stl-time">{pointTime(trip.startTime, p)}</span>
        <span className="stl-rail" aria-hidden />
        <div className="stl-body">
          <div className="stl-name">{name}</div>
          {about && <div className="stl-about">{about}</div>}
          {!!p.waitMinutes && <div className="stl-wait"><ClockCircleOutlined aria-hidden /><span>Wait time: {p.waitMinutes} min</span></div>}
        </div>
        {p.pax !== undefined && <span className="stl-pax">{p.pax} pax</span>}
      </li>
    )
  }
  const rows = pts.map((_, i) => i)
  if (!folds) return <ol className="stl">{rows.map(stop)}</ol>
  return (
    <ol className="stl">
      {rows.slice(0, ENDS).map(stop)}
      {/* The same button opens and folds, in the same place, so the focus and the eye stay where they are. */}
      <li key="fold" className={`stl-stop stl-fold${open ? '' : ' shut'}`}>
        <span />
        <span className="stl-rail" aria-hidden />
        <div className="stl-body">
          <Button type="link" size="small" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show less' : `Show ${hidden} more route point${hidden === 1 ? '' : 's'}`} <DownOutlined aria-hidden /></Button>
          {!open && waits > 0 && <div className="stl-about">{waits} with wait time</div>}
        </div>
      </li>
      {open && rows.slice(ENDS, -ENDS).map(stop)}
      {rows.slice(-ENDS).map(stop)}
    </ol>
  )
}
