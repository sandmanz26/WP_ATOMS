// Looks of the contract's own content: header, trips, charges, price build-up, price history.
// Facts and rules come from ./view, frame and sections from ../../detailmix.
import { stamp } from '../../detailmix/wording'
import { SubRow, WithSubtotal } from './subtotal'
import { usePages } from '../../detailmix/rows'
import { useAllCols } from '../../detailmix/AllCols'
import { Fragment, createContext, useContext, useState, type ReactNode } from 'react'
import { Button, Dropdown, Tag, Tooltip, type MenuProps } from 'antd'
import { CalendarOutlined, ContainerOutlined, DownOutlined, InfoCircleFilled, QuestionCircleOutlined, TeamOutlined, TagOutlined } from '@ant-design/icons'
import type { Trip } from '@/types/contract'
import { Long, DateLine, Head, Issues, Model, Pair, isModel, takeUnder, type Fact, type FieldItem, type HeadFacts, type Side } from '../../detailmix/blocks'
import { HeadActs } from '../../detailmix/acts'
import { onTop } from '../../detailmix/parts'
import { THEME, useNoSub } from '../../detailmix/theme'
import { ContractStatusTag } from '../ContractParts'
import { PRICE_HINT, fmtDate, money, parse, period, type ContractRecord, tripsTotal } from '../contractStore'
import { F, canGroup, chargesText, firstOf, issuesOf, periodNow, periodShare, periodRun, priceEdits, priceLines, splitFields, tripCount, type PriceLine } from './view'
import { BelowPrice } from './belowprice'
import { ChargeLook, inChargeLooks, isChargeTable } from './chargelooks'
import { NowBar, type Run as PeriodRun } from './period'
import { PRICES, PriceHead, isPrice } from './pricehead'
import { TripActs, TripName, TripStatusTag, useCanAct } from './tripacts'
import { ActiveDays, DaysLook, type DaysAs } from './activedays'
import { TABLES, TYPE_TABS, TripTable, TripView, TypeTabs, VIEWS, type Item } from './tripviews'
import { DATA, HEAD_DATA, type DataKey } from './headstore'
import { TELLS_PERIOD, type SameAs } from './mix'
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
  const [on, by, why] = [stamp(parse(c.voided.on)), c.voided.by, c.voided.reason]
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
const IN_MODEL: Record<string, string[]> = { banner: ['code', 'type'] }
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
    code: (look === 'pair' && (page || c.price == null)) || inModel(look, 'code'),
    type: inModel(look, 'type'), price: m.below !== 'none' || inModel(look, 'price') || isPrice(look) || (look === 'pair' && !page && c.price != null),
    period: m.below !== 'none' || TELLS_PERIOD.includes(look) || (look === 'price' && !page) || (m.period === 'progress' && !!periodRun(c)),
  }
  const chips = chipsOf(c, m, page)
  const below = [...underOf(c, m, page).under.map((f) => f.label), ...chips.map(([k]) => DATA[k])]
  const all: FieldItem[] = [
    // The subtitle is hidden: the title of the contract stands here, as in UAT.
    ...(THEME.get().mix.subAt === 'hide' && look !== 'title' ? [['Contract Title', c.contractTitle, true]] as FieldItem[] : []),
    ...(told.code ? [] : [['Customer Code', c.customerCode]] as FieldItem[]), ...(told.type ? [] : [['Booking Type', c.bookingType]] as FieldItem[]),
    ...(told.price ? [] : page ? [['Price Type', c.priceType]] as FieldItem[] : [['Price', c.price != null && <><span className="cmx-price">{money(c.price)}<Hint /></span>{c.priceType && !typeApart() && <small>{c.priceType}</small>}</>]] as FieldItem[]),
    ...(told.period ? [] : [['Contract Period', <>{period(c)}{now && !(now.urgent && onTop(m.problems)) && <small className={now.urgent ? 'now' : undefined}>{now.text}</small>}</>]] as FieldItem[]),
    ['Contract Group', c.contractGroup], ...(remarks ? [['Contract Remarks', c.contractRemark, true]] as FieldItem[] : []),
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
    ...(look === 'pair' ? (page || c.price == null ? ['code'] : ['price', 'ptype']) : IN_MODEL[look] ?? []),
    ...(isPrice(look) || look === 'price' ? ['price', 'ptype'] : []), ...(m.below !== 'none' ? IN_ROW : []),
    ...(TELLS_PERIOD.includes(look) || (look === 'price' && !page) || (m.period === 'progress' && periodRun(c)) ? ['period'] : []),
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
  const run = m.period === 'progress' && !TELLS_PERIOD.includes(look) ? periodRun(c) : null
  const [two, when] = [look === 'pair', TELLS_PERIOD.includes(look)]
  const boxed = two && !page && c.price != null
  const list: (Fact | false)[] = [
    !(two && !boxed) && { key: 'code', label: 'Customer Code', icon: <TeamOutlined />, value: c.customerCode },
    { key: 'type', label: 'Booking Type', icon: <ContainerOutlined />, value: c.bookingType },
    // The page has its one total in Price Summary; here only how it is priced.
    !page && typeApart() && !!c.priceType && !isPrice(look) && look !== 'price' && !boxed && { key: 'ptype', label: 'Price Type', icon: <TagOutlined />, value: c.priceType },
    page ? !!c.priceType && !isPrice(look) && { key: 'ptype', label: 'Price Type', icon: <TagOutlined />, value: c.priceType }
      : !isPrice(look) && !boxed && c.price != null && {
        key: 'price', label: 'Price', icon: <TagOutlined />, note: typeApart() ? undefined : c.priceType,
        value: <span className="cmx-price">{money(c.price)}<Hint /></span>,
      },
    // 'section': Basic Information leads with the period, see PageMix.
    !run && !when && m.period !== 'section' && !(look === 'price' && !page) && { key: 'period', label: 'Contract Period', icon: <CalendarOutlined />, note: now?.text,
      value: <>{period(c).split(' - ').map((d, i) => <Fragment key={d}>{i > 0 && ' - '}<span className="cmx-nb">{d}</span></Fragment>)}</>, now: now?.urgent },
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

export function ContractHead({ c, mix: m, bar, actions, page, remarks }: {
  c: ContractRecord; mix: HeadMix; bar?: ReactNode; actions: ReactNode; page?: boolean; remarks?: boolean
}) {
  const urgent = periodNow(c)?.urgent
  // Ending soon is said once: as a notice on top, or beside the period.
  const now = urgent && onTop(m.problems) ? null : periodNow(c)
  const price = priceLines(c)
  // A contract without a price cannot lead with it.
  const look = isPrice(m.headline) && !page && c.price == null ? 'number' : m.headline
  const run = m.period === 'progress' && !TELLS_PERIOD.includes(look) ? periodRun(c) : null
  const two = look === 'pair'
  // Two boxes: the price next to the period; the page has its total elsewhere, so there the customer.
  const boxed = two && !page && c.price != null


  const title = look === 'title'
  const noSub = useNoSub()
  const left = now && <span className={now.urgent ? 'dm-now first' : 'dm-sub'}>{now.text}</span>
  const share = periodShare(c)
  const status = <><ContractStatusTag status={c.status} /><HeadChips list={chipsOf(c, m, page)} /></>
  return (
    <Head
      bar={bar} actions={actions} status={!title && status}
      // A long title keeps the full line, so the number and status stand above it.
      kicker={title && <span className="cmx-kick">{c.contractNo}{status}</span>} title={title ? c.contractTitle : c.contractNo} sub={!title && !noSub && c.contractTitle}
    >
      {isModel(look) && <Model look={look} f={modelOf(c, left, page)} />}
      {two && <Pair list={[
        boxed ? { label: 'Price', icon: <TagOutlined />, main: <>{money(c.price)} <Hint /></>, sub: c.priceType } : { label: 'Customer Code', icon: <TeamOutlined />, main: c.customerCode },
        { label: 'Contract Period', icon: <CalendarOutlined />, main: period(c), sub: left },
      ]} />}
      {look === 'dates' && <DateLine from={['Start Date', fmtDate(c.contractPeriodStart)]} to={['End Date', c.contractPeriodEnd ? fmtDate(c.contractPeriodEnd) : 'No End Date']} text={now?.text} now={now?.urgent} {...share} />}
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
      {look !== 'slim' && run && !(look === 'price' && !page) && <div className="cmx-top run">
        <Run run={run} note={now} />
      </div>}
      {remarks && c.contractRemark && <p className="cmx-note"><span className="dm-sub">Contract Remarks</span> {c.contractRemark}</p>}
      {!onTop(m.problems) && <Voided c={c} line />}
    </Head>
  )
}

/* ── Lists ── */

/** Lines a list on the page starts with. */
export const PAGE_MAX = 10

interface Row { key: string; name: ReactNode; /** For its status and actions. */ trip?: Trip; meta: ReactNode[]; value?: ReactNode }
/** Name with its details, and one figure on the right. In a wide place the details line up in columns. */
function Rows({ list, max }: { list: Row[]; max?: number }) {
  const [all, setAll] = useState(false)
  const shown = all ? list : firstOf(list, max)
  const n = Math.max(...list.map((r) => r.meta.length))
  return (
    <div className="cmx-wrap">
      <ul className="cmx-rows" style={{ '--n': n } as React.CSSProperties} data-meta={n}>
        {shown.map((r) => <li key={r.key}>{r.trip ? <TripName t={r.trip}>{r.name}</TripName> : <b>{r.name}</b>}{r.meta.length > 0 && <span className="m">{r.meta.map((x, i) => <span key={i} className={i > 0 && i === r.meta.length - 1 && typeof x === 'string' && x.length > 16 ? 'own' : undefined}><Long rows={2}>{x}</Long></span>)}</span>}{r.value != null && <span className="v">{r.value}</span>}</li>)}
      </ul>
      <Rest n={list.length - shown.length} onClick={() => setAll(true)} />
    </div>
  )
}
const Rest = ({ n, onClick }: { n: number; onClick: () => void }) => (n > 0 ? <Button type="link" className="cmx-rest" onClick={onClick}>Show {n} more</Button> : null)

interface Col { label: string; num?: boolean; grow?: boolean; cells: ReactNode[] }
function Grid({ cols, keys, max }: { cols: Col[]; keys: string[]; max?: number }) {
  const [all, setAll] = useState(false)
  const paged = usePages(keys, max)
  const shown = paged ? paged[0] : all ? keys : firstOf(keys, max)
  const cls = (c: Col) => [c.num && 'num', c.grow && 'grow'].filter(Boolean).join(' ') || undefined
  return (
    <>
      <div className="cmx-scroll">
        <table className="dm-table">
          <thead><tr>{cols.map((c) => <th key={c.label} scope="col" className={cls(c)}>{c.label}</th>)}</tr></thead>
          <tbody>{shown.map((k) => <tr key={k}>{cols.map((c) => <td key={c.label} className={cls(c)}>{c.cells[keys.indexOf(k)] ?? '-'}</td>)}</tr>)}</tbody>
          <SubRow cols={cols.length} at={cols.findIndex((c) => c.label === F.price.label || c.label === 'Amount')} />
        </table>
      </div>
      {paged ? paged[1] : <Rest n={keys.length - shown.length} onClick={() => setAll(true)} />}
    </>
  )
}

const SameLook = createContext<SameAs>('line')
/** What every trip has in common, above or below the trips. */
function Same({ list, children }: { list: [string, string][]; children: ReactNode }) {
  const look = useContext(SameLook)
  const line = list.length > 0 && look !== 'hide' && <p className="cmx-same" data-look={look}><b>All trips</b><span>{list.map(([l, v]) => <span key={l}><span className="dm-sub">{l}</span> {l === F.days.label ? <ActiveDays text={v} /> : v}</span>)}</span></p>
  return look === 'below' ? <>{children}{line}</> : <>{line}{children}</>
}

/** "7 charges, $ 985.00": breaks between the parts, never inside one. */
export const Bits = ({ text }: { text: string }) => <span className="dm-sub cmx-bits">{text.split(', ').map((x, i, l) => <Fragment key={i}><span>{x}{i < l.length - 1 && ','}</span>{' '}</Fragment>)}</span>

/** Title extra of Trips: a count, by type when the types are mixed and not already the grouping. */
const tripsByType = (c: ContractRecord, look: string) => { const t = look === 'sum' || look === 'tsum' ? '' : tripCount(c.trips, !['type', 'kind', 'tkind', ...TYPE_TABS].includes(look)); return t && <Bits text={t} /> }
/** The small text at the right of a section title is a choice (user, 24 Dec 2026: "variant apakah mau ada semacam text
 *  kecil di pojok kanan atas"). Null: the user wants none, so no other text may take its place either. */
/** The total is what Price Summary has as Trips. Without prices only the number is left, if asked for. */
export const tripsExtra = (c: ContractRecord, look: string, note: string) => (note === 'none' ? null : note === 'total' ? c.trips.some((t) => t.tripPrice != null) && <Bits text={`Total: ${money(tripsTotal(c))}`} /> : note === 'all' ? <Bits text={[note === 'all' && tripCount(c.trips, false), c.trips.some((t) => t.tripPrice != null) && money(tripsTotal(c))].filter(Boolean).join(', ')} /> : note === 'count' ? <Bits text={tripCount(c.trips, false)} /> : tripsByType(c, look))
export const chargesExtra = (c: ContractRecord, note: string) => (note === 'none' ? null : <Bits text={`${note === 'total' ? 'Total: ' : ''}${chargesText(c.otherCharges, note !== 'count', note !== 'total')}`} />)

/** The days as chosen, any other field as its text. */
const cellOf = (f: { key: string; of: (t: Trip) => string | undefined }, t: Trip): ReactNode => (f.key === 'days' ? <ActiveDays text={f.of(t)} /> : f.of(t))

/** MOVE-2593: no Trip Price where the price is per day or a lump sum. */
const priced = (c: ContractRecord): ContractRecord => (/day|lump/i.test(c.priceType ?? '') ? { ...c, trips: c.trips.map((t) => ({ ...t, tripPrice: undefined })) } : c)

export const Trips = ({ days = 'text', same = 'line', ...rest }: { days?: DaysAs; same?: SameAs } & Parameters<typeof TripsBody>[0]) => { const all = useAllCols(); return <DaysLook.Provider value={days}><SameLook.Provider value={same}><WithSubtotal of="trips" table={(rest.look === 'table' || rest.look in TABLES) && !TYPE_TABS.includes(rest.look) && (rest.c.trips.length > 1 || all)}><TripsBody {...rest} c={priced(rest.c)} /></WithSubtotal></SameLook.Provider></DaysLook.Provider> }
function TripsBody({ c, look, page, max, tight }: { c: ContractRecord; look: string; page?: boolean; max?: number; /** Page: a box narrower than the page, for the tables. */ tight?: boolean }) {
  const every = useAllCols(), acts = useCanAct()
  // Grouped by type, each group has a limit of its own.
  max ??= page ? (look === 'type' && canGroup(c.trips) ? 5 : PAGE_MAX) : undefined
  const wanted = page ? [F.type, F.name, F.route, F.from, F.to, F.start, F.end, F.cap, F.days, F.price] : [F.type, F.name, F.start, F.cap, F.days]
  const { shared, own } = splitFields(c, wanted, useContext(SameLook) === 'each')
  const has = (k: string) => own.some((f) => f.key === k)
  const named = own.some((f) => f.key === 'name')
  // A description is optional: without one the linked route names the trip, as long as every trip has its own.
  const byRoute = !named && c.trips.length > 1 && c.trips.every((t) => t.linkedRoute) && new Set(c.trips.map((t) => t.linkedRoute)).size === c.trips.length
  // One trip is not a table: its values read better under their labels.
  if ((look === 'table' || look in TABLES) && page && !every && c.trips.length === 1) return <dl className={`dm-grid cmx-one${tight ? ' left' : ''}`}>{own.map((f) => <div key={f.key}><dt>{f.label}</dt><dd>{cellOf(f, c.trips[0])}</dd></div>)}{acts && <>{c.trips[0].tripStatus && <div><dt>Trip Status</dt><dd><TripStatusTag status={c.trips[0].tripStatus} /></dd></div>}<div><dt>Actions</dt><dd><TripActs t={c.trips[0]} /></dd></div></>}</dl>
  if (look === 'table' && !tight && !every) {
    const cols = own.filter((f) => page || f.key !== 'days' || !named)
    const last = !acts ? [] : [...(c.trips.some((t) => t.tripStatus) ? [{ label: 'Trip Status', cells: c.trips.map((t) => <TripStatusTag status={t.tripStatus} />) }] : []), { label: 'Actions', cells: c.trips.map((t) => <TripActs t={t} />) }]
    return <Same list={shared}><Grid keys={c.trips.map((t) => t.id)} max={max} cols={[...cols.map((f) => ({ label: f.label, num: 'num' in f && f.num, grow: f.key === 'name' || f.key === 'days', cells: c.trips.map((t) => cellOf(f, t)) })), ...last]} /></Same>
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
    return { key: t.id, name, trip: t, value, meta: [on('type') && t.tripType, on('route') && t.linkedRoute, dates, time, on('cap') && cap, on('days') && t.activeDays].filter(Boolean) as string[] }
  }
  const asTable = look in TABLES || look === 'table'
  if (look in VIEWS || asTable) {
    const items = c.trips.map((t, i): Item => {
      const v = (k: keyof typeof F) => (has(k) ? F[k].of(t) : undefined)
      const [a, b] = [v('from'), v('to')]
      // Below the name there is no column title that says which of the two it is.
      const dates = !tight || (has('from') && has('to')) ? [a, b].filter(Boolean).join(' - ') : a ? `Start Date ${a}` : b ? `End Date ${b}` : ''
      return { t, name: t.tripDescription || (byRoute && t.linkedRoute) || (has('type') ? t.tripType : `Trip ${i + 1}`), named: !!t.tripDescription || byRoute, type: v('type'), start: v('start'), end: v('end'), cap: v('cap'), days: look === 'days' ? undefined : v('days'), route: byRoute ? undefined : v('route'), dates, price: v('price') }
    })
    // Not above the list what the look itself names: the group, or the figures on top.
    const said: Record<string, string[]> = { time: ['Start Time'], rail: ['Start Time'], days: ['Active Days'], seats: ['Capacity'], sum: ['Start Time', 'Capacity'], tsum: ['Start Time', 'Capacity'], ttime: ['Start Time'], tkind: ['Trip Type'], kind: ['Trip Type', 'Start Time', 'Capacity'] }
    return <Same list={look === 'tall' || (every && asTable) ? [] : shared.filter(([l]) => !said[look]?.includes(l))}>{TYPE_TABS.includes(look) ? <TypeTabs look={look} list={items} page={page} tight={tight} /> : asTable ? <TripTable look={look} list={items} page={page} tight={tight} /> : <TripView look={look} list={items} page={page} />}</Same>
  }
  if (!grouped) return <Same list={shared}><Rows list={c.trips.map(row)} max={max} /></Same>
  return (
    <Same list={shared.filter(([l]) => l !== 'Trip Type')}>
      <div className="cmx-groups">
        {[...new Set(c.trips.map((t) => t.tripType))].map((type) => {
          const l = c.trips.filter((t) => t.tripType === type)
          return <div key={type}><h3>{type}<span className="dm-sub">{l.length}</span></h3><Rows list={l.map(row)} max={max} /></div>
        })}
      </div>
    </Same>
  )
}

/** "With total" has its own last row. */
export function Charges(p: Parameters<typeof ChargesBody>[0]) {
  const table = isChargeTable(p.look)
  return p.look === 'ttotal' ? <ChargesBody {...p} /> : <WithSubtotal of="charges" table={table}><ChargesBody {...p} /></WithSubtotal>
}
function ChargesBody({ c, look, page, max, tight }: { c: ContractRecord; look: string; page?: boolean; max?: number; /** Half the page or less: a table has fewer columns. */ tight?: boolean }) {
  const every = useAllCols()
  max ??= page ? PAGE_MAX : undefined
  const l = c.otherCharges
  if (inChargeLooks(look) || ((tight || every) && look === 'table')) return <ChargeLook list={l} look={look === 'table' && !every ? 'tlow' : look} page={page} tight={tight} />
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
/** The total first, then how it is made up, in one row of columns. */
export function BuildUp({ lines, total, type, bare }: Price & { type?: string; /** The total stands right above. */ bare?: boolean }) {
  return (
    <div className="cmx-build">
      {!bare && <div className="total"><span className="dm-sub">{total.label}</span><b>{total.value}</b>{type && <span className="dm-sub">{type}</span>}</div>}
      {lines.length > 0 && <dl style={{ '--n': lines.length } as React.CSSProperties}>{lines.map((l) => <div key={l.label}><dt>{l.label}</dt><dd>{l.value}</dd></div>)}</dl>}
    </div>
  )
}

export function HistoryRows({ c }: { c: ContractRecord }) {
  return <Rows max={5} list={priceEdits(c).map((e) => ({ key: e.id, name: `${e.editType}: ${e.editMade}${e.why ? ` ${e.why}` : ''}`, meta: [e.reason, `Added By ${e.addedBy}`], value: <span className="cmx-date">{fmtDate(e.effectiveDate)}</span> }))} />
}

