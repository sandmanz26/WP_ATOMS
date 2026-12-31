// Service & Maintenance mock data, read off the production screenshots SM-* (docs/screens).
// The module's clock is fixed at 07 Dec 2026, 3:58 PM: the day the screenshots were taken,
// so "5 months ago" and the default Last Updated range read as they do in production.

import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

export const NOW = '2026-12-07T15:58:00'
export const CURRENT_USER = 'Roy Daniel'

export type SmStatus = 'Draft' | 'Pending Review' | 'Reviewed'

export interface HistoryItem {
  at: string
  by: string
  title: string
  from: string
  to: string
  /** Dot colour: create (green), update (blue), edit (orange). */
  kind: 'create' | 'update' | 'edit'
  /** Why an incident was cancelled or reopened. */
  reason?: string
}

export interface SmRecord {
  sno: string
  startDate: string
  startTime: string
  endDate?: string
  endTime?: string
  jobType: string
  vehicle: string
  driver: string
  location: string
  remarks: string
  attachment?: string
  status: SmStatus
  /** Checklist category → ticked items. */
  checklist: Record<string, string[]>
  /** Tyre name → what the form asks per tyre. */
  tyres?: Record<string, { depth?: string; condition?: string }>
  /** The descriptions typed under Damage and Replacement in the form. */
  damage?: string[]
  replacement?: string[]
  created: { on: string; by: string }
  updated: { on: string; by: string }
  reviewed?: { on: string; by: string }
  history: HistoryItem[]
}

export const JOB_TYPES = ['Repair', 'Diagnostic / Checking', 'Servicing']
export const VEHICLES = ['PA3959AA', 'PA3959AB', 'PCX92412']
export const DRIVERS = ['NA', 'Johnny Tim', 'Diem Huong']
export const LOCATIONS = ['Workshop', 'On-site']
export const SM_STATUSES: SmStatus[] = ['Draft', 'Pending Review', 'Reviewed']

export const CHECKLIST = [
  'Air Conditioning', 'Air System', 'Auto Transmission', 'Body / Furnishing', 'Clutch',
  'Cooling System', 'Electrical & Lighting System', 'Engine', 'Exhaust System', 'Fuel System',
  'Instrument Panel', 'Lubrication / Filter', 'Road Test', 'Smoke Check', 'Steering & Suspension',
  'Transmission System',
]
/** The items inside each checklist category are not in the screenshots (assumption). */
export const CHECKLIST_ITEMS = ['Inspected', 'Cleaned', 'Adjusted', 'Topped up', 'Replaced']

export const TYRES = [
  'Front left tyre (前左轮胎)', 'Front right tyre (前右轮胎)', 'Rear left INNER tyre (后左内轮胎)',
  'Rear left OUTER tyre (后左外轮胎)', 'Rear right INNER tyre (后右内轮胎)', 'Rear right OUTER tyre (后右外轮胎)',
]

const draft = (sno: string, start: string, jobType: string, vehicle: string, updated: string, remarks = ''): SmRecord => ({
  sno, startDate: start.slice(0, 10), startTime: start.slice(11, 16), jobType, vehicle, driver: 'NA', location: 'Workshop', remarks,
  status: 'Draft', checklist: {},
  created: { on: start, by: 'Lau Cheryl' }, updated: { on: updated, by: 'Lau Cheryl' },
  history: [{ at: start, by: 'Lau Cheryl', title: 'Create Service & maintenance status', from: '-', to: 'Draft', kind: 'create' }],
})

