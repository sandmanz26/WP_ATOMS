// Basic Information, Customer Details and Payment Details of the contract details page, each with looks of its own (user,
// 28 Dec 2026: "customer contract detail page harus lebih banyak variant lagi terutama untuk masing masing section").
// Each look answers another question about the same record; "Fields" is how the page was before. A value that is missing
// is left out, and named once under Additional Information.
import { useAllCols } from '../../detailmix/AllCols'
import { Scroll } from './tripviews'
import type { ReactNode } from 'react'
import { Typography } from 'antd'
import { MailOutlined, PhoneOutlined } from '@ant-design/icons'
import { DetailGrid, Fields, Long, type FieldItem } from '../../detailmix/blocks'
import type { FieldsDef } from '../../detailmix/fields'
import { fmtDate, period, type ContractRecord } from '../contractStore'
import { contactOf, filledOf, paymentOf, periodNow, periodRun } from './view'
import { NowBar } from './period'
import './sectionlooks.css'

type Item = [label: string, value: ReactNode, wide?: boolean]
/** How much room a section has: label on the left, two columns, three. */
export type Fit = 'left' | 'columns' | 'three'

/** One record as a table: a row when there is room for the columns, else a line per field. */
export function RecordTable({ items, fit, name }: { items: Item[]; fit: Fit; name: string }) {
  const every = useAllCols()
  if (!items.length) return null
  if (fit !== 'three' && !every) return (
    <table className="dm-table sl-table" aria-label={name}><tbody>{items.map(([l, v]) => <tr key={l}><th scope="row">{l}</th><td><Long rows={3}>{v}</Long></td></tr>)}</tbody></table>
  )
  return (
    <Scroll every={every} name={name}>
      <table className="dm-table sl-row" aria-label={name}><thead><tr>{items.map(([l]) => <th key={l} scope="col">{l}</th>)}</tr></thead><tbody><tr>{items.map(([l, v]) => <td key={l} className={every && typeof v === 'string' && v.length > 28 ? 'w' : undefined}><Long rows={3}>{v}</Long></td>)}</tr></tbody></table>
    </Scroll>
  )
}
const pick = (items: Item[], ...labels: string[]) => labels.flatMap((l) => items.filter(([x]) => x === l))
const find = (items: Item[], label: string) => items.find(([l]) => l === label)?.[1]
const Pairs = ({ items }: { items: Item[] }) => (items.length ? <dl className="sl-pairs">{items.map(([l, v]) => <div key={l}><dt>{l}</dt><dd><Long>{v}</Long></dd></div>)}</dl> : null)
/** Parts of a sentence, with a comma between them and a full stop at the end. */
const Sentence = ({ parts }: { parts: ReactNode[] }) => (parts.length ? <p className="sl-say">{parts.map((p, i) => <span key={i}>{p}{i < parts.length - 1 ? ', ' : '.'}</span>)}</p> : null)

/* ── Basic Information ── */

export const BASICS = {
  fields: 'Fields',          // everything in the look of the theme
  period: 'Period first',    // how long the contract still runs, the rest below
  aside: 'Remarks beside',   // a remark that is read with the facts
  table: 'Table',            // the facts in one row, next to the other tables
  sentence: 'Sentence',      // told in words, the shortest
} as const
/** Where the remarks stand. */
export const REMARKS = { in: 'In Basic Information', section: 'Own section', top: 'Own section, on top', header: 'In the header' } as const

