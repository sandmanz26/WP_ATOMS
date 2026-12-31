// Five looks for the vehicle details page, switchable on the page itself.
// Third round (user, 21 Dec 2026: "flow tetap sama, fokus pada detail page
// saja"). Everything a user does is production's: the two tabs, the sections
// and their order, the index that scrolls, and every action inside the Actions
// menu. Only the presentation differs. Prototype: pick one, then delete the
// rest together with index.tsx.

import { useState, type CSSProperties, type ReactNode } from 'react'
import { Tag } from 'antd'
import dayjs from 'dayjs'
import { sampleNow } from '../../../sampleDay'
import { FileTextOutlined } from '@ant-design/icons'
import type { AppPage } from '@/App'
import { agoLabel, fmtDate, fmtDateTime, type StatusRecord, type Vehicle } from '../fleetData'
import { FleetStatusTag, Flag } from '../VehicleFields'
import VehicleActions from '../VehicleActions'
import { useSectionScroll } from '../sectionNav'
import { expiryTone, nextExpiry } from './insights'
import './redesign.css'

export interface OptionProps {
  vehicle: Vehicle
  onNavigate: (page: AppPage) => void
  onChanged: () => void
}

/* ── Content: production's sections and labels ── */

/** `source` is production's label, when a structure uses a shorter one. */
export type Fact = [label: string, value: ReactNode, source?: string]
/** `title` splits a long section into readable blocks; the section itself stays as in production. */
export interface Block { title?: string; facts: Fact[] }
export interface Section { key: string; title: string; blocks: Block[] }

export const daysTo = (iso: string) => dayjs(iso).startOf('day').diff(sampleNow().startOf('day'), 'day')
const money = (n: number) => `$${n.toLocaleString('en-SG', { minimumFractionDigits: 2 })}`
const amount = (n: number | undefined, unit: string) => (n === undefined ? undefined : `${n.toLocaleString('en-SG')} ${unit}`)

/** A valid date needs no tag; only one that is close or past stands out. */
export function Expiry({ iso }: { iso?: string }) {
  if (!iso) return <>-</>
  const tone = expiryTone(iso)
  return (
    <span style={{ display: 'inline-flex', flexWrap: 'wrap', gap: '2px 8px' }}>
      {fmtDate(iso)}
      {tone !== 'good' && (
        <Tag bordered={false} color={tone === 'bad' ? 'error' : 'warning'} style={{ margin: 0 }}>
          {tone === 'bad' ? 'Expired' : `${daysTo(iso)} days left`}
        </Tag>
      )}
    </span>
  )
}

const record = (r: StatusRecord) => <>{fmtDateTime(r.on)}<span className="muted small" style={{ display: 'block' }}>{r.by}, {agoLabel(r.on)}</span></>

