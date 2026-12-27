// Looks of the contract's own content: header, trips, charges, price build-up, price history.
// Facts and rules come from ./view, frame and sections from ../../detailmix.
import { Fragment, useState, type ReactNode } from 'react'
import { Button, Dropdown, Tag, Tooltip, type MenuProps } from 'antd'
import { CalendarOutlined, ContainerOutlined, DownOutlined, InfoCircleFilled, QuestionCircleOutlined, TeamOutlined, TagOutlined } from '@ant-design/icons'
import type { Trip } from '@/types/contract'
import { Long, DateLine, Duo, Facts, Head, Issues, Leaf, Model, Mono, Pair, Slim, isModel, takeUnder, type Fact, type FieldItem, type HeadFacts, type Side } from '../../detailmix/blocks'
import { HeadActs } from '../../detailmix/acts'
import { onTop } from '../../detailmix/parts'
import { THEME } from '../../detailmix/theme'
import { ContractStatusTag } from '../ContractParts'
import { PRICE_HINT, fmtDate, fmtStamp, money, parse, period, type ContractRecord } from '../contractStore'
import { F, canGroup, chargesText, firstOf, issuesOf, keyDate, periodNow, periodShare, periodRun, priceEdits, priceLines, splitFields, tripCount, type PriceLine } from './view'
import { BelowPrice } from './belowprice'
import { NowBar, type Run as PeriodRun } from './period'
import { PRICES, PriceHead, isPrice } from './pricehead'
import { TABLES, TripTable, TripView, VIEWS, type Item } from './tripviews'
import { DATA, HEAD_DATA, type DataKey } from './headstore'
import { TELLS_PERIOD } from './mix'
import './conmix.css'

export const Actions = ({ actions, editItems }: { actions: MenuProps; editItems: MenuProps }) => <HeadActs menu={actions} edit={{ menu: editItems }} />

/* ── Header ── */

const Hint = () => <Tooltip title={PRICE_HINT}><QuestionCircleOutlined className="cmx-hint" tabIndex={0} aria-label={PRICE_HINT} /></Tooltip>

/** Contract Period with a thin line for how far it is. */
function Run({ run, note }: { run: PeriodRun; note?: { text: string; urgent?: boolean } | null }) {
  return (
    <div className="cmx-run">
      <span><span className="dm-sub">Contract Period</span>{note && <span className={note.urgent ? 'dm-now' : 'dm-sub'}>{note.text}</span>}</span>
      <NowBar run={run} />
      <span><span>{run.from}</span><span>{run.to}</span></span>
    </div>
  )
}

/** Who voided it, when and why: calm fields on top, or one line in the header. */
function Voided({ c, line }: { c: ContractRecord; line?: boolean }) {
  if (!c.voided) return null
  const [on, by, why] = [fmtStamp(c.voided.on), c.voided.by, c.voided.reason]
  if (line) return <p className="cmx-void"><InfoCircleFilled /><span><b>Voided On {on}</b> <span className="dm-sub">Voided By {by}. Reason for Voiding: {why}</span></span></p>
  return <dl className="dm-grid cmx-void-grid"><div><dt>Voided On</dt><dd>{on}</dd></div><div><dt>Voided By</dt><dd>{by}</dd></div><div className="why"><dt>Reason for Voiding</dt><dd>{why}</dd></div></dl>
}

/** "List on top": the first thing in the body. */
export function OnTop({ c, look }: { c: ContractRecord; look: string }) {
  const issues = issuesOf(c)
  if (!onTop(look) || (!c.voided && !issues.length)) return null
  return <div className="dm-top dm-box">{c.voided ? <Voided c={c} /> : <Issues look={look} list={issues} />}</div>
}

