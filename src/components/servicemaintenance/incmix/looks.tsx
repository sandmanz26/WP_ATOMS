// The looks of the sections of an incident (user, 24 Dec 2026: "di incident harusnya ada variasi content"), shared by the
// drawer and the details page. The first look of each section, and those older than this file, are in ./parts and IncMix.
// No look drops a field UAT has: `blanks` shows an empty one as "-", without it the page names them in one line at the end.
import { useState, type ReactNode } from 'react'
import { CarOutlined, DownOutlined, FileOutlined, PaperClipOutlined, TeamOutlined, UserOutlined } from '@ant-design/icons'
import { DetailGrid, Fields, Long, More, filled, useCap, type FieldItem } from '../../detailmix/blocks'
import type { Incident, TaxiClaim } from '../incData'
import { ago, fmtDate, fmtStamp, fmtTime } from '../smData'
import { FIELDS } from './mix'
import { ClaimRows, Story, claimStatus, receiptOf } from './parts'
import { claims, count, env, has, money, sum, turned } from './view'

/* ── Pieces ── */

const val = (v: ReactNode) => (v === undefined || v === null || v === '' ? '-' : v)
/** Muted label and value behind each other, as many on a line as fit. */
function Inline({ items, blanks }: { items: FieldItem[]; blanks?: boolean }) {
  return <dl className="im-inline">{(blanks ? items : filled(items)).map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{val(v)}</dd></div>)}</dl>
}
/** One row per record would need as many columns as fields: the columns go below each other where there is no room. */
function Table({ items, foot, fixed }: { items: FieldItem[]; foot?: FieldItem; fixed?: boolean }) {
  const part = (n: number) => Array.from({ length: Math.ceil(items.length / n) }, (_, k) => items.slice(k * n, k * n + n))
  const draw = (n: number) => part(n).map((l, k, all) => (
    <table key={k} className="dm-table im-wrap">
      <thead><tr>{l.map(([h], x) => <th key={h} colSpan={x === l.length - 1 ? n - x : 1}>{h}</th>)}</tr></thead>
      <tbody>
        <tr>{l.map(([h, v], x) => <td key={h} colSpan={x === l.length - 1 ? n - x : 1}>{val(v)}</td>)}</tr>
        {foot && k === all.length - 1 && <tr><td colSpan={n}><span className="dm-sub">{foot[0]}</span><Long>{val(foot[1])}</Long></td></tr>}
      </tbody>
    </table>
  ))
  if (fixed) return <>{draw(items.length)}</>
  const wide = items.length > 6 ? 'xl' : items.length > 3 ? 'l' : 'm'
  return <div className="im-fit" data-w={wide}><div>{draw(items.length)}</div>{items.length > 3 && <div>{draw(3)}</div>}<div>{draw(2)}</div></div>
}
function Fold({ title, note, start = false, children }: { title: ReactNode; note: ReactNode; start?: boolean; children: ReactNode }) {
  const [open, setOpen] = useState(start)
  return (
    <li>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}><b>{title}</b><span>{note}</span><DownOutlined className={open ? 'up' : ''} aria-hidden /></button>
      {open && <div>{children}</div>}
    </li>
  )
}

/* ── Category and Offence Details ── */

