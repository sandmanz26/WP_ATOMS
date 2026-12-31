// Discount and Surcharge on the details page: a section of its own that says why (product list, 31 Dec 2026: "Keep a
// separate discount and surcharge container on the customer contract details page to display the reasons for any
// discounts or surcharges"). Labels are those of MOVE-2593. Price Summary keeps the amounts only (user, 29 Dec 2026).
// A contract with neither, or without a reason for either, has no section; with one of them only that one shows. A missing reason reads "-".
import type { ReactNode } from 'react'
import { FallOutlined, RiseOutlined } from '@ant-design/icons'
import { DetailGrid, Long, type FieldItem } from '../../detailmix/blocks'
import type { FieldsDef } from '../../detailmix/fields'
import type { ContractRecord } from '../contractStore'
import { priceLines } from './view'
import './adjust.css'

export const ADJUST = { label: 'Discount and Surcharge', options: { below: 'Reason below', fields: 'As Basic Information', rows: 'Label rows', halves: 'Side by side', cards: 'Cards', icon: 'With icon', reason: 'Reason first', table: 'Table', sentence: 'Sentence' } } as const
/** The amounts belong to Price Summary; this section has the reasons only (user, 31 Dec 2026: "angka tetap, yang dipisahkan cuman reason saja"). */
export const ADJUST_SUM = { label: 'Amount in it', options: { hide: 'Hidden, reason only', show: 'Shown' } } as const

interface Adjust { key: 'Discount' | 'Surcharge'; label: string; value: string; why?: string }
export function adjustsOf(c: ContractRecord): Adjust[] {
  const { lines } = priceLines(c)
  return ([['Discount', c.discountReason], ['Surcharge', c.surchargeReason]] as const).flatMap(([key, why]) => {
    const l = lines.find((x) => x.label === key || x.label.startsWith(`${key} (`))
    return l ? [{ key, label: l.label, value: l.value, why: why?.trim() || undefined }] : []
  })
}

/** Something to say: with amounts always, without them only when a reason is given. */
export const adjustShown = (c: ContractRecord, sum: boolean) => adjustsOf(c).some((a) => sum || a.why)

export function AdjustLook({ c, look, sum, wide, fields }: { c: ContractRecord; look: string; sum: boolean; wide?: boolean; fields: FieldsDef }) {
  const list = adjustsOf(c)
  const why = (a: Adjust): ReactNode => (a.why ? <Long rows={3}>{a.why}</Long> : '-')
  if (look === 'fields') return <DetailGrid fields={fields} wide={wide} items={list.flatMap((a): FieldItem[] => [...(sum ? [[`${a.key} Amount`, `${a.value.replace(/^- /, '')}${a.label.slice(a.key.length)}`] as FieldItem] : []), [`Reason for ${a.key}`, a.why ?? '-', !sum]])} />
  if (look === 'rows') return <dl className="sl-pairs">{list.map((a) => <div key={a.key}><dt>{sum ? a.label : `Reason for ${a.key}`}</dt><dd>{sum && a.value}{sum ? <small>{why(a)}</small> : why(a)}</dd></div>)}</dl>
  if (look === 'table' && !wide && sum) return (
    <table className="dm-table ad-table">
      <thead><tr><th scope="col">Item and reason</th>{sum && <th scope="col" className="num">Amount</th>}</tr></thead>
      <tbody>{list.map((a) => <tr key={a.key}><td className="w">{a.label}<div className="dm-sub">{why(a)}</div></td>{sum && <td className="num">{a.value}</td>}</tr>)}</tbody>
    </table>
  )
  if (look === 'table') return (
    <table className="dm-table ad-table">
      <thead><tr><th scope="col">Item</th><th scope="col">Reason</th>{sum && <th scope="col" className="num">Amount</th>}</tr></thead>
      <tbody>{list.map((a) => <tr key={a.key}><td className="i">{sum ? a.label : a.key}</td><td className="w">{why(a)}</td>{sum && <td className="num">{a.value}</td>}</tr>)}</tbody>
    </table>
  )
  if (look === 'sentence') return <div className="ad-say">{list.map((a) => <p key={a.key}>{sum ? a.label : a.key}{sum && <> <b>{a.value.replace(/^- /, '')}</b></>}{a.why ? <>: {sum ? <span>{a.why}</span> : <b>{a.why}</b>}</> : ', no reason given'}</p>)}</div>
  return (
    <div className={`ad-list ${look}`} role="list">
      {list.map((a) => (
        <div key={a.key} className="ad" role="listitem">
          {look === 'icon' && <span className="ic" aria-hidden>{a.key === 'Discount' ? <FallOutlined /> : <RiseOutlined />}</span>}
          <span className="l">{sum ? a.label : `Reason for ${a.key}`}</span>
          {sum && <b className="v">{a.value}</b>}
          <div className="why">{sum && <span className="sr">Reason for {a.key}: </span>}{why(a)}</div>
        </div>
      ))}
    </div>
  )
}
export const adjustSize = (c: ContractRecord, look: string) => 72 + adjustsOf(c).length * (look === 'table' || look === 'sentence' ? 40 : 62)