/** Key facts a shared header model already shows. The period is in every one of them (TELLS_PERIOD). */
const IN_MODEL: Record<string, string[]> = { three: ['code', 'type', 'price', 'ptype'], trio: ['code', 'type', 'price', 'ptype'], rows: ['code', 'type', 'price', 'ptype'], banner: ['code', 'type'], text: ['code', 'type', 'price', 'ptype'], tiles: [], above: ['code'] }
export const inModel = (look: string, key: string) => !!IN_MODEL[look]?.includes(key)
/** What the shared header models show of a contract. */
function modelOf(c: ContractRecord, left: ReactNode, page?: boolean): HeadFacts {
  const who: Side = { label: 'Customer Code', icon: <TeamOutlined />, main: c.customerCode, sub: <>Booking Type: {c.bookingType}</> }
  const cost: Side[] = page ? (c.priceType ? [{ label: 'Price Type', icon: <TagOutlined />, main: c.priceType }] : []) : c.price != null ? [{ label: 'Price', icon: <TagOutlined />, main: <>{money(c.price)} <Hint /></>, sub: c.priceType }] : []
  const end = c.contractPeriodEnd
  return {
    sides: [who, { label: 'Contract Period', icon: <CalendarOutlined />, main: period(c), sub: left }, ...cost],
    days: ['Start Date', parse(c.contractPeriodStart), 'End Date', end ? parse(end) : null], daysNote: left,
  }
}

/** Basic Information, with UAT's labels. Left out: what the headline or the progress line says. */
export function detailsOf(c: ContractRecord, m: HeadMix, { page, remarks = true }: { page?: boolean; remarks?: boolean }): FieldItem[] {
  const look = isPrice(m.headline) && !page && c.price == null ? 'number' : m.headline
  const now = periodNow(c)
  const told = {
    code: ['sentence', 'slim', 'duo', 'customer'].includes(look) || (look === 'pair' && (page || c.price == null)) || inModel(look, 'code'),
    type: ['sentence', 'slim', 'duo'].includes(look) || inModel(look, 'type'), price: m.below !== 'none' || inModel(look, 'price') || isPrice(look) || ['sentence', 'slim'].includes(look) || (look === 'pair' && !page && c.price != null),
    period: m.below !== 'none' || TELLS_PERIOD.includes(look) || (look === 'price' && !page) || (m.period === 'progress' && !!periodRun(c)),
  }
  const chips = chipsOf(c, m, page)
  const below = [...underOf(c, m, page).under.map((f) => f.label), ...chips.map(([k]) => DATA[k])]
  const all: FieldItem[] = [
    ...(told.code ? [] : [['Customer Code', c.customerCode]] as FieldItem[]), ...(told.type ? [] : [['Booking Type', c.bookingType]] as FieldItem[]),
    ...(told.price ? [] : page ? [['Price Type', c.priceType]] as FieldItem[] : [['Price', c.price != null && <><span className="cmx-price">{money(c.price)}<Hint /></span>{c.priceType && !typeApart() && <small>{c.priceType}</small>}</>]] as FieldItem[]),
    ...(told.period ? [] : [['Contract Period', <>{period(c)}{now && !(now.urgent && onTop(m.problems)) && <small className={now.urgent ? 'now' : undefined}>{now.text}</small>}</>]] as FieldItem[]),
    ...(look === 'slim' && c.contractGroup ? [] : [['Contract Group', c.contractGroup]] as FieldItem[]), ...(remarks ? [['Contract Remarks', c.contractRemark, true]] as FieldItem[] : []),
  ]
  return all.filter(([l]) => !below.includes(l))
}