export function CategoryLook({ i, look, cols, page }: { i: Incident; look: string; /** How the table divides its width. */ cols: string; page?: boolean }) {
  const [cat, off] = page ? ['Category', 'Offence'] : ['Incident Category', 'Offence Type']
  const groups = [...new Set(i.categories.map((c) => c.category))].map((name) => ({ name, list: i.categories.filter((c) => c.category === name).map((c) => val(c.offence) as string) }))
  if (look === 'table' && cols === 'one') return <table className="dm-table im-wrap im-cat one"><thead><tr><th>{cat}, {off}</th></tr></thead><tbody>{i.categories.map((c, n) => <tr key={n}><td><span className="dm-sub">{c.category}</span>{val(c.offence)}</td></tr>)}</tbody></table>
  if (look === 'table') {
    const row = (Cell: 'th' | 'td', category: ReactNode, offence: ReactNode) => (cols === 'swap' ? <><Cell>{offence}</Cell><Cell className="c">{category}</Cell></> : <><Cell className="c">{category}</Cell><Cell>{offence}</Cell></>)
    return <table className={`dm-table im-wrap im-cat ${cols}`}><thead><tr>{row('th', cat, off)}</tr></thead><tbody>{i.categories.map((c, n) => <tr key={n}>{row('td', c.category, val(c.offence))}</tr>)}</tbody></table>
  }
  if (look === 'rows') return <div className="im-pairs">{groups.map((g) => <Fields key={g.name} look="left" items={[[cat, g.name], [off, <>{g.list.map((o, n) => <span key={n}>{o}</span>)}</>]]} />)}</div>
  if (look === 'count') return <ul className={`im-folds${groups.every((g) => g.list.length === 1) ? ' none' : ''}`}>{groups.map((g) => (g.list.length === 1 ? <li key={g.name} className="flat"><b>{g.name}</b><span>{g.list[0]}</span></li> : <Fold key={g.name} title={g.name} note={count(g.list.length, 'offence')}><ul className="im-dash">{g.list.map((o, n) => <li key={n}>{o}</li>)}</ul></Fold>))}</ul>
  return <div className="im-groups">{groups.map((g) => <div key={g.name}><b>{g.name}</b><ul>{g.list.map((o, n) => <li key={n}>{o}</li>)}</ul></div>)}</div>
}

/* ── Related Schedule ── */

export const TRIP_LOOKS = ['table', 'two', 'route', 'who']
/** These show every field, also a name the header has: they read as a record of the trip. */
export function TripLook({ i, look, details, page }: { i: Incident; look: string; /** Basic Information is the details section, so two columns look like that. */ details: boolean; page?: boolean }) {
  const s = i.schedule
  if (!s) return null
  const time: FieldItem = ['Start Time', fmtTime(s.startTime)]
  const same = s.busLabel === s.routeCode
  const customer: FieldItem = page ? ['Customer Code', s.customerCode] : ['Customer', s.customer]
  const route: FieldItem = [page ? (same ? 'Route Code, Bus Label' : 'Route Code') : 'Route', s.routeCode]
  const more: FieldItem[] = page ? [['Route Type', s.routeType], ...(same ? [] : [['Bus Label', s.busLabel] as FieldItem])] : []
  const [owner, vehicle, driver]: FieldItem[] = [['Fleet Owner', val(s.fleetOwner)], ['Vehicle', val(s.vehicle)], ['Driver', val(s.driver)]]
  if (look === 'table') return <Table items={[time, customer, route, ...more, owner, vehicle, driver]} />
  // The grid the sections around it use, so the theme counts here too (user, 24 Dec 2026: "harusnya sama dengan detail yang diatas").
  if (look === 'two') {
    const list = [time, route, ...more, customer, owner, vehicle, driver]
    return details ? <DetailGrid fields={FIELDS} items={list.map(([l, v]) => [l, v === '-' ? '' : v])} /> : <Fields look="columns" items={list.map(([l, v]) => [l, val(v)])} />
  }
  if (look === 'route') {
    return (
      <div className="im-lead">
        <dl className="im-big"><div><dt>{route[0]}</dt><dd>{val(route[1])}</dd></div></dl>
        <Inline blanks items={[time, customer, ...more]} />
        <div className="im-rows"><Fields look="left" items={[vehicle, driver, owner]} /></div>
      </div>
    )
  }
  return (
    <div className="im-lead">
      <ul className="im-who">{([[driver, <UserOutlined key="d" />], [vehicle, <CarOutlined key="v" />], [owner, <TeamOutlined key="o" />]] as [FieldItem, ReactNode][]).map(([[l, v], icon]) => <li key={l}><span aria-hidden>{icon}</span><div><span className="dm-lab">{l}</span><b>{v}</b></div></li>)}</ul>
      <Inline blanks items={[time, route, customer, ...more]} />
    </div>
  )
}

/* ── Penalties: amount, adjustment, actions, remarks ── */

