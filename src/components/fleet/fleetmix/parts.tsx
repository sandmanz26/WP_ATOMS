// The header of a vehicle and what Basic Information holds, shared by the drawer and the details page. Facts: ./view.
import { THEME } from '../../detailmix/theme'
import { useState, type ReactNode } from 'react'
import dayjs from 'dayjs'
import { Tag } from 'antd'
import {
  AuditOutlined, CalendarOutlined, CarOutlined, ClockCircleOutlined, DollarOutlined, ExclamationCircleOutlined, FileTextOutlined, FolderOpenOutlined, GlobalOutlined, IdcardOutlined, InfoCircleOutlined,
  PictureOutlined, SafetyCertificateOutlined, TeamOutlined, ToolOutlined, UserOutlined, VideoCameraOutlined,
} from '@ant-design/icons'
import { Act, filled, Model, Pair, isModel, takeUnder, useCap, type Fact, type FieldItem, type HeadFacts, type Issue, type Side } from '../../detailmix/blocks'
import { Cut } from '../../detailmix/Cut'
import { agoLabel, fmtDate, isExpired, isExpiring, type Vehicle } from '../fleetData'
import { Flag, FleetStatusTag } from '../VehicleFields'
import { HEAD_DATA } from './headstore'
import type { Shared } from './mix'
import { Reasons } from './reason'
import { causes, count, expired, gaps, has, inUse, isOwn, leftOf, nextOut, pendingChecks, soon } from './view'

export const ICON: Record<string, ReactNode> = {
  invalid: <ExclamationCircleOutlined />, pending: <ClockCircleOutlined />,
  basic: <CarOutlined />, people: <TeamOutlined />, state: <AuditOutlined />, notes: <FileTextOutlined />, papers: <SafetyCertificateOutlined />, equip: <VideoCameraOutlined />,
  specs: <ToolOutlined />, finance: <DollarOutlined />, files: <FolderOpenOutlined />, photo: <PictureOutlined />, record: <InfoCircleOutlined />,
}

/* ── Pieces ── */

/** An expiry date with the tag it has today (MOVE-790). `tag` is the part "Valid and Expired". */
export function Expiry({ iso, tag, off }: { iso?: string; tag: string; /** Deactivated: nothing is due any more. */ off?: boolean }) {
  if (!iso) return <>-</>
  const over = isExpired(iso); const due = !over && !off && isExpiring(iso)
  const chip = tag === 'all' || tag === 'days' || (tag === 'due' && over)
  const left = tag === 'days' || (tag === 'due' && due)
  return (
    <span className="fx-exp">
      <span className="fx-nb">{fmtDate(iso)}</span>
      {chip && <Tag color={over ? 'error' : 'success'}>{over ? 'Expired' : 'Valid'}</Tag>}
      {left && <small className={due || (over && !off) ? 'now' : undefined}>{chip && over ? leftOf(iso).replace('Expired ', '') : leftOf(iso)}</small>}
    </span>
  )
}

