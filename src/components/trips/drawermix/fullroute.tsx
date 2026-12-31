// The full route next to "Start and end only" (user, 30 Dec 2026: "tetap ada variasi untuk show full route atau tidak … dan
// ketika show full route pastikan ada variasi apakah mau dalam bentuk apa misalnya timeline atau tidak"). Two choices: where the
// full route shows, `FULL`, and its form, `FULL_AS`. The page, the dialog and the side panel draw the same form.
import { useState, type ReactNode } from 'react'
import { Button } from 'antd'
import { DownOutlined } from '@ant-design/icons'
import type { Trip } from '../tripsData'
import { useAllCols } from '../../detailmix/AllCols'
import { ByPax, Ends, Hours, KeyStops, Line, Stepper, Stops, stops, sumOf, type TIPS } from './routes'
import './fullroute.css'

export const FULL = { none: 'Not shown', place: 'Opens in place', dialog: 'Button, in a dialog as UAT', side: 'Button, in a side panel', always: 'Always shown' } as const
export const FULL_AS = { line: 'Timeline', short: 'Timeline, folded', table: 'Table', list: 'Simple list', hours: 'Per hour', cols: 'In columns', key: 'Key stops', pax: 'Most pax first', step: 'One stop at a time' } as const
type Form = keyof typeof FULL_AS
type Tips = keyof typeof TIPS

/** More than start and end: there is something to open in place. The button of the section does not ask this. */
export const hasMore = (trip: Trip) => (trip.route?.points.length ?? 0) > 2

/** Start and end looks whose columns the timeline keeps, so opening moves nothing sideways. The others open with the time on the right. */
const RAILS: Tips[] = ['down', 'right', 'over', 'under', 'marks']
const railOf = (tips: Tips) => (RAILS.includes(tips) ? tips : 'right')

/** Every stop in the chosen form. `mid` stands under the first stop of a timeline and above the other forms. */
export function FullRoute({ trip, as, tips = 'right', slim, mid }: { trip: Trip; as: Form; tips?: Tips; /** A narrow box: no room for a table. */ slim?: boolean; mid?: ReactNode }) {
  const every = useAllCols()
  if (as === 'line' || as === 'short' || (as === 'table' && slim && !every)) return <Ends trip={trip} as={railOf(tips)} mid={mid} full={as === 'short' ? 'folded' : 'all'} />
  const pts = trip.route!.points
  return (
    <div className="rf">
      {mid && <div className="rf-top">{mid}</div>}
      {as === 'table' ? <Stops trip={trip} all />
        : as === 'hours' ? <Hours trip={trip} />
        : as === 'key' ? <KeyStops trip={trip} />
        : as === 'pax' ? <ByPax trip={trip} />
        : as === 'step' ? <Stepper trip={trip} />
        : <ul className={`rt-list${as === 'cols' ? ' cols' : ''}`}>{pts.map((p, i) => <Line key={i} trip={trip} p={p} address={as === 'list'} />)}</ul>}
    </div>
  )
}

/** What the dialog and the side panel hold. The panel has the number of stops and the duration in its header. */
export const FullPanel = ({ trip, as, side }: { trip: Trip; as: Form; side?: boolean }) => {
  const list = <div className="rl"><FullRoute trip={trip} as={as} /></div>
  return side ? list : <div className="dm ax rt-in"><p className="dm-sub">{sumOf(trip)}</p>{list}</div>
}

/** Start and end, and the full route where the page shows it. */
export function TipStops({ trip, tips, full, as, slim, told }: { trip: Trip; tips: Tips; full: keyof typeof FULL; as: Form; slim: boolean; /** The number of stops and the duration stand above already. */ told?: boolean }) {
  const [open, setOpen] = useState(false), [used, setUsed] = useState(false)
  const sum = told ? undefined : sumOf(trip)
  if (!hasMore(trip) || (full !== 'place' && full !== 'always')) return <Ends trip={trip} as={tips} sum={sum} />
  if (full === 'always') return <FullRoute trip={trip} as={as} tips={tips} slim={slim} mid={sum && <span className="dm-sub">{sum}</span>} />
  // The button can move to another place in the tree when it opens: the focus goes with it.
  const label = told || tips === 'fields' ? `Show all ${stops(trip.route!.points.length)}` : `Show ${sum}`
  const more = <Button type="link" size="small" className="rf-more" autoFocus={used} aria-expanded={open} onClick={() => { setUsed(true); setOpen(!open) }}>{open ? 'Show less' : label} <DownOutlined aria-hidden /></Button>
  if (open) return <FullRoute trip={trip} as={as} tips={tips} slim={slim} mid={more} />
  return RAILS.includes(tips) ? <Ends trip={trip} as={tips} mid={more} /> : <div><Ends trip={trip} as={tips} /><div className="rf-under">{more}</div></div>
}
