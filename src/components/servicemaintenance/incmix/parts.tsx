// The looks of each piece of an incident, shared by the drawer and the details page. Facts come from ./view.
import dayjs from 'dayjs'
import { Fragment, type CSSProperties, type ReactNode } from 'react'
import {
  CalendarOutlined, CarOutlined, ExceptionOutlined, FileTextOutlined, PaperClipOutlined, SafetyOutlined, TagOutlined, TeamOutlined,
  UserOutlined, WalletOutlined, InfoCircleOutlined,
} from '@ant-design/icons'
import { Long, useCap, Act, Duo, Fields, Leaf, Model, Mono, Pair, Slim, filled, isModel, takeUnder, type Fact, type FieldItem, type HeadFacts, type Issue, type Side } from '../../detailmix/blocks'
import type { Incident, TaxiClaim } from '../incData'
import { fmtDate, fmtTime } from '../smData'
import { HEAD_DATA } from './headstore'
import { claims, count, has, isOpen, liableRole, missing, money, pending, reported, whatOf } from './view'

export const ICON: Record<string, ReactNode> = {
  what: <ExceptionOutlined />, basic: <ExceptionOutlined />, facts: <InfoCircleOutlined />, sched: <CarOutlined />, claims: <WalletOutlined />, notes: <FileTextOutlined />, reason: <FileTextOutlined />,
  details: <TagOutlined />, penalties: <SafetyOutlined />, info: <InfoCircleOutlined />,
}

/* ── Header ── */

const ALL = ['incident', 'reported', 'by', 'liable', 'others', 'claims']
const SAID: Record<string, string[]> = { slim: ALL, duo: ['incident', 'reported', 'by', 'liable'], pair: ['incident', 'reported', 'by'], track: ['incident', 'reported', 'by'], leaf: ['incident'], party: ['liable'],
  three: ['incident', 'reported', 'by', 'liable'], trio: ['incident', 'reported', 'by', 'liable'], rows: ['incident', 'reported', 'by', 'liable'], banner: ['incident', 'reported', 'by'],
  text: ['incident', 'reported', 'by', 'liable'], tiles: ['incident', 'reported', 'by'], above: ['incident', 'reported', 'by', 'liable'] }

/** Icon row and One line hide their labels, so there each value has to explain itself. */
const isBare = (look: string) => look === 'icons' || look === 'line'
const said = (label: string, v: ReactNode) => <><span className="im-l">{label}</span> {v}</>

export function factsOf(i: Incident, { look, page, sentence, claimsHere, headline = 'number' }: { look: string; page?: boolean; sentence?: boolean; claimsHere?: boolean; headline?: string }): Fact[] {
  const bare = isBare(look)
  const r = reported(i)
  const role = liableRole(i)
  const c = claims(i)
  const list: Fact[] = sentence ? [] : [
    { key: 'incident', label: 'Incident Date', icon: <CalendarOutlined />, value: bare ? said('Incident Date', fmtDate(i.incidentDate)) : fmtDate(i.incidentDate) },
    // Drawer: how late it was reported. Page: also the exact time and the reporter.
    page
      ? { key: 'reported', label: 'Reported Date', icon: <FileTextOutlined />, value: bare ? <>Reported {r.same ? 'the same day' : r.date}, {r.time} by {i.reportedBy}</> : `${r.same ? 'Same day' : r.date}, ${r.time}`, note: r.later }
      : { key: 'reported', label: 'Reported Date', icon: <FileTextOutlined />, value: bare ? `Reported ${r.same ? 'the same day' : r.later || r.date}` : r.same ? 'Same day' : r.date, note: r.later },
    ...(page && !bare ? [{ key: 'by', label: 'Reported By', icon: <UserOutlined />, value: i.reportedBy }] : []),
    ...(has(i.liableParty) ? [{ key: 'liable', label: 'Liable Party', icon: <SafetyOutlined />, value: bare ? said(role ? `Liable Party and ${role}` : 'Liable Party', i.liableParty) : i.liableParty, note: role && `${role} of this trip`, brief: role || undefined }] : []),
  ]
  if (i.otherParties.length && !sentence) list.push({ key: 'others', label: 'Other Parties Involved', icon: <TeamOutlined />, value: bare ? said('Other Parties Involved', i.otherParties.join(', ')) : i.otherParties.join(', ') })
  if (claimsHere) list.push({ key: 'claims', label: 'Taxi Claims', icon: <WalletOutlined />, value: bare ? said('Taxi Claims', `${c.total} (${c.note})`) : c.total, note: c.note })
  // What the headline already says is not said again.
  const told = SAID[headline]
  if (told) return factsOf(i, { look, page, claimsHere }).filter((f) => !told.includes(f.key))
  // Columns and Strip leave notes out; here the note is the news, so it goes under the value.
  return look === 'columns' || look === 'strip' ? list.map((f) => (f.note ? { ...f, value: <>{f.value}<small>{f.note}</small></>, note: undefined } : f)) : list
}