export interface HeadMix { headline: string; facts: string; period: string; problems: string; below: string }
const IN_ROW = ['price', 'ptype', 'period']
/** The drawer shows the price type as a note of the price, unless it was picked on its own. */
const typeApart = () => { const s = HEAD_DATA.get(); return s.chips.includes('ptype') || s.slots.slice(0, s.n).includes('ptype') }
/** What the headline or the price row says by itself, so it is not offered or shown a second time. */
export function tellsOf(c: ContractRecord, m: HeadMix, page?: boolean): string[] {
  const look = isPrice(m.headline) && !page && c.price == null ? 'number' : m.headline
  return [
    ...(look === 'sentence' ? ['code', 'type', 'price', 'ptype', 'period'] : look === 'duo' ? ['code', 'type'] : look === 'customer' ? ['code'] : look === 'pair' ? (page || c.price == null ? ['code'] : ['price', 'ptype']) : IN_MODEL[look] ?? []),
    ...(isPrice(look) || look === 'price' ? ['price', 'ptype'] : []), ...(m.below !== 'none' ? IN_ROW : []),
    ...((look !== 'slim' && TELLS_PERIOD.includes(look)) || (look === 'price' && !page) || (m.period === 'progress' && periodRun(c)) ? ['period'] : []),
  ]
}
/** The extra chips this contract has a value for. */
export function chipsOf(c: ContractRecord, m: HeadMix, page?: boolean): [DataKey, string][] {
  const said = tellsOf(c, m, page)
  const value: Partial<Record<DataKey, string>> = { type: c.bookingType, ptype: c.priceType, group: c.contractGroup, code: c.customerCode }
  return HEAD_DATA.get().chips.flatMap((k): [DataKey, string][] => (value[k] && !said.includes(k) ? [[k, value[k]!]] : []))
}
/** Key facts the headline leaves, before the row below the header takes its three. */
function factsOf(c: ContractRecord, m: HeadMix, page?: boolean): Fact[] {
  const now = periodNow(c)?.urgent && onTop(m.problems) ? null : periodNow(c)
  // A contract without a price cannot lead with it.
  const look = isPrice(m.headline) && !page && c.price == null ? 'number' : m.headline
  const run = m.period === 'progress' && (look === 'sentence' || !TELLS_PERIOD.includes(look)) ? periodRun(c) : null
  const [who, two, when] = [look === 'duo' || look === 'customer', look === 'pair', look !== 'sentence' && TELLS_PERIOD.includes(look)]
  const key = keyDate(c)
  const boxed = two && !page && c.price != null
  // These looks have no line for a note, so it goes with the value. The row below the header has one.
  const short = THEME.get().mix.under === 'none' && ['icons', 'line', 'strip', 'columns'].includes(m.facts)
  const list: (Fact | false)[] = [
    look !== 'sentence' && !who && !(two && !boxed) && { key: 'code', label: 'Customer Code', icon: <TeamOutlined />, value: c.customerCode },
    look !== 'sentence' && look !== 'duo' && { key: 'type', label: 'Booking Type', icon: <ContainerOutlined />, value: c.bookingType },
    // The page has its one total in Price Summary; here only how it is priced.
    !page && typeApart() && !!c.priceType && !isPrice(look) && !['sentence', 'price'].includes(look) && !boxed && { key: 'ptype', label: 'Price Type', icon: <TagOutlined />, value: c.priceType },
    page ? !!c.priceType && !isPrice(look) && look !== 'sentence' && { key: 'ptype', label: 'Price Type', icon: <TagOutlined />, value: c.priceType }
      : !isPrice(look) && look !== 'sentence' && !boxed && c.price != null && {
        key: 'price', label: 'Price', icon: <TagOutlined />, note: typeApart() ? undefined : c.priceType,
        value: <span className="cmx-price">{money(c.price)}{short && c.priceType && !typeApart() && <span className="dm-sub">{c.priceType}</span>}<Hint /></span>,
      },
    !run && look !== 'sentence' && (!when || look === 'slim') && !(look === 'price' && !page) && { key: 'period', label: 'Contract Period', icon: <CalendarOutlined />, note: now?.text,
      // These looks have no second line of their own, and how long it still runs matters.
      value: <>{period(c).split(' - ').map((d, i) => <Fragment key={d}>{i > 0 && ' - '}<span className="cmx-nb">{d}</span></Fragment>)}{short && now && !now.urgent && <small className="cmx-left">{now.text}</small>}</>, now: now?.urgent },
    // The tile has one of the two dates; the other one goes here.
    look === 'leaf' && (key.label === 'End Date' ? { key: 'start', label: 'Start Date', icon: <CalendarOutlined />, value: fmtDate(c.contractPeriodStart), named: true }
      : { key: 'end', label: 'End Date', icon: <CalendarOutlined />, value: c.contractPeriodEnd ? fmtDate(c.contractPeriodEnd) : 'No End Date', named: !!c.contractPeriodEnd }),
    !!c.contractGroup && { key: 'group', label: 'Contract Group', icon: <TeamOutlined />, value: c.contractGroup },
  ]
  const chips = chipsOf(c, m, page).map(([k]) => k as string)
  return list.filter((f): f is Fact => !!f && !chips.includes(f.key) && !inModel(look, f.key) && !(m.below !== 'none' && IN_ROW.includes(f.key)))
}
const UNDER_FIRST = ['period', 'price', 'ptype', 'type', 'code', 'group']
/** The row below the header: the items the user chose, the automatic ones filled up in the usual order. */
export function underOf(c: ContractRecord, m: HeadMix, page?: boolean) {
  const list = factsOf(c, m, page)
  const { n, slots } = HEAD_DATA.get()
  const has = (k: string) => list.some((f) => f.key === k)
  // On the page the price itself is in Price Summary.
  const wanted = slots.slice(0, n).map((k) => (page && k === 'price' ? 'ptype' : k) as string)
  const free = UNDER_FIRST.filter((k) => has(k) && !wanted.includes(k))
  return takeUnder(list, wanted.map((k) => k || free.shift() || '').filter(has), n)
}

