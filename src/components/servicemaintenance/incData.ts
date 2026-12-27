// Incidents mock data, read off the production screenshots INC-* (docs/screens).
// Same fixed clock as Service & Maintenance (07 Dec 2026).

import dayjs from 'dayjs'
import { LONG, PEOPLE } from '../detailmix/samples'
import { CURRENT_USER, NOW, type HistoryItem } from './smData'

export type IncStatus = 'Open' | 'Reopen' | 'Closed' | 'Cancelled'

export interface Schedule {
  id: string
  startTime: string
  customerCode: string
  customer: string
  routeType: string
  routeCode: string
  busLabel: string
  fleetOwner: string
  vehicle: string
  driver: string
  tripStatus: string
}

export interface TaxiClaim {
  claimDate: string
  receipt: string
  amount: number
  attachment: string
  remarks: string
  voucher: string
  status: 'Unpaid' | 'Paid'
}

export interface Incident {
  no: string
  reportedDate: string
  reportedTime: string
  reportedBy: string
  incidentDate: string
  liableParty: string
  otherParties: string[]
  reason: string
  remarks: string
  categories: { category: string; offence: string }[]
  schedule?: Schedule
  weather?: string
  road?: string
  visibility?: string
  timeline: { date: string; time: string; description: string; attachment?: string }[]
  response: string
  attachments: { label: string; file: string }[]
  penaltyAmount?: number
  performance?: string
  finalActions: string[]
  penaltyRemarks: string
  taxiClaims: TaxiClaim[]
  status: IncStatus
  created: { on: string; by: string }
  updated: { on: string; by: string }
  resolvedOn?: string
  history: HistoryItem[]
}