/** `items` is what the header leaves. "Period first" has the period itself, see `PageMix`. */
export function Basic({ c, look, items, wide, fields }: { fields: FieldsDef; c: ContractRecord; look: string; items: FieldItem[]; wide: boolean }) {
  const s = fields.use()
  const off = s.place === 'drawer' ? [] : s.hidden
  const list = items.filter(([l, v]) => !off.includes(l) && !(s.empty !== 'dash' && (!v || v === '-')))
  const remark = list.find(([l]) => l === 'Contract Remarks')
  const facts = list.filter((i) => i !== remark && i[0] !== 'Contract Period')
  const written = remark?.[1] ? remark[1] : null
  // Every field hidden by hand: say so, never a title above an empty box.
  if (look !== 'period' && items.every(([l]) => off.includes(l))) return <p className="dm-sub">No fields to show</p>
  if (look === 'period') {
    const [now, run] = [periodNow(c), periodRun(c)]
    return (
      <div className="sl-period">
        <div>
          <span className="t"><span className="dm-sub">Contract Period</span>{now && <span className={now.urgent ? 'cmx-warn' : 'dm-sub'}>{now.text}</span>}</span>
          <b>{period(c).split(' - ').map((d, i) => <span key={d}>{i > 0 && ' - '}<span className="cmx-nb">{d}</span></span>)}</b>
          {run && <NowBar run={run} />}
        </div>
        {list.some(([l]) => l !== 'Contract Period') && <div className="rest"><DetailGrid fields={fields} wide={wide} items={items.filter(([l]) => l !== 'Contract Period')} /></div>}
      </div>
    )
  }
  if (look === 'aside' && written && facts.length > 0) return (
    <div className="sl-aside"><Pairs items={list.filter((i) => i !== remark).map(([l, v]) => [l, v || '-'])} /><Pairs items={[['Contract Remarks', written]]} /></div>
  )
  if (look === 'table' && list.some((i) => i !== remark || written)) return (
    <div className="sl-stack"><RecordTable name="Basic Information" fit={wide ? 'three' : 'columns'} items={list.filter((i) => i !== remark).map(([l, v]) => [l, v || '-'])} />{written && <Pairs items={[['Contract Remarks', written]]} />}</div>
  )
  if (look === 'sentence') {
    const has = (l: string) => { const v = find(list, l); return v && v !== '-' ? v : null }
    const [type, code, price, group] = ['Booking Type', 'Customer Code', 'Price Type', 'Contract Group'].map(has)
    const first = type || code ? <>{type ? <><b>{type}</b> contract</> : 'Contract'}{code && <> with <b>{code}</b></>}</> : null
    const parts = [
      first, price && <>{first ? 'priced' : 'Priced'} <b>{price}</b></>,
      list.some(([l]) => l === 'Contract Period') && <>{first || price ? 'from' : 'From'} <b className="cmx-nb">{fmtDate(c.contractPeriodStart)}</b>{c.contractPeriodEnd ? <> to <b className="cmx-nb">{fmtDate(c.contractPeriodEnd)}</b></> : ', without an end date'}</>,
      group && <>{first || price ? 'in' : 'In'} the contract group <b>{group}</b></>,
    ].filter(Boolean) as ReactNode[]
    return <div className="sl-stack"><Sentence parts={parts} />{written && <Pairs items={[['Contract Remarks', written]]} />}{!parts.length && !written && <p className="dm-sub">No fields to show</p>}</div>
  }
  return <DetailGrid fields={fields} wide={wide} items={items} />
}

/* ── The layout of Basic Information in another section (user, 28 Dec 2026: "customer detail dan section lain harus kamu
      berikan opsi juga untuk memiliki layout sama kaya seperti basic information"). The theme's Detail look and "Empty
      fields" count here too. ── */

const SAME = 'As Basic Information'
export const RECORDS = { theme: 'As the theme', basic: SAME } as const
export const AsBasic = ({ items, fit, fields }: { items: Item[]; fit: Fit; fields: FieldsDef }) => <DetailGrid fields={fields} wide={fit === 'three'} items={items as FieldItem[]} />

/* ── Customer Details ── */