/** Price and period below the header, for `Shell`'s `row`; nothing when the choice is None. */
export function rowOf(c: ContractRecord, m: HeadMix, page?: boolean) {
  if (m.below === 'none') return undefined
  const now = periodNow(c)?.urgent && onTop(m.problems) ? null : periodNow(c)
  const price = priceLines(c)
  const months = c.contractPeriodEnd ? Math.round(parse(c.contractPeriodEnd).diff(parse(c.contractPeriodStart), 'month', true)) : 0
  return (
    <BelowPrice
      look={m.below} label={page ? price.total.label : 'Price'} hint={!page && <Hint />} amount={page ? price.total.value : c.price != null ? money(c.price) : undefined}
      type={c.priceType} dates={period(c)} note={now?.text} urgent={now?.urgent} run={periodRun(c)} months={months} facts={underOf(c, m, page).under}
    >
      {page && price.lines.length > 0 && <BuildUp {...price} bare />}
    </BelowPrice>
  )
}

const HeadChips = ({ list }: { list: [DataKey, string][] }) => <>{list.map(([k, v]) => <Tag key={k} className="cmx-chip" title={`${DATA[k]}: ${v}`}><span className="sr">{DATA[k]}: </span>{v}</Tag>)}</>

export function ContractHead({ c, mix: m, bar, actions, page, order, remarks }: {
  c: ContractRecord; mix: HeadMix; bar?: ReactNode; actions: ReactNode; page?: boolean; order?: string; remarks?: boolean
}) {
  const urgent = periodNow(c)?.urgent
  // Ending soon is said once: as a notice on top, or beside the period.
  const now = urgent && onTop(m.problems) ? null : periodNow(c)
  const price = priceLines(c)
  // A contract without a price cannot lead with it.
  const look = isPrice(m.headline) && !page && c.price == null ? 'number' : m.headline
  const run = m.period === 'progress' && (look === 'sentence' || !TELLS_PERIOD.includes(look)) ? periodRun(c) : null
  const [who, two, when] = [look === 'duo' || look === 'customer', look === 'pair', look !== 'sentence' && TELLS_PERIOD.includes(look)]
  // Two boxes: the price next to the period; the page has its total elsewhere, so there the customer.
  const key = keyDate(c)
  const boxed = two && !page && c.price != null

  const facts = m.facts === 'details' && look !== 'slim' ? [] : underOf(c, m, page).rest
  if (order === 'price') facts.sort((a, b) => +(b.key === 'price') - +(a.key === 'price'))

  const dates = c.contractPeriodEnd
    ? <>, from <span className="dm-nb">{fmtDate(c.contractPeriodStart)}</span> to <span className="dm-nb">{fmtDate(c.contractPeriodEnd)}</span></>
    : <>, from <span className="dm-nb">{fmtDate(c.contractPeriodStart)}</span> with no end date</>
  const title = look === 'title'
  const left = now && <span className={now.urgent ? 'dm-now first' : 'dm-sub'}>{now.text}</span>
  const share = periodShare(c)
  const status = <><ContractStatusTag status={c.status} /><HeadChips list={chipsOf(c, m, page)} /></>
  return (
    <Head
      bar={bar} actions={actions} status={!title && status}
      // A long title keeps the full line, so the number and status stand above it.
      media={look === 'leaf' ? <Leaf date={key.date} /> : look === 'customer' ? <Mono name={c.customerCode} icon={<TeamOutlined />} /> : undefined}
      lead={look === 'leaf' ? <><span className="dm-sub">{key.label}</span><b>{key.date.format('DD MMM YYYY')}</b>{left}</> : look === 'customer' ? <><span className="dm-sub">Customer Code</span><b>{c.customerCode}</b></> : look === 'above' ? <><b>{period(c)}</b>{left}</> : undefined}
      kicker={title && <span className="cmx-kick">{c.contractNo}{status}</span> || look === 'above' && <><span className="sr">Customer Code: </span>{c.customerCode}</>} title={title ? c.contractTitle : c.contractNo} sub={!title && look !== 'sentence' && c.contractTitle}
    >
      {isModel(look) && look !== 'above' && <Model look={look} f={modelOf(c, left, page)} />}
      {look === 'slim' && <Slim list={facts} />}
      {look === 'duo' && <Duo list={[{ label: 'Who', main: <><span className="sr">Customer Code: </span>{c.customerCode}</>, sub: <><span className="dm-sub">Booking Type:</span> {c.bookingType}</> }, { label: 'When', main: period(c), sub: left }]} />}
      {two && <Pair list={[
        boxed ? { label: 'Price', icon: <TagOutlined />, main: <>{money(c.price)} <Hint /></>, sub: c.priceType } : { label: 'Customer Code', icon: <TeamOutlined />, main: c.customerCode },
        { label: 'Contract Period', icon: <CalendarOutlined />, main: period(c), sub: left },
      ]} />}
      {look === 'dates' && <DateLine from={['Start Date', fmtDate(c.contractPeriodStart)]} to={['End Date', c.contractPeriodEnd ? fmtDate(c.contractPeriodEnd) : 'No End Date']} text={now?.text} now={now?.urgent} {...share} />}
      {look === 'sentence' && (
        <p className="dm-sentence">
          <b>{c.contractTitle}</b>, {c.bookingType === 'Term' ? 'a' : 'an'} {c.bookingType} contract for {c.customerCode}
          {page ? c.priceType && <> priced {c.priceType}</> : c.price != null && <> at <b className="cmx-nb">{money(c.price)}</b>{c.priceType && ` ${c.priceType}`} <Hint /></>}
          {!run && dates}.{!run && now && <span className={now.urgent ? 'cmx-warn' : undefined}> {now.text}.</span>}
        </p>
      )}
      {look in PRICES && <PriceHead look={look} label={page ? price.total.label : 'Price'} hint={!page && <Hint />} amount={page ? price.total.value : money(c.price) ?? '-'} type={c.priceType} dates={period(c)} note={now?.text} urgent={now?.urgent} run={periodRun(c)} />}
      {page && look in PRICES && price.lines.length > 0 && <BuildUp {...price} bare />}
      {look === 'price' && (page
        ? <BuildUp {...price} type={c.priceType} />
        : (
          <div className="cmx-lead">
            <div><span className="dm-sub">Price <Hint /></span><b>{money(c.price)}</b>{c.priceType && <span className="dm-sub">{c.priceType}</span>}</div>
            {run ? <Run run={run} note={now} /> : <div className="cmx-when"><span className="dm-sub">Contract Period</span><b>{period(c)}</b>{now && <span className={now.urgent ? 'cmx-warn' : 'dm-sub'}>{now.text}</span>}</div>}
          </div>
        ))}
      {look !== 'slim' && (facts.length > 0 || (run && !(look === 'price' && !page))) && <div className={`cmx-top${run && !(look === 'price' && !page) ? ' run' : ''}`} data-n={facts.length}>
        <Facts look={m.facts} list={facts} />
        {run && !(look === 'price' && !page) && <Run run={run} note={now} />}
      </div>}
      {remarks && c.contractRemark && <p className="cmx-note"><span className="dm-sub">Contract Remarks</span> {c.contractRemark}</p>}
      {!onTop(m.problems) && <Voided c={c} line />}
    </Head>
  )
}