export function PenaltyLook({ items, look, blanks }: { items: FieldItem[]; look: string; blanks?: boolean }) {
  const [amount, , , remarks] = items
  const rest = items.slice(1, 3)
  const text = (blanks || has(remarks[1] as string)) && <div><span className="dm-lab">{remarks[0]}</span><div><Long>{val(remarks[1])}</Long></div></div>
  if (look === 'table') return <Table items={items.slice(0, 3)} foot={blanks || has(remarks[1] as string) ? remarks : undefined} />
  if (look === 'line') return <div className="im-lead"><Inline blanks={blanks} items={items.slice(0, 3)} />{text}</div>
  return (
    <div className="im-lead">
      <dl className="im-big"><div><dt>{amount[0]}</dt><dd>{val(amount[1])}</dd></div></dl>
      <Inline blanks={blanks} items={rest} />
      {text}
    </div>
  )
}

/* ── Taxi Claims ── */

const more = (c: TaxiClaim) => [`Receipt ${receiptOf(c)}`, has(c.attachment) && c.attachment, has(c.voucher) && `Payment Voucher No. ${c.voucher}`].filter(Boolean).map((t) => <span key={String(t)}>{t}</span>)

/** Four columns fit a drawer and a small box; on the page the other three fields stand under the remarks. */
export function ClaimShort({ i, page }: { i: Incident; page?: boolean }) {
  const [shown, rest] = useCap(i.taxiClaims, page ? 10 : 6, 'claims')
  return (
    <>
      <table className="dm-table im-wrap im-cshort">
        <thead><tr><th className="d">Claim Date</th><th>Amount</th><th>Remarks</th><th>Status</th></tr></thead>
        <tbody>{shown.map((c, n) => <tr key={n}><td className="n d">{fmtDate(c.claimDate)}</td><td className="n"><b>{money(c.amount)}</b></td><td>{val(c.remarks)}<span className="dm-sub s">Claim Date {fmtDate(c.claimDate)}</span>{page && <span className="dm-sub im-dots">{more(c)}</span>}</td><td className="n">{claimStatus(c)}</td></tr>)}</tbody>
      </table>
      {rest}
    </>
  )
}
export function ClaimLook({ i, look, page }: { i: Incident; look: string; page?: boolean }) {
  const [shown, rest] = useCap(i.taxiClaims, page ? 8 : 4, 'claims')
  const { unpaid } = claims(i)
  const paid = i.taxiClaims.filter((c) => c.status !== 'Unpaid')
  const sides = ([['Unpaid', unpaid], ['Paid', paid]] as [string, TaxiClaim[]][]).filter(([, l]) => l.length)
  if (look === 'cards') {
    return (
      <>
        <ul className="im-ccards">{shown.map((c, n) => <li key={n}><div><b>{money(c.amount)}</b>{claimStatus(c)}</div><span>{has(c.remarks) ? c.remarks : 'No remarks'}</span><span className="dm-sub">Claim Date {fmtDate(c.claimDate)}</span>{page && <span className="dm-sub im-lines">{more(c)}</span>}</li>)}</ul>
        {rest}
      </>
    )
  }
  if (look === 'totals') {
    return (
      <div className="im-lead">
        <dl className="im-big">{sides.map(([l, list]) => <div key={l}><dt>{l}</dt><dd className={l === 'Unpaid' ? 'im-unpaid' : undefined}>{money(sum(list))}</dd><dd className="dm-sub">{count(list.length, 'claim')}</dd></div>)}</dl>
        <More label={`Show ${count(i.taxiClaims.length, 'claim')}`}><ClaimRows i={i} short={!page} /></More>
      </div>
    )
  }
  return <div className="im-stack">{sides.map(([l, list]) => <div key={l}><p className="im-side"><b className={l === 'Unpaid' ? 'im-unpaid' : undefined}>{l}</b><span className="dm-sub">{count(list.length, 'claim')}</span><b>{money(sum(list))}</b></p><ClaimRows i={i} short={!page} list={list} plain /></div>)}</div>
}

/* ── Additional Information: what happened to the record, newest first ── */