export const CONTACTS = {
  fields: 'Fields',
  basic: SAME,
  call: 'Who to call first', // the person with phone and email to click, the company below
  split: 'Company and person', // who we have a contract with, and who answers
  letter: 'As on a letter',  // name and address to copy
  rows: 'Label rows',        // one line per field, for long names
  table: 'Table',
} as const
export const PHONE = 'PIC Contact Number'
const Reach = ({ items }: { items: Item[] }) => {
  const [phone, mail] = [find(items, PHONE) as string | undefined, find(items, 'PIC Email') as string | undefined]
  if (!phone && !mail) return null
  return (
    <ul className="sl-reach">
      {phone && <li><PhoneOutlined aria-hidden /><a href={`tel:${phone.replace(/[^+\d]/g, '')}`} aria-label={`${PHONE}: ${phone}`}>{phone}</a></li>}
      {mail && <li><MailOutlined aria-hidden /><a href={`mailto:${mail}`} aria-label={`PIC Email: ${mail}`}>{mail}</a></li>}
    </ul>
  )
}
export function Contact({ c, look, fit, fields }: { fields: FieldsDef; c: ContractRecord; look: string; fit: Fit }) {
  if (look === 'basic') return <AsBasic fields={fields} fit={fit} items={contactOf(c).all} />
  const items: Item[] = filledOf(contactOf(c))
  const name = find(items, 'PIC Name')
  const person = items.filter(([l]) => l.startsWith('PIC'))
  const company = items.filter(([l]) => !l.startsWith('PIC'))
  // Without a person there is nobody to put first.
  if (look === 'call' && person.length) return (
    <div className="sl-call">
      <div>{name && <><span className="dm-sub">PIC Name</span><b>{name}</b></>}<Reach items={items} /></div>
      <Pairs items={company} />
    </div>
  )
  if (look === 'split' && person.length && company.length) return <div className="sl-split"><Pairs items={company} /><Pairs items={person} /></div>
  if (look === 'letter') {
    const lines = [find(items, 'Company Name'), name && `Attn: ${name}`, find(items, 'Address')].filter(Boolean) as string[]
    return (
      <div className="sl-letter">
        {lines.length > 0 && <Typography.Paragraph copyable={{ text: lines.join('\n'), tooltips: ['Copy name and address', 'Copied'] }}>{lines.map((l, i) => <span key={i} className={`ln${i === 0 && find(items, 'Company Name') ? ' first' : ''}${i === lines.length - 1 ? ' last' : ''}`}>{l}</span>)}</Typography.Paragraph>}
        <Reach items={items} />
      </div>
    )
  }
  if (look === 'rows') return <Pairs items={items} />
  if (look === 'table') return <RecordTable name="Customer Details" fit={fit} items={items} />
  return <Fields look={fit} items={items} />
}

/* ── Payment Details ── */

export const PAYMENTS = {
  fields: 'Fields',
  basic: SAME,
  steps: 'In order',         // what happens each month, one after the other
  split: 'Invoice and company', // when we bill, and who we bill as
  sentence: 'Sentence',
  rows: 'Label rows',
  table: 'Table',
} as const
const ORDER = ['Invoice Generation Date', 'Invoice Date', 'Payment Terms']
export function Payment({ c, look, fit, fields }: { fields: FieldsDef; c: ContractRecord; look: string; fit: Fit }) {
  if (look === 'basic') return <AsBasic fields={fields} fit={fit} items={paymentOf(c).all} />
  const items: Item[] = filledOf(paymentOf(c))
  const invoice = pick(items, ...ORDER)
  const rest = items.filter((i) => !invoice.includes(i))
  if (look === 'steps' && invoice.length > 1) return (
    <div className="sl-stack">
      <ol className="sl-steps">{invoice.map(([l, v]) => <li key={l}><i aria-hidden /><span className="dm-sub">{l}</span><b>{v}</b></li>)}</ol>
      <Fields look={fit === 'left' ? 'left' : 'three'} items={rest} />
    </div>
  )
  if (look === 'split' && invoice.length && rest.length) return <div className="sl-split"><Pairs items={invoice} /><Pairs items={rest} /></div>
  if (look === 'sentence') {
    const v = (l: string) => { const x = find(items, l); return x ? <b>{x}</b> : null }
    const [made, dated, terms, by, to, notice] = [v(ORDER[0]), v(ORDER[1]), v(ORDER[2]), v('Billing Company'), v('Account Payable'), v('Termination Notice')]
    const bill = [made && <>Invoice generated on the {made}</>, dated && <>{made ? 'dated' : 'Invoice dated'} the {dated}</>, terms && <>{made || dated ? 'payment terms' : 'Payment terms'} {terms}</>].filter(Boolean) as ReactNode[]
    const who = [by && <>Billing company {by}</>, to && <>{by ? 'account payable' : 'Account payable'} {to}</>, notice && <>{by || to ? 'termination notice' : 'Termination notice'} {notice}</>].filter(Boolean) as ReactNode[]
    return <div className="sl-says"><Sentence parts={bill} /><Sentence parts={who} /></div>
  }
  if (look === 'rows') return <Pairs items={items} />
  if (look === 'table') return <RecordTable name="Payment Details" fit={fit} items={items} />
  return <Fields look={fit} items={items} />
}