export function sectionsOf(v: Vehicle): Section[] {
  const { certificates: c, specifications: s, financial: f } = v
  const list: (Section | false | undefined)[] = [
    {
      key: 'basic-information', title: 'Basic Information',
      blocks: [
        {
          title: 'Vehicle',
          facts: [
            ['Vehicle Status', <FleetStatusTag status={v.vehicleStatus} />],
            ['Approval Status', <FleetStatusTag status={v.approvalStatus} />],
            ['Vehicle Type', v.vehicleType],
            ['Passenger Capacity', v.passengerCapacity],
            ['Chassis Number', v.chassisNumber],
            ['Country of Registration', <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Flag country={v.country} />{v.country}</span>],
            ['Registration Date', v.registrationDate && fmtDate(v.registrationDate)],
            ['Purchase Date', v.purchaseDate && dayjs(v.purchaseDate).format('MMM YYYY')],
          ],
        },
        {
          title: 'Assignment and upkeep',
          facts: [
            ['Fleet Owner', v.owners.map((o) => o.name).join(', ')],
            ['Driver', v.driver?.name],
            ['Carpark Operator', v.carparkOperator],
            ['Carpark Number', v.carparkNumber],
            ['Carpark Address', v.carparkAddress],
            ['Road Tax Expiry Date', <Expiry iso={v.roadTaxExpiry} />],
            ['Bus Check', v.busCheck],
            ['Diesel Tag Number', v.dieselTagNumber],
            ['Diesel Tag Pin', v.dieselTagPin],
            ['Remarks', v.remarks],
          ],
        },
      ],
    },
    {
      key: 'in-vehicle-equipment', title: 'In-Vehicle Equipment',
      blocks: [{
        facts: [
          ['CCTV', <>{v.cctv}<span className="muted small" style={{ display: 'block' }}>ICCID {v.iccid ?? '-'}</span></>],
          ['GPS', v.gps],
          ['Safety Belt Check', v.safetyBeltCheck],
          ['Fire Extinguisher Expiry Date', <Expiry iso={v.fireExtinguisherExpiry} />],
          ['First Aid Kit', v.firstAidKit],
          ['On-board Unit Number', v.onBoardUnit],
          ['Electronic Display System', v.electronicDisplay],
          ['Speaker System', v.speakerSystem],
        ],
      }],
    },
    c && {
      key: 'certificates-permits', title: 'Certificates & Permits',
      blocks: [{
        facts: [
          ['COE Number', c.coeNumber],
          ['COE Expiry Date', <Expiry iso={c.coeExpiry} />],
          ['VPC Number', c.vpcNumber],
          ['VPC Expiry Date', <Expiry iso={c.vpcExpiry} />],
          ...c.permits.map((p): Fact => [p.type, <Expiry iso={p.expiry} />]),
        ],
      }],
    },
    s && {
      key: 'specifications', title: 'Specifications',
      blocks: [{
        facts: [
          ['Manufacturing Year', s.manufacturingYear], ['Vehicle Make', s.make], ['Vehicle Model', s.model], ['Fuel Type', s.fuelType],
          ['Unladen Weight', amount(s.unladenWeight, 'kg')], ['Maximum Laden Weight', amount(s.ladenWeight, 'kg')], ['Height', amount(s.height, 'm')], ['Battery Model', s.batteryModel],
        ],
      }],
    },
    f && {
      key: 'financial-data', title: 'Financial Data',
      blocks: [{
        facts: [
          ['Open Market Value', money(f.openMarketValue)], ['Quota Premium Price', money(f.quotaPremium)], ['Vehicle Tax', money(f.vehicleTax)],
          ['Insurance Provider', f.insuranceProvider], ['Insurance Policy Number', f.insurancePolicyNumber],
          ['Insurance Policy Expiry Date', <Expiry iso={f.insuranceExpiry} />], ['Insurance Premium', money(f.insurancePremium)], ['Insurance Payment Plan', f.paymentPlan],
        ],
      }],
    },
    {
      key: 'additional-information', title: 'Additional Information',
      blocks: [{
        facts: [
          ...(v.deactivated ? [['Deactivated', record(v.deactivated)], ['Reason for deactivation', v.deactivated.reason]] as Fact[] : []),
          ...(v.vehicleStatus === 'Suspended' && v.suspended ? [['Suspended', record(v.suspended)], ['Reason for suspension', v.suspended.reason]] as Fact[] : []),
          ...(v.approvalStatus === 'Rejected' && v.rejected ? [['Rejected', record(v.rejected)], ['Reason for rejection', v.rejected.reason]] as Fact[] : []),
          ...(v.approvalStatus === 'Approved' && v.approved ? [['Approved', record(v.approved)]] as Fact[] : []),
          ['Last Updated', record(v.lastUpdated)],
          ['Created', record(v.created)],
        ],
      }],
    },
  ]
  return list.filter((x): x is Section => !!x)
}

/** For looks whose summary or rail already shows these. */
const SHOWN_ABOVE = ['Vehicle Status', 'Approval Status', 'Driver', 'Fleet Owner']
const withoutSummary = (sections: Section[]) =>
  sections.map((s) => ({ ...s, blocks: s.blocks.map((b) => ({ ...b, facts: b.facts.filter(([label]) => !SHOWN_ABOVE.includes(label)) })) }))

