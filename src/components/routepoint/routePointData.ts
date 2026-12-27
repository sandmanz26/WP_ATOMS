// Route Point Manager mock data (MOVE-131). Values in the production screenshots
// RPM-01..09 (docs/screens) are used where they show them; the rest follows
// ROUTE_POINT_MANAGER_KNOWLEDGE.md.

import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

export const LANDMARK_TYPES = ['Bus Stop', 'Taxi Stand', 'Building', 'Bus Bay', 'Roadside', 'Other'] as const
export type LandmarkType = (typeof LANDMARK_TYPES)[number]
export const BUILDING_DETAILS = ['Inside gate', 'Outside gate', 'Drop off point', 'NA']
export const ROADSIDE_PREFIXES = ['Behind', 'In front of', 'Beside', 'Opposite']

export type LatLng = [number, number]
/** A named stop from LTA data (bus stops) or the taxi stand list. */
export interface NamedStop { name: string; road: string; pos: LatLng }

export const BUS_STOPS: NamedStop[] = [
  { name: 'Telok Ayer Stn Exit A', road: 'Cross St', pos: [1.28203, 103.84866] },
  { name: 'Lau Pa Sat', road: 'Robinson Rd', pos: [1.28055, 103.85030] },
  { name: 'Raffles Pl Stn Exit B', road: 'Raffles Quay', pos: [1.28320, 103.85170] },
  { name: 'Far East Sq', road: 'Cross St', pos: [1.28350, 103.84780] },
  { name: 'Chinatown Stn Exit E', road: 'New Bridge Rd', pos: [1.28530, 103.84400] },
  { name: 'Opp Maxwell Food Ctr', road: 'South Bridge Rd', pos: [1.28040, 103.84440] },
  { name: 'Tanjong Pagar Stn Exit A', road: 'Tanjong Pagar Rd', pos: [1.27660, 103.84590] },
  { name: 'Bef Clarke Quay', road: 'River Valley Rd', pos: [1.29030, 103.84660] },
  { name: 'Marina Bay Sands', road: 'Bayfront Ave', pos: [1.28330, 103.85960] },
  { name: 'Bugis Stn Exit A', road: 'Victoria St', pos: [1.30040, 103.85580] },
]
export const TAXI_STANDS: NamedStop[] = [
  { name: 'Taxi Stand B01 Far East Square', road: 'Cross St', pos: [1.28370, 103.84760] },
  { name: 'Taxi Stand C25 Chinatown Point', road: 'New Bridge Rd', pos: [1.28530, 103.84470] },
  { name: 'Taxi Stand E09 Marina Bay Sands', road: 'Bayfront Ave', pos: [1.28390, 103.85930] },
  { name: 'Taxi Stand T12 Tanjong Pagar Centre', road: 'Wallich St', pos: [1.27660, 103.84590] },
]

/** Address suggestions, standing in for Google Places autocomplete. */
export interface Address { label: string; road?: string; postal: string; pos: LatLng }
export const ADDRESSES: Address[] = [
  { label: 'Telok Ayer, Singapore 048424', postal: '048424', pos: [1.28203, 103.84866] },
  { label: 'Cross St, Singapore', road: 'Cross St', postal: '048424', pos: [1.28235, 103.84820] },
  { label: '18 Cross St, Singapore 048423', road: 'Cross St', postal: '048423', pos: [1.28360, 103.84735] },
  { label: 'Lau Pa Sat, 18 Raffles Quay, Singapore 048582', road: 'Raffles Quay', postal: '048582', pos: [1.28066, 103.85042] },
  { label: '1 Raffles Place, Singapore 048616', road: 'Raffles Place', postal: '048616', pos: [1.28450, 103.85100] },
  { label: 'Maxwell Food Centre, 1 Kadayanallur St, Singapore 069184', road: 'Kadayanallur St', postal: '069184', pos: [1.28040, 103.84470] },
  { label: '133 New Bridge Rd, Singapore 059413', road: 'New Bridge Rd', postal: '059413', pos: [1.28530, 103.84440] },
  { label: '10 Bayfront Ave, Singapore 018956', road: 'Bayfront Ave', postal: '018956', pos: [1.28340, 103.85990] },
  { label: '3 River Valley Rd, Singapore 179024', road: 'River Valley Rd', postal: '179024', pos: [1.29060, 103.84630] },
  { label: '200 Victoria St, Singapore 188021', road: 'Victoria St', postal: '188021', pos: [1.29970, 103.85520] },
  { label: '41 Amber Rd, Singapore 439886', road: 'Amber Rd', postal: '439886', pos: [1.30170, 103.90170] },
  { label: '7 Wallich St, Singapore 078884', road: 'Wallich St', postal: '078884', pos: [1.27660, 103.84590] },
]

