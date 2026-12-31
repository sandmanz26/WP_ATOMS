// Fills the gaps in the mock vehicles so every details page has complete data
// (user request, 21 Dec 2026). Values already on a vehicle always win, so the
// statuses, expired dates and inactive drivers used for demos stay as they are.

import dayjs from 'dayjs'
import { sampleNow } from '../../sampleDay'
import type { Vehicle } from './fleetData'

const inDays = (n: number) => sampleNow().add(n, 'day').format('YYYY-MM-DD')
const svgUrl = (svg: string) => URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml' }))

const SPECS = [
  { manufacturingYear: '2022', make: 'Mercedes-Benz', model: 'eCitaro', fuelType: 'Electric', unladenWeight: 13440, ladenWeight: 19500, height: 3.4, batteryModel: 'NMC3' },
  { manufacturingYear: '2021', make: 'Scania', model: 'K-series', fuelType: 'Diesel', unladenWeight: 12100, ladenWeight: 18000, height: 3.35, batteryModel: 'Lead-acid 24V' },
  { manufacturingYear: '2020', make: 'Volvo', model: 'B8R', fuelType: 'Diesel', unladenWeight: 11900, ladenWeight: 18000, height: 3.3, batteryModel: 'Lead-acid 24V' },
]
const CARPARKS = [
  ['HDB', 'TM28', '81 Tampines Street'], ['Wilson', 'WL12', '42 Tuas South Avenue'], ['Metro', 'MP07', '15 Woodlands Close'],
]

/** A drawn stand-in for a vehicle photo. */
function photo(plate: string, stripe: string) {
  const windows = Array.from({ length: 6 }, (_, i) => `<rect x="${92 + i * 50}" y="104" width="44" height="42" rx="4" fill="#33475b"/>`).join('')
  const wheel = (x: number) => `<circle cx="${x}" cy="212" r="23" fill="#262626"/><circle cx="${x}" cy="212" r="11" fill="#bfbfbf"/>`
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 280" preserveAspectRatio="xMidYMid slice">
<rect width="480" height="280" fill="#dfe8f1"/><path d="M0 150h60v-34h48v22h60V92h54v46h70v-30h46v42h62V104h50v46h30v90H0z" fill="#cbd8e5"/>
<rect y="222" width="480" height="58" fill="#b4bfca"/><ellipse cx="240" cy="234" rx="190" ry="7" fill="#8d99a6" opacity=".5"/>
<path d="M58 98q0-16 16-16h330q18 0 21 18l9 62v38q0 12-12 12H70q-12 0-12-12z" fill="#fff"/>
<rect x="58" y="164" width="376" height="16" fill="${stripe}"/>${windows}<path d="M394 104h20q6 0 7 6l7 36h-34z" fill="#33475b"/>
<rect x="426" y="186" width="10" height="9" rx="3" fill="#ffd666"/><rect x="58" y="186" width="7" height="12" rx="2" fill="#ff7875"/>
<rect x="208" y="188" width="76" height="18" rx="3" fill="#262626"/><text x="246" y="201" font-family="Arial,sans-serif" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">${plate}</text>
${wheel(128)}${wheel(358)}</svg>`)
}

/** A drawn stand-in for a scanned document, filled with the vehicle's own values. */
function scan(title: string, rows: [string, string | number | undefined][]) {
  const lines = rows.map(([label, value], i) => {
    const y = 196 + i * 46
    return `<text x="56" y="${y}" font-size="13" fill="#8c8c8c">${label}</text><text x="280" y="${y}" font-size="15" font-weight="600" fill="#262626">${value ?? '-'}</text><path d="M56 ${y + 16}h488" stroke="#ececec"/>`
  }).join('')
  return svgUrl(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 640" font-family="Arial,sans-serif"><rect width="600" height="640" fill="#fff"/>
<rect x="56" y="56" width="40" height="40" rx="8" fill="#d6e4ff"/><text x="112" y="74" font-size="13" fill="#8c8c8c">Sample document</text><text x="112" y="96" font-size="21" font-weight="700" fill="#262626">${title}</text>
<path d="M56 136h488" stroke="#262626" stroke-width="2"/>${lines}
<text x="56" y="592" font-size="12" fill="#bfbfbf">Placeholder for the prototype. Not an official record.</text></svg>`)
}

