// K Product — the vehicle details page as the product team's wireframe lays it
// out (22 Dec 2026): plate with its status, Actions and Edit on the right, four
// summary cards, then a wide left column (Basic Information, Certs & Permits,
// Financial Data, Images & Documents) beside a narrow right one (In-vehicle
// Equipment, Specifications, Additional Information). Labels are production's;
// `data-fact` carries production's label wherever a fact is split or merged.

import { useState, type ReactNode } from 'react'
import { Button, Tooltip } from 'antd'
import { CheckCircleFilled, ClockCircleOutlined, FileTextOutlined, MinusCircleOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { agoLabel, canEdit, fmtDate, fmtDateTime, type StatusRecord, type Vehicle } from '../fleetData'
import { FleetStatusTag, Flag } from '../VehicleFields'
import VehicleActions from '../VehicleActions'
import { expiryTone, nextExpiry } from './insights'
import { daysTo, Expiry, type OptionProps } from './options'
import './product.css'

const money = (n?: number) => (n === undefined ? undefined : `$${n.toLocaleString('en-SG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`)
const unit = (n: number | undefined, u: string) => (n === undefined ? undefined : `${n} ${u}`)
const owners = (v: Vehicle) => v.owners.map((o) => o.name).join(', ')

/** One label/value pair; `fact` is production's label when it differs from the one shown. */
function F({ label, fact, children }: { label: string; fact?: string; children: ReactNode }) {
  return (
    <div className="kp-f" data-fact={fact ?? label}>
      <dt>{label}</dt>
      <dd>{children ?? '-'}</dd>
    </div>
  )
}

function Card({ title, children, id }: { title: string; children: ReactNode; id: string }) {
  return (
    <section className="kp-card" data-section={id} aria-labelledby={`kp-${id}`}>
      <h2 id={`kp-${id}`}>{title}</h2>
      {children}
    </section>
  )
}

/* ── Summary cards ── */

function Summary({ vehicle: v }: { vehicle: Vehicle }) {
  const next = nextExpiry(v)
  const tone = next && expiryTone(next.date)
  const approvalNote: ReactNode =
    v.approvalStatus === 'Approved' && v.approved ? `By ${v.approved.by}, ${fmtDate(v.approved.on)}`
      : v.approvalStatus === 'Rejected' && v.rejected ? <span title={v.rejected.reason}>{v.rejected.reason}</span>
        : v.approvalStatus === 'Pending Approval' ? 'Waiting for an approver'
          : 'Details still missing'
  const cell = (label: string, value: ReactNode, note?: ReactNode) => (
    <div className="kp-stat">
      <div className="kp-stat-label">{label}</div>
      <div className="kp-stat-value">{value}</div>
      <div className="kp-stat-note">{note}</div>
    </div>
  )
  return (
    <div className="kp-stats">
      {cell('Approval Status', <span data-fact="Approval Status"><FleetStatusTag status={v.approvalStatus} /></span>, approvalNote)}
      {cell('Driver', <span data-fact="Driver">{v.driver?.name ?? 'Unassigned'}</span>, v.driver?.phone ?? 'No driver assigned')}
      {cell('Fleet Owner', <span data-fact="Fleet Owner">{owners(v)}</span>, v.owners.map((o) => o.phone).filter(Boolean).join(', '))}
      {cell('Next to Expire', next ? next.label : '-', next && (
        <span className={tone === 'bad' ? 'kp-bad' : tone === 'warn' ? 'kp-warn' : undefined}>
          {tone === 'bad' ? `Expired ${fmtDate(next.date)}` : `${fmtDate(next.date)}, ${daysTo(next.date)} days left`}
        </span>
      ))}
    </div>
  )
}

/* ── Left column ── */

function BasicInformation({ vehicle: v }: { vehicle: Vehicle }) {
  return (
    <Card title="Basic Information" id="basic-information">
      <dl className="kp-grid">
        <F label="Chassis Number">{v.chassisNumber}</F>
        <F label="Vehicle Type">{v.vehicleType}</F>
        <F label="Registration Date">{v.registrationDate && <>{fmtDate(v.registrationDate)}<span className="kp-sub">{agoLabel(v.registrationDate)}</span></>}</F>
        <F label="Purchase Date">{v.purchaseDate && dayjs(v.purchaseDate).format('MMM YYYY')}</F>
        <F label="Country of Registration"><span className="kp-inline"><Flag country={v.country} />{v.country}</span></F>
        <F label="Diesel Tag Number">{v.dieselTagNumber}</F>
        <F label="Diesel Tag Pin">{v.dieselTagPin}</F>
        <F label="Bus Check">{v.busCheck}</F>
        <F label="Passenger Capacity">{v.passengerCapacity}</F>
        <F label="Assigned Carpark Operator">{v.carparkOperator}</F>
        <F label="Assigned Carpark Number">{v.carparkNumber}</F>
        <F label="Assigned Carpark Address">{v.carparkAddress}</F>
      </dl>
      <dl className="kp-grid kp-wide">
        <F label="Remarks">{v.remarks}</F>
      </dl>
    </Card>
  )
}

/** Every date that has to be renewed, in one table. Road tax is here for every vehicle; COE, VPC and permits for own vehicles (MOVE-606). */
function CertsPermits({ vehicle: v }: { vehicle: Vehicle }) {
  const c = v.certificates
  const rows: { name: string; number?: string; numberFact?: string; expiry?: string; expiryFact: string }[] = [
    ...(c ? [
      { name: 'Certificate of Entitlement (COE)', number: c.coeNumber, numberFact: 'Certificate of Entitlement (COE) Number', expiry: c.coeExpiry, expiryFact: 'Certificate of Entitlement (COE) Expiry Date' },
      { name: 'Vehicle Parking Certificate (VPC)', number: c.vpcNumber, numberFact: 'Vehicle Parking Certificate (VPC) Number', expiry: c.vpcExpiry, expiryFact: 'Vehicle Parking Certificate (VPC) Expiry Date' },
      ...c.permits.map((p) => ({ name: p.type, expiry: p.expiry, expiryFact: p.type })),
    ] : []),
    { name: 'Road Tax', expiry: v.roadTaxExpiry, expiryFact: 'Road Tax Expiry Date' },
  ]
  return (
    <Card title="Certificates & Permits" id="certificates-permits">
      <table className="kp-table">
        <thead><tr><th>Certificate or Permit</th><th>Number</th><th>Expiry Date</th></tr></thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.name}>
              <td>{r.name}</td>
              <td data-fact={r.numberFact}>{r.number ?? <span className="kp-muted">Not applicable</span>}</td>
              <td data-fact={r.expiryFact}><Expiry iso={r.expiry} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  )
}

