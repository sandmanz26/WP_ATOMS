// Every schedule of a trip on the details page, all in the chosen Schedule look and in 1 to 4 columns (user, 24 Dec 2026:
// "aneh sekali kamu bikin schedule utama begitu tapi yang bawah kamu biarkan saja. dan harusnya ada setting 1 row itu mau
// berapa schedule"). The current one is first; passed ones wait behind one click.
import { useMemo, useState, type CSSProperties, type ReactNode } from 'react'
import { fmtDate, fmtEnd, periodOf, type Schedule, type Trip } from '../tripsData'
import { TripTag } from '../TripParts'
import { Act, More, useCap } from '../../detailmix/blocks'
import { gapsOf, mainSchedule } from '../view'
import { FROM_TODAY, NAMELESS, type ScheduleName } from './mix'
import { Faces, othersOf } from './others'
import { OneOpen } from './cards'
import type { InsideLook } from './inside'
import { ScheduleLook } from './sections'
import { uniqBy } from '../sets2/kit'

/** Looks that carry dates and status themselves. */
const DATED: string[] = ['slip', 'card', 's2', 's3', 's5', 's6']
/** Looks with initials only: the names go below. */
const INITIALS: string[] = ['dots', 'grid', 'blocks', 'bar', ...NAMELESS]

export function Schedules({ trip, look, inside, per, onFix, caption, next, flat, drawOne, drawer }: {
  /** Less room than on the page. */
  drawer?: boolean
  trip: Trip; look: ScheduleName; inside: InsideLook; per: string; onFix: () => void
  caption: (s: Schedule) => ReactNode
  /** Above cards that have no room for it themselves. */
  next?: ReactNode
  /** In a period tab: nothing behind a click. */
  flat?: boolean
  /** A look made for the width of the page draws the schedule itself. */
  drawOne?: (s: Schedule, one: Trip) => ReactNode
}) {
  const [id, set] = useState<string>()
  const one = useMemo(() => ({ id, set }), [id])
  const main = mainSchedule(trip)
  const all = [...(main ? [main] : []), ...othersOf(trip)]
  const passed = flat ? [] : all.filter((s) => s !== main && periodOf(s) === 'Passed')
  const n = Number(per) || 1
  const [near, more] = useCap(all.filter((s) => !passed.includes(s)), n === 3 ? 6 : n === 4 ? 8 : 4, 'schedules')
  const block = (s: Schedule) => {
    const one = { ...trip, schedules: [s] }
    // What counts from today has nothing to say about a schedule that is not running.
    const away = s !== main && FROM_TODAY.includes(look)
    const own = away ? 'plain' : look
    const gap = periodOf(s) !== 'Passed' && (!s.drivers.length || gapsOf(s).length > 0)
    const names = !drawOne && s !== main && INITIALS.includes(own) && s.drivers.length > 0
    return (
      <section key={s.id} className={`ss-one${!drawOne && DATED.includes(own) ? ' bare' : ''}`}>
        {(drawOne || !DATED.includes(own)) && <div className="hd"><b>{fmtDate(s.start)} – {fmtEnd(s.end)}</b><TripTag status={periodOf(s) === 'Current' ? 'Active' : periodOf(s)} /></div>}
        <div className="in">{drawOne ? drawOne(s, one) : <ScheduleLook trip={one} look={own} inside={away ? 'lines' : inside} page={n === 1 && !drawer} onFix={onFix} caption={DATED.includes(own) ? undefined : caption(s)} holiday told />}</div>
        {names && <p className="ss-who"><Faces s={s} /><span className="dm-sub">{uniqBy(s.drivers).map((d) => d.name).join(', ')}</span></p>}
        {/* The compact cards have it in their last line. */}
        {gap && !(own === 'slip' && !drawOne) && <p className="fix"><Act onClick={onFix}>Assign Driver</Act></p>}
      </section>
    )
  }
  const grid = (l: Schedule[]) => <div className={`ss-grid n${n}`} style={{ '--n': Math.min(n, l.length) } as CSSProperties}>{l.map(block)}</div>
  return <OneOpen.Provider value={one}>{!drawOne && DATED.includes(look) && next && <p className="dm-cap">{next}</p>}{grid(near)}{more}{passed.length > 0 && <More label={`Show ${passed.length} passed schedule${passed.length === 1 ? '' : 's'}`}>{grid(passed)}</More>}</OneOpen.Provider>
}