/** UAT's two linked dropdowns, word for word and in its order (read 24 Dec 2026, typos kept). */
export const OFFENCES: Record<string, string[]> = {
  "Accident": [
    "Due to driver's fault",
    "Due to third-party's fault",
  ],
  "Administrative": [
    "Failure to adhere to / respond to notification by Westpoint Operations staff",
    "Failure to display customer's company logo or route list",
    "Incorrect display of customer's company logo or route list",
    "Medical Leave",
    "No mask / No hand sanitiser / No bus disinfection",
    "Providing bus with incorrect capacity (Did not notify Westpoint)",
    "Providing bus with incorrect capacity (Notify Westpoint & Customer agree on temporary changes)",
    "Unauthorized personnel on the bus (customers' behavior)",
    "Urgent Leave (Personal matter)",
    "Traffic Offense (illegal parking, beating red light, illegal U Turn)",
    "Driving under the influence of alcohol or illegal substances (immediate removal)",
  ],
  "Bus Attendant": [
    "Allowing bus to move off without securing / failing to secure the child's seat belt",
    "Dozing off on the bus whilst children are on board",
    "Offering of food or gifts to children on the bus",
    "Using mobile device whilst children are on board",
  ],
  "Safeguarding": [
    "Dropping Student without receiving guardian (small children)",
    "Verbal abuse to student",
    "Physical abuse to student",
    "Arguing / confrontation among adults infront of children",
    "Physical Contact with children (hugging, kissing, inappropriate touching)",
  ],
  "Bus Condition": [
    "(tire puncture, brake failure, door failure, cracked fixtures, broken glass, etc.)",
    "Air-conditioning failure / Lack of coolness",
    "Engine issues",
    "Failure of essential operating component",
    "Signal lights issue",
    "Foul Smell (Tobacco, excessive car freshener/perfume, strong odor)",
    "Untidy or dirty interior (seats, flooring, cabin lights, steps, overhead compartments, safety belts, windows, aircon vents)",
    "Vehicle breakdown (Advanced notification provided to Westpoint)",
    "Vehicle conditions (Advance notifications provided to Westpoint) – Connecting trips",
    "Water leaking (due to rain)",
  ],
  "Customer Behavior": [
    "Customer did not notify Westpoint of additional stops ahead of time",
    "Customer misplaced items on the bus",
    "Customer missed pick up / drop-off point",
    "Did not fasten seat belts",
    "Littering on the bus",
    "No passengers at the pick-up point",
    "Overcapacity",
    "Spilled Food / drinks on the bus",
  ],
  "Driver Conduct": [
    "Failure to provide advance notification to Westpoint (3 hours before pick-up time)",
    "Failure to provide incident report (post-incident; must submit within 24 hours)",
    "Intentional harsh braking",
    "Loud music in vehicle / Non-English music in vehicle",
    "Missing pick-up / Drop off point(s)",
    "Rudeness (Misusing vehicle horn)",
    "Rudeness (Raising of voice)",
    "Rudeness (Using abusive language)",
    "Rudeness (Verbal/Physical confrontation of customer)",
    "Unauthorized detour(s)",
    "Unauthorized stop(s)",
    "Unauthorized personnel on the bus",
    "Unkempt appearance",
    "Grooming / Appearance (Company Uniform, Proper Footwear, Pants, Vest)",
  ],
  "Emergency Action": [
    "Last minute change of bus",
  ],
  "Feedback": [
    "-",
  ],
  "Mechanic Conduct": [
    "(tire puncture, brake failure, cracked fixtures, broken glass, etc.)",
    "Failure of essential operating component within one week of servicing",
    "Messy workshop",
  ],
  "Operations": [
    "Did not update route list within 24 hours of route completion (no trip affected)",
    "Failure to schedule bus",
    "Relaying incorrect information to sub-con (no trip affected)",
    "Relaying incorrect information to sub-con + did not update route list (trip affected)",
    "Sending incorrect information to customer(s)",
    "Failure to provide updated Bus and Driver Details",
  ],
  "Punctuality": [
    "10 minutes after stipulated pick-up time (Did not notify Westpoint)",
    "more than 5 minutes after stipulated pick-up time (Notify Westpoint)",
    "5 minutes earlier than stipulated pick-up time / 10 minutes after stipulated pick-up time (Notified Westpoint)",
    "Moving off timing different from stipulated time",
    "No-show (Westpoint NOT notified in advance)",
    "No-show (Westpoint notified in advance)",
    "Punctuality (Advance notifications provided to Westpoint) – Connecting Trip",
  ],
  "Safety": [
    "Damaged or non-functioning seatbelts",
    "Drifting between lanes on the road",
    "Driving above speed limit",
    "Driving in a manner that endangers passengers or other road users",
    "Moving off without checking all passengers have been seated",
    "Moving off without closing all doors",
    "No First Aid box and/or Fire Extinguishers",
    "Smoking while operating vehicle",
    "Swerving of vehicle",
    "Unsafe practices in the workshop",
    "Using mobile device whilst operating vehicle",
    "Not wearing seat belt",
    "Driving withHealth condition / Unwell",
  ],
  "Non-WestPoint Resource": [
    "Using non-registered Fleet Owner / Fleet Code / Driver",
  ],
}
export const CATEGORIES = Object.keys(OFFENCES)
/** Liable Party and Other Parties Involved pick from the same grouped list of records: a sub-contractor, one of its drivers or our own
 *  staff. Never a customer, never free text. People and companies are made up. */