/* ── Lists ── */

/** Lines a list on the page starts with. */
export const PAGE_MAX = 10

interface Row { key: string; name: ReactNode; meta: ReactNode[]; value?: ReactNode }
/** Name with its details, and one figure on the right. In a wide place the details line up in columns. */
function Rows({ list, max }: { list: Row[]; max?: number }) {
  const [all, setAll] = useState(false)
  const shown = all ? list : firstOf(list, max)
  const n = Math.max(...list.map((r) => r.meta.length))
  return (
    <div className="cmx-wrap">
      <ul className="cmx-rows" style={{ '--n': n } as React.CSSProperties} data-meta={n}>
        {shown.map((r) => <li key={r.key}><b>{r.name}</b>{r.meta.length > 0 && <span className="m">{r.meta.map((x, i) => <span key={i} className={i > 0 && i === r.meta.length - 1 && typeof x === 'string' && x.length > 16 ? 'own' : undefined}><Long rows={2}>{x}</Long></span>)}</span>}{r.value != null && <span className="v">{r.value}</span>}</li>)}
      </ul>
      <Rest n={list.length - shown.length} onClick={() => setAll(true)} />
    </div>
  )
}
const Rest = ({ n, onClick }: { n: number; onClick: () => void }) => (n > 0 ? <Button type="link" className="cmx-rest" onClick={onClick}>Show {n} more</Button> : null)