/** What the headline says itself. */
export const toldBy = (headline: string) => (headline === 'sentence' ? ALL.filter((k) => k !== 'claims') : SAID[headline] ?? [])
const UNDER_FIRST = ['incident', 'reported', 'liable', 'claims', 'others']
/** The items the row below the header can have: the drawer leaves out who reported it, the page has its claims in a section. */
export const underKeys = (page?: boolean) => (Object.keys(HEAD_DATA.data) as (keyof typeof HEAD_DATA.data)[]).filter((k) => k !== (page ? 'claims' : 'by'))
/** The row below the header, with labels of its own, so the values stay plain: the items the user chose, the automatic ones filled up in the usual order. */
export const underOf = (...a: Parameters<typeof topOf>) => topOf(...a).under
/** `top` of it: the facts of the bar that stays while scrolling. */
export function topOf(i: Incident, headline: string, page?: boolean, claimsHere?: boolean) {
  const list = factsOf(i, { look: 'tiles', page, claimsHere, headline, sentence: headline === 'sentence' })
  const has = (k: string) => list.some((f) => f.key === k)
  const { n, slots } = HEAD_DATA.get()
  // One choice for drawer and page: an item only the other one has is automatic here.
  const wanted = slots.slice(0, n).map((k) => (k && underKeys(page).includes(k) ? k : '') as string)
  const free = UNDER_FIRST.filter((k) => has(k) && !wanted.includes(k))
  return takeUnder(list, wanted.map((k) => k || free.shift() || '').filter(has), n)
}
/** Reason and Remarks in a section of their own. An empty one stays a field, so "Empty fields" decides about it. */
export function apartOf(i: Incident, apart: string, hidden: string[]): [string, string][] {
  const l: [string, string][] = [['Reason Provided To Customer', i.reason], ['Remarks', i.remarks]]
  return apart === 'in' ? [] : l.filter(([k, v]) => has(v) && !hidden.includes(k) && (apart === 'both' || k === 'Remarks'))
}
/** Basic Information, with UAT's labels. Left out: what the headline says. The category stands under the title. */
export function detailsOf(i: Incident, headline: string, page?: boolean, under: Fact[] = []): FieldItem[] {
  const told = [...toldBy(headline), ...under.map((f) => f.key)]
  const r = reported(i)
  const role = liableRole(i)
  const c = claims(i)
  const all: [string | undefined, ...FieldItem][] = [
    ['incident', 'Incident Date', fmtDate(i.incidentDate)], ['reported', 'Reported Date', <>{r.date}{page && `, ${r.time}`}{(r.later || r.same) && <small>{r.later || 'Same day'}</small>}</>],
    ...(page ? [['by', 'Reported By', i.reportedBy]] as [string, ...FieldItem][] : []),
    ['liable', 'Liable Party', has(i.liableParty) && <>{i.liableParty}{role && <small>{role} of this trip</small>}</>], ['others', 'Other Parties Involved', i.otherParties.join(', ')],
    ...(page ? [] : [['claims', 'Taxi Claims', c.n > 0 && <>{c.total}<small>{c.note}</small></>]] as [string, ...FieldItem][]),
    [undefined, 'Reason Provided To Customer', i.reason, page], [undefined, 'Remarks', i.remarks, true],
  ]
  return all.filter(([k]) => !k || !told.includes(k)).map(([, ...f]) => f)
}

/** Several categories: the title names the first, the section below lists them all. */
export const titleOf = (i: Incident) => (i.categories.length > 1 ? `${i.categories[0].category} and ${i.categories.length - 1} more` : i.categories[0]?.category)

