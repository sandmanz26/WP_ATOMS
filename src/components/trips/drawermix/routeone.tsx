// The linked route and its start and end as one block (user, 30 Dec 2026: "kalau km lihat ini tidak segaris dan nampak agak
// aneh"). The icon and the dots share a column, so the code, the areas and the names of the stops start on one line.
import { NodeIndexOutlined } from '@ant-design/icons'
import type { ReactNode } from 'react'
import type { Trip } from '../tripsData'
import type { TIPS } from './routes'
import './routeone.css'

export const ROUTE_AS = { now: 'Card, stops below it', line: 'Card, text on one line', one: 'One card', rule: 'One card, line between', open: 'No card, line between', path: 'No card, icon on the line' } as const

export function RouteOne({ trip, as, tips, children }: { /** Start and end, or the full route. */ children: ReactNode; trip: Trip; as: Exclude<keyof typeof ROUTE_AS, 'now'>; tips: keyof typeof TIPS }) {
  const r = trip.route!
  const facts: [string, string][] = [['Customer Code', r.customer ?? trip.customerCode ?? '-'], ['Bus Label', r.busLabel ?? '-']]
  return (
    <div className="rl ro" data-as={as} data-tips={tips}>
      <div className="ro-top">
        <span className="ico" aria-hidden><NodeIndexOutlined /></span>
        <div className="main"><b>{r.id ? <a href={`#/routes?page=detail&id=${r.id}`}>{r.code}</a> : r.code}</b>{r.overview && r.overview !== '-' && <span className="over">{r.overview}</span>}</div>
        <dl>{facts.map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
      </div>
      <div className="ro-stops">{children}</div>
    </div>
  )
}