export const TOWNS = ['Bugis', 'Chinatown', 'Clarke Quay', 'Marine Parade', 'Marina Bay', 'Outram', 'Raffles Place', 'Tanjong Pagar', 'Telok Ayer']
/** Towns shortlisted by the first two postal-code digits (MOVE-735). */
const TOWNS_BY_POSTAL: Record<string, string[]> = {
  '01': ['Marina Bay'], '04': ['Raffles Place', 'Telok Ayer'], '05': ['Chinatown'], '06': ['Chinatown', 'Tanjong Pagar'],
  '07': ['Tanjong Pagar'], '17': ['Clarke Quay'], '18': ['Bugis'], '43': ['Marine Parade'], '16': ['Outram'],
}
export const townsFor = (postal?: string) => (postal && TOWNS_BY_POSTAL[postal.slice(0, 2)]) || TOWNS

export interface LinkedRoute { clientCode: string; routeCode: string; busLabel: string; status: 'Active' | 'Inactive' | 'Draft' }
export interface HistoryEntry { on: string; by: string; type: string; field: string; from: string; to: string }

export interface RoutePoint {
  id: string
  description: string
  landmarkType: LandmarkType
  /** Bus stop / taxi stand / bus bay / building name, by landmark type. */
  name?: string
  buildingDetail?: string
  roadsidePrefix?: string
  roadsideSuffix?: string
  address: string
  postal?: string
  town: string
  pos: LatLng
  image?: string
  routes: LinkedRoute[]
  created: { on: string; by: string }
  updated: { on: string; by: string }
  history: HistoryEntry[]
}

const ago = (amount: number, unit: dayjs.ManipulateType) => dayjs().subtract(amount, unit).toISOString()
const USERS = ['Daniel Roy', 'Siti Rahmah', 'Marcus Tan', 'Priya Nair']
const ROUTES: LinkedRoute[] = [
  { clientCode: 'CLT-0012', routeCode: 'RT-1201-AM', busLabel: 'Bus A', status: 'Active' },
  { clientCode: 'CLT-0012', routeCode: 'RT-1201-PM', busLabel: 'Bus A', status: 'Active' },
  { clientCode: 'CLT-0047', routeCode: 'RT-4702', busLabel: 'Shuttle 2', status: 'Active' },
  { clientCode: 'CLT-0051', routeCode: 'RT-5110', busLabel: 'Bus C', status: 'Inactive' },
  { clientCode: 'CLT-0063', routeCode: 'RT-6301', busLabel: 'Staff Bus 1', status: 'Draft' },
]

let seq = 0
function point(p: Omit<RoutePoint, 'id' | 'created' | 'updated' | 'history'> & { on: string; by?: string; edits?: Omit<HistoryEntry, 'by'>[] }): RoutePoint {
  const by = p.by ?? USERS[seq % USERS.length]
  const { on, edits = [], ...rest } = p
  const created = dayjs(on).subtract(20 + (seq % 9) * 7, 'day').toISOString()
  seq += 1
  return {
    ...rest, id: `RP-${String(seq).padStart(4, '0')}`,
    created: { on: created, by }, updated: { on, by },
    history: [
      ...edits.map((e) => ({ ...e, by })),
      { on: created, by, type: 'Create', field: '-', from: '-', to: rest.description },
    ],
  }
}

