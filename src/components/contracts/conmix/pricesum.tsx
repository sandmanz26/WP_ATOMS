// Price Summary on the details page (user, 28 Dec 2026: "price summary juga belum rapi berikan lebih banyak variant").
//   list     receipt: what adds up, then the total     columns  total and parts in one row (BuildUp in ./parts)
//   table    item, amount and a total row     items    every trip and charge, quantity x unit price
//   first    the total on top, its parts below         formula  one sum: trips + charges - discount + surcharge + GST
//   cards    a card per part, the total last           bars     where each part starts and ends on the way to the total
// Every amount comes from `priceLines`, the trips and the charges; nothing is worked out here except the length of a bar.
import { useState, type CSSProperties, type ReactNode } from 'react'
import { Button } from 'antd'
import { Long } from '../../detailmix/blocks'
import { money, type ContractRecord } from '../contractStore'
import { PriceTall } from './bento'
import type { PriceLine } from './view'
import './pricesum.css'

export const PRICE_SUM = { list: 'Receipt', columns: 'Columns', table: 'Table', items: 'Itemised receipt', first: 'Total first', formula: 'Formula', cards: 'Cards', bars: 'Bars' } as const
/** Set out over the width of the page, so above the columns. */
export const wideSum = (look: string) => look === 'columns' || look === 'formula'

interface Price { lines: PriceLine[]; total: PriceLine }
const FIRST = 5
const firstFew = <T,>(l: T[]) => (l.length > FIRST + 1 ? l.slice(0, FIRST) : l)
const Note = ({ children }: { children?: ReactNode }) => (children ? <small><Long rows={2}>{children}</Long></small> : null)

/** The trips and charges behind a line. One without an amount does not add to it. */
interface Part { id: string; name: string; note?: string; value: string }
function partsOf(c: ContractRecord, label: string): Part[] {
  if (label === 'Trips') return c.trips.flatMap((t, i) => (t.tripPrice == null ? [] : [{ id: t.id, name: t.tripDescription || t.linkedRoute || `${t.tripType} ${i + 1}`, value: money(t.tripPrice) }]))
  if (label === 'Other Charges') return c.otherCharges.flatMap((o) => (o.amount == null ? [] : [{ id: o.id, name: o.description, note: o.unitPrice != null ? `${o.quantity} x ${money(o.unitPrice)}` : undefined, value: money(o.amount) }]))
  return []
}
/** What is added and taken off, without the sub-total in between; a contract without prices has only the sub-total. */
const terms = (lines: PriceLine[]) => { const l = lines.filter((x) => !x.sum); return l.length > 1 ? l : lines }
const isMinus = (l: PriceLine) => l.value.startsWith('-')
const bare = (l: PriceLine) => l.value.replace(/^- /, '')
const num = (l: PriceLine) => Number(l.value.replace(/[^\d.]/g, '')) * (isMinus(l) ? -1 : 1)

export function PriceSum({ c, look, lines, total }: Price & { c: ContractRecord; look: string }) {
  if (look === 'table') return <SumTable lines={lines} total={total} />
  if (look === 'items') return <Items c={c} lines={lines} total={total} />
  if (look === 'first') return <div className="ps"><div className="ps-first"><PriceTall lines={lines} total={total} /></div></div>
  if (look === 'formula') return (
    <div className="ps"><dl className="ps-formula">
      {terms(lines).map((l, i) => <div key={l.label}>{(i > 0 || isMinus(l)) && <i aria-hidden>{isMinus(l) ? '−' : '+'}</i>}<dt>{l.label}</dt><dd><span className="sr">{isMinus(l) ? 'minus ' : ''}</span>{bare(l)}</dd></div>)}
      <div className="total"><i aria-hidden>=</i><dt>{total.label}</dt><dd>{total.value}</dd></div>
    </dl></div>
  )
  if (look === 'cards') return (
    <div className="ps"><dl className="ps-cards">
      {terms(lines).map((l) => <div key={l.label}><dt>{l.label}</dt><dd>{l.value}</dd></div>)}
      <div className="total"><dt>{total.label}</dt><dd>{total.value}</dd></div>
    </dl></div>
  )
  if (look === 'bars') return <Bars lines={lines} total={total} />
  return (
    <div className="ps"><dl className="ps-list">
      {lines.map((l) => <div key={l.label} className={l.sum ? 'sum' : undefined}><dt>{l.label}</dt><dd>{l.value}</dd></div>)}
      <div className="total"><dt>{total.label}</dt><dd>{total.value}</dd></div>
    </dl></div>
  )
}