interface Col { label: string; num?: boolean; grow?: boolean; cells: ReactNode[] }
function Grid({ cols, keys, max }: { cols: Col[]; keys: string[]; max?: number }) {
  const [all, setAll] = useState(false)
  const shown = all ? keys : firstOf(keys, max)
  const cls = (c: Col) => [c.num && 'num', c.grow && 'grow'].filter(Boolean).join(' ') || undefined
  return (
    <>
      <div className="cmx-scroll">
        <table className="dm-table">
          <thead><tr>{cols.map((c) => <th key={c.label} scope="col" className={cls(c)}>{c.label}</th>)}</tr></thead>
          <tbody>{shown.map((k, i) => <tr key={k}>{cols.map((c) => <td key={c.label} className={cls(c)}>{c.cells[i] ?? '-'}</td>)}</tr>)}</tbody>
        </table>
      </div>
      <Rest n={keys.length - shown.length} onClick={() => setAll(true)} />
    </>
  )
}

const Same = ({ list }: { list: [string, string][] }) => (list.length > 0 ? (
  <p className="cmx-same"><b>All trips</b><span>{list.map(([l, v]) => <span key={l}><span className="dm-sub">{l}</span> {v}</span>)}</span></p>
) : null)

/** "7 charges, $ 985.00": breaks between the parts, never inside one. */
export const Bits = ({ text }: { text: string }) => <span className="dm-sub cmx-bits">{text.split(', ').map((x, i, l) => <Fragment key={i}><span>{x}{i < l.length - 1 && ','}</span>{' '}</Fragment>)}</span>

/** Title extra of Trips: a count, by type when the types are mixed and not already the grouping. */
const tripsByType = (c: ContractRecord, look: string) => { const t = look === 'sum' || look === 'tsum' ? '' : tripCount(c.trips, !['type', 'kind', 'tkind'].includes(look)); return t && <Bits text={t} /> }
/** The small text at the right of a section title is a choice (user, 24 Dec 2026: "variant apakah mau ada semacam text
 *  kecil di pojok kanan atas"). Null: the user wants none, so no other text may take its place either. */
export const tripsExtra = (c: ContractRecord, look: string, note: string) => (note === 'none' ? null : note === 'count' ? <Bits text={tripCount(c.trips, false)} /> : tripsByType(c, look))
export const chargesExtra = (c: ContractRecord, note: string) => (note === 'none' ? null : <Bits text={chargesText(c.otherCharges, note !== 'count', note !== 'total')} />)