export function completeVehicle(v: Vehicle, index: number, driver: Vehicle['driver']) {
  const own = v.owners.some((o) => o.isTenant)
  const spec = SPECS[index % SPECS.length]
  const [operator, number, address] = CARPARKS[index % CARPARKS.length]
  const digits = String(10 + index)

  v.driver ??= driver
  v.remarks ??= 'Spare key kept at the depot'
  v.chassisNumber ??= `JTFSX23P9001240${digits}`
  v.dieselTagNumber ??= `DT-204${digits}`
  v.dieselTagPin ??= `48${digits}`
  v.registrationDate ??= `${spec.manufacturingYear}-05-18`
  v.purchaseDate ??= `${spec.manufacturingYear}-04-01`
  v.roadTaxExpiry ??= inDays(150 + index * 9)
  v.fireExtinguisherExpiry ??= inDays(240 + index * 7)
  v.carparkOperator ??= operator
  v.carparkNumber ??= number
  v.carparkAddress ??= address
  v.onBoardUnit ??= `12045678${digits}`
  v.iccid ??= `89650100000000000${digits}`
  v.electronicDisplay ??= 'Present'
  v.speakerSystem ??= 'Present'
  v.busCheck = 'Completed'
  v.safetyBeltCheck = 'Completed'
  if (v.cctv === 'Pending') v.cctv = 'Installed'
  if (v.gps === 'Pending') v.gps = 'Installed'
  if (v.firstAidKit === 'Pending') v.firstAidKit = 'Available'

  if (own) {
    v.specifications = { ...spec, ...v.specifications }
    v.certificates ??= {
      coeNumber: `6142${digits}`, coeExpiry: inDays(1500 + index * 20), vpcNumber: `VPC-2218${digits}`, vpcExpiry: inDays(200 + index * 5),
      permits: [{ type: 'Malaysia Vehicle Entry Permit', expiry: inDays(255) }],
    }
    v.financial ??= {
      openMarketValue: 536200, quotaPremium: 62201, vehicleTax: 7000, insuranceProvider: 'Sample Insurance', insurancePolicyNumber: `5110221983${digits}`,
      insuranceExpiry: inDays(180 + index * 4), insurancePremium: 5583.72, paymentPlan: 'Per Year',
    }
  }

  v.images ??= [{ name: `${v.licensePlate}_side.jpg`, size: 640_000, url: photo(v.licensePlate, ['#1677ff', '#13a8a8', '#d46b08'][index % 3]) }]
  const pdf = (type: string, rows: [string, string | number | undefined][]) => ({
    type, name: `${v.licensePlate}_${type.toLowerCase().replace(/ /g, '_')}.pdf`, size: 231_000, url: scan(type, rows),
  })
  const day = (iso?: string) => iso && dayjs(iso).format('DD MMM YYYY')
  v.documents ??= [
    pdf('Log Card', [
      ['Vehicle no.', v.licensePlate], ['Chassis no.', v.chassisNumber], ['Vehicle type', v.vehicleType], ['Passenger capacity', v.passengerCapacity],
      ['First registration date', day(v.registrationDate)], ['Country', v.country],
    ]),
    pdf('Inspection Certificate', [
      ['Vehicle no.', v.licensePlate], ['Safety belts', 'Passed'], ['First aid kit', 'Present'], ['Fire extinguisher valid until', day(v.fireExtinguisherExpiry)],
    ]),
    pdf('Road Tax', [['Vehicle no.', v.licensePlate], ['Valid until', day(v.roadTaxExpiry)]]),
  ]
}