/** What the shared header models show of an incident. */
function modelOf(i: Incident, page?: boolean): HeadFacts {
  const r = reported(i)
  const role = liableRole(i)
  const later = r.same ? 'Same day' : r.later
  const by = page && `${r.time} by ${i.reportedBy}`
  const liable: Side = { label: 'Liable Party', icon: <SafetyOutlined />, main: has(i.liableParty) ? i.liableParty : 'Not filled in yet', sub: role && `${role} of this trip` }
  return {
    sides: [{ label: 'Incident Date', icon: <CalendarOutlined />, main: fmtDate(i.incidentDate) }, { label: 'Reported Date', icon: <FileTextOutlined />, main: r.date, sub: [later, by].filter(Boolean).join(', ') || undefined }, liable],
    days: ['Incident Date', dayjs(i.incidentDate), 'Reported Date', dayjs(i.reportedDate)], daysNote: <span className="dm-sub">{[later, by].filter(Boolean).join(', ')}</span>,
  }
}

/** What a headline puts at the title itself: a line above it, a picture before it, a line under it. */
export function headOf(i: Incident, look: string, page?: boolean): { kicker?: ReactNode; media?: ReactNode; lead?: ReactNode } {
  if (look === 'above') {
    const r = reported(i)
    return { kicker: <>Incident Date {fmtDate(i.incidentDate)}</>, lead: <><span>Reported {r.same ? 'the same day' : r.later || r.date}{page && `, ${r.time} by ${i.reportedBy}`}</span>{has(i.liableParty) && <span><span className="dm-sub">Liable Party</span> <b>{i.liableParty}</b></span>}</> }
  }
  if (look === 'leaf') return { media: <Leaf date={dayjs(i.incidentDate)} />, lead: <><span className="dm-sub">Incident Date</span><b>{fmtDate(i.incidentDate)}</b></> }
  if (look === 'party') {
    const role = liableRole(i)
    return { media: <Mono name={has(i.liableParty) ? i.liableParty : ''} icon={<UserOutlined />} />, lead: <><span className="dm-sub">Liable Party</span><b>{has(i.liableParty) ? i.liableParty : 'Not filled in yet'}</b>{role && <span className="dm-sub">{role} of this trip</span>}</> }
  }
  return {}
}

export function Headline({ i, look, page, claimsHere }: { i: Incident; look: string; page?: boolean; claimsHere?: boolean }) {
  const r = reported(i)
  const role = liableRole(i)
  const by = page && <>, {r.time} by {i.reportedBy}</>
  const liable = has(i.liableParty) ? i.liableParty : 'Not filled in yet'
  if (isModel(look)) return <Model look={look} f={modelOf(i, page)} />
  if (look === 'sentence') return <Sentence i={i} />
  if (look === 'slim') return <Slim list={factsOf(i, { look: 'columns', page, claimsHere })} />
  if (look === 'duo') return <Duo list={[{ label: 'When', main: <><span className="sr">Incident Date: </span>{fmtDate(i.incidentDate)}</>, sub: <><span className="dm-sub">Reported</span> {r.same ? 'the same day' : r.later || r.date}{by}</> }, { label: 'Who', main: <><span className="sr">Liable Party: </span>{liable}</>, sub: <span className="dm-sub">{role ? `Liable Party, ${role} of this trip` : 'Liable Party'}</span> }]} />
  if (look === 'pair') return <Pair list={[{ label: 'Incident Date', icon: <CalendarOutlined />, main: fmtDate(i.incidentDate) }, { label: 'Reported Date', icon: <FileTextOutlined />, main: r.date, sub: <>{r.same ? 'Same day' : r.later}{page && <>{(r.same || r.later) && ', '}{r.time} by {i.reportedBy}</>}</> }]} />
  if (look === 'track') return (
    <div className="dm-track">
      <span><b>{fmtDate(i.incidentDate)}</b><span className="dm-sub">Incident Date</span></span>
      <span className="way"><span className="dm-sub">{r.same ? 'Same day' : r.later}</span><i aria-hidden /></span>
      <span><b>{r.date}</b><span className="dm-sub" title={page ? `Reported Date, ${r.time} by ${i.reportedBy}` : undefined}>Reported Date{by}</span></span>
    </div>
  )
  return null
}

