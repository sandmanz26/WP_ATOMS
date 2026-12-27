// Five other ways to group the vehicle's facts (user, 21 Dec 2026: "content
// structure ... kamu bisa menata ulang"). Production's tabs, Actions menu and
// index stay; the index follows the new groups. Values come from sectionsOf,
// and whatever a structure forgets lands in a last group, so nothing gets lost.

import { useState, type ReactNode } from 'react'
import { DownOutlined, UpOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { fmtDate, type Vehicle } from '../fleetData'
import { Blocks, Expiry, Facts, Frame, daysTo, sectionsOf, type Block, type Fact, type OptionProps, type Section } from './options'

/** A label as production has it, or [production's label, shorter one]. */
type Pick = string | [source: string, label: string]
interface Group { key: string; title: string; blocks: { title?: string; facts: Pick[] }[] }

/* ── Lists several structures share ── */

const SPECS: Pick[] = ['Vehicle Make', 'Vehicle Model', 'Manufacturing Year', 'Fuel Type', 'Unladen Weight', 'Maximum Laden Weight', 'Height', 'Battery Model']
const PRICE: Pick[] = ['Open Market Value', 'Quota Premium Price', 'Vehicle Tax']
const INSURANCE: Pick[] = ['Insurance Provider', 'Insurance Policy Number', 'Insurance Premium', 'Insurance Payment Plan']
const CARPARK: Pick[] = ['Carpark Operator', 'Carpark Number', 'Carpark Address']
const DEVICES: Pick[] = ['CCTV', 'GPS', 'On-board Unit Number', 'Electronic Display System', 'Speaker System', 'First Aid Kit']
const DIESEL: Pick[] = ['Diesel Tag Number', 'Diesel Tag Pin']
const CHECKS: Pick[] = ['Bus Check', 'Safety Belt Check']
const RECORDS: Pick[] = ['Deactivated', 'Reason for deactivation', 'Suspended', 'Reason for suspension', 'Rejected', 'Reason for rejection', 'Approved', 'Last Updated', 'Created']

const permitNames = (v: Vehicle) => (v.certificates?.permits ?? []).map((p) => p.type)
const expiries = (v: Vehicle): Pick[] => [
  ['Road Tax Expiry Date', 'Road Tax Expiry'], ['Insurance Policy Expiry Date', 'Insurance Expiry'], ['COE Expiry Date', 'COE Expiry'], ['VPC Expiry Date', 'VPC Expiry'],
  ['Fire Extinguisher Expiry Date', 'Fire Extinguisher Expiry'], ...permitNames(v),
]

/** Every fact of the vehicle by production's label. */
const factsOf = (v: Vehicle) => new Map<string, ReactNode>(sectionsOf(v).flatMap((s) => s.blocks.flatMap((b) => b.facts.map(([label, value]) => [label, value] as const))))

/** Fills the groups with the vehicle's values. Labels a vehicle doesn't have are left out. */
function regroup(vehicle: Vehicle, groups: Group[], shown: string[] = []): Section[] {
  const left = factsOf(vehicle)
  shown.forEach((label) => left.delete(label))
  const take = (p: Pick): Fact[] => {
    const [source, label] = typeof p === 'string' ? [p, p] : p
    if (!left.has(source)) return []
    const value = left.get(source)
    left.delete(source)
    return [[label, value, source]]
  }
  const out = groups
    .map((g): Section => ({ ...g, blocks: g.blocks.map((b): Block => ({ title: b.title, facts: b.facts.flatMap(take) })).filter((b) => b.facts.length) }))
    .filter((s) => s.blocks.length)
  if (left.size) out.push({ key: 'other', title: 'Other', blocks: [{ facts: [...left] }] })
  return out
}

const List = ({ sections }: { sections: Section[] }) => (
  <div className="fd-surface fd-list">
    {sections.map((s) => <section key={s.key} data-section={s.key}><h2>{s.title}</h2><Blocks section={s} /></section>)}
  </div>
)

/* ── F: the questions people open this page with ── */

export function ByQuestion(props: OptionProps) {
  const sections = regroup(props.vehicle, [
    {
      key: 'road', title: 'Can it go on the road?', blocks: [
        { facts: ['Vehicle Status', 'Approval Status', ...CHECKS] },
        { title: 'Valid until', facts: expiries(props.vehicle) },
      ],
    },
    { key: 'who', title: 'Who uses it, and where is it?', blocks: [{ facts: ['Driver', 'Fleet Owner', ...CARPARK, 'Remarks'] }] },
    { key: 'what', title: 'What vehicle is it?', blocks: [{ facts: ['Vehicle Type', 'Passenger Capacity', 'Chassis Number', 'Country of Registration', 'Registration Date', 'COE Number', 'VPC Number', ...SPECS] }] },
    { key: 'board', title: 'What is on board?', blocks: [{ facts: [...DEVICES, ...DIESEL] }] },
    { key: 'cost', title: 'What does it cost?', blocks: [{ facts: ['Purchase Date', ...PRICE, ...INSURANCE] }] },
    { key: 'changed', title: 'What has changed?', blocks: [{ facts: RECORDS }] },
  ])
  return <Frame {...props} sections={sections}>{(s) => <List sections={s} />}</Frame>
}

/* ── G: from purchase to the next renewal ── */

interface Renewal { item: string; number?: Pick; date?: string; expiry: string }
/** Everything that runs out, soonest first; items without a date go last. */
function renewals(v: Vehicle): Renewal[] {
  const c = v.certificates
  const list: Renewal[] = [
    { item: 'Road Tax', date: v.roadTaxExpiry, expiry: 'Road Tax Expiry Date' },
    { item: 'Fire Extinguisher', date: v.fireExtinguisherExpiry, expiry: 'Fire Extinguisher Expiry Date' },
    ...(v.financial ? [{ item: 'Insurance', number: 'Insurance Policy Number', date: v.financial.insuranceExpiry, expiry: 'Insurance Policy Expiry Date' }] : []),
    ...(c ? [
      { item: 'COE', number: 'COE Number', date: c.coeExpiry, expiry: 'COE Expiry Date' }, { item: 'VPC', number: 'VPC Number', date: c.vpcExpiry, expiry: 'VPC Expiry Date' },
      ...c.permits.map((p) => ({ item: p.type, date: p.expiry, expiry: p.type })),
    ] : []),
  ]
  return list.sort((a, b) => (a.date ?? '9').localeCompare(b.date ?? '9'))
}

export function ByTimeline(props: OptionProps) {
  const { vehicle: v } = props
  const next = renewals(v)
  const when: Record<string, ReactNode> = {
    bought: v.purchaseDate ? dayjs(v.purchaseDate).format('MMM YYYY') : '-', registered: v.registrationDate ? fmtDate(v.registrationDate) : '-',
    service: 'Today', renewals: next[0]?.date ? fmtDate(next[0].date) : '-', history: 'Record',
  }
  const sections = regroup(v, [
    { key: 'bought', title: 'Bought', blocks: [{ facts: ['Purchase Date', ...PRICE] }, { title: 'As built', facts: SPECS }] },
    { key: 'registered', title: 'Registered', blocks: [{ facts: ['Registration Date', 'Country of Registration', 'Chassis Number', 'Vehicle Type', 'Passenger Capacity', 'COE Number', 'VPC Number'] }] },
    {
      key: 'service', title: 'In service', blocks: [
        { facts: ['Vehicle Status', 'Approval Status', 'Driver', 'Fleet Owner', ...CARPARK, 'Remarks'] },
        { title: 'On board', facts: [...DEVICES, ...CHECKS, ...DIESEL] },
      ],
    },
    { key: 'renewals', title: 'Next renewals', blocks: [{ facts: next.map((r): Pick => [r.expiry, r.item]) }, { title: 'Insurance', facts: INSURANCE }] },
    { key: 'history', title: 'History', blocks: [{ facts: RECORDS }] },
  ])
  return (
    <Frame {...props} sections={sections}>
      {(list) => (
        <div className="fd-surface fd-time">
          {list.map((s) => <section key={s.key} data-section={s.key} className={s.key === 'service' ? 'today' : undefined}><div className="when">{when[s.key]}</div><div><h2>{s.title}</h2><Blocks section={s} /></div></section>)}
        </div>
      )}
    </Frame>
  )
}

/* ── H: each team finds its own block ── */

export function ByTeam(props: OptionProps) {
  const sections = regroup(props.vehicle, [
    { key: 'operations', title: 'Operations', blocks: [{ facts: ['Vehicle Status', 'Driver', 'Fleet Owner', 'Vehicle Type', 'Passenger Capacity', ...CARPARK, 'Remarks'] }] },
    {
      key: 'compliance', title: 'Compliance', blocks: [
        { facts: ['Approval Status', 'Country of Registration', 'Registration Date', 'Chassis Number', ['Road Tax Expiry Date', 'Road Tax Expiry'], 'COE Number', ['COE Expiry Date', 'COE Expiry'], 'VPC Number', ['VPC Expiry Date', 'VPC Expiry'], ...permitNames(props.vehicle)] },
      ],
    },
    {
      key: 'workshop', title: 'Workshop', blocks: [
        { facts: [...CHECKS, ['Fire Extinguisher Expiry Date', 'Fire Extinguisher Expiry'], ...DEVICES, ...DIESEL] },
        { title: 'Specifications', facts: SPECS },
      ],
    },
    { key: 'finance', title: 'Finance', blocks: [{ facts: ['Purchase Date', ...PRICE, ...INSURANCE, ['Insurance Policy Expiry Date', 'Insurance Expiry']] }] },
    { key: 'record', title: 'Record', blocks: [{ facts: RECORDS }] },
  ])
  // Two teams side by side, so everything is close to the top and the index has little to do.
  return (
    <Frame {...props} sections={sections} index="row">
      {(list) => <div className="fd-surface fd-teams">{list.map((s) => <section key={s.key} data-section={s.key}><h2>{s.title}</h2><Blocks section={s} /></section>)}</div>}
    </Frame>
  )
}

/* ── I: how often people need it ── */

function Fold({ section }: { section: Section }) {
  const [open, setOpen] = useState(false)
  const labels = section.blocks.flatMap((b) => b.facts.map(([label]) => label))
  return (
    <>
      <button type="button" className="fold" aria-expanded={open} onClick={() => setOpen(!open)}>
        <h2>{section.title}</h2>
        <span className="muted">{open ? '' : `${labels.slice(0, 4).join(', ')} and ${labels.length - 4} more`}</span>
        {open ? <UpOutlined /> : <DownOutlined />}
      </button>
      {open && <Blocks section={section} />}
    </>
  )
}

export function ByPriority(props: OptionProps) {
  const sections = regroup(props.vehicle, [
    { key: 'daily', title: 'Every day', blocks: [{ facts: ['Vehicle Status', 'Approval Status', 'Driver', 'Fleet Owner', 'Vehicle Type', 'Passenger Capacity', 'Carpark Number', 'Carpark Address', 'Remarks'] }] },
    {
      key: 'needed', title: 'When needed', blocks: [
        { title: 'Valid until', facts: expiries(props.vehicle) },
        { title: 'Checks and devices', facts: [...CHECKS, ...DEVICES, ...DIESEL, 'Carpark Operator'] },
      ],
    },
    {
      key: 'rarely', title: 'Rarely', blocks: [
        { title: 'Papers', facts: ['Chassis Number', 'Country of Registration', 'Registration Date', 'COE Number', 'VPC Number'] },
        { title: 'Specifications', facts: SPECS },
        { title: 'Cost', facts: ['Purchase Date', ...PRICE, ...INSURANCE] },
        { title: 'Record', facts: RECORDS },
      ],
    },
  ])
  return (
    <Frame {...props} sections={sections}>
      {(list) => (
        <div className="fd-surface fd-list">
          {list.map((s) => (
            <section key={s.key} data-section={s.key}>
              {s.key === 'rarely' ? <Fold section={s} /> : <><h2>{s.title}</h2>{s.key === 'daily' ? <div className="big"><Facts facts={s.blocks[0].facts} look="cells" /></div> : <Blocks section={s} />}</>}
            </section>
          ))}
        </div>
      )}
    </Frame>
  )
}

/* ── J: what runs out next ── */

const left = (iso: string) => {
  const n = daysTo(iso)
  return n < 0 ? `${-n} days ago` : n === 0 ? 'Today' : `In ${n} days`
}

export function RenewalsFirst(props: OptionProps) {
  const { vehicle: v } = props
  const rows = renewals(v)
  const values = factsOf(v)
  const shown = rows.flatMap((r) => [r.expiry, ...(r.number ? [r.number as string] : [])])
  const sections: Section[] = [
    { key: 'renewals', title: 'Renewals', blocks: [] },
    ...regroup(v, [
      { key: 'daily', title: 'Day to day', blocks: [{ facts: ['Vehicle Status', 'Approval Status', 'Driver', 'Fleet Owner', ...CARPARK, 'Remarks'] }] },
      { key: 'vehicle', title: 'Vehicle', blocks: [{ facts: ['Vehicle Type', 'Passenger Capacity', 'Chassis Number', 'Country of Registration', 'Registration Date', ...SPECS] }] },
      { key: 'equipment', title: 'Equipment', blocks: [{ facts: [...DEVICES, ...CHECKS, ...DIESEL] }] },
      { key: 'cost', title: 'Cost', blocks: [{ facts: ['Purchase Date', ...PRICE, ...INSURANCE] }] },
      { key: 'record', title: 'Record', blocks: [{ facts: RECORDS }] },
    ], shown),
  ]
  return (
    <Frame {...props} sections={sections}>
      {(list) => (
        <div className="fd-surface fd-list">
          {list.map((s) => (
            <section key={s.key} data-section={s.key}>
              <h2>{s.title}</h2>
              {s.key !== 'renewals' ? <Blocks section={s} /> : (
                <table className="fd-renew">
                  <thead><tr><th>Item</th><th>Number</th><th>Expiry Date</th><th>Time left</th></tr></thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.item}>
                        <td>{r.item}</td>
                        <td data-fact={r.number}>{(r.number && values.get(r.number as string)) || '-'}</td>
                        <td data-fact={r.expiry}><Expiry iso={r.date} /></td>
                        <td className="muted">{r.date ? left(r.date) : '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </section>
          ))}
        </div>
      )}
    </Frame>
  )
}
