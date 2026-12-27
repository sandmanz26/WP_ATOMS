// Trips as listed on the UAT site, read on 23 Dec 2026 (listing, drawer and details page), newest update first.
// The schedule and history of QATEST-R1 (10:00 AM) and the stops of WP123 and QATEST-R1 come from the UAT screenshots
// of 7 Dec 2026 in Figma Screen Compare, page "Trips and Routes".
// Drivers are made up on purpose, and staff names are left out of the instructions: names and phone numbers of people are never copied from UAT. Test accounts
// ("Test Driver", "QATEST DriverG1") and the placeholders "Unassigned", "No vehicle" and "No location" are UAT's own.
import type { EditableField, TripType } from './tripsData'

/** Weekdays, 1 = Monday, or 'all' for every day. */
type Days = number[] | ['all']
type Driver = [name: string, vehicle: string, owner: string, start: string, end: string | undefined, days: Days]
export interface UatTrip {
  route?: string; customer?: string
  /** Left out: Not applicable. */
  booking?: 'Term' | 'Ad-hoc'
  /** Left out: Internal Ops. */
  type?: TripType
  contract?: string; time: [string, string]; pax: number
  /** No second date: no end date. */
  dates: [string, string?]; updated: string; created: string; instructions?: string; requests?: string
  schedules?: [start: string, end: string | undefined, days: Days, drivers?: Driver[]][]
  blackouts?: [start: string, end: string, reason?: string][]
  /** Edits, newest first. The rest of the history is not known. */
  history?: [on: string, field: string, from: string, to: string][]
  futureEdits?: [effectiveOn: string, field: EditableField, value: string | number, on: string][]
}

/** First and last point of every route a trip uses. */
export const UAT_ROUTE_ENDS: Record<string, [string, string]> = {
  'A&A East': ['(Bus Stop) Bef Meiji Seika , Bef Meiji Seika, Singapore', '(Bus Stop) Bencoolen Stn Exit B , Bras Basah Rd'],
  'A&A Toa Payoh': ['(Bus Stop) Woodleigh Stn Exit A , Upp S\'goon Rd HI', '(Inside gate) Westpoint Transit Pte Ltd, 2A Second Chin Bee Rd, Singapore 618781'],
  'A1': ['(Bus Bay) Boon Lay Way Bus Stop Bay 3, Jln Boon Lay', '(Bus Bay) Boon Lay Way Bus Stop Bay 3, Jln Boon Lay'],
  'DRROUTE': ['(NA) The Cathay, 2 Handy Rd, Singapore 229233', '(Bus Stop) Lakeside MRT Station (EW26), Singapore'],
  'Jurong Point': ['(Inside gate) Westpoint Transit Pte Ltd, 2A Second Chin Bee Rd, Singapore 618781', '(Drop off point) Juorng Point, Jurong West Ctrl 3'],
  'QATEST-R1': ['(Bus Stop) Bef Quality Rd , Chin Bee Dr', '(Bus Stop) Bef Quality Rd , Chin Bee Dr'],
  'QATEST-R3': ['QATEST Point 1 CH12', 'QATEST Point 2 CH12'],
  'UAT': ['(Outside gate) Poh Wah Machinery & Trading Pte Ltd, Poh Wah Machinery & Trading Pte Ltd', '(Roadside) In front of ST Paper Resources Pte Ltd, Third Chin Bee Rd'],
  'UAT-DANIEL-2': ['(NA) The Cathay, 2 Handy Rd, Singapore 229233', '(NA) The Cathay, 2 Handy Rd, Singapore 229233'],
  'UAT-Daniel': ['(Bus Stop) Bef Quality Rd , Chin Bee Dr', '(Outside gate) Checkpoint, Old Woodlands Checkpoint'],
  'UAT1': ['(Outside gate) Poh Wah Machinery & Trading Pte Ltd, Poh Wah Machinery & Trading Pte Ltd', '(Bus Stop) Bef Quality Rd , Chin Bee Dr'],
  'WP1': ['(Bus Stop) Opp Meiji Seika , Quality Rd', '(Roadside) In front of ST Paper Resources Pte Ltd, Third Chin Bee Rd'],
  'WP123': ['(Bus Stop) Aft Third Chin Bee Rd , Aft Third Chin Bee Rd, Singapore', '(Bus Stop) Bef Meiji Seika , Bef Meiji Seika, Singapore'],
  'WP124': ['(Bus Stop) Lakeside Stn , 201 Boon Lay Wy, Lakeside, Singapore 649845', '(Bus Stop) Bef Meiji Seika , Bef Meiji Seika, Singapore'],
}

/** Routes of which every stop is known: description, pax, minutes from the start, waiting time. */
export const UAT_STOPS: Record<string, [description: string, pax: number, offset: number, wait?: number][]> = {
  'QATEST-R1': [['(Bus Stop) Bef Quality Rd , Chin Bee Dr', 0, 0], ['(Bus Stop) Bef Quality Rd , Chin Bee Dr', 0, 0]],
  'WP123': [['(Bus Stop) Aft Third Chin Bee Rd , Aft Third Chin Bee Rd, Singapore', 5, 0, 5], ['(Bus Stop) Opp Kaily Packaging , Third Chin Bee Rd', 5, 6], ['(Bus Stop) Bef Meiji Seika , Bef Meiji Seika, Singapore', 0, 9]],
}

