// Extreme vehicles for the design panel, see ../detailmix/samples.ts. All names are fictional.
import { sampleNow } from '../../sampleDay'
import { LONG, PEOPLE, defineSamples } from '../detailmix/samples'
import { FLEET, TENANT, type Vehicle } from './fleetData'
import { FLEET_URL } from './fleetmix/headstore'
import { isOwn } from './fleetmix/view'

const inDays = (n: number) => sampleNow().add(n, 'day').format('YYYY-MM-DD')
const stamp = (n: number) => sampleNow().subtract(n, 'day').format('YYYY-MM-DDTHH:mm:ss')
const phone = (n: number) => `+65 8000 ${String(1200 + n * 37)}`
const COMPANIES = ['Harbour Coach Services', 'Meridian Shuttle', 'Kestrel Transport', 'Orchid Lane Travel', 'Bluewater Bus Hire', 'Summit Fleet Partners']
const PERMITS = ['Malaysia Vehicle Entry Permit', 'Bus Interchange Permit', 'Airport Restricted Area Permit', 'School Bus Vehicle Licence', 'Port Entry Permit', 'Night Parking Permit', 'Military Camp Entry Permit']
const DOCS = ['Log Card', 'Inspection Certificate', 'Road Tax', 'Insurance Certificate', 'Vehicle Parking Certificate', 'Bus Interchange Permit']
/** A complete own vehicle, to fill up one that is not. */
const own = (v: Vehicle): Vehicle => {
  if (isOwn(v) && v.certificates && v.specifications && v.financial) return v
  const full = FLEET.find((x) => isOwn(x) && x.certificates && x.financial)!
  return { ...v, owners: isOwn(v) ? v.owners : [TENANT], certificates: full.certificates, specifications: full.specifications, financial: full.financial }
}
const files = (v: Vehicle): Pick<Vehicle, 'images' | 'documents'> => {
  const [img, doc] = [v.images?.[0] ?? FLEET[0].images![0], v.documents?.[0] ?? FLEET[0].documents![0]]
  return {
    images: Array.from({ length: 6 }, (_, n) => ({ ...img, name: n ? `vehicle_photo_${n + 1}.jpg` : 'front_left_side_after_repainting_at_the_workshop_in_december_2026.jpg' })),
    documents: DOCS.flatMap((type, n) => [{ ...doc, type, name: `${type.toLowerCase().replace(/ /g, '_')}_2026.pdf` }, ...(n % 2 ? [] : [{ ...doc, type, name: `${type.toLowerCase().replace(/ /g, '_')}_signed_and_scanned_copy_of_the_previous_year_2025.pdf` }])]),
  }
}
const long = (l: Vehicle['owners']) => l.map((o, n) => (n ? o : { ...o, name: LONG.owner, phone: o.phone ?? phone(3) }))