export function Trips({ c, look, page, max }: { c: ContractRecord; look: string; page?: boolean; max?: number }) {
  // Grouped by type, each group has a limit of its own.
  max ??= page ? (look === 'type' && canGroup(c.trips) ? 5 : PAGE_MAX) : undefined
  const wanted = page ? [F.type, F.name, F.route, F.from, F.to, F.start, F.end, F.cap, F.days, F.price] : [F.type, F.name, F.start, F.cap, F.days]
  const { shared, own } = splitFields(c, wanted)
  const has = (k: string) => own.some((f) => f.key === k)
  const named = own.some((f) => f.key === 'name')
  // A description is optional: without one the linked route names the trip, as long as every trip has its own.
  const byRoute = !named && c.trips.length > 1 && c.trips.every((t) => t.linkedRoute) && new Set(c.trips.map((t) => t.linkedRoute)).size === c.trips.length
  // One trip is not a table: its values read better under their labels.
  if ((look === 'table' || look in TABLES) && page && c.trips.length === 1) return <dl className="dm-grid cmx-one">{own.map((f) => <div key={f.key}><dt>{f.label}</dt><dd>{f.of(c.trips[0])}</dd></div>)}</dl>
  if (look === 'table') {
    const cols = own.filter((f) => page || f.key !== 'days' || !named)
    return <><Same list={shared} /><Grid keys={c.trips.map((t) => t.id)} max={max} cols={cols.map((f) => ({ label: f.label, num: 'num' in f && f.num, grow: f.key === 'name' || f.key === 'days', cells: c.trips.map((t) => f.of(t)) }))} /></>
  }
  const grouped = look === 'type' && canGroup(c.trips)
  const row = (t: Trip): Row => {
    const used = new Set<string>(grouped ? ['type'] : [])
    const take = (k: string, v?: ReactNode) => { used.add(k); return v }
    const cap = `Capacity ${t.capacity}`
    const name = t.tripDescription ? take('name', t.tripDescription) : byRoute ? take('route', t.linkedRoute) : !grouped ? take('type', t.tripType) : has('start') ? take('start', t.startTime) : take('cap', cap)
    const value = page && has('price') ? take('price', F.price.of(t)) : has('start') && !used.has('start') ? take('start', t.startTime) : has('cap') && !used.has('cap') ? take('cap', cap) : undefined
    const on = (k: string) => has(k) && !used.has(k)
    const time = on('start') ? [t.startTime, on('end') && t.endTime].filter(Boolean).join(' - ') : on('end') && t.endTime ? `End Time ${t.endTime}` : ''
    const [a, b] = [F.from.of(t), F.to.of(t)]
    const dates = on('from') && on('to') ? [a, b].filter(Boolean).join(' - ') : on('from') ? a && `Start Date ${a}` : on('to') ? b && `End Date ${b}` : ''
    return { key: t.id, name, value, meta: [on('type') && t.tripType, on('route') && t.linkedRoute, dates, time, on('cap') && cap, on('days') && t.activeDays].filter(Boolean) as string[] }
  }
  if (look in VIEWS || look in TABLES) {
    const items = c.trips.map((t, i): Item => {
      const v = (k: keyof typeof F) => (has(k) ? F[k].of(t) : undefined)
      const dates = [v('from'), v('to')].filter(Boolean).join(' - ')
      return { t, name: t.tripDescription || (byRoute && t.linkedRoute) || (has('type') ? t.tripType : `Trip ${i + 1}`), named: !!t.tripDescription || byRoute, type: v('type'), start: v('start'), end: v('end'), cap: v('cap'), days: look === 'days' ? undefined : v('days'), route: byRoute ? undefined : v('route'), dates, price: v('price') }
    })
    // Not above the list what the look itself names: the group, or the figures on top.
    const said: Record<string, string[]> = { time: ['Start Time'], rail: ['Start Time'], days: ['Active Days'], seats: ['Capacity'], sum: ['Start Time', 'Capacity'], tsum: ['Start Time', 'Capacity'], ttime: ['Start Time'], tkind: ['Trip Type'], kind: ['Trip Type', 'Start Time', 'Capacity'] }
    return <><Same list={shared.filter(([l]) => !said[look]?.includes(l))} />{look in TABLES ? <TripTable look={look} list={items} page={page} /> : <TripView look={look} list={items} page={page} />}</>
  }
  if (!grouped) return <><Same list={shared} /><Rows list={c.trips.map(row)} max={max} /></>
  return (
    <>
      <Same list={shared.filter(([l]) => l !== 'Trip Type')} />
      <div className="cmx-groups">
        {[...new Set(c.trips.map((t) => t.tripType))].map((type) => {
          const l = c.trips.filter((t) => t.tripType === type)
          return <div key={type}><h3>{type}<span className="dm-sub">{l.length}</span></h3><Rows list={l.map(row)} max={max} /></div>
        })}
      </div>
    </>
  )
}