export const UAT_TRIPS: UatTrip[] = [
  { route: 'QATEST-R3', customer: 'QATEST01', time: ['07:00', '12:00'], pax: 10, dates: ['2026-12-15', '2026-12-31'], updated: '2026-12-14T06:45:00', created: '2026-12-14T06:45:00', schedules: [['2026-12-15', '2026-12-31', [1, 2, 3, 4, 5]]] },
  { route: 'QATEST-R1', customer: 'Testing Customer 01', time: ['00:00', '12:00'], pax: 30, dates: ['2026-12-28', '2026-12-31'], updated: '2026-12-12T00:27:00', created: '2026-12-12T00:27:00', schedules: [['2026-12-28', '2026-12-31', [1, 2, 3, 4], [['QATEST DriverG1', 'QATESTG01', 'Gojek Indonesia', '2026-12-28', '2026-12-31', [1, 2, 3, 4]]]]] },
  { customer: 'TB', booking: 'Term', type: 'Fixed', contract: 'CC-2026-342124145', time: ['04:00', '05:00'], pax: 23, dates: ['2027-01-01', '2027-05-31'], updated: '2026-12-08T13:04:00', created: '2026-12-08T11:41:00' },
  { customer: 'TB', booking: 'Term', type: 'Shuttle', contract: 'CC-2026-342124145', time: ['05:00', '07:00'], pax: 49, dates: ['2027-01-01', '2027-03-31'], updated: '2026-12-08T13:03:00', created: '2026-12-08T11:41:00' },
  { customer: 'TB', booking: 'Term', type: 'Disposal', contract: 'CC-2026-342124145', time: ['06:00', '07:00'], pax: 2, dates: ['2027-01-01', '2027-03-31'], updated: '2026-12-08T13:03:00', created: '2026-12-08T11:41:00' },
  { customer: 'TB', booking: 'Term', type: 'One-day', contract: 'CC-2026-342124157', time: ['05:00', '06:00'], pax: 23, dates: ['2027-01-01', '2027-01-01'], updated: '2026-12-08T11:41:00', created: '2026-12-08T11:41:00' },
  { customer: 'TB', booking: 'Term', type: 'Shuttle', contract: 'CC-2026-342124157', time: ['05:00', '07:00'], pax: 49, dates: ['2027-01-01'], updated: '2026-12-08T11:41:00', created: '2026-12-08T11:41:00' },
  { customer: 'TB', booking: 'Term', type: 'Disposal', contract: 'CC-2026-342124157', time: ['06:00', '07:00'], pax: 2, dates: ['2027-01-01'], updated: '2026-12-08T11:41:00', created: '2026-12-08T11:41:00' },
  { customer: 'TB', booking: 'Term', type: 'Fixed', contract: 'CC-2026-342124157', time: ['04:00', '05:00'], pax: 23, dates: ['2027-01-01'], updated: '2026-12-08T11:41:00', created: '2026-12-08T11:41:00' },
  { customer: 'TB', booking: 'Term', type: 'One-day', contract: 'CC-2026-342124145', time: ['05:00', '06:00'], pax: 23, dates: ['2027-01-01', '2027-01-01'], updated: '2026-12-08T11:41:00', created: '2026-12-08T11:41:00' },
  { customer: 'AHB', booking: 'Ad-hoc', type: 'Fixed', contract: 'CC-2026-342124135', time: ['02:00', '03:00'], pax: 23, dates: ['2027-01-01', '2027-12-31'], updated: '2026-12-08T11:41:00', created: '2026-12-08T11:41:00' },
  { customer: 'AHB', booking: 'Ad-hoc', type: 'One-day', contract: 'CC-2026-342124135', time: ['06:00', '07:00'], pax: 23, dates: ['2027-01-01', '2027-01-01'], updated: '2026-12-08T11:41:00', created: '2026-12-08T11:41:00' },
  { customer: 'AHB', booking: 'Ad-hoc', type: 'Disposal', contract: 'CC-2026-342124135', time: ['04:00', '05:00'], pax: 1, dates: ['2027-01-01', '2027-01-31'], updated: '2026-12-08T11:41:00', created: '2026-12-08T11:41:00' },
  { customer: 'AHB', booking: 'Ad-hoc', type: 'Shuttle', contract: 'CC-2026-342124135', time: ['03:00', '04:00'], pax: 49, dates: ['2027-01-01', '2027-12-31'], updated: '2026-12-08T11:41:00', created: '2026-12-08T11:41:00' },
  { customer: 'AHB', booking: 'Ad-hoc', type: 'Disposal', contract: 'CC-2026-342124115', time: ['17:27', '17:27'], pax: 1, dates: ['2027-01-01', '2027-12-31'], updated: '2026-12-08T11:41:00', created: '2026-12-08T11:41:00' },
  { customer: 'AHB', booking: 'Ad-hoc', type: 'Fixed', contract: 'CC-2026-342124115', time: ['17:23', '17:29'], pax: 23, dates: ['2027-01-01', '2027-12-31'], updated: '2026-12-08T11:41:00', created: '2026-12-08T11:41:00' },
  { customer: 'AHB', booking: 'Ad-hoc', type: 'One-day', contract: 'CC-2026-342124115', time: ['17:25', '20:25'], pax: 23, dates: ['2027-01-01', '2027-01-01'], updated: '2026-12-08T11:41:00', created: '2026-12-08T11:41:00' },
  { customer: 'AHB', booking: 'Ad-hoc', type: 'Shuttle', contract: 'CC-2026-342124115', time: ['17:26', '17:26'], pax: 40, dates: ['2027-01-01', '2027-12-31'], updated: '2026-12-08T11:41:00', created: '2026-12-08T11:41:00' },
  { customer: 'TB', booking: 'Term', type: 'Fixed', contract: 'CC-2026-342124055', time: ['04:00', '05:00'], pax: 23, dates: ['2027-01-01'], updated: '2026-12-08T11:40:00', created: '2026-12-08T11:40:00' },
  { customer: 'TB', booking: 'Term', type: 'Disposal', contract: 'CC-2026-342124055', time: ['06:00', '07:00'], pax: 2, dates: ['2027-01-01'], updated: '2026-12-08T11:40:00', created: '2026-12-08T11:40:00' },
  { customer: 'TB', booking: 'Term', type: 'Shuttle', contract: 'CC-2026-342124055', time: ['05:00', '07:00'], pax: 49, dates: ['2027-01-01'], updated: '2026-12-08T11:40:00', created: '2026-12-08T11:40:00' },
  { customer: 'AHB', booking: 'Ad-hoc', type: 'One-day', contract: 'CC-2026-342124047', time: ['06:00', '07:00'], pax: 23, dates: ['2027-01-01', '2027-01-01'], updated: '2026-12-08T11:40:00', created: '2026-12-08T11:40:00' },
  { customer: 'AHB', booking: 'Ad-hoc', type: 'Fixed', contract: 'CC-2026-342124047', time: ['02:00', '03:00'], pax: 23, dates: ['2027-01-01', '2027-12-31'], updated: '2026-12-08T11:40:00', created: '2026-12-08T11:40:00' },
  { customer: 'AHB', booking: 'Ad-hoc', type: 'Disposal', contract: 'CC-2026-342124047', time: ['04:00', '05:00'], pax: 1, dates: ['2027-01-01', '2027-01-31'], updated: '2026-12-08T11:40:00', created: '2026-12-08T11:40:00' },
  { customer: 'AHB', booking: 'Ad-hoc', type: 'Shuttle', contract: 'CC-2026-342124047', time: ['03:00', '04:00'], pax: 49, dates: ['2027-01-01', '2027-12-31'], updated: '2026-12-08T11:40:00', created: '2026-12-08T11:40:00' },
  { customer: 'A & A', time: ['23:00', '01:00'], pax: 23, dates: ['2026-12-07'], updated: '2026-12-07T11:18:00', created: '2026-12-07T11:18:00', schedules: [['2026-12-07', '2028-12-07', [1, 2, 3, 4, 5]]] },
  { route: 'QATEST-R1', customer: 'Testing Customer 01', time: ['10:00', '09:00'], pax: 10, dates: ['2026-12-07', '2026-12-11'], updated: '2026-12-04T00:16:00', created: '2026-12-03T23:42:00', instructions: 'QATEST trip - do not us v2e', schedules: [['2026-12-07', '2026-12-11', [1, 2], [['Unassigned', 'QATEST02', 'Digital Tester', '2026-12-07', '2026-12-11', [1]]]]], history: [['2026-12-04T00:16', 'Driver Assignment', 'QATEST02, Digital Tester [Mon to Tue] (07 Dec 2026 - 11 Dec 2026)', 'QATEST02, Digital Tester [Mon] (07 Dec 2026 - 11 Dec 2026)'], ['2026-12-04T00:04', 'Driver Assignment', 'QATEST02, Digital Tester [Mon] (07 Dec 2026 - 11 Dec 2026)', 'QATEST02, Digital Tester [Mon to Tue] (07 Dec 2026 - 11 Dec 2026)'], ['2026-12-03T23:59', 'Driver Assignment', 'QATEST02, Digital Tester [Mon to Tue] (07 Dec 2026 - 11 Dec 2026)', 'QATEST02, Digital Tester [Mon] (07 Dec 2026 - 11 Dec 2026)'], ['2026-12-03T23:55', 'Driver Assignment', '-', 'QATEST02, Digital Tester [Mon to Tue] (07 Dec 2026 - 11 Dec 2026)'], ['2026-12-03T23:53', 'Capacity', '40', '10'], ['2026-12-03T23:52', 'Instructions to Driver', 'QATEST trip - do not use', 'QATEST trip - do not us v2e']] },
  { customer: 'CQ009', booking: 'Ad-hoc', type: 'Fixed', contract: 'CC-2026-337214937', time: ['07:18', '07:25'], pax: 1, dates: ['2026-12-06', '2026-12-12'], updated: '2026-12-03T20:49:00', created: '2026-12-03T20:49:00' },
  { route: 'Jurong Point', customer: 'A & A', booking: 'Ad-hoc', type: 'One-day', contract: 'CC-2026-328142123', time: ['11:00', '11:22'], pax: 23, dates: ['2026-12-01', '2026-12-01'], updated: '2026-11-24T13:21:00', created: '2026-11-24T13:21:00' },
  { customer: 'A & A', booking: 'Term', type: 'Fixed', contract: 'CC-2026-327174607', time: ['17:43', '17:43'], pax: 23, dates: ['2027-01-01'], updated: '2026-11-23T16:46:00', created: '2026-11-23T16:46:00' },
  { route: 'UAT', customer: 'A & A', booking: 'Term', type: 'Fixed', contract: 'CC-2026-323160417', time: ['15:00', '15:23'], pax: 23, dates: ['2026-12-01'], updated: '2026-11-23T16:36:00', created: '2026-11-19T15:04:00', schedules: [['2026-12-01', '2026-12-31', [1, 2, 3, 4, 5]]] },
  { route: 'WP1', customer: 'A & A', time: ['16:30', '16:45'], pax: 10, dates: ['2026-11-09', '2026-11-13'], updated: '2026-11-09T14:44:00', created: '2026-11-09T10:37:00', instructions: 'Testing' },
  { route: 'WP1', customer: 'A & A', time: ['18:00', '18:15'], pax: 10, dates: ['2026-10-30', '2027-10-15'], updated: '2026-10-30T16:07:00', created: '2026-10-30T13:38:00', instructions: 'Testing', schedules: [['2026-10-30', '2027-10-15', [1, 2, 3, 4, 5], [['Kim Siyeon', 'PCX92412', 'WP Digimon', '2026-10-30', '2027-10-15', [1, 2, 3, 4, 5]]]]] },
  { route: 'WP1', customer: 'A & A', time: ['15:00', '15:15'], pax: 10, dates: ['2026-10-30', '2027-10-15'], updated: '2026-10-30T13:42:00', created: '2026-10-30T13:41:00', instructions: 'Testing', schedules: [['2026-10-30', '2027-10-15', [1, 2, 3, 4, 5], [['John Dee', 'PA3959A', 'WP Digimon', '2026-10-30', '2027-10-15', [1, 2, 3, 4, 5]]]]] },
  { route: 'DRROUTE', customer: 'blackwhitepink ltd', time: ['17:19', '19:15'], pax: 23, dates: ['2026-11-02'], updated: '2026-10-28T15:45:00', created: '2026-10-28T13:38:00', instructions: 'test', schedules: [['2026-11-02', '2028-11-02', [6, 7], [['Monica Kim', 'PA345X', 'Kaya Travel', '2026-11-02', '2028-11-02', [6, 7]]]]], futureEdits: [['2027-10-31', 'capacity', 45, '2026-10-28']] },
  { route: 'WP124', customer: 'Westpointdigital', time: ['15:53', '15:58'], pax: 10, dates: ['2026-10-15', '2026-10-16'], updated: '2026-10-15T13:53:00', created: '2026-10-15T11:49:00' },
  { route: 'WP1', customer: 'A & A', time: ['15:46', '16:01'], pax: 10, dates: ['2026-10-14', '2026-10-15'], updated: '2026-10-14T13:47:00', created: '2026-10-14T13:47:00' },
  { route: 'WP1', customer: 'A & A', time: ['20:38', '20:53'], pax: 10, dates: ['2026-10-13', '2026-10-14'], updated: '2026-10-13T18:38:00', created: '2026-10-13T16:30:00' },
  { route: 'WP1', customer: 'A & A', time: ['12:15', '12:30'], pax: 10, dates: ['2026-10-12', '2026-10-16'], updated: '2026-10-12T11:11:00', created: '2026-10-12T11:11:00' },
  { route: 'WP1', customer: 'A & A', time: ['11:59', '12:14'], pax: 10, dates: ['2026-10-12', '2026-10-16'], updated: '2026-10-12T10:59:00', created: '2026-10-12T10:49:00' },
  { route: 'WP1', customer: 'A & A', time: ['11:45', '12:00'], pax: 10, dates: ['2026-10-09', '2026-10-23'], updated: '2026-10-09T10:42:00', created: '2026-10-09T08:13:00' },
  { route: 'WP1', customer: 'A & A', time: ['20:17', '20:32'], pax: 10, dates: ['2026-10-08', '2026-10-09'], updated: '2026-10-08T19:16:00', created: '2026-10-08T17:32:00' },
  { route: 'WP1', customer: 'A & A', time: ['17:32', '17:47'], pax: 10, dates: ['2026-10-07', '2026-10-08'], updated: '2026-10-07T16:27:00', created: '2026-10-07T16:09:00', instructions: 'Testing' },
  { route: 'WP1', customer: 'A & A', time: ['20:37', '20:52'], pax: 10, dates: ['2026-10-06', '2026-10-07'], updated: '2026-10-06T18:37:00', created: '2026-10-06T17:39:00', instructions: 'Testing' },
  { route: 'WP124', customer: 'Westpointdigital', time: ['19:00', '19:05'], pax: 10, dates: ['2026-10-06', '2026-10-08'], updated: '2026-10-06T09:26:00', created: '2026-10-06T09:26:00', instructions: 'Testing' },
  { route: 'WP124', customer: 'Westpointdigital', time: ['11:21', '11:26'], pax: 10, dates: ['2026-10-06', '2026-10-07'], updated: '2026-10-06T09:22:00', created: '2026-10-06T09:22:00', instructions: 'Testing' },
  { route: 'UAT-DANIEL-2', customer: 'Daniel Company', time: ['18:45', '21:19'], pax: 8, dates: ['2026-10-06', '2026-11-30'], updated: '2026-10-06T06:24:00', created: '2026-10-06T05:49:00', instructions: 'second testing', blackouts: [['2026-10-08', '2026-10-10', 'PH']] },
  { route: 'WP124', customer: 'Westpointdigital', time: ['19:23', '19:28'], pax: 10, dates: ['2026-10-05', '2026-10-06'], updated: '2026-10-05T17:23:00', created: '2026-10-05T10:50:00', instructions: 'Testing' },
  { route: 'WP124', customer: 'Westpointdigital', time: ['16:35', '16:40'], pax: 10, dates: ['2026-10-02', '2026-10-03'], updated: '2026-10-02T15:26:00', created: '2026-10-02T11:08:00' },
  { route: 'UAT-Daniel', customer: 'Westpointdigital', time: ['08:45', '19:00'], pax: 10, dates: ['2026-10-01', '2026-10-31'], updated: '2026-10-02T10:14:00', created: '2026-10-01T07:46:00', instructions: 'Test trip 2.0' },
  { route: 'UAT-DANIEL-2', customer: 'Daniel Company', time: ['11:04', '04:00'], pax: 11, dates: ['2026-10-02', '2026-10-02'], updated: '2026-10-02T10:10:00', created: '2026-10-02T10:05:00', instructions: 'testing', blackouts: [['2026-10-05', '2026-10-07', 'National Day'], ['2026-10-11', '2026-10-12', 'Public Holiday']] },
  { route: 'WP1', customer: 'A & A', time: ['14:05', '14:20'], pax: 10, dates: ['2026-10-01', '2026-10-02'], updated: '2026-10-01T13:03:00', created: '2026-10-01T09:05:00' },
  { route: 'UAT-Daniel', customer: 'Westpointdigital', time: ['07:00', '12:00'], pax: 5, dates: ['2026-10-01', '2026-10-07'], updated: '2026-10-01T07:42:00', created: '2026-10-01T07:39:00', instructions: '123' },
  { route: 'WP124', customer: 'Westpointdigital', time: ['02:05', '02:10'], pax: 10, dates: ['2026-09-30', '2026-10-31'], updated: '2026-10-01T02:04:00', created: '2026-09-30T07:26:00', instructions: 'This is testing' },
  { route: 'UAT-Daniel', customer: 'Westpointdigital', time: ['00:00', '12:00'], pax: 10, dates: ['2026-10-01', '2026-10-29'], updated: '2026-10-01T02:03:00', created: '2026-10-01T02:03:00', instructions: 'Created for testing' },
  { route: 'WP124', customer: 'Westpointdigital', time: ['18:49', '18:54'], pax: 10, dates: ['2026-09-30', '2026-10-01'], updated: '2026-09-30T16:50:00', created: '2026-09-30T16:50:00' },
  { route: 'WP124', customer: 'Westpointdigital', time: ['23:44', '23:49'], pax: 10, dates: ['2026-09-30', '2026-10-01'], updated: '2026-09-30T16:49:00', created: '2026-09-30T16:45:00' },
  { route: 'WP124', customer: 'Westpointdigital', time: ['17:55', '18:10'], pax: 10, dates: ['2026-09-30', '2026-10-01'], updated: '2026-09-30T15:58:00', created: '2026-09-30T15:56:00' },
  { route: 'UAT1', customer: 'A & A', time: ['19:00', '19:04'], pax: 1, dates: ['2026-09-29'], updated: '2026-09-29T16:19:00', created: '2026-09-29T16:19:00', schedules: [['2026-09-29', '2028-09-29', [1, 2, 3, 4, 5], [['Test Driver', 'PA777A', 'Digital Tester', '2026-09-29', '2028-09-29', [1, 2, 3, 4, 5]]]]] },
  { route: 'WP1', customer: 'A & A', time: ['12:30', '12:45'], pax: 23, dates: ['2026-09-28'], updated: '2026-09-28T11:08:00', created: '2026-09-28T11:08:00', schedules: [['2026-09-28', '2028-09-28', [1], [['Test Driver', 'PA777A', 'Digital Tester', '2026-09-28', '2028-09-28', [1]]]]] },
  { route: 'WP1', customer: 'A & A', time: ['12:00', '12:15'], pax: 23, dates: ['2026-09-28'], updated: '2026-09-28T10:41:00', created: '2026-09-28T10:41:00', schedules: [['2026-09-28', '2028-09-28', [1, 2, 3, 4, 5], [['Test Driver', 'PA777A', 'Digital Tester', '2026-09-28', '2028-09-28', [1, 2, 3, 4, 5]]]]] },
  { route: 'WP1', customer: 'A & A', time: ['13:00', '13:15'], pax: 1, dates: ['2026-09-28'], updated: '2026-09-28T10:33:00', created: '2026-09-28T10:33:00', schedules: [['2026-09-28', '2028-09-28', [1, 2, 3, 4, 5], [['John Dee', 'PA001W', 'S & G Transportation Services', '2026-09-28', '2028-09-28', [1, 2, 3, 4, 5]]]]] },
  { route: 'WP1', customer: 'A & A', time: ['13:30', '11:22'], pax: 1, dates: ['2026-09-28'], updated: '2026-09-28T10:26:00', created: '2026-09-28T10:22:00', instructions: 'Thank you for testing with us!', schedules: [['2026-09-28', '2028-09-28', [1, 2, 3, 4, 5], [['Test Driver', 'PA777A', 'Digital Tester', '2026-09-28', '2028-09-28', [1, 2, 3, 4, 5]]]]] },
  { route: 'WP1', customer: 'A & A', time: ['10:00', '10:18'], pax: 1, dates: ['2026-09-23'], updated: '2026-09-28T10:19:00', created: '2026-09-23T09:58:00', instructions: 'Thank you for testing with us!', schedules: [['2026-09-23', '2028-09-23', [1, 2, 3, 4, 5], [['Test Driver', 'PA777A', 'Digital Tester', '2026-09-23', '2028-09-23', [1, 2, 3, 4, 5]]]]] },
  { route: 'WP1', customer: 'A & A', time: ['15:30', '15:48'], pax: 1, dates: ['2026-09-23'], updated: '2026-09-28T10:19:00', created: '2026-09-23T09:59:00', instructions: 'Thank you for testing with us!', schedules: [['2026-09-23', '2028-09-23', [1, 2, 3, 4, 5], [['Test Driver', 'PA777A', 'Digital Tester', '2026-09-23', '2028-09-23', [1, 2, 3, 4, 5]]]]] },
  { route: 'WP1', customer: 'A & A', time: ['16:00', '16:18'], pax: 23, dates: ['2026-09-23'], updated: '2026-09-28T10:19:00', created: '2026-09-23T13:42:00', schedules: [['2026-09-23', '2028-09-23', [1, 2, 3, 4, 5], [['Test Driver', 'PA777A', 'Digital Tester', '2026-09-23', '2028-09-23', [1, 2, 3, 4, 5]]]]] },
  { route: 'UAT', customer: 'A & A', time: ['09:15', '09:38'], pax: 10, dates: ['2026-09-28', '2026-09-29'], updated: '2026-09-28T08:07:00', created: '2026-09-28T08:07:00' },
  { route: 'UAT', customer: 'A & A', time: ['20:46', '21:09'], pax: 10, dates: ['2026-09-25', '2026-09-26'], updated: '2026-09-25T19:32:00', created: '2026-09-25T19:32:00' },
  { route: 'UAT', customer: 'A & A', time: ['11:13', '11:30'], pax: 10, dates: ['2026-09-24', '2026-09-25'], updated: '2026-09-24T09:07:00', created: '2026-09-24T08:02:00' },
  { route: 'UAT', customer: 'A & A', time: ['18:10', '18:27'], pax: 10, dates: ['2026-09-23', '2026-09-24'], updated: '2026-09-23T17:02:00', created: '2026-09-23T17:02:00' },
  { route: 'WP124', customer: 'Westpointdigital', time: ['17:10', '17:15'], pax: 10, dates: ['2026-09-21', '2026-09-22'], updated: '2026-09-21T15:11:00', created: '2026-09-21T15:11:00' },
  { route: 'WP124', customer: 'Westpointdigital', time: ['17:50', '17:55'], pax: 5, dates: ['2026-09-14', '2026-09-15'], updated: '2026-09-14T16:22:00', created: '2026-09-14T16:22:00' },
  { route: 'WP124', customer: 'Westpointdigital', time: ['19:00', '19:05'], pax: 10, dates: ['2026-08-27', '2026-08-28'], updated: '2026-08-27T16:01:00', created: '2026-08-27T16:01:00' },
  { route: 'A&A East', customer: 'Testing Customer 01', time: ['16:11', '16:15'], pax: 1, dates: ['2026-01-22', '2027-01-31'], updated: '2026-08-25T08:42:00', created: '2026-01-22T15:14:00', schedules: [['2026-01-22', '2027-01-31', [1, 2, 3, 4, 5, 6, 7], [['Tan Ah Seng', 'PA3388G', 'Sava Leisure (Pte) Ltd', '2026-01-22', '2027-01-31', [1, 2, 3, 4, 5, 6, 7]]]]], blackouts: [['2026-08-25', '2026-08-26']] },
  { route: 'WP123', customer: 'Westpointdigital', time: ['18:40', '18:49'], pax: 10, dates: ['2026-08-20', '2026-08-26'], updated: '2026-08-24T16:54:00', created: '2026-08-20T14:41:00' },
  { customer: 'Westpointdigital', time: ['04:05', '04:15'], pax: 23, dates: ['2026-03-16', '2028-03-16'], updated: '2026-08-17T11:17:00', created: '2026-03-11T16:38:00', instructions: 'hiii', schedules: [['2026-03-16', '2028-03-16', [1, 2, 3, 4, 5], [['Josh Lee', 'PA0001D', 'Advan Transport & Trading Pte Ltd', '2026-03-16', '2028-03-16', [1, 2, 3, 4, 5]]]]] },
  { route: 'WP123', customer: 'Westpointdigital', time: ['14:06', '14:15'], pax: 10, dates: ['2026-08-12', '2026-08-19'], updated: '2026-08-12T12:09:00', created: '2026-08-12T12:07:00' },
  { route: 'WP123', customer: 'Westpointdigital', time: ['15:58', '16:07'], pax: 10, dates: ['2026-08-03', '2026-08-08'], updated: '2026-08-03T13:59:00', created: '2026-08-03T13:58:00' },
  { route: 'WP123', customer: 'Westpointdigital', time: ['15:11', '15:20'], pax: 10, dates: ['2026-07-30', '2026-07-31'], updated: '2026-07-30T14:06:00', created: '2026-07-30T13:57:00' },
  { route: 'WP123', customer: 'Westpointdigital', time: ['14:30', '14:39'], pax: 10, dates: ['2026-07-30', '2026-07-31'], updated: '2026-07-30T13:24:00', created: '2026-07-30T13:24:00' },
  { route: 'A&A East', customer: 'Testing Customer 01', time: ['14:56', '15:59'], pax: 12, dates: ['2026-07-29', '2026-07-31'], updated: '2026-07-29T12:57:00', created: '2026-07-29T12:57:00' },
  { route: 'WP123', customer: 'Westpointdigital', time: ['14:07', '14:16'], pax: 10, dates: ['2026-07-28', '2026-08-02'], updated: '2026-07-28T11:40:00', created: '2026-07-28T11:08:00', blackouts: [['2026-07-29', '2026-07-31', 'Blackout Days Testing']] },
  { route: 'WP123', customer: 'Westpointdigital', time: ['13:33', '13:42'], pax: 10, dates: ['2026-07-27', '2026-07-28'], updated: '2026-07-27T12:26:00', created: '2026-07-27T10:27:00' },
  { route: 'WP123', customer: 'Westpointdigital', time: ['10:55', '11:04'], pax: 10, dates: ['2026-07-27', '2026-07-28'], updated: '2026-07-27T09:50:00', created: '2026-07-27T09:50:00' },
  { route: 'WP123', customer: 'Westpointdigital', time: ['16:00', '16:09'], pax: 10, dates: ['2026-07-24', '2026-07-27'], updated: '2026-07-24T12:26:00', created: '2026-07-24T12:26:00' },
  { route: 'WP123', customer: 'Westpointdigital', time: ['15:21', '15:30'], pax: 10, dates: ['2026-07-24', '2026-07-27'], updated: '2026-07-24T12:23:00', created: '2026-07-24T12:16:00' },
  { route: 'WP123', customer: 'Westpointdigital', time: ['16:00', '16:09'], pax: 10, dates: ['2026-07-23', '2026-07-24'], updated: '2026-07-23T13:57:00', created: '2026-07-23T11:29:00' },
  { route: 'WP123', customer: 'Westpointdigital', time: ['12:22', '12:31'], pax: 5, dates: ['2026-07-23', '2026-07-27'], updated: '2026-07-23T10:23:00', created: '2026-07-23T10:23:00', blackouts: [['2026-07-25', '2026-07-26', 'Testing']] },
  { route: 'WP123', customer: 'Westpointdigital', time: ['17:45', '17:54'], pax: 5, dates: ['2026-07-22', '2026-07-24'], updated: '2026-07-22T14:45:00', created: '2026-07-22T14:45:00' },
  { route: 'WP123', customer: 'Westpointdigital', time: ['15:30', '15:39'], pax: 10, dates: ['2026-07-22', '2026-07-29'], updated: '2026-07-22T14:02:00', created: '2026-07-22T14:00:00' },
  { route: 'WP123', customer: 'Westpointdigital', time: ['21:43', '21:52'], pax: 10, dates: ['2026-07-22', '2026-07-29'], updated: '2026-07-22T13:52:00', created: '2026-07-22T13:45:00' },
  { route: 'WP123', customer: 'Westpointdigital', time: ['15:17', '15:26'], pax: 10, dates: ['2026-07-23', '2026-07-31'], updated: '2026-07-22T13:18:00', created: '2026-07-22T13:18:00' },
  { route: 'WP123', customer: 'Westpointdigital', time: ['17:36', '17:45'], pax: 10, dates: ['2026-07-22', '2026-07-29'], updated: '2026-07-22T13:17:00', created: '2026-07-22T12:37:00', blackouts: [['2026-07-24', '2026-07-26', 'Testing']] },
  { route: 'WP123', customer: 'Westpointdigital', time: ['15:29', '15:39'], pax: 10, dates: ['2026-07-20', '2026-07-22'], updated: '2026-07-20T10:30:00', created: '2026-07-20T10:30:00' },
  { route: 'WP123', customer: 'Westpointdigital', time: ['12:25', '12:35'], pax: 10, dates: ['2026-07-20', '2026-07-21'], updated: '2026-07-20T10:25:00', created: '2026-07-20T10:25:00' },
  { route: 'WP123', customer: 'Westpointdigital', time: ['12:05', '12:15'], pax: 10, dates: ['2026-07-17', '2026-07-18'], updated: '2026-07-17T10:55:00', created: '2026-07-17T10:55:00' },
  { customer: 'A & A', time: ['12:56', '12:56'], pax: 23, dates: ['2026-06-29'], updated: '2026-06-26T11:56:00', created: '2026-06-26T11:56:00', schedules: [['2026-06-29', '2028-06-29', [1, 2, 3, 4, 5]]] },
  { route: 'A&A Toa Payoh', customer: 'Testing Customer 01', time: ['16:24', '17:43'], pax: 12, dates: ['2026-01-22', '2028-01-22'], updated: '2026-06-08T13:37:00', created: '2026-01-22T15:25:00', schedules: [['2026-01-22', '2028-01-22', [1, 2, 3, 4, 5], [['Unassigned', 'No vehicle', 'B & G Transport Serices', '2026-01-22', '2028-01-22', [1, 2, 3, 4, 5]]]]], blackouts: [['2026-06-08', '2026-06-09', 'TEST']] },
  { customer: 'Westpointdigital', time: ['11:30', '12:33'], pax: 12, dates: ['2026-02-10', '2028-02-10'], updated: '2026-05-08T16:31:00', created: '2026-02-10T14:32:00', schedules: [['2026-02-10', '2027-02-26', [1, 2, 3, 4, 5], [['Tan Ah Seng', 'PA3388G', 'Sava Leisure (Pte) Ltd', '2026-02-10', '2027-02-25', [1, 2, 3, 4, 5]]]]] },
  { route: 'A&A East', customer: 'A & A', time: ['05:00', '06:03'], pax: 40, dates: ['2026-02-23', '2028-03-31'], updated: '2026-04-08T17:10:00', created: '2026-02-23T14:48:00', schedules: [['2026-02-23', '2028-02-23', [6, 7], [['Unassigned', 'No vehicle', 'PWLLL', '2026-04-08', '2028-02-23', [7]]]]] },
  { customer: 'blackwhitepink ltd', time: ['23:50', '23:55'], pax: 2, dates: ['2026-03-27', '2026-03-27'], updated: '2026-03-27T10:55:00', created: '2026-03-27T10:50:00' },
  { customer: 'Westpointdigital', time: ['18:00', '18:30'], pax: 23, dates: ['2026-03-19', '2026-04-25'], updated: '2026-03-21T10:16:00', created: '2026-03-19T15:50:00' },
  { customer: 'Westpointdigital', time: ['16:00', '17:00'], pax: 12, dates: ['2026-03-23'], updated: '2026-03-19T15:47:00', created: '2026-03-19T15:47:00', schedules: [['2026-03-23', '2028-03-23', [6, 7]]] },
  { customer: 'Westpointdigital', time: ['05:00', '02:00'], pax: 5, dates: ['2026-03-18', '2028-03-18'], updated: '2026-03-17T12:30:00', created: '2026-03-17T12:30:00', schedules: [['2026-03-18', '2028-03-18', [4]]] },
  { customer: 'Westpointdigital', time: ['05:00', '10:00'], pax: 3, dates: ['2026-03-19', '2028-03-19'], updated: '2026-03-17T11:58:00', created: '2026-03-17T11:58:00', schedules: [['2026-03-19', '2028-03-19', [3, 4], [['Unassigned', 'PA3959AZB', 'Sample Bus Services Pte Ltd', '2026-03-19', '2028-03-19', [3]]]]] },
  { customer: 'Westpointdigital', time: ['02:00', '19:00'], pax: 5, dates: ['2026-03-12'], updated: '2026-03-11T15:53:00', created: '2026-03-11T15:53:00', schedules: [['2026-03-12', '2028-03-12', [6, 7], [['Unassigned', 'No vehicle', 'Gojek Indonesia', '2026-03-12', '2028-03-12', [6, 7]]]]] },
  { route: 'DRROUTE', customer: 'blackwhitepink ltd', time: ['17:19', '19:09'], pax: 23, dates: ['2026-03-09', '2028-03-09'], updated: '2026-03-11T10:17:00', created: '2026-03-03T17:38:00', schedules: [['2026-03-09', '2028-03-08', [6, 7], [['Tony Goh', 'SUBCONA1', 'Kaya Travel', '2026-03-09', '2028-03-06', [6, 7]]]]] },
  { route: 'DRROUTE', customer: 'blackwhitepink ltd', time: ['17:00', '00:00'], pax: 23, dates: ['2026-02-19', '2028-02-19'], updated: '2026-03-03T17:36:00', created: '2026-02-19T12:23:00', schedules: [['2026-02-19', '2028-02-19', [1, 2, 3, 4, 5]]] },
  { route: 'DRROUTE', customer: 'Westpointdigital', time: ['06:00', '07:50'], pax: 23, dates: ['2026-02-24', '2026-02-28'], updated: '2026-02-23T14:42:00', created: '2026-02-23T14:42:00' },
  { route: 'A&A East', customer: 'Moka', time: ['14:00', '15:00'], pax: 23, dates: ['2026-02-23', '2028-02-23'], updated: '2026-02-19T12:36:00', created: '2026-02-19T12:36:00', schedules: [['2026-02-23', '2028-02-23', [6, 7]]] },
  { customer: 'Westpointdigital', time: ['12:00', '01:00'], pax: 23, dates: ['2026-02-17', '2028-02-17'], updated: '2026-02-13T11:56:00', created: '2026-02-13T11:56:00', schedules: [['2026-02-17', undefined, [1, 3, 5], [['Lim Hock Lam', 'PA3959AZB', 'Sava Leisure (Pte) Ltd', '2026-02-17', '2028-02-01', [1]], ['Lim Wei Jie', 'PA3959A', 'Kyz Corp', '2028-02-02', '2028-02-16', [1, 3]]]]] },
  { route: 'A&A East', customer: 'A & A', time: ['07:00', '08:03'], pax: 12, dates: ['2026-02-16', '2028-01-31'], updated: '2026-02-13T11:11:00', created: '2026-02-12T10:31:00', schedules: [['2026-02-16', '2028-01-31', [1, 2, 3, 4, 5], [['Unassigned', 'No vehicle', 'No location', '2026-02-16', '2028-01-31', [1, 2, 3, 4, 5]]]]] },
  { customer: 'Westpointdigital', time: ['12:00', '01:00'], pax: 23, dates: ['2026-02-17', '2028-02-17'], updated: '2026-02-13T11:09:00', created: '2026-02-13T11:09:00', schedules: [['2026-02-17', undefined, [1, 3, 5], [['Lim Hock Lam', 'PA3959AZB', 'Sava Leisure (Pte) Ltd', '2026-02-17', '2028-02-01', [1]], ['Lim Wei Jie', 'PA3959A', 'Kyz Corp', '2028-02-02', '2028-02-16', [1, 3]]]]] },
  { route: 'A&A East', customer: 'A & A', time: ['07:00', '08:03'], pax: 23, dates: ['2026-02-12', '2026-12-31'], updated: '2026-02-12T10:26:00', created: '2026-02-12T10:26:00', schedules: [['2026-02-12', '2026-12-31', [1, 2, 3, 4, 5], [['Unassigned', 'No vehicle', 'Sava Leisure (Pte) Ltd', '2026-02-12', '2026-12-31', [1, 2, 3, 4, 5]]]]] },
  { route: 'A&A East', customer: 'Westpointdigital', time: ['12:20', '13:23'], pax: 23, dates: ['2026-02-10', '2028-02-10'], updated: '2026-02-10T14:30:00', created: '2026-02-10T14:30:00', schedules: [['2026-02-10', '2028-02-10', [1, 2, 3, 4, 5], [['Unassigned', 'No vehicle', 'No location', '2026-02-10', '2028-02-10', [1, 2, 3, 4, 5]]]]] },
  { customer: 'Testing Customer 01', time: ['12:35', '12:46'], pax: 12, dates: ['2026-02-03', '2026-02-07'], updated: '2026-02-03T11:29:00', created: '2026-02-03T11:29:00' },
  { route: 'DRROUTE', customer: 'blackwhitepink ltd', time: ['04:03', '05:06'], pax: 10, dates: ['2026-01-31', '2028-01-05'], updated: '2026-01-30T16:23:00', created: '2026-01-30T15:59:00', instructions: 'please take care', schedules: [['2026-01-31', '2028-01-05', ['all']]], blackouts: [['2026-01-31', '2026-02-01'], ['2026-02-02', '2026-02-20']] },
  { customer: 'Testing Customer 01', time: ['16:55', '16:59'], pax: 12, dates: ['2026-01-29', '2026-01-29'], updated: '2026-01-29T15:52:00', created: '2026-01-29T15:52:00' },
  { route: 'A&A East', customer: 'Testing Customer 01', time: ['06:00', '07:03'], pax: 12, dates: ['2026-01-29', '2028-01-29'], updated: '2026-01-29T10:50:00', created: '2026-01-29T10:50:00', schedules: [['2026-01-29', '2028-01-29', [1, 2, 3, 4, 5], [['Josh Lee', 'PA0001D', 'Advan Transport & Trading Pte Ltd', '2026-01-29', '2028-01-29', [1, 3]], ['Tan Ah Seng', 'PA3388G', 'Sava Leisure (Pte) Ltd', '2026-01-29', '2028-01-29', [2, 4]]]]] },
  { route: 'A1', customer: 'Testing Customer 01', time: ['06:05', '06:23'], pax: 10, dates: ['2026-01-22', '2028-02-02'], updated: '2026-01-29T09:21:00', created: '2026-01-22T15:59:00', schedules: [['2026-01-22', '2028-01-17', [6, 7], [['Tan Ah Seng', 'PA3388G', 'Advan Transport & Trading Pte Ltd', '2026-01-22', '2028-01-17', [6, 7]]]]] },
  { route: 'A&A Toa Payoh', customer: 'Testing Customer 01', time: ['23:00', '00:19'], pax: 9, dates: ['2026-01-22', '2028-01-22'], updated: '2026-01-22T15:42:00', created: '2026-01-22T15:42:00', schedules: [['2026-01-22', '2028-01-22', [6, 7], [['Tan Ah Seng', 'PA3388G', 'Advan Transport & Trading Pte Ltd', '2026-01-22', '2028-01-22', [6, 7]]]]] },
  { route: 'A&A Toa Payoh', customer: 'Testing Customer 01', time: ['10:00', '11:00'], pax: 13, dates: ['2026-01-21', '2028-01-21'], updated: '2026-01-21T08:55:00', created: '2026-01-21T08:54:00', schedules: [['2026-01-21', '2028-01-21', [1, 2, 3, 4, 5], [['Unassigned', 'No vehicle', 'Advan Transport & Trading Pte Ltd', '2026-01-21', '2028-01-21', [1, 2, 3, 4, 5]]]]] },
]