/* ── Shared pieces ── */

export function Facts({ facts, look, cols = 2 }: { facts: Fact[]; look: 'rows' | 'cells'; cols?: number }) {
  return (
    <dl className={look === 'rows' ? 'fd-rows' : 'fd-cells'} style={{ '--cols': cols } as CSSProperties}>
      {facts.map(([label, value, source]) => <div key={source ?? label} data-fact={source ?? label}><dt>{label}</dt><dd>{value ?? '-'}</dd></div>)}
    </dl>
  )
}

export const Blocks = ({ section, look = 'rows' }: { section: Section; look?: 'rows' | 'cells' }) => (
  <div className="fd-groups">
    {section.blocks.map((b, i) => <div key={i}>{b.title && <h3>{b.title}</h3>}<Facts facts={b.facts} look={look} /></div>)}
  </div>
)

const TABS = ['Vehicle Information', 'Images & Documents'] as const

/** A preview where the browser can draw one, otherwise a file icon (uploaded PDFs). */
function FileTile({ url, type, name }: { url: string; type: string; name: string }) {
  const [drawable, setDrawable] = useState(true)
  return (
    <a href={url} target="_blank" rel="noreferrer">
      {drawable ? <img src={url} alt="" onError={() => setDrawable(false)} /> : <span className="fd-noimage"><FileTextOutlined /></span>}
      <span style={{ display: 'block' }}>{type}</span>
      <span className="muted small">{name}</span>
    </a>
  )
}

function Files({ vehicle }: { vehicle: Vehicle }) {
  const files = [...(vehicle.images ?? []).map((f) => ({ ...f, type: 'Vehicle Image' })), ...(vehicle.documents ?? [])]
  return (
    <div className="fd-scroll">
      <div className="fd-surface">
        <h2>Images and Documents</h2>
        <div className="fd-files">
          {files.map((f, i) => (
            <FileTile key={i} {...f} />
          ))}
        </div>
        {files.length === 0 && <p className="muted">No images or documents uploaded yet.</p>}
      </div>
    </div>
  )
}

/** Production's page frame. Each look only decides how the sections are drawn and where the index sits. */
export function Frame({ vehicle, onNavigate, onChanged, summary, rail, index = 'side', sections = sectionsOf(vehicle), children }: OptionProps & {
  /** Another grouping of the same facts; the index follows it. */
  sections?: Section[]
  summary?: ReactNode
  /** Drawn above the index, which then moves into the rail. */
  rail?: ReactNode
  index?: 'side' | 'row' | 'none'
  children: (sections: Section[]) => ReactNode
}) {
  const [tab, setTab] = useState<(typeof TABS)[number]>('Vehicle Information')
  const { scroller, active, follow, jumpTo, release } = useSectionScroll(sections[0].key, 20)
  const info = tab === 'Vehicle Information'
  const nav = (
    <nav className="fd-index" data-row={index === 'row'} aria-label="Sections">
      {sections.map((s) => (
        <button key={s.key} type="button" className="entry" aria-current={active === s.key} onClick={() => jumpTo(s.key)}>{s.title}</button>
      ))}
    </nav>
  )
  return (
    <div className="fd">
      <div className="fd-top">
        <h1>{vehicle.licensePlate}</h1>
        <VehicleActions vehicle={vehicle} onNavigate={onNavigate} onChanged={onChanged} />
      </div>
      {summary}
      <div className="fd-bar">
        <div className="fd-tabs" role="tablist">
          {TABS.map((t) => <button key={t} type="button" role="tab" className="tab" aria-selected={tab === t} onClick={() => setTab(t)}>{t}</button>)}
        </div>
      </div>
      {info && index === 'row' && nav}
      <div className="fd-body">
        {rail && <aside className="fd-surface fd-rail">{rail}{info && nav}</aside>}
        {info ? (
          <>
            {!rail && index === 'side' && nav}
            <div className="fd-scroll" ref={scroller} onScroll={follow} onWheel={release} onTouchMove={release} onKeyDown={release}>{children(sections)}</div>
          </>
        ) : <Files vehicle={vehicle} />}
      </div>
    </div>
  )
}