export const POINTS: RoutePoint[] = [
  point({ description: 'QATEST (Bus Stop) Telok Ayer Stn Exit A , Cross St', landmarkType: 'Bus Stop', name: 'Telok Ayer Stn Exit A', address: 'Cross St', postal: '048424', town: 'Raffles Place', pos: [1.28212, 103.84872], routes: [], on: ago(8, 'second'), by: 'Daniel Roy' }),
  point({ description: '(Bus Stop) Lau Pa Sat , Robinson Rd', landmarkType: 'Bus Stop', name: 'Lau Pa Sat', address: 'Robinson Rd', postal: '048582', town: 'Raffles Place', pos: [1.28055, 103.8503], routes: ROUTES.slice(0, 3), on: ago(2, 'day'),
    edits: [{ on: ago(2, 'day'), type: 'Edit Town', field: 'Town', from: 'Telok Ayer', to: 'Raffles Place' }] }),
  point({ description: '(Bus Stop) Raffles Pl Stn Exit B , Raffles Quay', landmarkType: 'Bus Stop', name: 'Raffles Pl Stn Exit B', address: 'Raffles Quay', postal: '048616', town: 'Raffles Place', pos: [1.2832, 103.8517], routes: ROUTES.slice(2, 4), on: ago(5, 'day') }),
  point({ description: '(Outside gate) Far East Square, 18 Cross St, Singapore 048423', landmarkType: 'Building', name: 'Far East Square', buildingDetail: 'Outside gate', address: '18 Cross St, Singapore 048423', postal: '048423', town: 'Telok Ayer', pos: [1.2836, 103.84735], routes: [], on: ago(9, 'day'),
    edits: [{ on: ago(9, 'day'), type: 'Edit Additional Details', field: 'Additional Details', from: 'Inside gate', to: 'Outside gate' }] }),
  point({ description: '(Taxi Stand) Taxi Stand C25 Chinatown Point , New Bridge Rd', landmarkType: 'Taxi Stand', name: 'Taxi Stand C25 Chinatown Point', address: 'New Bridge Rd', postal: '059413', town: 'Chinatown', pos: [1.2853, 103.8447], routes: ROUTES.slice(4), on: ago(12, 'day') }),
  point({ description: '(Bus Bay) Maxwell Bus Bay, Maxwell Food Centre, 1 Kadayanallur St, Singapore 069184', landmarkType: 'Bus Bay', name: 'Maxwell Bus Bay', address: 'Maxwell Food Centre, 1 Kadayanallur St, Singapore 069184', postal: '069184', town: 'Chinatown', pos: [1.2804, 103.8447], routes: ROUTES.slice(1, 2), on: ago(15, 'day') }),
  point({ description: '(Roadside) Opposite Clarke Quay Central, 3 River Valley Rd, Singapore 179024', landmarkType: 'Roadside', roadsidePrefix: 'Opposite', roadsideSuffix: 'Clarke Quay Central', address: '3 River Valley Rd, Singapore 179024', postal: '179024', town: 'Clarke Quay', pos: [1.2906, 103.8463], routes: [], on: ago(21, 'day') }),
  point({ description: '10 Bayfront Ave, Singapore 018956', landmarkType: 'Other', address: '10 Bayfront Ave, Singapore 018956', postal: '018956', town: 'Marina Bay', pos: [1.2834, 103.8599], routes: ROUTES.slice(0, 1), on: ago(26, 'day') }),
  point({ description: '(Bus Stop) Bugis Stn Exit A , Victoria St', landmarkType: 'Bus Stop', name: 'Bugis Stn Exit A', address: 'Victoria St', postal: '188021', town: 'Bugis', pos: [1.3004, 103.8558], routes: ROUTES.slice(3, 5), on: ago(33, 'day') }),
  point({ description: '(Taxi Stand) Taxi Stand T12 Tanjong Pagar Centre , Wallich St', landmarkType: 'Taxi Stand', name: 'Taxi Stand T12 Tanjong Pagar Centre', address: 'Wallich St', postal: '078884', town: 'Tanjong Pagar', pos: [1.2766, 103.8459], routes: [], on: ago(40, 'day') }),
  point({ description: '(Outside gate) The Seaview, 41 Amber Rd, Singapore 439886', landmarkType: 'Building', name: 'The Seaview', buildingDetail: 'Outside gate', address: '41 Amber Rd, Singapore 439886', postal: '439886', town: 'Marine Parade', pos: [1.3017, 103.9017], routes: ROUTES.slice(0, 2), on: ago(47, 'day') }),
  point({ description: '(Bus Stop) Opp Maxwell Food Ctr , South Bridge Rd', landmarkType: 'Bus Stop', name: 'Opp Maxwell Food Ctr', address: 'South Bridge Rd', postal: '069184', town: 'Chinatown', pos: [1.2804, 103.8444], routes: ROUTES.slice(2, 3), on: ago(55, 'day') }),
]

export const findPoint = (id?: string) => POINTS.find((p) => p.id === id)

export const fmtDate = (iso: string) => dayjs(iso).format('DD MMM YYYY')
export const fmtDateTime = (iso: string) => dayjs(iso).format('DD MMM YYYY, h:mma')
export const agoLabel = (iso: string) => dayjs(iso).fromNow()