function FinancialData({ vehicle: { financial: f } }: { vehicle: Vehicle }) {
  if (!f) return null
  return (
    <Card title="Financial Data" id="financial-data">
      <dl className="kp-grid">
        <F label="Open Market Value">{money(f.openMarketValue)}</F>
        <F label="Quota Premium Price">{money(f.quotaPremium)}</F>
        <F label="Vehicle Tax">{money(f.vehicleTax)}</F>
        <F label="Insurance Premium">{money(f.insurancePremium)}</F>
        <F label="Insurance Provider">{f.insuranceProvider}</F>
        <F label="Insurance Policy Number">{f.insurancePolicyNumber}</F>
        <F label="Insurance Policy Expiry Date"><Expiry iso={f.insuranceExpiry} /></F>
        <F label="Insurance Payment Plan">{f.paymentPlan}</F>
      </dl>
    </Card>
  )
}

function FileTile({ url, type, name }: { url: string; type: string; name: string }) {
  const [drawable, setDrawable] = useState(true)
  return (
    <a className="kp-file" href={url} target="_blank" rel="noreferrer" data-fact="file">
      {drawable ? <img src={url} alt="" onError={() => setDrawable(false)} /> : <span className="kp-noimage"><FileTextOutlined /></span>}
      <span className="kp-file-type">{type}</span>
      <span className="kp-sub" title={name}>{name}</span>
    </a>
  )
}

function ImagesDocuments({ vehicle: v }: { vehicle: Vehicle }) {
  const files = [...(v.images ?? []).map((f) => ({ ...f, type: 'Vehicle Image' })), ...(v.documents ?? [])]
  return (
    <Card title="Images & Documents" id="images-documents">
      {files.length ? <div className="kp-files">{files.map((f, i) => <FileTile key={i} {...f} />)}</div> : <p className="kp-muted">No images or documents uploaded yet.</p>}
    </Card>
  )
}

/* ── Right column ── */

const DONE = ['Installed', 'Completed', 'Available', 'Present']

/** A tick for equipment that is there, a clock while it is pending; the word stays so nothing is lost. */
function Check({ value }: { value?: string }) {
  if (!value) return <span className="kp-check kp-muted"><MinusCircleOutlined />-</span>
  const done = DONE.includes(value)
  return (
    <span className={`kp-check ${done ? 'kp-ok' : 'kp-pending'}`}>
      {done ? <CheckCircleFilled /> : <ClockCircleOutlined />}
      <span>{value}</span>
    </span>
  )
}