/** The 7 records of SM-LST-01. */
function baseRecords(): SmRecord[] {
  return [
    draft('SVC-2026-180154716', '2026-06-29T10:15:00', 'Repair', 'PA3959AA', '2026-06-30T09:00:00'),
    draft('SVC-2026-180121502', '2026-06-29T10:12:00', 'Diagnostic / Checking', 'PA3959AB', '2026-06-29T10:40:00'),
    draft('SVC-2026-180114013', '2026-06-29T10:11:00', 'Repair', 'PA3959AB', '2026-06-29T10:35:00'),
    {
      sno: 'SVC-2026-175132811', startDate: '2026-06-24', startTime: '13:16', endDate: '2026-06-24', endTime: '13:17',
      jobType: 'Servicing', vehicle: 'PA3959AB', driver: 'NA', location: 'Workshop', remarks: '', status: 'Reviewed', checklist: {},
      created: { on: '2026-06-24T12:28:00', by: 'Lau Cheryl' },
      updated: { on: '2026-06-29T10:29:00', by: 'Lau Cheryl' },
      reviewed: { on: '2026-06-29T11:29:00', by: 'Tan Diana' },
      history: [
        { at: '2026-06-29T10:29:00', by: 'Tan Diana', title: 'Updated Service Status', from: 'Pending Review', to: 'Reviewed', kind: 'update' },
        { at: '2026-06-24T12:28:00', by: 'Lau Cheryl', title: 'Create Service & maintenance status', from: '-', to: 'Pending Review', kind: 'create' },
      ],
    },
    draft('SVC-2026-175173659', '2026-06-24T11:00:00', 'Repair', 'PCX92412', '2026-06-28T09:00:00'),
    draft('SVC-0001-001000000', '2026-06-24T10:00:00', 'Diagnostic / Checking', 'PA3959AB', '2026-06-24T17:00:00', 'aaaa'),
    draft('SVC-2026-175153254', '2026-06-24T09:00:00', 'Repair', 'PCX92412', '2026-06-24T16:00:00'),
  ]
}

export const NEW_SNO = 'SVC-2026-341165810'

/** The record created during the production session (SM-CRT-05 onwards), with the remark of each screenshot. */
function createdRecord(remarks: string, edited: boolean): SmRecord {
  const history: HistoryItem[] = [
    { at: '2026-12-07T15:58:00', by: CURRENT_USER, title: 'Create Service & maintenance status', from: '-', to: 'Draft', kind: 'create' },
  ]
  if (edited) history.unshift({ at: '2026-12-07T15:58:30', by: CURRENT_USER, title: 'Updated Remarks', from: 'QATEST remark recapture', to: 'QATEST remark edited', kind: 'update' })
  return {
    sno: NEW_SNO, startDate: '2026-12-07', startTime: '15:57', jobType: 'Repair', vehicle: 'PA3959AB', driver: 'NA', location: 'Workshop',
    remarks, status: 'Draft', checklist: {},
    created: { on: '2026-12-07T15:58:00', by: CURRENT_USER }, updated: { on: '2026-12-07T15:58:30', by: CURRENT_USER }, history,
  }
}

/**
 * Seeds for the module. `with` adds the record created in production: `recapture` as listed
 * right after create (SM-CRT-05), `edited` after the edit (SM-EDT-03), `blank` as its details
 * page shows it (SM-DTL-04, remarks "-").
 */
export function smSeed(withNew?: 'recapture' | 'edited' | 'blank'): SmRecord[] {
  const base = baseRecords()
  if (!withNew) return base
  const remarks = withNew === 'recapture' ? 'QATEST remark recapture' : withNew === 'edited' ? 'QATEST remark edited' : ''
  return [createdRecord(remarks, withNew !== 'recapture'), ...base]
}

export const fmtDate = (iso?: string) => (iso ? dayjs(iso).format('DD MMM YYYY') : '-')
export const fmtTime = (hhmm?: string) => (hhmm ? dayjs(`2000-01-01T${hhmm}`).format('h:mm A') : '-')
export const ago = (iso: string) => (dayjs(iso).isAfter(dayjs(NOW).subtract(1, 'minute')) ? 'a few seconds ago' : dayjs(iso).from(NOW))
let tick = 0
/** A timestamp for a change made now: the fixed clock plus a second per change, so newest stays first. */
export const stamp = () => dayjs(NOW).add(++tick, 'second').format('YYYY-MM-DDTHH:mm:ss')
/** "29 Jun 2026, 10:29 am" as in Additional Information. */
export const fmtStamp = (iso: string) => dayjs(iso).format('DD MMM YYYY, h:mm a')
/** "07 Dec 2026, 03:58 PM" as in Change History. */
export const fmtHistory = (iso: string) => dayjs(iso).format('DD MMM YYYY, hh:mm A')

export function newSno(existing: SmRecord[]) {
  if (!existing.some((r) => r.sno === NEW_SNO)) return NEW_SNO
  return `SVC-2026-${String(Math.floor(100000000 + Math.random() * 899999999))}`
}