export const FLEET_SAMPLES = defineSamples<Vehicle>({
  url: FLEET_URL,
  cases: {
    own: { label: 'Own vehicle', group: 'also', not: ['subcon'], make: own },
    subcon: { label: 'Sub-con vehicle', group: 'also', not: ['permits', 'noPapers', 'noOwn'], make: (v) => ({ ...v, owners: v.owners.some((o) => !o.isTenant) ? v.owners.filter((o) => !o.isTenant) : [{ name: COMPANIES[0], phone: phone(0) }] }) },
    owners: { label: '6 fleet owners', group: 'many', make: (v) => ({ ...v, owners: [...(isOwn(v) ? [TENANT] : []), ...COMPANIES.map((name, n) => ({ name, phone: n % 3 ? phone(n) : undefined }))].slice(0, 6) }) },
    permits: { label: '7 permits', group: 'many', make: (v) => { const o = own(v); return { ...o, certificates: { ...o.certificates!, permits: PERMITS.map((type, n) => ({ type, expiry: inDays([250, 12, 400, 45, 90, 700, 28][n]) })) } } } },
    files: { label: '15 files', group: 'many', make: (v) => ({ ...v, ...files(v) }) },
    names: { label: 'Names', group: 'long', make: (v) => ({ ...v, owners: long(v.owners), driver: { name: PEOPLE[5], phone: phone(5) }, vehicleType: 'Articulated low-floor electric bus with a wheelchair ramp', carparkOperator: LONG.owner, carparkAddress: LONG.place, ...(v.specifications && { specifications: { ...v.specifications, make: 'Zhengzhou Yutong Bus and Coach Manufacturing', model: 'City Master U18 Extended Range Edition' } }), ...(v.financial && { financial: { ...v.financial, insuranceProvider: LONG.customer } }) }) },
    plate: { label: 'License plate', group: 'long', make: (v) => ({ ...v, licensePlate: LONG.oneWord }) },
    notes: { label: 'Remarks', group: 'long', make: (v) => ({ ...v, remarks: `${LONG.text} ${LONG.text}` }) },
    expired: { label: 'Expired dates', group: 'also', not: ['noDates'], make: (v) => ({ ...v, vehicleStatus: 'Suspended', roadTaxExpiry: inDays(-9), fireExtinguisherExpiry: inDays(-2), suspended: { on: stamp(2), by: 'System', reason: 'Expired road tax, expired fire extinguisher' }, deactivated: undefined, ...(v.certificates && { certificates: { ...v.certificates, vpcExpiry: inDays(-40) } }) }) },
    soon: { label: 'Dates due soon', group: 'also', not: ['noDates', 'expired'], make: (v) => ({ ...v, roadTaxExpiry: inDays(8), fireExtinguisherExpiry: inDays(24), ...(v.financial && { financial: { ...v.financial, insuranceExpiry: inDays(15) } }) }) },
    rejected: { label: 'Rejected', group: 'also', make: (v, on) => ({ ...v, approvalStatus: 'Rejected', approved: undefined, rejected: { on: stamp(5), by: PEOPLE[12], reason: on('notes') ? LONG.text : 'Passenger capacity does not match the log card' } }) },
    out: { label: 'Deactivated', group: 'also', not: ['expired'], make: (v) => ({ ...v, vehicleStatus: 'Deactivated', suspended: undefined, deactivated: { on: stamp(12), by: PEOPLE[13], reason: 'Vehicle sold' } }) },
    pending: { label: 'Checks pending', group: 'also', make: (v) => ({ ...v, busCheck: 'Pending', cctv: 'Pending', gps: 'Pending', safetyBeltCheck: 'Pending', firstAidKit: 'Pending', iccid: undefined }) },
    // What the form can save: "Yes" to CCTV with the number left empty, and "No" to every question.
    noSim: { label: 'ICCID Number', group: 'none', make: (v) => ({ ...v, cctv: 'Installed', iccid: undefined }) },
    saidNo: { label: 'Equipment answered No', group: 'also', not: ['pending', 'noEquip', 'noSim'], make: (v) => ({ ...v, cctv: 'Not installed', iccid: undefined, gps: 'Not installed', firstAidKit: 'Not available', electronicDisplay: 'Not present', speakerSystem: 'Not present' }) },
    noDriver: { label: 'Driver', group: 'none', make: (v) => ({ ...v, driver: undefined }) },
    noNotes: { label: 'Remarks', group: 'none', not: ['notes'], make: (v) => ({ ...v, remarks: undefined }) },
    noDates: { label: 'Expiry dates', group: 'none', make: (v) => ({ ...v, roadTaxExpiry: undefined, fireExtinguisherExpiry: undefined }) },
    noBasics: { label: 'Carpark, diesel tag, chassis', group: 'none', make: (v) => ({ ...v, chassisNumber: undefined, dieselTagNumber: undefined, dieselTagPin: undefined, purchaseDate: undefined, registrationDate: undefined, carparkOperator: undefined, carparkNumber: undefined, carparkAddress: undefined }) },
    noEquip: { label: 'Equipment', group: 'none', make: (v) => ({ ...v, onBoardUnit: undefined, electronicDisplay: undefined, speakerSystem: undefined, iccid: undefined, cctv: 'Pending', gps: 'Pending', safetyBeltCheck: 'Pending', firstAidKit: 'Pending' }) },
    noPapers: { label: 'Certificates', group: 'none', not: ['permits'], make: (v) => ({ ...v, certificates: undefined }) },
    noOwn: { label: 'Specifications, Financial Data', group: 'none', make: (v) => ({ ...v, specifications: undefined, financial: undefined }) },
    noFiles: { label: 'Images & Documents', group: 'none', not: ['files'], make: (v) => ({ ...v, images: [], documents: [] }) },
  },
  sets: {
    many: { cases: ['own', 'owners', 'permits', 'files'] },
    empty: { label: 'Almost empty', cases: ['noDriver', 'noNotes', 'noDates', 'noBasics', 'noEquip', 'noPapers', 'noOwn', 'noFiles'] },
    due: { label: 'Expired', cases: ['own', 'expired', 'pending'] },
    all: { label: 'Everything at once', cases: ['own', 'owners', 'permits', 'files', 'names', 'notes', 'expired', 'rejected'] },
  },
})