/**
 * The auto-built Point Description. Bus stop / taxi stand follow production exactly
 * (RPM-04..06): "(Bus Stop) <name> , <road of the chosen stop>", which reads
 * "(Bus Stop) - , undefined" before a stop is chosen. Other types follow MOVE-735.
 */
export function buildDescription(v: Partial<FormValues>): string {
  const type = v.landmarkType
  if (!type) return ''
  if (type === 'Bus Stop' || type === 'Taxi Stand') {
    const stop = (type === 'Bus Stop' ? BUS_STOPS : TAXI_STANDS).find((s) => s.name === v.name)
    return `(${type}) ${v.name || '-'} , ${String(stop?.road)}`
  }
  const address = v.address ?? ''
  if (type === 'Building') return `(${v.buildingDetail || '-'}) ${v.name ?? ''}, ${address}`
  if (type === 'Bus Bay') return `(Bus Bay) ${v.name ?? ''}, ${address}`
  if (type === 'Roadside') return `(Roadside) ${[v.roadsidePrefix, v.roadsideSuffix].filter(Boolean).join(' ')}, ${address}`
  return address
}

export interface FormValues {
  address: string
  landmarkType: LandmarkType
  name?: string
  buildingDetail?: string
  roadsidePrefix?: string
  roadsideSuffix?: string
  town: string
  description: string
}

/** Distance in metres (equirectangular, fine for 5 m checks). */
export function metres(a: LatLng, b: LatLng) {
  const k = Math.PI / 180
  const x = (b[1] - a[1]) * k * Math.cos(((a[0] + b[0]) / 2) * k)
  const y = (b[0] - a[0]) * k
  return Math.sqrt(x * x + y * y) * 6371000
}
export const nearbyPoint = (pos: LatLng, exceptId?: string) => POINTS.find((p) => p.id !== exceptId && metres(p.pos, pos) <= 5)

const FIELD_LABEL: Record<string, string> = {
  address: 'Address', landmarkType: 'Landmark Type', name: 'Name', buildingDetail: 'Additional Details', roadsidePrefix: 'Roadside Details', roadsideSuffix: 'Roadside Details',
  town: 'Town', description: 'Point Description', pos: 'Point Coordinates', image: 'Point Image',
}
const NAME_LABEL: Partial<Record<LandmarkType, string>> = { 'Bus Stop': 'Bus Stop Name', 'Taxi Stand': 'Taxi Stand Name', Building: 'Building Name', 'Bus Bay': 'Bus Bay Name' }
export const nameLabel = (t?: LandmarkType) => (t && NAME_LABEL[t]) || 'Name'

export function createPoint(v: FormValues, pos: LatLng, image: string | undefined, by = 'Daniel Roy'): RoutePoint {
  const on = dayjs().toISOString()
  seq += 1
  const p: RoutePoint = {
    id: `RP-${String(seq).padStart(4, '0')}`, ...v, postal: ADDRESSES.find((a) => a.label === v.address)?.postal, pos, image, routes: [],
    created: { on, by }, updated: { on, by }, history: [{ on, by, type: 'Create', field: '-', from: '-', to: v.description }],
  }
  POINTS.unshift(p)
  return p
}

export function updatePoint(id: string, v: FormValues, pos: LatLng, image: string | undefined, by = 'Daniel Roy') {
  const p = findPoint(id)
  if (!p) return
  const on = dayjs().toISOString()
  const before: Record<string, string> = { ...(p as unknown as Record<string, string>), pos: p.pos.join(', '), image: p.image ? 'Image' : '-' }
  const after: Record<string, string> = { ...(v as unknown as Record<string, string>), pos: pos.join(', '), image: image ? 'Image' : '-' }
  const changed = Object.keys(FIELD_LABEL).filter((k) => (before[k] ?? '') !== (after[k] ?? ''))
  for (const k of changed) {
    const label = k === 'name' ? nameLabel(v.landmarkType) : FIELD_LABEL[k]
    p.history.unshift({ on, by, type: `Edit ${label}`, field: label, from: before[k] || '-', to: after[k] || '-' })
  }
  Object.assign(p, v, { pos, image, updated: { on, by } })
}

export function deletePoint(id: string) {
  const i = POINTS.findIndex((p) => p.id === id)
  if (i >= 0) POINTS.splice(i, 1)
}