const letters = (name: string) => name.split(/\s+/).filter((w) => /^[a-z]/i.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
export const Face = ({ name }: { name: string }) => <i className="fx-face" aria-hidden>{letters(name)}</i>
export const Name = ({ name, cut }: { name: string; cut: boolean }) => (cut ? <Cut name={name} /> : <>{name}</>)
/** A name, and the phone number when it is asked for. */
export function Person({ name, phone, m }: { name: string; phone?: string; m: Pick<Shared, 'phone' | 'names'> }) {
  const number = m.phone !== 'hide' && phone && <small className="fx-nb">{phone}</small>
  return <span className={`fx-person ${m.phone}`}><Name name={name} cut={m.names === 'cut'} />{number}</span>
}
export function Owners({ v, m }: { v: Vehicle; m: Pick<Shared, 'owners' | 'phone' | 'names'> }) {
  const [some, more] = useCap(v.owners, m.owners === 'short' ? 2 : 6, 'owners')
  if (v.owners.length === 1) return <Person {...v.owners[0]} m={m} />
  if (m.owners === 'text') return <>{v.owners.map((o) => (m.phone !== 'hide' && o.phone ? `${o.name} (${o.phone})` : o.name)).join(', ')}</>
  if (m.owners === 'tags') return <><span className="fx-tags">{some.map((o) => <Tag key={o.name} title={o.name}>{o.name}{m.phone !== 'hide' && o.phone && ` ${o.phone}`}</Tag>)}</span>{more}</>
  return <><ul className={`fx-owners ${m.owners}`}>{some.map((o) => <li key={o.name}>{m.owners === 'people' && <Face name={o.name} />}<Person {...o} m={m} /></li>)}</ul>{more}</>
}
function Pin({ pin, look }: { pin: string; look: string }) {
  const [open, setOpen] = useState(false)
  return look === 'show' || open ? <>{pin}</> : <Act onClick={() => setOpen(true)}>Show pin</Act>
}

/* ── Header ── */

/** What a headline says itself. One that has nothing to say for this vehicle is not drawn. */
export function toldBy(v: Vehicle, headline: string): string[] {
  // Only the subtitle would say it, and that is hidden.
  if ((headline === 'kind' || headline === 'who') && THEME.get().on && THEME.get().mix.subAt === 'hide') return []
  if (headline === 'kind') return ['type', 'capacity']
  if (headline === 'who') return v.driver ? ['driver'] : []
  if (headline === 'pair' || headline === 'banner') return ['owner', ...(v.driver ? ['driver'] : [])]
  if ((headline === 'track' || headline === 'tiles') && v.registrationDate && nextOut(v)) return ['registered', 'expiry']
  return []
}
const firstOwner = (v: Vehicle) => (v.owners.length > 1 ? `${v.owners[0].name} and ${v.owners.length - 1} more` : v.owners[0]?.name)
function factsOf(v: Vehicle, headline: string, cut: boolean): Fact[] {
  const next = nextOut(v); const told = toldBy(v, headline)
  const due = !!next && inUse(v) && isExpiring(next.date)
  // A date that has passed is not next: the label says it, the note only how long ago.
  const left = next ? leftOf(next.date!).replace('Expired ', '') : ''
  const past = !!next && left !== leftOf(next.date!)
  const name = (n: string) => <Name name={n} cut={cut} />
  const list: (Fact | false | undefined)[] = [
    v.driver && { key: 'driver', label: 'Driver', icon: <UserOutlined />, value: name(v.driver.name) },
    { key: 'capacity', label: 'Passenger Capacity', icon: <TeamOutlined />, value: v.passengerCapacity },
    next && { key: 'expiry', label: past ? 'Expired' : 'Next to Expire', icon: <CalendarOutlined />, value: <span className="fx-nb">{fmtDate(next.date!)}</span>, note: `${next.name}, ${left}`, brief: `${next.name.replace(/^.*\((\w+)\)$/, '$1')}, ${left}`, now: due },
    v.owners.length > 0 && { key: 'owner', label: 'Fleet Owner', icon: <IdcardOutlined />, value: name(firstOwner(v)) },
    has(v.vehicleType) && { key: 'type', label: 'Vehicle Type', icon: <CarOutlined />, value: name(v.vehicleType!) },
    has(v.registrationDate) && { key: 'registered', label: 'Registration Date', icon: <CalendarOutlined />, value: fmtDate(v.registrationDate!), note: agoLabel(v.registrationDate!) },
    has(v.chassisNumber) && { key: 'chassis', label: 'Chassis Number', icon: <FileTextOutlined />, value: v.chassisNumber },
    has(v.country) && { key: 'country', label: 'Country of Registration', icon: <GlobalOutlined />, value: v.country },
  ]
  return list.filter((f): f is Fact => !!f && !told.includes(f.key))
}
export const UNDER_KEYS = Object.keys(HEAD_DATA.data) as (keyof typeof HEAD_DATA.data)[]
/** The row below the header: the items the user chose, the automatic ones filled up in the usual order. */
export function topOf(v: Vehicle, m: Pick<Shared, 'people' | 'names'> & { headline: string }, peopleOn: boolean) {
  const list = factsOf(v, m.headline, m.names === 'cut')
  const there = (k: string) => list.some((f) => f.key === k)
  const { n, slots } = HEAD_DATA.get()
  const wanted: string[] = slots.slice(0, n)
  // With a section of their own, owner and driver stand there.
  const free = ['driver', 'capacity', 'expiry', 'owner', 'type', 'registered'].filter((k) => there(k) && !wanted.includes(k) && !(m.people !== 'in' && peopleOn && (k === 'driver' || k === 'owner')))
  return takeUnder(list, wanted.map((k) => k || free.shift() || '').filter(there), n)
}
export function Headline({ v, look, cut, phone }: { v: Vehicle; look: string; cut: boolean; phone: boolean }) {
  const next = nextOut(v)
  if (look === 'pair' || look === 'banner') {
    const sides: Side[] = [
      { label: 'Fleet Owner', icon: <IdcardOutlined />, main: <Name name={firstOwner(v) ?? '-'} cut={cut} />, sub: phone && v.owners.length === 1 ? v.owners[0].phone : undefined },
      { label: 'Driver', icon: <UserOutlined />, main: v.driver ? <Name name={v.driver.name} cut={cut} /> : 'No driver', sub: phone ? v.driver?.phone : undefined },
    ]
    return look === 'pair' ? <Pair list={sides} /> : <Model look={look} f={{ sides } as HeadFacts} />
  }
  if (!v.registrationDate || !next) return null
  const left = <span className="dm-sub">{leftOf(next.date!)}</span>
  if (look === 'track') return (
    <div className="dm-track">
      <span><b>{fmtDate(v.registrationDate)}</b><span className="dm-sub">Registration Date</span></span>
      <span className="way">{left}<i aria-hidden /></span>
      <span><b>{fmtDate(next.date!)}</b><span className="dm-sub">{next.label}</span></span>
    </div>
  )
  return isModel(look) ? <Model look={look} f={{ sides: [], days: ['Registration Date', dayjs(v.registrationDate), next.label, dayjs(next.date)], daysNote: left }} /> : null
}
/** The line under the title, and why the vehicle cannot be used. */
export function subOf(v: Vehicle, m: Pick<Shared, 'why' | 'whyLook' | 'whyLong'> & { headline: string }, noSub?: boolean): ReactNode {
  const main = noSub ? '' : m.headline === 'kind' ? [has(v.vehicleType) && v.vehicleType, `${v.passengerCapacity} passengers`].filter(Boolean).join(', ') : m.headline === 'who' ? (v.driver ? `Driver: ${v.driver.name}` : 'No driver') : ''
  const why = m.why === 'sub' ? causes(v) : []
  if (!main && !why.length) return undefined
  return <>{main && <span className="fx-line">{main}</span>}{why.length > 0 && <Reasons list={why} look={m.whyLook} long={m.whyLong} />}</>
}
export const Chips = ({ v, look }: { v: Vehicle; look: string }) => (look === 'fields' ? null : <><span title="Vehicle Status"><FleetStatusTag status={v.vehicleStatus} /></span>{look !== 'one' && <>{' '}<span title="Approval Status"><FleetStatusTag status={v.approvalStatus} /></span></>}</>)

/* ── Alerts ── */

export function issuesOf(v: Vehicle, m: Pick<Shared, 'why'>, onEdit?: () => void): Issue[] {
  if (!inUse(v)) return m.why === 'in' ? causeOf(v) : []
  const edit = onEdit && { label: 'Edit', onClick: onEdit }
  const [over, due, checks, open] = [expired(v), soon(v), pendingChecks(v), gaps(v)]
  return [
    ...(m.why === 'in' ? causeOf(v) : []),
    ...(over.length ? [{ key: 'expired', tone: 'error' as const, label: 'Expired', text: over.map((p) => `${p.name}, ${fmtDate(p.date!)}`).join('; '), action: edit }] : []),
    ...(due.length ? [{ key: 'soon', tone: 'warning' as const, label: 'Expires within 30 days', text: due.map((p) => `${p.name}, ${leftOf(p.date!)}`).join('; ') }] : []),
    ...(v.driver ? [] : [{ key: 'driver', tone: 'info' as const, label: 'No driver' }]),
    ...(checks.length ? [{ key: 'checks', tone: 'info' as const, label: 'Pending checks', text: checks.join(', ') }] : []),
    ...(open.length ? [{ key: 'gaps', tone: 'info' as const, label: 'Not filled in', text: open.join(', '), action: edit }] : []),
  ]
}
const causeOf = (v: Vehicle): Issue[] => causes(v).map((t) => ({ key: 'cause', tone: t.key === 'suspended' ? 'warning' : 'error', label: t.name, text: t.at.reason }))

/* ── Basic Information ── */

export interface Basic { key: string; group: string; item: FieldItem; /** One of the fields looked up first. */ main?: boolean; /** Also in the short list of the drawer. */ brief?: boolean }
/** Every field of Basic Information with UAT's label and order. `told`: said by the header already. `off`: hidden by hand. */
export function basicOf(v: Vehicle, m: Shared, told: string[], off: string[]): Basic[] {
  const text = (s?: string) => s && <Name name={s} cut={m.names === 'cut'} />
  const status = m.status === 'fields' || m.status === 'both'
  const apart = m.people !== 'in'
  const show = (l: string) => !off.includes(l)
  const park = [['Assigned Carpark Operator', v.carparkOperator], ['Assigned Carpark Number', v.carparkNumber], ['Assigned Carpark Address', v.carparkAddress]] as const
  const seen = park.filter(([l]) => show(l))
  const pin = has(v.dieselTagPin) && <Pin pin={v.dieselTagPin!} look={m.pin} />
  const joinTag = m.joined === 'one' && show('Diesel Tag Number') && show('Diesel Tag Pin')
  const all: (Basic | false)[] = [
    status && { key: 'status', group: 'Vehicle', main: true, item: ['Vehicle Status', <FleetStatusTag key="s" status={v.vehicleStatus} />] },
    (status || m.status === 'one') && { key: 'approval', group: 'Vehicle', main: true, item: ['Approval Status', <FleetStatusTag key="a" status={v.approvalStatus} />] },
    !apart && { key: 'owner', group: 'Owner and driver', main: true, item: ['Fleet Owner', v.owners.length > 0 && <Owners v={v} m={m} />, v.owners.length > 2] },
    { key: 'chassis', group: 'Vehicle', main: true, item: ['Chassis Number', v.chassisNumber] },
    { key: 'type', group: 'Vehicle', main: true, item: ['Vehicle Type', v.vehicleType] },
    ...(joinTag
      ? [{ key: 'tag', group: 'Carpark and diesel tag', item: ['Diesel Tag', has(v.dieselTagNumber) && <>{v.dieselTagNumber}{pin && <small>Pin: {pin}</small>}</>] as FieldItem }]
      : [{ key: 'tag', group: 'Carpark and diesel tag', item: ['Diesel Tag Number', v.dieselTagNumber] as FieldItem }, { key: 'pin', group: 'Carpark and diesel tag', item: ['Diesel Tag Pin', pin] as FieldItem }]),
    !apart && { key: 'driver', group: 'Owner and driver', main: true, item: ['Driver', v.driver && <Person {...v.driver} m={m} />] },
    { key: 'capacity', group: 'Vehicle', main: true, item: ['Passenger Capacity', v.passengerCapacity] },
    { key: 'check', group: 'Vehicle', brief: true, item: ['Bus Check', v.busCheck] },
    { key: 'registered', group: 'Registration', item: ['Registration Date', v.registrationDate && <>{fmtDate(v.registrationDate)}{m.ages === 'show' && <small>{agoLabel(v.registrationDate)}</small>}</>] },
    { key: 'bought', group: 'Registration', item: ['Purchase Date', v.purchaseDate && dayjs(v.purchaseDate).format('MMM YYYY')] },
    m.dateAt === 'in' && { key: 'tax', group: 'Registration', main: true, item: ['Road Tax Expiry Date', v.roadTaxExpiry && <Expiry iso={v.roadTaxExpiry} tag={m.tag} off={!inUse(v)} />] },
    ...(m.joined === 'one' && seen.length > 1
      ? [{ key: 'park', group: 'Carpark and diesel tag', item: ['Assigned Carpark', seen.some(([, x]) => has(x)) && <>{seen.slice(0, 2).map(([, x]) => x).filter(has).join(', ')}{seen[2] && has(seen[2][1]) && <small>{seen[2][1]}</small>}</>] as FieldItem }]
      : park.map(([l, x], n) => ({ key: `park${n}`, group: 'Carpark and diesel tag', item: [l, n === 1 ? x : text(x)] as FieldItem }))),
    { key: 'country', group: 'Registration', item: ['Country of Registration', v.country && <span key="c" className="fx-flag">{m.flag === 'show' && <Flag country={v.country} />}{v.country}</span>] },
    m.apart === 'in' && { key: 'notes', group: 'Remarks', main: true, item: ['Remarks', v.remarks, true] },
  ]
  return all.filter((b): b is Basic => !!b && !told.includes(b.key) && show(b.item[0] as string))
}
/** What the short list of the drawer leaves for the page, by its groups. */
export const restOf = (v: Vehicle, m: Shared, told: string[], off: string[]) => [...new Set(basicOf(v, m, told, off).filter((b) => !b.main && !b.brief && filled([b.item]).length).map((b) => b.group))]
/** Names of what the sections of an own vehicle hold, for the last line of the drawer. */
export const filesText = (v: Vehicle) => { const n = (v.documents?.length ?? 0) + (v.images?.length ?? 0); return n ? `Images & Documents (${count(n, 'file')})` : '' }
export { isOwn }