interface Event { name: string; on?: string; by?: string; why?: [string, string | undefined] }
function eventsOf(i: Incident): Event[] {
  const t = turned(i)
  // Created always is the oldest, whatever the clock of a sample says.
  return [...[
    ...(t ? [{ name: i.status === 'Cancelled' ? 'Cancelled' : 'Reopened', on: t.on, by: t.by, why: [t.labels[2], t.reason] as [string, string | undefined] }] : []),
    { name: 'Last Updated', on: i.updated.on, by: i.updated.by },
  ].sort((a, b) => (a.on && b.on ? b.on.localeCompare(a.on) : 0)), { name: 'Created', on: i.created.on, by: i.created.by }]
}
const Why = ({ e }: { e: Event }) => (e.why ? <div className="im-why"><span className="dm-sub">{e.why[0]}</span><Long>{val(e.why[1])}</Long></div> : null)
/** Breaks after the date only. */
const at = (e: Event) => (e.on ? fmtStamp(e.on).split(', ').map((x) => x.replace(/ /g, '\u00a0')).join(', ') : '-')

export function RecordLook({ i, look }: { i: Incident; look: string }) {
  const list = eventsOf(i)
  if (look === 'table') {
    return (
      <table className="dm-table im-wrap"><thead><tr><th>Event</th><th>Date</th><th>By</th></tr></thead>
        <tbody>{list.flatMap((e) => [<tr key={e.name}><td className="n">{e.name}</td><td>{at(e)}</td><td>{val(e.by)}</td></tr>, ...(e.why ? [<tr key="why" className="im-under"><td colSpan={3}><Why e={e} /></td></tr>] : [])])}</tbody></table>
    )
  }
  const line = (e: Event) => <li key={e.name}><span>{e.name}</span> <b>{at(e)}</b> <span>by</span> <b>{val(e.by)}</b><Why e={e} /></li>
  if (look === 'line') return <ul className="im-events">{list.map(line)}</ul>
  const [first, ...rest] = list
  return (
    <div className="im-lead">
      <dl className="im-big"><div><dt>{first.name}</dt><dd>{at(first)}</dd><dd className="dm-sub">{first.on ? `${ago(first.on)}, by ` : 'By '}{val(first.by)}</dd></div></dl>
      <Why e={first} />
      <More label={`Show ${count(rest.length, 'more event')}`}><ul className="im-events">{rest.map(line)}</ul></More>
    </div>
  )
}

/* ── Page: Incident Timeline, Attachments, Environmental Conditions ── */

export function TimelineLook({ i, look }: { i: Incident; look: string }) {
  if (look === 'day') {
    const days = [...new Set(i.timeline.map((t) => t.date))]
    return <ul className="im-folds">{days.map((d, n) => { const l = i.timeline.filter((t) => t.date === d); return <Fold key={d} title={fmtDate(d)} note={count(l.length, 'event')} start={!n}><Story i={i} look="story" list={l} plain /></Fold> })}</ul>
  }
  const [first, ...rest] = [...i.timeline].sort((a, b) => `${b.date}${b.time}`.localeCompare(`${a.date}${a.time}`))
  return (
    <div className="im-lead">
      <div className="im-last"><span className="dm-lab">{fmtDate(first.date)}, {fmtTime(first.time)}</span><div><Long>{first.description || 'No description'}</Long></div>{has(first.attachment) && <span className="dm-sub"><PaperClipOutlined aria-hidden /> {first.attachment}</span>}</div>
      {rest.length > 0 && <More label={`Show ${count(rest.length, 'earlier event')}`}><Story i={i} look="story" list={rest} /></More>}
    </div>
  )
}
export function FilesLook({ i, look }: { i: Incident; look: string }) {
  const [shown, rest] = useCap(i.attachments, 6, 'files')
  if (look === 'table') return <><table className="dm-table im-wrap im-ftable"><thead><tr><th>Attachment</th><th>File</th></tr></thead><tbody>{shown.map((a, n) => <tr key={n}><td>{a.label}</td><td>{a.file}</td></tr>)}</tbody></table>{rest}</>
  return <><ul className="im-ftiles">{shown.map((a, n) => <li key={n}><FileOutlined aria-hidden /><b title={a.label}>{a.label}</b><span className="dm-sub" title={a.file}>{a.file}</span></li>)}</ul>{rest}</>
}
export const EnvLook = ({ i, look }: { i: Incident; look: string }) => (look === 'table' ? <Table fixed items={env(i)} /> : <Inline items={env(i)} />)