export const PARTIES: Record<string, string[]> = {
  'Sub-contractor': ['Advan Transport & Trading Pte Ltd', 'Sava Leisure (Pte) Ltd', LONG.owner],
  'Sub-contractor Driver': ['Johnny Tim', 'Cindy | Diem Huong', ...PEOPLE.slice(0, 8)],
  'Tenant Staff': ['XY', ...PEOPLE.slice(8)],
}
export const PARTY_OPTIONS = Object.entries(PARTIES).map(([label, names]) => ({ label, options: names.map((v) => ({ value: v, label: v })) }))
/** Only our own staff can get a Performance Adjustment. */
export const isStaff = (party?: string) => !!party && PARTIES['Tenant Staff'].includes(party)
export const WEATHER = ['Cloudy', 'Clear', 'Rain', 'Heavy Rain']
export const ROAD = ['Dry', 'Wet', 'Slippery', 'Construction']
export const VISIBILITY = ['Clear', 'Low', 'Poor']
export const PENDING = 'Pending'
/** Pending stands alone; the others can be combined. */
export const FINAL_ACTIONS = [PENDING, 'Verbal Warning', 'Issue of Warning Letter', 'Deduction', 'Suspend Sub-contractor', 'No Future Action Required']
export const ADJUSTMENTS = ['Penalty', 'Incentive']
/** UAT's form has no status field for a claim. Assumed: it is paid once it has a voucher number. */
export const claimStatusOf = (voucher: string): TaxiClaim['status'] => (voucher && voucher !== '-' ? 'Paid' : 'Unpaid')
export const INC_STATUSES: IncStatus[] = ['Open', 'Reopen', 'Closed', 'Cancelled']

const ADVAN = 'Advan Transport & Trading Pte Ltd'
const SAVA = 'Sava Leisure (Pte) Ltd'

export const SCHEDULES: Schedule[] = [
  { id: 's1', startTime: '06:00', customerCode: 'Testing Customer 01', customer: 'Testing Customer 01', routeType: 'Office Out', routeCode: 'A&A East', busLabel: 'A&A East', fleetOwner: ADVAN, vehicle: 'PA0001D (24)', driver: 'Johnny Tim', tripStatus: 'Active' },
  { id: 's2', startTime: '06:00', customerCode: 'Testing Customer 01', customer: 'Testing Customer 01', routeType: 'Office In', routeCode: 'A&A East', busLabel: 'A&A East', fleetOwner: SAVA, vehicle: 'PA3388G (12)', driver: 'Cindy | Diem Huong', tripStatus: 'Active' },
  { id: 's3', startTime: '07:30', customerCode: 'A & A', customer: 'A & A', routeType: 'Office In', routeCode: 'A&A East', busLabel: 'A&A East', fleetOwner: SAVA, vehicle: '-', driver: '-', tripStatus: 'Active' },
]

const created = (no: string, at: string, by = 'Lau Cheryl'): HistoryItem[] => [
  { at, by, title: 'Create Incident Status', from: '-', to: 'Open', kind: 'create' },
]

function base(no: string, p: Partial<Incident> & Pick<Incident, 'reportedDate' | 'incidentDate' | 'status' | 'categories'>, updated: string): Incident {
  return {
    no, reportedTime: '16:41', reportedBy: 'Cindy', liableParty: 'XY', otherParties: [], reason: '', remarks: '', timeline: [],
    response: '', attachments: [], finalActions: ['Pending'], penaltyRemarks: '', taxiClaims: [],
    created: { on: `${p.reportedDate}T15:42:00`, by: 'Lau Cheryl' }, updated: { on: updated, by: 'Lau Cheryl' },
    history: created(no, `${p.reportedDate}T15:42:00`),
    ...p,
  }
}

/** The status change of a cancelled or reopened incident, as UAT's Additional Information needs it. */
const turned = (to: 'Cancelled' | 'Reopen', reported: string, at: string, reason: string): HistoryItem[] => [
  { at, by: 'Lau Cheryl', title: 'Updated Incident Status', from: to === 'Reopen' ? 'Closed' : 'Open', to, kind: 'update', reason },
  ...created('', `${reported}T15:42:00`),
]

const claim = (date: string, amount: number): TaxiClaim => ({ claimDate: date, receipt: `${date}T08:15:00`, amount, attachment: 'receipt.jpg', remarks: 'Taxi to office', voucher: '-', status: 'Unpaid' })

