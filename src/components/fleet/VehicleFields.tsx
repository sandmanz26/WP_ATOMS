// The vehicle's label/value sections, written once and laid out twice:
// 2 columns in the drawer, 3 on the details page (production screenshots,
// 21 Dec 2026).

import type { ReactNode } from 'react'
import { Tag, Typography } from 'antd'
import dayjs from 'dayjs'
import {
  agoLabel, fmtDate, fmtDateTime, isExpired,
  type ApprovalStatus, type StatusRecord, type Vehicle, type VehicleStatus,
} from './fleetData'

const { Text, Title } = Typography

const STATUS_COLOR: Record<VehicleStatus | ApprovalStatus, string> = {
  Active: 'success',
  Suspended: 'warning',
  Deactivated: 'error',
  'Pending Information': 'default',
  'Pending Approval': 'processing',
  Approved: 'success',
  Rejected: 'error',
}

export function FleetStatusTag({ status, strong }: { status: VehicleStatus | ApprovalStatus; strong?: boolean }) {
  return <Tag color={STATUS_COLOR[status]} style={{ margin: 0, fontWeight: strong ? 600 : 400 }}>{status}</Tag>
}

export function Flag({ country }: { country: Vehicle['country'] }) {
  return (
    <svg width="22" height="15" viewBox="0 0 22 15" aria-hidden style={{ border: '1px solid #d9d9d9', flexShrink: 0 }}>
      <rect width="22" height="15" fill="#fff" />
      {country === 'Malaysia' ? (
        <>
          {[0, 4, 8, 12].map((y) => <rect key={y} y={y} width="22" height="2" fill="#cc0001" />)}
          <rect width="11" height="8" fill="#010066" />
          <circle cx="5" cy="4" r="2.5" fill="#fc0" />
          <circle cx="6" cy="4" r="2.1" fill="#010066" />
        </>
      ) : (
        <rect width="22" height="7.5" fill="#d0202e" />
      )}
      {country === 'Singapore' && (
        <>
          <circle cx="5" cy="3.8" r="2.6" fill="#fff" />
          <circle cx="6.2" cy="3.8" r="2.4" fill="#d0202e" />
        </>
      )}
    </svg>
  )
}

const strong = (v: ReactNode) => <Text style={{ fontSize: 13, lineHeight: '16px', fontWeight: 600 }}>{v || '-'}</Text>

const dated = (main: string, iso: string) => (
  <div>
    {strong(main)}
    <Text style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#697d95' }}>{agoLabel(iso)}</Text>
  </div>
)

/** MOVE-790 — an expiry date carries a Valid / Expired tag. */
const expiry = (iso?: string) =>
  iso ? (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
      {strong(fmtDate(iso))}
      <Tag color={isExpired(iso) ? 'error' : 'success'} style={{ margin: 0 }}>{isExpired(iso) ? 'Expired' : 'Valid'}</Tag>
    </span>
  ) : strong('-')

type Field = [label: string, value: ReactNode]

const audit = (verb: string, r: StatusRecord | undefined, reasonLabel?: string): Field[] =>
  r
    ? [
        [`${verb} On`, dated(fmtDateTime(r.on), r.on)],
        [`${verb} By`, strong(r.by)],
        ...(reasonLabel ? [[reasonLabel, strong(r.reason)] as Field] : []),
      ]
    : []

export interface VehicleSection {
  key: string
  title: string
  /** Each group starts on a new row, so On / By / Reason always line up. */
  groups: Field[][]
}

const money = (n?: number) => strong(n === undefined ? '-' : `$${n.toLocaleString('en-SG', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`)
const unit = (n: number | undefined, u: string) => strong(n === undefined ? '-' : `${n} ${u}`)

/** MOVE-606 — these three sections belong to own vehicles only. */
function ownVehicleSections({ certificates: c, specifications: s, financial: f }: Vehicle): VehicleSection[] {
  return [
    {
      key: 'certificates-permits',
      title: 'Certificates & Permits',
      groups: [[
        ['Certificate of Entitlement (COE) Number', strong(c?.coeNumber)],
        ['Certificate of Entitlement (COE) Expiry Date', expiry(c?.coeExpiry)],
        ['Vehicle Parking Certificate (VPC) Number', strong(c?.vpcNumber)],
        ['Vehicle Parking Certificate (VPC) Expiry Date', expiry(c?.vpcExpiry)],
        ...(c?.permits ?? []).map((p): Field => [p.type, expiry(p.expiry)]),
      ]],
    },
    {
      key: 'specifications',
      title: 'Specifications',
      groups: [[
        ['Manufacturing Year', strong(s?.manufacturingYear)],
        ['Vehicle Make', strong(s?.make)],
        ['Vehicle Model', strong(s?.model)],
        ['Fuel Type', strong(s?.fuelType)],
        ['Unladen Weight', unit(s?.unladenWeight, 'kg')],
        ['Maximum Laden Weight', unit(s?.ladenWeight, 'kg')],
        ['Height', unit(s?.height, 'm')],
        ['Battery Model', strong(s?.batteryModel)],
      ]],
    },
    {
      key: 'financial-data',
      title: 'Financial Data',
      groups: [[
        ['Open Market Value', money(f?.openMarketValue)],
        ['Quota Premium Price', money(f?.quotaPremium)],
        ['Vehicle Tax', money(f?.vehicleTax)],
        ['Insurance Provider', strong(f?.insuranceProvider)],
        ['Insurance Policy Number', strong(f?.insurancePolicyNumber)],
        ['Insurance Policy Expiry Date', expiry(f?.insuranceExpiry)],
        ['Insurance Premium', money(f?.insurancePremium)],
        ['Insurance Payment Plan', strong(f?.paymentPlan)],
      ]],
    },
  ]
}