export function Sentence({ i }: { i: Incident }) {
  const r = reported(i)
  const role = liableRole(i)
  return (
    <p className="dm-sentence">
      {whatOf(i).map((w, n, l) => <Fragment key={w.text}>{n > 0 && (n === l.length - 1 ? ' and ' : ', ')}<b>{w.text}</b></Fragment>)} on <span className="dm-nb">{fmtDate(i.incidentDate)}</span>.
      {' '}Reported by {i.reportedBy} {r.same ? `the same day at ${r.time}` : r.later ? `${r.later}, on ${r.date} at ${r.time}` : `on ${r.date} at ${r.time}`}.
      {has(i.liableParty) && <> Liable Party: {i.liableParty}{role && `, the ${role} of this trip`}.</>}
      {i.otherParties.length > 0 && <> Other Parties Involved: {i.otherParties.join(', ')}.</>}
    </p>
  )
}

/** What is still open. `own`: the claims have their own place on this screen, so their total is not repeated here. */
export function issuesOf(i: Incident, { look, page, own, onClaims, onEdit }: { look: string; page?: boolean; own?: boolean; onClaims: () => void; onEdit: () => void }): Issue[] {
  if (!isOpen(i)) return []
  const { unpaid } = claims(i)
  const gaps = missing(i)
  const total = money(unpaid.reduce((s, c) => s + c.amount, 0))
  return [
    ...(unpaid.length && !own ? [{ key: 'unpaid', tone: 'warning' as const, label: look === 'line' && !page && gaps.length ? `Unpaid Taxi Claims ${total}` : 'Unpaid Taxi Claims', text: page ? count(unpaid.length, 'claim') : `${total}, ${count(unpaid.length, 'claim')}`, action: { label: 'Manage Taxi Claims', onClick: onClaims } }] : []),
    ...(gaps.length ? [{ key: 'gaps', tone: 'info' as const, label: look === 'line' && unpaid.length && !own ? `${count(gaps.length, 'field')} not filled in` : 'Not filled in yet', text: gaps.join(', '), action: { label: 'Edit', onClick: onEdit } }] : []),
    // The page shows Action(s) Taken with the penalties.
    // One line has no room for it next to the others.
    ...(pending(i) && !page && (look !== 'line' || (!gaps.length && (own || !unpaid.length))) ? [{ key: 'pending', tone: 'info' as const, ...(look === 'line' ? { label: 'Action(s) Taken: Pending' } : { label: 'Action(s) Taken', text: 'Pending' }) }] : []),
  ]
}

/* ── What happened ── */

export function Category({ i, look, page }: { i: Incident; look: string; page?: boolean }) {
  const [cat, off] = page ? ['Category', 'Offence'] : ['Incident Category', 'Offence Type']
  // Label rows would repeat both labels for every category.
  if (look === 'table' || (look === 'rows' && i.categories.length > 1)) {
    return <table className="dm-table im-cat"><thead><tr><th>{cat}</th><th>{off}</th></tr></thead><tbody>{i.categories.map((c) => <tr key={c.category + c.offence}><td>{c.category}</td><td>{c.offence}</td></tr>)}</tbody></table>
  }
  if (look === 'rows') return <div className="im-stack">{i.categories.map((c) => <Fields key={c.category + c.offence} look="columns" items={[[cat, c.category], [off, c.offence]]} />)}</div>
  return <ul className="im-what">{i.categories.map((c) => <li key={c.category + c.offence}><b>{c.category}:</b> {c.offence}</li>)}</ul>
}

/* ── The trip it happened on ── */