function Equipment({ vehicle: v }: { vehicle: Vehicle }) {
  return (
    <Card title="In-Vehicle Equipment" id="in-vehicle-equipment">
      <dl className="kp-rows">
        <F label="CCTV"><Check value={v.cctv} /><span className="kp-sub">ICCID Number</span><span className="kp-sub kp-nowrap" data-fact="ICCID Number">{v.iccid ?? '-'}</span></F>
        <F label="GPS"><Check value={v.gps} /></F>
        <F label="First Aid Kit"><Check value={v.firstAidKit} /></F>
        <F label="Safety Belt Check"><Check value={v.safetyBeltCheck} /></F>
        <F label="Electronic Display System"><Check value={v.electronicDisplay} /></F>
        <F label="Speaker System"><Check value={v.speakerSystem} /></F>
        <F label="Fire Extinguisher Expiry Date"><Expiry iso={v.fireExtinguisherExpiry} /></F>
        <F label="On-board Unit Number">{v.onBoardUnit}</F>
      </dl>
    </Card>
  )
}

function Specifications({ vehicle: { specifications: s } }: { vehicle: Vehicle }) {
  if (!s) return null
  return (
    <Card title="Specifications" id="specifications">
      <dl className="kp-rows">
        <F label="Vehicle Make">{s.make}</F>
        <F label="Vehicle Model">{s.model}</F>
        <F label="Manufacturing Year">{s.manufacturingYear}</F>
        <F label="Fuel Type">{s.fuelType}</F>
        <F label="Unladen Weight">{unit(s.unladenWeight, 'kg')}</F>
        <F label="Maximum Laden Weight">{unit(s.ladenWeight, 'kg')}</F>
        <F label="Height">{unit(s.height, 'm')}</F>
        <F label="Battery Model">{s.batteryModel}</F>
      </dl>
    </Card>
  )
}

/** Production keeps On and By as two fields; here they read as one line each. */
function Audit({ verb, r, reasonLabel }: { verb: string; r: StatusRecord; reasonLabel?: string }) {
  return (
    <>
      <F label={verb} fact={`${verb} On`}>
        {fmtDateTime(r.on)}
        <span className="kp-sub"><span data-fact={`${verb} By`}>{r.by}</span>, {agoLabel(r.on)}</span>
      </F>
      {reasonLabel && <F label={reasonLabel}>{r.reason}</F>}
    </>
  )
}

function Additional({ vehicle: v }: { vehicle: Vehicle }) {
  return (
    <Card title="Additional Information" id="additional-information">
      <dl className="kp-rows kp-stack">
        <Audit verb="Created" r={v.created} />
        <Audit verb="Last Updated" r={v.lastUpdated} />
        {v.approvalStatus === 'Approved' && v.approved && <Audit verb="Approved" r={v.approved} />}
        {v.approvalStatus === 'Rejected' && v.rejected && <Audit verb="Rejected" r={v.rejected} reasonLabel="Reason for rejection" />}
        {v.vehicleStatus === 'Suspended' && v.suspended && <Audit verb="Suspended" r={v.suspended} reasonLabel="Reason for suspension" />}
        {v.deactivated && <Audit verb="Deactivated" r={v.deactivated} reasonLabel="Reason for deactivation" />}
      </dl>
    </Card>
  )
}

/* ── Page ── */

export function ProductWireframe({ vehicle, onNavigate, onChanged }: OptionProps) {
  const editable = canEdit(vehicle)
  return (
    <div className="kp">
      <header className="kp-top">
        <div className="kp-title">
          <h1>{vehicle.licensePlate}</h1>
          <span data-fact="Vehicle Status"><FleetStatusTag status={vehicle.vehicleStatus} /></span>
        </div>
        <div className="kp-actions">
          <VehicleActions vehicle={vehicle} onNavigate={onNavigate} onChanged={onChanged} />
          <Tooltip title={editable ? undefined : `${vehicle.licensePlate} can't be edited while it is ${vehicle.approvalStatus === 'Pending Approval' ? 'pending approval' : vehicle.vehicleStatus.toLowerCase()}`}>
            <Button type="primary" disabled={!editable} onClick={() => onNavigate({ type: 'fleet-edit', vehicleId: vehicle.id })}>Edit</Button>
          </Tooltip>
        </div>
      </header>

      <Summary vehicle={vehicle} />

      <div className="kp-columns">
        <div className="kp-col">
          <BasicInformation vehicle={vehicle} />
          <CertsPermits vehicle={vehicle} />
          <FinancialData vehicle={vehicle} />
          <ImagesDocuments vehicle={vehicle} />
        </div>
        <div className="kp-col">
          <Equipment vehicle={vehicle} />
          <Specifications vehicle={vehicle} />
          <Additional vehicle={vehicle} />
        </div>
      </div>
    </div>
  )
}
