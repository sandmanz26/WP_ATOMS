// Price Summary on the details page (user, 28 Dec 2026: "price summary juga belum rapi berikan lebih banyak variant").
//   list     receipt: what adds up, then the total     columns  total and parts in one row (BuildUp in ./parts)
//   table    item, amount and a total row     items    every trip and charge, quantity x unit price
//   first    the total on top, its parts below         formula  one sum: trips + charges - discount + surcharge + GST
//   dots     receipt with dotted lines              grid     the lines in two columns, the total below
//   band     receipt, the total in a light band     split    lines on the left, the total beside them
//   groups   what is added, what is taken off       running  a table with the total so far
//   share    one bar cut into the parts             sentence told in words
//   fold     only the total, the lines on click
//   (the last nine: user, 30 Dec 2026, "price summary tambahkan lebih banyak variasi")
//   cards    a card per part, the total last           bars     where each part starts and ends on the way to the total
// Every amount comes from `priceLines`, the trips and the charges; nothing is worked out here except the length of a bar.
import { useState, type CSSProperties, type ReactNode } from 'react'
import { Button } from 'antd'
import { DownOutlined } from '@ant-design/icons'
import { Long } from '../../detailmix/blocks'
import { money, type ContractRecord } from '../contractStore'
import { PriceTall } from './bento'
import type { PriceLine } from './view'
import './pricesum.css'

export const PRICE_SUM = { list: 'Receipt', dots: 'Dotted receipt', band: 'Total in a band', grid: 'Two columns', split: 'Total beside', groups: 'Added and taken off', running: 'Running total', share: 'Divided bar', sentence: 'Sentence', fold: 'Total, lines on click', columns: 'Columns', table: 'Table', items: 'Itemised receipt', first: 'Total first', formula: 'Formula', cards: 'Cards', bars: 'Bars' } as const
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
  const row = (l: PriceLine) => <div key={l.label} className={l.sum ? 'sum' : undefined}><dt>{l.label}</dt><dd>{l.value}</dd></div>
  const sum = <div className="total"><dt>{total.label}</dt><dd>{total.value}</dd></div>
  if (look === 'dots' || look === 'band') return <div className="ps"><dl className={`ps-list ps-${look}`}>{lines.map(row)}{sum}</dl></div>
  if (look === 'grid' || look === 'split') return <div className="ps"><div className={`ps-${look}`}><dl className="ps-list">{lines.map(row)}</dl><dl className="ps-sum">{sum}</dl></div></div>
  if (look === 'groups') return <Groups lines={lines} total={total} />
  if (look === 'running') return <Running lines={lines} total={total} />
  if (look === 'share') return <Share lines={lines} total={total} />
  if (look === 'sentence') return <Told lines={lines} total={total} />
  if (look === 'fold') return <Folded lines={lines} total={total} />
  if (look === 'bars') return <Bars lines={lines} total={total} />
  return (
    <div className="ps"><dl className="ps-list">
      {lines.map((l) => <div key={l.label} className={l.sum ? 'sum' : undefined}><dt>{l.label}</dt><dd>{l.value}</dd></div>)}
      <div className="total"><dt>{total.label}</dt><dd>{total.value}</dd></div>
    </dl></div>
  )
}

/** Without a discount there is one group, and no title that names it. */
function Groups({ lines, total }: Price) {
  const all = terms(lines)
  const off = all.filter(isMinus)
  const part = (title: string, l: PriceLine[]) => <div key={title}>{off.length > 0 && <h3>{title}</h3>}<dl className="ps-list">{l.map((x) => <div key={x.label}><dt>{x.label}</dt><dd>{x.value}</dd></div>)}</dl></div>
  return <div className="ps"><div className="ps-groups">{part('Added', all.filter((l) => !isMinus(l)))}{off.length > 0 && part('Taken off', off)}</div><dl className="ps-sum"><div className="total"><dt>{total.label}</dt><dd>{total.value}</dd></div></dl></div>
}

/** The last line shows the total itself, so rounding never gives two totals. */
function Running({ lines, total }: Price) {
  const all = terms(lines)
  return (
    <div className="ps">
      <table className="dm-table ps-table">
        <thead><tr><th scope="col">Item</th><th scope="col" className="num">Amount</th><th scope="col" className="num">Total so far</th></tr></thead>
        <tbody>
          {all.map((l, i) => <tr key={l.label}><td>{l.label}</td><td className="num">{l.value}</td><td className="num">{i === all.length - 1 ? total.value : money(all.slice(0, i + 1).reduce((n, x) => n + num(x), 0))}</td></tr>)}
          <tr className="total"><td colSpan={2}>{total.label}</td><td className="num">{total.value}</td></tr>
        </tbody>
      </table>
    </div>
  )
}

/** What is added, as parts of one bar. A discount has no part in it, so it stands only in the list. */
function Share({ lines, total }: Price) {
  const all = terms(lines)
  const add = all.filter((l) => !isMinus(l))
  const whole = add.reduce((n, l) => n + num(l), 0)
  return (
    <div className="ps ps-share">
      {whole > 0 && <div className="bar" aria-hidden>{add.map((l, i) => num(l) > 0 && <i key={l.label} data-n={i} style={{ flexGrow: num(l) / whole }} />)}</div>}
      <dl className="ps-list">{all.map((l) => <div key={l.label}><dt>{isMinus(l) ? <i aria-hidden className="none" /> : <i aria-hidden data-n={add.indexOf(l)} />}{l.label}</dt><dd>{l.value}</dd></div>)}<div className="total"><dt>{total.label}</dt><dd>{total.value}</dd></div></dl>
    </div>
  )
}

function Told({ lines, total }: Price) {
  const all = terms(lines)
  const say = (l: PriceLine[]) => l.map((x, i) => <span key={x.label}>{i > 0 && (i === l.length - 1 ? ' and ' : ', ')}{x.label} <b>{bare(x)}</b></span>)
  const off = all.filter(isMinus)
  return <div className="ps ps-told"><p>{total.label}: <b className="t">{total.value}</b></p><p>{say(all.filter((l) => !isMinus(l)))}{off.length > 0 && <>, less {say(off)}</>}.</p></div>
}

function Folded({ lines, total }: Price) {
  const [open, setOpen] = useState(false)
  return (
    <div className="ps ps-fold">
      <dl className="ps-sum"><div className="total"><dt>{total.label}</dt><dd>{total.value}</dd></div></dl>
      <Button type="link" className="dm-cap-more" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Hide' : 'Show'} how it adds up <DownOutlined rotate={open ? 180 : 0} /></Button>
      {open && <dl className="ps-list">{lines.map((l) => <div key={l.label} className={l.sum ? 'sum' : undefined}><dt>{l.label}</dt><dd>{l.value}</dd></div>)}</dl>}
    </div>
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
  if (look === 'fold') return 150
  if (look === 'sentence') return 160
  if (look === 'grid' || look === 'groups' || look === 'split') return 130 + 32 * Math.ceil(lines.length / 2)
  if (look === 'cards') return 170 + 72 * Math.ceil(terms(lines).length / 2)
  return 120 + lines.length * (['table', 'bars', 'running'].includes(look) ? 42 : 32)
}