export function Trip({ i, look, page, ownerSaid }: { i: Incident; look: string; page?: boolean; ownerSaid: boolean }) {
  const s = i.schedule
  if (!s) return null
  const role = ownerSaid ? liableRole(i) : undefined
  // The Liable Party already gave this name.
  const owner = role === 'Fleet Owner' ? '' : s.fleetOwner
  const driver = role === 'Driver' ? '' : s.driver
  const sameLabel = s.busLabel === s.routeCode
  if (look === 'trip') {
    const people = filled([['Vehicle', s.vehicle], ['Driver', driver], ['Fleet Owner', owner]])
    const nameless = [['Vehicle', s.vehicle], ['Driver', s.driver], ['Fleet Owner', s.fleetOwner]].filter(([, v]) => !has(v)).map(([l]) => l)
    const icon: Record<string, ReactNode> = { Vehicle: <CarOutlined />, Driver: <UserOutlined />, 'Fleet Owner': <TeamOutlined /> }
    return (
      <div className="im-trip">
        <dl>
          <div className="im-time"><dt>Start Time</dt><dd>{fmtTime(s.startTime)}</dd></div>
          <div><dt>{page && sameLabel ? 'Route Code, Bus Label' : page ? 'Route Code' : 'Route'}</dt><dd>{s.routeCode}</dd></div>
          {page && !sameLabel && <div><dt>Bus Label</dt><dd>{s.busLabel}</dd></div>}
          {page && <div><dt>Route Type</dt><dd>{s.routeType}</dd></div>}
          <div><dt>{page ? 'Customer Code' : 'Customer'}</dt><dd>{page ? s.customerCode : s.customer}</dd></div>
        </dl>
        {people.length > 0 && <ul>{people.map(([l, v]) => <li key={l}><span aria-hidden>{icon[l]}</span><span className="sr">{l}: </span><span>{v}</span></li>)}</ul>}
        {!ownerSaid && !page && nameless.length > 0 && <p className="dm-sub">{nameless.map((l) => `${l}: -`).join(', ')}</p>}
      </div>
    )
  }
  if (look === 'line') {
    const bits: FieldItem[] = page
      ? [['Customer Code', s.customerCode], ['Route Type', s.routeType], [sameLabel ? 'Route Code, Bus Label' : 'Route Code', s.routeCode], ...(sameLabel ? [] : [['Bus Label', s.busLabel] as FieldItem]), ['Vehicle', s.vehicle], ['Driver', driver], ['Fleet Owner', owner]]
      : [['Route', s.routeCode], ['Customer', s.customer], ['Vehicle', s.vehicle], ['Driver', driver], ['Fleet Owner', owner]]
    return <ul className="im-line"><li><span className="sr">Start Time: </span><b>{fmtTime(s.startTime)}</b></li>{filled(bits).map(([l, v]) => <li key={l}><span className="sr">{l}: </span>{v}</li>)}</ul>
  }
  const items: FieldItem[] = page
    ? [['Start Time', fmtTime(s.startTime)], ['Customer Code', s.customerCode], ['Route Type', s.routeType], [sameLabel ? 'Route Code, Bus Label' : 'Route Code', s.routeCode], ...(sameLabel ? [] : [['Bus Label', s.busLabel] as FieldItem]), ['Vehicle', s.vehicle], ['Driver', driver], ['Fleet Owner', owner]]
    : [['Start Time', fmtTime(s.startTime)], ['Customer', s.customer], ['Route', s.routeCode], ['Vehicle', s.vehicle], ['Driver', driver], ['Fleet Owner', owner]]
  return look === 'rows' ? <div className="im-rows"><Fields look="left" items={items} /></div> : <Cols items={items} />
}
/** Label over value. The number of columns follows the number of fields, so a row never ends with one lost cell. */
export function Cols({ items }: { items: FieldItem[] }) {
  const n = filled(items).length
  const c = n <= 5 ? n : n === 6 ? 3 : 4
  return <div className="im-cols" data-n={n} style={{ '--c': c } as CSSProperties}><Fields items={items} /></div>
}
export const TripLink = () => <Act>Open schedule</Act>

/* ── Incident Timeline, day by day: each date once ── */

