// Operations Calendar mock data (production screenshots OPC-01…OPC-06, Figma Screen Compare 162:8).
// "Today" is fixed at 08 Dec 2026, the date highlighted in the screenshots.

export const TODAY = '2026-12-08'

/** Count shown in the red banner next to the title (OPC-01). */
export const UNASSIGNED_TRIPS_NEXT_7_DAYS = 78

export type EventTypeKey =
  | 'public-holiday' | 'leave' | 'service' | 'training' | 'company'
  | 'weekend' | 'subcon' | 'customer' | 'others'

export interface EventTypeDef {
  key: EventTypeKey
  label: string
  /** Fill of the round icon badge (legend chip, event chip, popover). */
  color: string
}

// Order and labels exactly as the legend in OPC-01.
export const EVENT_TYPES: EventTypeDef[] = [
  { key: 'public-holiday', label: 'Public Holiday', color: '#52c41a' },
  { key: 'leave', label: 'Leave', color: '#ffadd2' },
  { key: 'service', label: 'Service & Maintenance', color: '#ffd591' },
  { key: 'training', label: 'Driver Training', color: '#d3adf7' },
  { key: 'company', label: 'Company Event', color: '#ff7875' },
  { key: 'weekend', label: 'Weekend Shift', color: '#fff1a8' },
  { key: 'subcon', label: 'Sub-con Contract', color: '#adc6ff' },
  { key: 'customer', label: 'Customer Contract', color: '#87e8de' },
  { key: 'others', label: 'Others', color: '#d9d9d9' },
]

export const typeDef = (k: EventTypeKey) => EVENT_TYPES.find((t) => t.key === k)!

export interface Driver { id: string; name: string; staffNo: string }
export interface Vehicle { id: string; plate: string; model: string }

export const DRIVERS: Driver[] = [
  { id: 'd1', name: 'Tan Wei Ming', staffNo: 'BC1024' },
  { id: 'd2', name: 'Muhammad Faizal bin Rahman', staffNo: 'BC1031' },
  { id: 'd3', name: 'Lim Kok Hwa', staffNo: 'BC1047' },
  { id: 'd4', name: 'Rajesh s/o Krishnan', staffNo: 'BC1052' },
  { id: 'd5', name: 'Ong Siew Ling', staffNo: 'BC1068' },
  { id: 'd6', name: 'Goh Chee Keong', staffNo: 'BC1073' },
  { id: 'd7', name: 'Nur Aisyah binte Hassan', staffNo: 'BC1085' },
  { id: 'd8', name: 'Chua Boon Huat', staffNo: 'BC1092' },
]

export const VEHICLES: Vehicle[] = [
  { id: 'v1', plate: 'PD 1234 K', model: 'Volvo B9TL' },
  { id: 'v2', plate: 'PD 2087 B', model: 'Scania K230UB' },
  { id: 'v3', plate: 'PC 5521 J', model: 'Toyota Coaster' },
  { id: 'v4', plate: 'PD 3310 Z', model: 'MAN A22' },
  { id: 'v5', plate: 'PZ 8842 E', model: 'Mercedes-Benz Sprinter' },
  { id: 'v6', plate: 'PD 4471 H', model: 'Yutong E12' },
]

export interface Impacted { driverId?: string; vehicleId?: string }

export interface OpsEvent {
  id: string
  title: string
  type: EventTypeKey
  /** YYYY-MM-DD */
  startDate: string
  endDate?: string
  fullDay: boolean
  /** HH:mm, when not full day */
  startTime?: string
  endTime?: string
  impacted: Impacted[]
}

// Weeks 1–3 of December stay empty, as in the screenshots; the two Christmas Day
// entries on 25 Dec are the ones the Figma caption names.
export const INITIAL_EVENTS: OpsEvent[] = [
  { id: 'e1', title: 'Christmas Day', type: 'public-holiday', startDate: '2026-12-25', fullDay: true, impacted: [] },
  { id: 'e2', title: 'Christmas Day', type: 'public-holiday', startDate: '2026-12-25', fullDay: true, impacted: [] },
  {
    id: 'e3', title: 'Annual Leave – Tan Wei Ming', type: 'leave', startDate: '2026-12-28', endDate: '2026-12-31', fullDay: true,
    impacted: [{ driverId: 'd1' }],
  },
  {
    id: 'e4', title: 'Year-end Servicing PD 1234 K', type: 'service', startDate: '2026-12-29', fullDay: false,
    startTime: '08:00', endTime: '17:00', impacted: [{ vehicleId: 'v1' }],
  },
  {
    id: 'e5', title: 'Defensive Driving Refresher', type: 'training', startDate: '2026-12-30', fullDay: false,
    startTime: '09:00', endTime: '12:00', impacted: [{ driverId: 'd3' }, { driverId: 'd5' }],
  },
  { id: 'e6', title: "New Year's Day", type: 'public-holiday', startDate: '2027-01-01', fullDay: true, impacted: [] },
  {
    id: 'e7', title: 'Depot Dinner & Dance', type: 'company', startDate: '2027-01-15', fullDay: false,
    startTime: '18:30', endTime: '22:30', impacted: [],
  },
  { id: 'e8', title: 'Deepavali', type: 'public-holiday', startDate: '2026-11-08', fullDay: true, impacted: [] },
  {
    id: 'e9', title: 'NUS Shuttle Contract Renewal', type: 'customer', startDate: '2026-11-20', fullDay: true,
    impacted: [{ vehicleId: 'v2' }, { vehicleId: 'v4' }],
  },
]