/** Listing order of INC-LST-01 (newest last-updated does not come first in production; kept as is). */
export function incSeed(): Incident[] {
  return [
    base('INC-2026-180115040', { reportedDate: '2026-06-29', incidentDate: '2026-06-28', status: 'Cancelled', categories: [{ category: 'Punctuality', offence: '10 minutes after stipulated pick-up time (Did not notify Westpoint)' }], liableParty: '-', history: turned('Cancelled', '2026-06-29', '2026-10-14T10:00:00', 'Reported twice') }, '2026-10-14T10:00:00'),
    base('INC-2026-240092549', {
      reportedDate: '2026-08-28', incidentDate: '2026-08-23', status: 'Open', liableParty: ADVAN, schedule: SCHEDULES[0],
      categories: [{ category: 'Accident', offence: "Due to third-party's fault" }],
      // Filled in on purpose (23 Dec 2026): one incident with every field, so the mix-and-match styles can be judged.
      otherParties: ['Johnny Tim', 'Nur Aisyah'], remarks: 'A van touched the rear left bumper while the bus was waiting at the pick-up point. Nobody was hurt.',
      reason: 'The bus was held back for a short check after a minor contact with another vehicle.',
      weather: 'Rain', road: 'Wet', visibility: 'Clear',
      timeline: [
        { date: '2026-08-23', time: '05:48', description: 'The van made contact with the rear left bumper at the pick-up point.', attachment: 'bumper.jpg' },
        { date: '2026-08-23', time: '05:55', description: 'Driver called the operations team and took photos.' },
        { date: '2026-08-23', time: '06:20', description: 'Two passengers were sent on by taxi. The bus left after a safety check.' },
        { date: '2026-08-24', time: '10:30', description: 'Fleet Owner confirmed the bus is safe to run and asked for a repair quote.' },
      ],
      response: 'The customer was informed on the same day. The Fleet Owner will send the repair quote and the statement of the other vehicle\u2019s owner.',
      attachments: [{ label: 'Photos', file: 'accident-photos.pdf' }, { label: 'Driver statement', file: 'statement.pdf' }],
      // Paid, so the Unpaid Taxi Claims card on the listing keeps its number.
      taxiClaims: [
        { claimDate: '2026-08-23', receipt: '2026-08-23T06:52:00', amount: 21.4, attachment: 'receipt-1.jpg', remarks: 'Taxi to office', voucher: 'PV-2026-0823', status: 'Paid' },
        { claimDate: '2026-08-24', receipt: '2026-08-23T07:05:00', amount: 19.8, attachment: 'receipt-2.jpg', remarks: 'Taxi to office', voucher: 'PV-2026-0824', status: 'Paid' },
      ],
    }, '2026-08-28T12:00:00'),
    base('INC-2026-180223122', {
      reportedDate: '2026-06-29', incidentDate: '2026-06-29', status: 'Reopen', liableParty: SAVA, schedule: SCHEDULES[1],
      categories: [{ category: 'Bus Attendant', offence: 'Using mobile device whilst children are on board' }], taxiClaims: [claim('2026-06-29', 18.5)], history: turned('Reopen', '2026-06-29', '2026-08-27T12:00:00', 'A taxi claim came in later'),
    }, '2026-08-27T12:00:00'),
    {
      ...base('INC-2026-237164232', {
        reportedDate: '2026-08-19', reportedTime: '16:43', incidentDate: '2026-08-20', status: 'Open', liableParty: 'XY', schedule: SCHEDULES[0],
        categories: [{ category: 'Customer Behavior', offence: 'Overcapacity' }],
        weather: 'Cloudy', road: 'Dry', visibility: 'Clear', timeline: [{ date: '2026-08-24', time: '16:42', description: '' }],
      }, '2026-08-25T15:47:00'),
      created: { on: '2026-08-25T15:42:00', by: 'Lau Cheryl' },
      history: [
        { at: '2026-08-25T15:47:00', by: 'Lau Cheryl', title: 'Edit Reported Date', from: '25 Aug 2026', to: '19 Aug 2026', kind: 'edit' },
        { at: '2026-08-25T15:47:00', by: 'Lau Cheryl', title: 'Edit Reported Time', from: '4:41 PM', to: '4:43 PM', kind: 'edit' },
        { at: '2026-08-25T15:47:00', by: 'Lau Cheryl', title: 'Edit Incident Date', from: '24 Aug 2026', to: '20 Aug 2026', kind: 'edit' },
        { at: '2026-08-25T15:47:00', by: 'Lau Cheryl', title: 'Manage Taxi Claims Fleet Owner', from: SAVA, to: ADVAN, kind: 'update' },
        { at: '2026-08-25T15:47:00', by: 'Lau Cheryl', title: 'Manage Taxi Claims Vehicle', from: 'PA3388G', to: 'PA0001D', kind: 'update' },
        { at: '2026-08-25T15:47:00', by: 'Lau Cheryl', title: 'Manage Taxi Claims Driver', from: 'Cindy | Diem Huong', to: 'Johnny Tim', kind: 'update' },
        { at: '2026-08-25T15:42:00', by: 'Lau Cheryl', title: 'Create Incident Status', from: '-', to: 'Open', kind: 'create' },
        { at: '2026-08-25T15:42:00', by: 'Lau Cheryl', title: 'Create Incident Status', from: '-', to: 'Open', kind: 'create' },
      ],
    },
    base('INC-2026-174153530', {
      reportedDate: '2026-06-23', incidentDate: '2026-06-21', status: 'Reopen', liableParty: SAVA, schedule: SCHEDULES[2],
      categories: [{ category: 'Punctuality', offence: 'No-show (Westpoint NOT notified in advance)' }], history: turned('Reopen', '2026-06-23', '2026-06-24T12:00:00', 'The customer sent more details'),
    }, '2026-06-24T12:00:00'),
    base('INC-2026-163134004', {
      reportedDate: '2026-06-12', incidentDate: '2026-06-11', status: 'Open', liableParty: SAVA,
      categories: [{ category: 'Accident', offence: "Due to driver's fault" }], taxiClaims: [claim('2026-06-12', 24)],
    }, '2026-06-12T12:00:00'),
  ]
}

