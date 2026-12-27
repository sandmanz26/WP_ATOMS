// Mock data for Passenger App Settings (App Management > Passenger User Account), from the
// production screenshots APM-03 and PUA-01 … PUA-08 (Figma Screen Compare 144:199 / 164:168).

import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

/** Production "today": 02 Dec 2026 reads "7 days ago", 09 Nov "a month ago" (PUA-03). */
export const TODAY = '2026-12-09T10:00:00'
export const CURRENT_USER = 'Daniel Roy'

export type Subscription = 'Paid' | 'Not Applicable'
export type TripSetting = 'Enable' | 'Disable'
export type AccountType = 'Individual' | 'Admin'

export interface Trip {
  id: string
  startTime: string
  routeCode: string
  busLabel: string
  firstPoint: string
  lastPoint: string
  status: 'Active' | 'Inactive'
}

export interface PassengerAccount {
  id: string
  type: AccountType
  name: string
  phone?: string
  email: string
  status: 'Active' | 'Inactive'
  lastOnline: string
  tripIds: string[]
}

export interface HistoryItem { at: string; by: string; title: string; detail: string }

export interface PassengerAppSetting {
  id: string
  customerCode: string
  registrationCode: string
  companyDisplayName: string
  subscription: Subscription
  linkedTrips: number
  tripIds: string[]
  startDate?: string
  endDate?: string
  tripSettings: TripSetting
  remarks?: string
  accounts: PassengerAccount[]
  updated: { on: string; by: string }
  created: { on: string; by: string }
  history: HistoryItem[]
}

const ST = 'In front of_ST Paper Resources Pte Ltd'
const trip = (id: string, startTime: string, routeCode: string, busLabel: string, firstPoint: string, lastPoint: string, status: Trip['status'] = 'Active'): Trip =>
  ({ id, startTime, routeCode, busLabel, firstPoint, lastPoint, status })

/** Trips as listed in the Linked Trips modal (PUA-06) and Create Account (PUA-07); 16 in all. */
export const TRIPS: Trip[] = [
  trip('t01', '5:00 AM', 'A&A East', 'A&A East', 'Bef Meiji Seika', 'Bencoolen Stn Exit B'),
  trip('t02', '10:00 AM', 'WP1', 'Westpoint', 'Opp Meiji Seika', ST),
  trip('t03', '3:30 PM', 'WP1', 'Westpoint', 'Opp Meiji Seika', ST),
  trip('t04', '4:00 PM', 'WP1', 'Westpoint', 'Opp Meiji Seika', ST),
  trip('t05', '9:15 AM', 'UAT', 'Digital UAT', 'Poh Wah Machinery & Trading Pte Ltd', ST, 'Inactive'),
  trip('t06', '1:30 PM', 'WP1', 'Westpoint', 'Opp Meiji Seika', ST),
  trip('t07', '1:00 PM', 'WP1', 'Westpoint', 'Opp Meiji Seika', ST),
  trip('t08', '12:00 PM', 'WP1', 'Westpoint', 'Opp Meiji Seika', ST),
  trip('t09', '12:30 PM', 'WP1', 'Westpoint', 'Opp Meiji Seika', ST),
  trip('t10', '8:37 PM', 'WP1', 'Westpoint', 'Opp Meiji Seika', ST, 'Inactive'),
  trip('t11', '11:45 AM', 'WP1', 'Westpoint', 'Opp Meiji Seika', ST),
  trip('t12', '6:00 PM', 'WP1', 'Westpoint', 'Opp Meiji Seika', ST),
  trip('t13', '4:30 PM', 'WP1', 'Westpoint', 'Opp Meiji Seika', ST),
  trip('t14', '12:15 PM', 'WP1', 'Westpoint', 'Opp Meiji Seika', ST),
  trip('t15', '11:59 AM', 'WP2', 'Westpoint', 'Opp Meiji Seika', ST),
  trip('t16', '5:32 PM', 'WP2', 'Westpoint', 'Opp Meiji Seika', ST),
]
const tripIds = (n: number) => TRIPS.slice(0, n).map((t) => t.id)

const acc = (id: string, type: AccountType, name: string, email: string, lastOnline: string, phone?: string, status: PassengerAccount['status'] = 'Active'): PassengerAccount =>
  ({ id, type, name, email, phone, status, lastOnline, tripIds: tripIds(4) })

const linkedTripHistory = (at: string, times: string[]): HistoryItem[] =>
  times.map((t) => ({ at, by: 'Lau Cheryl', title: 'Linked Trip', detail: `Westpoint - ${t}` }))

