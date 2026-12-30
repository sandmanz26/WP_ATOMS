// Bento 1 to 4: arrangements made for the Trip details page only (user, 24 Dec 2026: "tambahkan juga khusus untuk trip
// detail ada beberapa versi layout ya misal bento 1 - bento 4"). A row is a list of cells; a cell stacks its sections and
// has a width out of 12. Empty sections drop out and the rest of the row takes their width.
import { BentoArea, defineBento, type MapRows } from '../../detailmix/bentomap'
import { Nothing, Sec, type SecDef } from '../../detailmix/blocks'

/** The user's own map of this page. */
export const BOXES = defineBento({ store: 'trips.page.bento', url: /^trips(?!\/(create|[^/]+\/edit)$)/, start: {
  // What the user sent as the default (28 Dec 2026: "simpan ini sebagai default di trip detail ya").
  default: [[{ w: 8, keys: ['schedule', 'edits'] }, { w: 4, keys: ['about', 'driver', 'notes', 'route', 'info'] }], [{ w: 12, keys: ['detail'] }]],
} })

export const BENTO = { same: 'As the page layout', b1: 'Bento 1', b2: 'Bento 2', b3: 'Bento 3', b4: 'Bento 4' } as const
type Cell = [width: number, ...keys: string[]]
const ROWS: Record<string, Cell[][]> = {
  // The schedule leads, what is looked up stands beside it.
  b1: [[[8, 'schedule'], [4, 'driver', 'notes', 'route', 'info']], [[12, 'about', 'detail']], [[12, 'edits']]],
  // The same with one schedule, which is short.
  b1s: [[[8, 'schedule'], [4, 'driver', 'notes']], [[7, 'about', 'detail'], [5, 'route']], [[7, 'edits'], [5, 'info']]],
  // A tall details column on the left, the work on the right.
  b2: [[[4, 'about', 'detail', 'notes', 'info'], [8, 'schedule', 'driver', 'edits']], [[12, 'route']]],
  // Three equal boxes to look things up, then the schedule over the full width.
  b3: [[[4, 'about', 'detail'], [4, 'driver', 'notes'], [4, 'route']], [[12, 'schedule']], [[7, 'edits'], [5, 'info']]],
  // Wide and narrow take turns.
  b4: [[[8, 'about', 'detail'], [4, 'info']], [[4, 'route'], [8, 'schedule']], [[7, 'edits'], [5, 'driver', 'notes']]],
}
/** Places where the stops have too little width for a table or a line. */
export const NARROW_ROUTE: string[] = ['b1', 'b3', 'b4']

export function Bento({ list, look, wideSchedule, short, adapt }: { adapt: (s: SecDef, w: number) => SecDef; short: boolean; list: SecDef[]; look: string; /** Three or four schedules in a row need the full width. */ wideSchedule: boolean }) {
  const by = new Map(list.map((s) => [s.key, s]))
  const shown = (keys: string[]) => keys.filter((k) => by.get(k)?.node)
  // Empty boxes stay in the plan, so the bento map knows their place.
  const plan: MapRows = (ROWS[look === 'b1' && short ? 'b1s' : look] ?? ROWS.b1).flatMap((r): MapRows => {
    const cells = r.map(([w, ...keys]) => ({ w, keys }))
    const own = wideSchedule && cells.filter((c) => shown(c.keys).length).length > 1 && cells.some((c) => shown(c.keys).includes('schedule'))
    return own ? [[{ w: 12, keys: ['schedule'] }], cells.map((c) => ({ ...c, keys: c.keys.filter((k) => k !== 'schedule') })).filter((c) => c.keys.length)] : [cells]
  })
  const rows = plan.map((r) => r.map((c) => ({ w: c.w, secs: shown(c.keys).map((k) => by.get(k)!) })).filter((c) => c.secs.length)).filter((r) => r.length)
  return (
    <BentoArea def={BOXES} rows={plan} list={list} adapt={adapt}>
      {!rows.length ? <Nothing /> : (
        <div className="tb">
          {rows.map((cells, i) => <div key={i} className="tb-row" style={{ gridTemplateColumns: cells.map((c) => `minmax(0, ${c.w}fr)`).join(' ') }}>{cells.map((c) => <div key={c.secs[0].key} className="dm-cell">{c.secs.map((s) => <Sec key={s.key} s={s} />)}</div>)}</div>)}
        </div>
      )}
    </BentoArea>
  )
}