function SumTable({ lines, total }: Price) {
  return (
    <div className="ps">
      <table className="dm-table ps-table">
        <thead><tr><th scope="col">Item</th><th scope="col" className="num">Amount</th></tr></thead>
        <tbody>
          {lines.map((l) => (
            <tr key={l.label} className={l.sum ? 'sum' : undefined}>
              <td>{l.label}</td>
              <td className="num">{l.value}</td>
            </tr>
          ))}
          <tr className="total"><td>{total.label}</td><td className="num">{total.value}</td></tr>
        </tbody>
      </table>
    </div>
  )
}

function Items({ c, lines, total }: Price & { c: ContractRecord }) {
  const [open, setOpen] = useState<string[]>([])
  return (
    <div className="ps">
      <dl className="ps-list ps-items">
        {lines.map((l) => {
          const all = partsOf(c, l.label)
          // One trip or charge is the line itself: its name stands where a reason would.
          const parts = all.length > 1 ? (open.includes(l.label) ? all : firstFew(all)) : []
          const note = all.length === 1 ? [all[0].name, all[0].note].filter(Boolean).join(', ') : undefined
          return (
            <div key={l.label} className={[parts.length && 'grp', l.sum && 'sum'].filter(Boolean).join(' ') || undefined}>
              <dt>{l.label}<Note>{note}</Note></dt><dd>{l.value}</dd>
              {parts.length > 0 && (
                <dd className="parts"><ul>
                  {parts.map((p) => <li key={p.id}><span title={p.name}>{p.name}</span>{p.note && <small>{p.note}</small>}<i aria-hidden /><span className="v">{p.value}</span></li>)}
                </ul>{all.length > firstFew(all).length && <Button type="link" className="dm-cap-more" aria-expanded={open.includes(l.label)} onClick={() => setOpen(open.includes(l.label) ? open.filter((x) => x !== l.label) : [...open, l.label])}>{open.includes(l.label) ? 'Show less' : `Show ${all.length - parts.length} more`}</Button>}</dd>
              )}
            </div>
          )
        })}
        <div className="total"><dt>{total.label}</dt><dd>{total.value}</dd></div>
      </dl>
    </div>
  )
}

/** Each bar starts where the one before it ended, so the last one shows how far the total got. */
function Bars({ lines, total }: Price) {
  const steps = terms(lines).reduce<{ l: PriceLine; a: number; b: number }[]>((s, l) => { const a = s.length ? s[s.length - 1].b : 0; return [...s, { l, a, b: a + num(l) }] }, [])
  const top = Math.max(num(total), ...steps.map((s) => Math.max(s.a, s.b)))
  const bar = (a: number, b: number, kind?: string) => (top > 0 ? <dd className="bar" aria-hidden><i className={kind} style={{ '--a': `${(Math.min(a, b) / top) * 100}%`, '--w': `${(Math.abs(b - a) / top) * 100}%` } as CSSProperties} /></dd> : null)
  return (
    <div className="ps"><dl className="ps-bars">
      {steps.map(({ l, a, b }) => <div key={l.label}><dt>{l.label}</dt>{bar(a, b, isMinus(l) ? 'less' : undefined)}<dd className="v">{l.value}</dd></div>)}
      <div className="total"><dt>{total.label}</dt>{bar(0, num(total), 'all')}<dd className="v">{total.value}</dd></div>
    </dl></div>
  )
}

/** Rough height, to keep the columns of the page even. */
export function sumSize(c: ContractRecord, look: string, lines: PriceLine[]) {
  if (look === 'items') return 150 + 32 * lines.length + 26 * lines.reduce((n, l) => n + firstFew(partsOf(c, l.label)).length, 0)
  if (look === 'cards') return 170 + 72 * Math.ceil(terms(lines).length / 2)
  return 120 + lines.length * (look === 'table' || look === 'bars' ? 42 : 32)
}