export const SEED: PassengerAppSetting[] = [
  {
    id: 's1', customerCode: 'A & A', registrationCode: '012345', companyDisplayName: 'A & A', subscription: 'Not Applicable',
    linkedTrips: 28, tripIds: tripIds(16), startDate: '2026-08-31', tripSettings: 'Enable',
    accounts: [
      acc('a1', 'Individual', 'Sample Passenger', 'passenger1@example.com', '2026-11-09T14:48:00'),
      acc('a2', 'Admin', 'Sample Admin', 'admin1@example.com', '2026-10-13T09:20:00'),
      acc('a3', 'Admin', 'Test Admin', 'admin2@example.com', '2026-12-02T08:05:00', '+6580001234'),
    ],
    updated: { on: '2026-11-09T14:48:00', by: 'Lau Cheryl' },
    created: { on: '2026-09-23T11:52:00', by: 'Tan Diana' },
    history: [
      ...linkedTripHistory('2026-11-09T14:48:00', ['11:45', '18:00', '16:30', '12:15', '11:59', '17:32']),
      ...linkedTripHistory('2026-10-30T16:10:00', ['11:59', '18:00', '17:32', '12:15', '11:45']),
      { at: '2026-09-23T11:52:00', by: 'Tan Diana', title: 'Created Passenger App Settings', detail: 'A & A' },
    ],
  },
  {
    id: 's2', customerCode: 'Westpointdigital', registrationCode: '111111', companyDisplayName: 'Westpointdigital', subscription: 'Paid',
    linkedTrips: 13, tripIds: tripIds(13), startDate: '2026-06-01', endDate: '2027-05-31', tripSettings: 'Enable',
    accounts: [
      acc('b1', 'Admin', 'Lim Wei Ling', 'weiling.lim@westpointdigital.com', '2026-12-08T17:40:00', '+6590004567'),
      acc('b2', 'Individual', 'Rahul Menon', 'rahul.menon@westpointdigital.com', '2026-12-05T08:12:00'),
      acc('b3', 'Individual', 'Siti Aminah', 'siti.aminah@westpointdigital.com', '2026-11-28T07:55:00', '+6590005432'),
      acc('b4', 'Individual', 'Jason Tan', 'jason.tan@westpointdigital.com', '2026-10-02T18:30:00'),
      acc('b5', 'Individual', 'Nur Hidayah', 'nur.hidayah@westpointdigital.com', '2026-09-14T07:10:00', '', 'Inactive'),
    ],
    updated: { on: '2026-10-06T10:15:00', by: 'Lau Cheryl' },
    created: { on: '2026-05-20T09:30:00', by: 'Tan Diana' },
    history: [
      ...linkedTripHistory('2026-10-06T10:15:00', ['10:00', '15:30', '16:00']),
      { at: '2026-05-20T09:30:00', by: 'Tan Diana', title: 'Created Passenger App Settings', detail: 'Westpointdigital' },
    ],
  },
  {
    id: 's3', customerCode: 'Westpointdigital', registrationCode: '123456', companyDisplayName: 'Westpointdigital', subscription: 'Paid',
    linkedTrips: 0, tripIds: [], startDate: '2026-07-20', tripSettings: 'Disable',
    accounts: [
      acc('c1', 'Admin', 'Chandra', 'chandra@westpointdigital.com', '2026-07-21T09:00:00'),
      acc('c2', 'Individual', 'Daniel Roy', 'daniel.roy@westpointdigital.com', '2026-07-20T15:45:00', '+6580002222'),
    ],
    updated: { on: '2026-07-20T15:02:00', by: 'Tan Diana' },
    created: { on: '2026-07-20T14:40:00', by: 'Tan Diana' },
    history: [{ at: '2026-07-20T14:40:00', by: 'Tan Diana', title: 'Created Passenger App Settings', detail: 'Westpointdigital' }],
  },
  {
    id: 's4', customerCode: 'Westpointdigital', registrationCode: '353662', companyDisplayName: 'Westpointdigital', subscription: 'Not Applicable',
    linkedTrips: 2, tripIds: tripIds(2), startDate: '2026-07-20', tripSettings: 'Enable',
    accounts: Array.from({ length: 8 }, (_, i) =>
      acc(`d${i + 1}`, i === 0 ? 'Admin' : 'Individual', ['Ong Bee Hoon', 'Kumar S', 'Grace Lee', 'Aung Ko', 'Mei Ling', 'Farid Hassan', 'Wong Kai', 'Priya Nair'][i],
        `user${i + 1}@example.com`, dayjs('2026-12-07T08:00:00').subtract(i * 9, 'day').format('YYYY-MM-DDTHH:mm:ss'))),
    updated: { on: '2026-07-20T11:30:00', by: 'Lau Cheryl' },
    created: { on: '2026-07-20T11:05:00', by: 'Lau Cheryl' },
    history: [
      ...linkedTripHistory('2026-07-20T11:30:00', ['10:00', '05:00']),
      { at: '2026-07-20T11:05:00', by: 'Lau Cheryl', title: 'Created Passenger App Settings', detail: 'Westpointdigital' },
    ],
  },
]

export const CUSTOMER_CODES = ['A & A', 'Westpointdigital', 'ST Paper Resources', 'Meiji Seika', 'Poh Wah Machinery']

export const ago = (iso: string) => dayjs(iso).from(dayjs(TODAY))
export const fmtDate = (iso?: string) => (iso ? dayjs(iso).format('DD MMM YYYY') : '-')
/** "09 Nov 2026, 2:48 pm"; production writes September as "Sept" (PUA-03 "23 Sept 2026"). */
export const fmtStamp = (iso: string) => dayjs(iso).format('DD MMM YYYY, h:mm a').replace(' Sep ', ' Sept ')
export const fmtHistory = (iso: string) => dayjs(iso).format('DD MMM YYYY, hh:mm A')
export const nowStamp = () => dayjs(TODAY).format('YYYY-MM-DDTHH:mm:ss')