export const UNRESOLVED: IncStatus[] = ['Open', 'Reopen']

export const HIGHLIGHTS: { key: string; label: string; match: (i: Incident) => boolean }[] = [
  { key: 'unresolved', label: 'Unresolved Incidents', match: (i) => UNRESOLVED.includes(i.status) },
  { key: 'unpaid', label: 'Unpaid Taxi Claims', match: (i) => i.taxiClaims.some((c) => c.status === 'Unpaid') },
  { key: 'resolved', label: 'Recently Resolved (Last 7 Days)', match: (i) => i.status === 'Closed' && !!i.resolvedOn && dayjs(NOW).diff(i.resolvedOn, 'day') < 7 },
  { key: 'month', label: 'Incidents This Month', match: (i) => dayjs(i.incidentDate).isSame(NOW, 'month') },
  { key: 'accidents', label: 'Accidents This Month', match: (i) => dayjs(i.incidentDate).isSame(NOW, 'month') && i.categories.some((c) => c.category === 'Accident') },
]

/** Unpaid taxi claims are counted per claim, as the card reads "2 Unpaid Taxi Claims". */
export function highlightCount(key: string, list: Incident[]) {
  if (key === 'unpaid') return list.flatMap((i) => i.taxiClaims).filter((c) => c.status === 'Unpaid').length
  return list.filter(HIGHLIGHTS.find((h) => h.key === key)!.match).length
}

export function newIncidentNo(existing: Incident[]) {
  let no = ''
  do no = `INC-2026-${String(Math.floor(100000000 + Math.random() * 899999999))}`
  while (existing.some((i) => i.no === no))
  return no
}

export { CURRENT_USER }