/* ── The five looks ── */

export const Clean = (props: OptionProps) => (
  <Frame {...props}>
    {(sections) => (
      <div className="fd-surface fd-list">
        {sections.map((s) => <section key={s.key} data-section={s.key}><h2>{s.title}</h2><Blocks section={s} /></section>)}
      </div>
    )}
  </Frame>
)

export const Cards = (props: OptionProps) => (
  <Frame {...props}>
    {(sections) => (
      <div className="fd-cards">
        {sections.map((s) => <section key={s.key} data-section={s.key} className="fd-surface"><h2>{s.title}</h2><Blocks section={s} look="cells" /></section>)}
      </div>
    )}
  </Frame>
)

export function Summary(props: OptionProps) {
  const { vehicle } = props
  const next = nextExpiry(vehicle)
  const tone = next && expiryTone(next.date)
  const cell = (label: string, value: ReactNode, note?: ReactNode) => (
    <div><div className="muted small">{label}</div><div className="value">{value}</div>{note && <div className="small">{note}</div>}</div>
  )
  return (
    <Frame
      {...props}
      index="row"
      summary={
        <div className="fd-surface fd-summary">
          {cell('Vehicle Status', <FleetStatusTag status={vehicle.vehicleStatus} />)}
          {cell('Approval Status', <FleetStatusTag status={vehicle.approvalStatus} />)}
          {next && cell('Next to expire', next.label, (
            <span className={tone === 'bad' ? 'bad-text' : tone === 'warn' ? 'warn-text' : 'muted'}>
              {tone === 'bad' ? `Expired ${fmtDate(next.date)}` : `${fmtDate(next.date)}, ${daysTo(next.date)} days left`}
            </span>
          ))}
          {cell('Driver', vehicle.driver?.name ?? '-', <span className="muted">{vehicle.driver?.phone}</span>)}
          {cell('Fleet Owner', vehicle.owners.map((o) => o.name).join(', '), <span className="muted">{vehicle.owners[0].phone}</span>)}
        </div>
      }
    >
      {(sections) => (
        <div className="fd-surface fd-list fd-split">
          {withoutSummary(sections).map((s) => <section key={s.key} data-section={s.key}><h2>{s.title}</h2><Blocks section={s} /></section>)}
        </div>
      )}
    </Frame>
  )
}

export function Profile(props: OptionProps) {
  const { vehicle } = props
  const person = (label: string, name?: string, phone?: string) => (
    <div><div className="muted small">{label}</div><div>{name ?? '-'}</div>{phone && <div className="muted small">{phone}</div>}</div>
  )
  return (
    <Frame
      {...props}
      rail={
        <>
          <img src={vehicle.images?.[0]?.url} alt={vehicle.licensePlate} />
          <div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}><FleetStatusTag status={vehicle.vehicleStatus} /><FleetStatusTag status={vehicle.approvalStatus} /></div>
            {person('Driver', vehicle.driver?.name, vehicle.driver?.phone)}
            {person('Fleet Owner', vehicle.owners.map((o) => o.name).join(', '), vehicle.owners[0].phone)}
          </div>
        </>
      }
    >
      {(sections) => (
        <div className="fd-cards">
          {withoutSummary(sections).map((s) => <section key={s.key} data-section={s.key} className="fd-surface"><h2>{s.title}</h2><Blocks section={s} /></section>)}
        </div>
      )}
    </Frame>
  )
}

/** Everything is on screen at once, so there is nothing for the index to scroll to. */
export const OneSheet = (props: OptionProps) => (
  <Frame {...props} index="none">
    {(sections) => (
      <div className="fd-surface fd-sheet">
        {sections.map((s) => <section key={s.key} data-section={s.key}><h2 style={{ marginBottom: 8 }}>{s.title}</h2><Blocks section={s} /></section>)}
      </div>
    )}
  </Frame>
)
