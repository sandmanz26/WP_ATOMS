// More ways to show Other Charges (user, 28 Dec 2026: "jangan lupa table variant"), in the drawer and on the page. The names
// are those of Trips where the look is the same. "Rows", "Table" and "One line" stay in ./parts.
import { SubRow } from './subtotal'
import { usePages } from '../../detailmix/rows'
import { useAllCols } from '../../detailmix/AllCols'
import { Scroll } from './tripviews'
import { useState, type ReactNode } from 'react'
import { Button } from 'antd'
import { DownOutlined } from '@ant-design/icons'
import type { OtherCharge } from '@/types/contract'
import { Long } from '../../detailmix/blocks'
import { money } from '../contractStore'
import { firstOf } from './view'
import './sectionlooks.css'

export const CHARGE_TABLES = {
  tlow: 'Table, remarks below name', // fewer columns, for long remarks and narrow places
  ttotal: 'Table with total',        // the sum where the column ends
  tbig: 'Table, largest first',      // what costs the most
  tsum: 'Numbers and table',         // how many and how much, before the lines
} as const
export const CHARGE_VIEWS = {
  two: 'Two columns',   // names and amounts only, many on one screen
  cards: 'Cards',       // a few charges with remarks
  fold: 'Collapsible',  // names and amounts, the rest on click
} as const
export const isChargeTable = (look: string) => look === 'table' || look in CHARGE_TABLES
export const inChargeLooks = (look: string) => look in CHARGE_TABLES || look in CHARGE_VIEWS

/** The first ones, the rest on click. */
function Some({ list, max, table = false, children }: { table?: boolean; list: OtherCharge[]; max: number; children: (l: OtherCharge[]) => ReactNode }) {
  const [all, setAll] = useState(false)
  const paged = usePages(list, max, table)
  const first = firstOf(list, max)
  if (paged) return <>{children(paged[0])}{paged[1]}</>
  return <>{children(all ? list : first)}{first.length < list.length && <Button type="link" className="cmx-rest" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Show less' : `Show ${list.length - first.length} more`}</Button>}</>
}
const sum = (l: OtherCharge[]) => l.reduce((n, o) => n + (o.amount ?? 0), 0)
const times = (o: OtherCharge) => (o.unitPrice != null ? `${o.quantity} x ${money(o.unitPrice)}` : `Quantity ${o.quantity}`)

function FoldRow({ o }: { o: OtherCharge }) {
  const [open, setOpen] = useState(false)
  const more: [string, ReactNode][] = [['Quantity', o.quantity], ...(o.unitPrice != null ? [['Unit Price', money(o.unitPrice)] as [string, ReactNode]] : []), ...(o.itemRemarks ? [['Item Remarks', o.itemRemarks] as [string, ReactNode]] : [])]
  return (
    <li>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}><DownOutlined aria-hidden /><b>{o.description}</b><span>{o.amount != null ? money(o.amount) : `Quantity ${o.quantity}`}</span></button>
      {open && <dl>{more.map(([l, v]) => <div key={l} className={l === 'Item Remarks' ? 'full' : undefined}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>}
    </li>
  )
}

export function ChargeLook({ list, look, page, tight }: { list: OtherCharge[]; look: string; page?: boolean; tight?: boolean }) {
  const every = useAllCols()
  // Without amounts (a contract still being filled in) there is nothing to add up or to rank.
  const priced = list.some((o) => o.amount != null)
  const max = page ? 10 : look === 'two' ? 8 : 4
  if (look === 'two') return <Some list={list} max={page ? 20 : max}>{(l) => <ul className="cl-two">{l.map((o) => <li key={o.id}><span>{o.description}</span><span className="v">{priced ? money(o.amount) : `Quantity ${o.quantity}`}</span></li>)}</ul>}</Some>
  if (look === 'cards') return (
    <Some list={list} max={page ? 9 : max}>{(l) => (
      <ul className="tv-cards">{l.map((o) => <li key={o.id}><b>{o.description}</b><span className="dm-sub">{times(o)}</span>{o.itemRemarks && <span className="dm-sub"><Long rows={2}>{o.itemRemarks}</Long></span>}{priced && <span className="ft">{money(o.amount)}</span>}</li>)}</ul>
    )}</Some>
  )
  if (look === 'fold') return <Some list={list} max={max}>{(l) => <ul className="tv-fold cl-fold">{l.map((o) => <FoldRow key={o.id} o={o} />)}</ul>}</Some>

  // Remarks and unit price stand below the name and the quantity.
  const low = !every && (look === 'tlow' || !!tight)
  const rows = look === 'tbig' && priced ? [...list].sort((a, b) => (b.amount ?? 0) - (a.amount ?? 0)) : list
  const top = Math.max(1, ...list.map((o) => o.amount ?? 0))
  const unit = (!!page || every) && !low && list.some((o) => o.unitPrice != null)
  const remarks = (!!page || every) && !low && list.some((o) => o.itemRemarks)
  const cols = 1 + Number(remarks) + Number(unit) + 1
  return (
    <>
      {look === 'tsum' && <dl className="tv-sum cl-sum"><div><dt>Charges</dt><dd>{list.length}</dd></div>{priced && <div><dt>Amount</dt><dd>{money(sum(list))}</dd></div>}</dl>}
      <Some table list={rows} max={max}>{(l) => (
        <Scroll every={every} name="Other Charges">
          <table className={`dm-table tv-table cl-${look}`}>
            <thead><tr><th scope="col" className="grow">Item Description</th>{remarks && <th scope="col" className="grow">Item Remarks</th>}<th scope="col" className="num">Quantity</th>{unit && <th scope="col" className="num">Unit Price</th>}{priced && <th scope="col" className="num">Amount</th>}</tr></thead>
            <tbody>{l.map((o) => (
              
                <tr>
                  <td className="grow">{o.description}{low && o.itemRemarks && <span className="dm-sub"><Long rows={2}>{o.itemRemarks}</Long></span>}</td>
                  {remarks && <td className="grow">{o.itemRemarks ? <Long rows={2}>{o.itemRemarks}</Long> : '-'}</td>}
                  <td className="num">{o.quantity}{low && o.unitPrice != null && <span className="dm-sub">x {money(o.unitPrice)}</span>}</td>
                  {unit && <td className="num">{money(o.unitPrice)}</td>}
                  {priced && <td className="num">{money(o.amount)}{look === 'tbig' && o.amount != null && <i className="cl-bar" aria-hidden style={{ '--w': `${(o.amount / top) * 100}%` } as React.CSSProperties} />}</td>}
                </tr>
              
            ))}</tbody>
            <SubRow cols={cols + 1} at={cols} />
            {look === 'ttotal' && priced && list.length > 1 && <tfoot><tr><th scope="row" colSpan={cols}>Total{l.length < list.length && ` of ${list.length} charges`}</th><td className="num">{money(sum(list))}</td></tr></tfoot>}
          </table>
        </Scroll>
      )}</Some>
    </>
  )
}