/** `list`: only these entries; `plain`: their date is said already. */
export function Story({ i, look, list = i.timeline, plain }: { i: Incident; look: string; list?: Incident['timeline']; plain?: boolean }) {
  const [shown, more] = useCap(list, 8, 'events')
  if (look === 'table') {
    const files = i.timeline.some((t) => has(t.attachment))
    return (
      <div className="im-scroll"><table className="dm-table im-log"><thead><tr><th>Date</th><th>Time</th><th>Description</th>{files && <th>Attachment</th>}</tr></thead>
        <tbody>{shown.map((t, n) => <tr key={n}><td>{fmtDate(t.date)}</td><td>{fmtTime(t.time)}</td><td className="w"><Long rows={3}>{t.description || '-'}</Long></td>{files && <td>{t.attachment ?? '-'}</td>}</tr>)}</tbody></table>{more}</div>
    )
  }
  const days = [...new Set(shown.map((t) => t.date))]
  return (
    <div className="im-story">
      {days.map((d) => (
        <div key={d}>
          {!plain && <span className="dm-lab">{fmtDate(d)}</span>}
          <ol>{shown.filter((t) => t.date === d).map((t, n) => <li key={n}><span className="im-at">{fmtTime(t.time)}</span><span>{(t.description && <Long rows={3}>{t.description}</Long>) || <span className="dm-sub">No description</span>}{t.attachment && <span className="dm-sub"><PaperClipOutlined aria-hidden /> {t.attachment}</span>}</span></li>)}</ol>
        </div>
      ))}
      {more}
    </div>
  )
}
export function Files({ i }: { i: Incident }) {
  const [shown, more] = useCap(i.attachments, 6, 'files')
  return <><ul className="im-files">{shown.map((a, n) => <li key={n}><PaperClipOutlined aria-hidden /><span>{a.label}<span className="dm-sub">{a.file}</span></span></li>)}</ul>{more}</>
}

/* ── Taxi Claims ── */

export const claimStatus = (c: TaxiClaim) => <span className={c.status === 'Unpaid' ? 'im-unpaid' : undefined}>{c.status}</span>
export const receiptOf = (c: TaxiClaim) => `${fmtDate(c.receipt)} ${fmtTime(c.receipt.slice(11, 16))}`

/** `list`: only these claims; `plain`: their status is said already. */
export function ClaimRows({ i, short, list = i.taxiClaims, plain }: { i: Incident; short?: boolean; list?: TaxiClaim[]; plain?: boolean }) {
  const [shown, more] = useCap(list, short ? 5 : 8, 'claims')
  return (
    <>
    <ul className="im-claims">
      {shown.map((c, n) => (
        <li key={n}>
          <b>{money(c.amount)}</b>
          <span>{has(c.remarks) ? c.remarks : fmtDate(c.claimDate)}
            {short ? has(c.remarks) && <span className="dm-sub">{fmtDate(c.claimDate)}</span> : (
              <span className="dm-sub im-dots">{[has(c.remarks) && `Claim Date ${fmtDate(c.claimDate)}`, `Receipt ${receiptOf(c)}`, has(c.attachment) && c.attachment, has(c.voucher) && `Payment Voucher No. ${c.voucher}`].filter(Boolean).map((t) => <span key={String(t)}>{t}</span>)}</span>
            )}
          </span>
          {!plain && claimStatus(c)}
        </li>
      ))}
    </ul>
    {more}
    </>
  )
}
/** `narrow`: what stands there when seven columns do not fit; rows unless the screen has its own. */
export function ClaimTable({ i, narrow }: { i: Incident; narrow?: ReactNode }) {
  const [shown, more] = useCap(i.taxiClaims, 10, 'claims')
  // Written remarks need a column of some width; until there is room the claims read as rows.
  const long = i.taxiClaims.some((c) => (c.remarks ?? '').length > 40) ? ' long' : ''
  return (
    <>
      <table className={`dm-table im-ctable${long}`}>
        <thead><tr><th>Claim Date</th><th>Receipt Date &amp; Time</th><th>Amount</th><th>Attachment</th><th>Remarks</th><th>Payment Voucher No.</th><th>Status</th></tr></thead>
        <tbody>{shown.map((c, n) => <tr key={n}><td>{fmtDate(c.claimDate)}</td><td>{receiptOf(c)}</td><td><b>{money(c.amount)}</b></td><td><span className="im-file" title={c.attachment}>{c.attachment || '-'}</span></td><td className="w">{c.remarks || '-'}</td><td>{c.voucher || '-'}</td><td>{claimStatus(c)}</td></tr>)}</tbody>
      </table>
      {more && <div className={`im-ctable${long}`}>{more}</div>}
      {/* Too narrow for seven columns: the same claims as rows (incmix.css). */}
      <div className={`im-ctable-narrow${long}`}>{narrow ?? <ClaimRows i={i} />}</div>
    </>
  )
}
