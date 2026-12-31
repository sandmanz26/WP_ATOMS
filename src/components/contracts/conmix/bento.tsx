// Bento 1 to 6: arrangements made for the Customer Contract details page only (user, 24 Dec 2026: "kamu harus siapkan
// layout lain ya, macam bento"). The full month total has a box of its own, unless the header or the row below it shows the price.
// A row is a list of cells, a cell stacks its sections and has a width out of 12; empty ones give their width away.
import type { ReactNode } from 'react'
import { BentoArea, defineBento, type MapRows } from '../../detailmix/bentomap'
import { Nothing, Sec, type SecDef } from '../../detailmix/blocks'
import type { PriceLine } from './view'

export const BENTO = { same: 'As the page layout', b1: 'Bento 1', b2: 'Bento 2', b3: 'Bento 3', b4: 'Bento 4', b5: 'Bento 5', b6: 'Bento 6' } as const
export type Cell = [span: number, secs: SecDef[]]
/** The user's own map of this page. */
export const BOXES = defineBento({ store: 'contracts.page.bento', url: /^customer-contract/, start: {
  // What the user sent as the default (30 Dec 2026, again on 31 Dec 2026). Remarks have a box only when they stand outside Basic Information.
  default: [[{ w: 8, keys: ['trips', 'contact', 'charges', 'history'] }, { w: 4, keys: ['about', 'price', 'payment', 'adjust', 'audit'] }], [{ w: 12, keys: ['basic'] }]],
} })
/** What the map needs: every section, and how one looks at another width. */
export interface ByHand { list: SecDef[]; adapt: (s: SecDef, w: number) => SecDef; /** Sections the page puts above the bento. */ first?: string[] }

export function Bento({ rows, own }: { rows: Cell[][]; own: ByHand }) {
  const map: MapRows = [...(own.first ?? []).map((k) => [{ w: 12, keys: [k] }]), ...rows.map((r) => r.map(([w, l]) => ({ w, keys: l.map((x) => x.key) })).filter((c) => c.keys.length)).filter((r) => r.length)]
  return (
    <BentoArea def={BOXES} rows={map} list={own.list} adapt={own.adapt}>
      {rows.map((row, i) => {
        const cells = row.map(([n, l]) => [n, l.filter((x) => x.node)] as Cell).filter(([, l]) => l.length)
        return cells.length > 0 && (
          <div key={i} className="cmx-bento" style={{ gridTemplateColumns: cells.map(([n]) => `minmax(0, ${n}fr)`).join(' ') }}>
            {cells.map(([, l]) => <div key={l[0].key} className="dm-col">{l.map((x) => <Sec key={x.key} s={x} />)}</div>)}
          </div>
        )
      })}
    </BentoArea>
  )
}

interface Price { lines: PriceLine[]; total: PriceLine; type?: string }
const Total = ({ total, type, className = '' }: Omit<Price, 'lines'> & { className?: string }) => <div className={`pb-total ${className}`}><span className="dm-sub">{total.label}</span><b>{total.value}</b>{type && <span className="dm-sub">{type}</span>}</div>
const Line = ({ l }: { l: PriceLine }) => <div><dt>{l.label}</dt><dd>{l.value}</dd></div>

/** The total on top, the parts as a list below. */
export const PriceTall = ({ lines, total, type }: Price) => <div className="pb-tall"><Total total={total} type={type} /><dl>{lines.map((l) => <Line key={l.label} l={l} />)}</dl></div>