export function vehicleSections(v: Vehicle): VehicleSection[] {
  return [
    {
      key: 'basic-information',
      title: 'Basic Information',
      groups: [[
        ['Vehicle Status', <FleetStatusTag status={v.vehicleStatus} strong />],
        ['Approval Status', <FleetStatusTag status={v.approvalStatus} strong />],
        ['Fleet Owner', strong(v.owners.map((o) => o.name).join(', '))],
        ['Chassis Number', strong(v.chassisNumber)],
        ['Vehicle Type', strong(v.vehicleType)],
        ['Diesel Tag Number', strong(v.dieselTagNumber)],
        ['Diesel Tag Pin', strong(v.dieselTagPin)],
        ['Driver', strong(v.driver?.name)],
        ['Passenger Capacity', strong(v.passengerCapacity)],
        ['Bus Check', strong(v.busCheck)],
        ['Registration Date', v.registrationDate ? dated(fmtDate(v.registrationDate), v.registrationDate) : strong('-')],
        ['Purchase Date', strong(v.purchaseDate && dayjs(v.purchaseDate).format('MMM YYYY'))],
        ['Road Tax Expiry Date', expiry(v.roadTaxExpiry)],
        ['Assigned Carpark Operator', strong(v.carparkOperator)],
        ['Assigned Carpark Number', strong(v.carparkNumber)],
        ['Assigned Carpark Address', strong(v.carparkAddress)],
        ['Country of Registration', (
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Flag country={v.country} />{strong(v.country)}</span>
        )],
        ['Remarks', strong(v.remarks)],
      ]],
    },
    {
      key: 'in-vehicle-equipment',
      title: 'In-Vehicle Equipment',
      groups: [[
        ['CCTV', (
          <div>
            {strong(v.cctv)}
            <Text style={{ display: 'block', fontSize: 12, color: '#8c8c8c' }}>ICCID Number: {v.iccid ?? '-'}</Text>
          </div>
        )],
        ['GPS', strong(v.gps)],
        ['Safety Belt Check', strong(v.safetyBeltCheck)],
        ['Fire Extinguisher Expiry Date', expiry(v.fireExtinguisherExpiry)],
        ['First Aid Kit', strong(v.firstAidKit)],
        ['On-board Unit Number', strong(v.onBoardUnit)],
        ['Electronic Display System', strong(v.electronicDisplay)],
        ['Speaker System', strong(v.speakerSystem)],
      ]],
    },
    ...(v.owners.some((o) => o.isTenant) ? ownVehicleSections(v) : []),
    {
      key: 'additional-information',
      title: 'Additional Information',
      groups: [
        audit('Deactivated', v.deactivated, 'Reason for deactivation'),
        // Shown only while the status still applies (MOVE-602, MOVE-670).
        v.vehicleStatus === 'Suspended' ? audit('Suspended', v.suspended, 'Reason for suspension') : [],
        v.approvalStatus === 'Rejected' ? audit('Rejected', v.rejected, 'Reason for rejection') : [],
        v.approvalStatus === 'Approved' ? audit('Approved', v.approved) : [],
        audit('Last Updated', v.lastUpdated),
        audit('Created', v.created),
      ].filter((g) => g.length > 0),
    },
  ]
}

export function VehicleSectionBlock({ section, columns }: { section: VehicleSection; columns: 2 | 3 }) {
  const rows = section.groups.flatMap((group) =>
    Array.from({ length: Math.ceil(group.length / columns) }, (_, i) => group.slice(i * columns, (i + 1) * columns)),
  )
  return (
    <section>
      <Title level={4} style={{ margin: 0, fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>{section.title}</Title>
      {rows.map((row, i) => (
        <div
          key={i}
          style={{
            display: 'grid',
            gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
            columnGap: 16,
            padding: i ? '24px 0' : '16px 0 24px',
            borderBottom: i < rows.length - 1 ? '1px solid rgba(5,5,5,0.06)' : undefined,
          }}
        >
          {row.map(([label, value], j) => (
            <div key={j}>
              <Text style={{ fontSize: 12, lineHeight: '16px', color: 'rgba(37,42,49,0.45)', display: 'block', marginBottom: 9 }}>{label}</Text>
              {value}
            </div>
          ))}
        </div>
      ))}
    </section>
  )
}