export function Charges({ c, look, page, max }: { c: ContractRecord; look: string; page?: boolean; max?: number }) {
  max ??= page ? PAGE_MAX : undefined
  const l = c.otherCharges
  const priced = l.some((o) => o.amount != null)
  if (look === 'line') {
    const names = firstOf(l, 3).map((o) => o.description)
    return <p className="dm-text">{names.join(', ')}{l.length > names.length && ` and ${l.length - names.length} more`}</p>
  }
  if (look === 'table') {
    const cols: (Col | false)[] = [
      { label: 'Item Description', grow: true, cells: l.map((o) => o.description) },
      !!page && l.some((o) => o.itemRemarks) && { label: 'Item Remarks', grow: true, cells: l.map((o) => o.itemRemarks && <Long key={o.id} rows={2}>{o.itemRemarks}</Long>) },
      { label: 'Quantity', num: true, cells: l.map((o) => o.quantity) },
      !!page && l.some((o) => o.unitPrice != null) && { label: 'Unit Price', num: true, cells: l.map((o) => money(o.unitPrice)) },
      priced && { label: 'Amount', num: true, cells: l.map((o) => money(o.amount)) },
    ]
    return <Grid cols={cols.filter((x): x is Col => !!x)} keys={l.map((o) => o.id)} max={max} />
  }
  return <Rows max={max} list={l.map((o) => ({
    key: o.id, name: o.description,
    meta: priced ? [page && o.unitPrice != null ? `${o.quantity} x ${money(o.unitPrice)}` : `Quantity ${o.quantity}`, page && o.itemRemarks].filter(Boolean) as string[] : [],
    value: priced ? money(o.amount) : `Quantity ${o.quantity}`,
  }))} />
}

/* ── Price (page) ── */

interface Price { lines: PriceLine[]; total: PriceLine }
/** Like a receipt: what adds up, then the total. */
export function Receipt({ lines, total }: Price) {
  return (
    <dl className="cmx-receipt">
      {lines.map((l) => <div key={l.label} className={l.sum ? 'sum' : undefined}><dt>{l.label}{l.note && <small><Long rows={2}>{l.note}</Long></small>}</dt><dd>{l.value}</dd></div>)}
      <div className="total"><dt>{total.label}</dt><dd>{total.value}</dd></div>
    </dl>
  )
}
/** The total first, then how it is made up, in one row of columns. */
export function BuildUp({ lines, total, type, bare }: Price & { type?: string; /** The total stands right above. */ bare?: boolean }) {
  return (
    <div className="cmx-build">
      {!bare && <div className="total"><span className="dm-sub">{total.label}</span><b>{total.value}</b>{type && <span className="dm-sub">{type}</span>}</div>}
      {lines.length > 0 && <dl style={{ '--n': lines.length } as React.CSSProperties}>{lines.map((l) => <div key={l.label}><dt>{l.label}</dt><dd>{l.value}{l.note && <small><Long rows={2}>{l.note}</Long></small>}</dd></div>)}</dl>}
    </div>
  )
}

export function HistoryRows({ c }: { c: ContractRecord }) {
  return <Rows max={5} list={priceEdits(c).map((e) => ({ key: e.id, name: `${e.editType}: ${e.editMade}`, meta: [e.reason, `Added By ${e.addedBy}`], value: <span className="cmx-date">{fmtDate(e.effectiveDate)}</span> }))} />
}