type Key = 'trips' | 'charges' | 'contact' | 'payment' | 'basic' | 'history' | 'audit' | 'about' | 'adjust'
/** `wideTrips`: a table with many columns has a row of its own. `amount`: what trips or charges add up to. */
export function PageBento({ look, s, price, build, showPrice, wideTrips, manyTrips, auditWide, amount, own, tall: narrow, acts }: {
  /** Buttons of the Price Summary. */ acts?: ReactNode;
  /** The price look for a narrow box, when it is not the usual list. */ tall?: ReactNode;
  own: ByHand;
  look: string; s: Record<Key, SecDef>; price: Price; /** Total and amounts in one row. */ build: ReactNode; showPrice: boolean; wideTrips: boolean; manyTrips: boolean; auditWide: ReactNode; amount: (key: 'trips' | 'charges') => string | undefined
}) {
  const box = (title: string, node: ReactNode): SecDef => ({ key: 'price', title, actions: acts, node: showPrice && node })
  // Wherever there is room the amounts stand in one row, as in the header (user, 24 Dec 2026).
  const boxes = box('Price Summary', build)
  const tall = box('Price Summary', narrow ?? <PriceTall {...price} />)
  const sum = (k: 'trips' | 'charges'): SecDef => ({ ...s[k], extra: s[k].extra !== null && showPrice && amount(k) ? <b className="pb-sum">{amount(k)}</b> : s[k].extra })
  // The details section, or only the remarks when the header tells the rest.
  const info = [s.about, s.basic]
  // Many trips make a high box: the price history then stands beside them instead of below.
  const [beside, below]: SecDef[][] = manyTrips && !wideTrips ? [[s.history], []] : [[], [s.history]]
  const PLANS: Record<string, Cell[][]> = {
    // The total leads over the full width, work and money below it.
    b1: [[[12, [boxes, s.adjust]]], [[7, [s.trips, ...info]], [5, [s.charges, ...beside]]], [[4, [s.contact]], [4, [s.payment]], [4, [s.audit]]], [[12, below]]],
    // A tall column with money and people, the work beside it.
    b2: [[[4, [tall, s.adjust, ...info, s.contact, s.payment]], [8, [s.trips, s.charges]]], [[8, [s.history]], [4, [s.audit]]]],
    // Three equal boxes to look things up, then the trips over the full width.
    b3: [[[4, [tall, s.adjust]], [4, [s.contact, ...info]], [4, [s.payment]]], [[12, [s.trips]]], [[5, [s.charges, s.audit]], [7, [s.history]]]],
    // The trips lead, what is agreed stands beside them.
    b4: [[[8, [s.trips, ...(manyTrips ? [] : [s.charges])]], [4, [tall, s.adjust, s.payment, ...(manyTrips ? info : [])]]], [[4, [s.contact, ...(manyTrips ? [] : info)]], [8, manyTrips ? [s.charges] : [s.history]]], [[8, manyTrips ? [s.history] : []], [4, [s.audit]]]],
    // Every amount where it comes from: trips and charges with their sum, then how they become the total.
    b5: [[[7, [sum('trips'), ...info]], [5, [sum('charges'), ...beside]]], [[12, [boxes, s.adjust]]], [[4, [s.contact]], [4, [s.payment]], [4, [s.audit]]], [[12, below]]],
    // The total, then who and how they pay beside the trips.
    b6: [[[12, [boxes, s.adjust]]], [[5, [s.contact, s.payment, ...info, ...beside]], [7, [s.trips]]], [[7, [s.charges]], [5, [s.audit]]], [[12, below]]],
  }
  const plan = PLANS[look] ?? PLANS.b1
  /** Alone in a row its fields stand next to each other. */
  const spread = (row: Cell[]) => { const l = row.flatMap(([, x]) => x.filter((y) => y.node)); return l.length === 1 && l[0] === s.audit ? [[12, [{ ...s.audit, node: auditWide }]]] as Cell[] : row }
  const rows = plan.flatMap((row): Cell[][] => {
    if (!wideTrips || row.length < 2 || !row.some(([, l]) => l.some((x) => x.key === 'trips'))) return [row]
    const trips = row.flatMap(([, l]) => l).find((x) => x.key === 'trips')!
    return [[[12, [trips]]], row.map(([n, l]) => [n, l.filter((x) => x.key !== 'trips')] as Cell)]
  })
  return rows.some((r) => r.some(([, l]) => l.some((x) => x.node))) ? <Bento rows={rows.map(spread)} own={own} /> : <Nothing />
}
