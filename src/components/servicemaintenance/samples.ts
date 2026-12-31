// Extreme incidents for the design panel, see ../detailmix/samples.ts.
import dayjs from 'dayjs'
import { LONG, PEOPLE, SHORT, defineSamples } from '../detailmix/samples'
import { OFFENCES, PARTIES, SCHEDULES, isStaff, type Incident } from './incData'

const on = (i: Incident, n: number) => dayjs(i.incidentDate).add(n, 'day').format('YYYY-MM-DD')
const claims = (i: Incident): Incident['taxiClaims'] => Array.from({ length: 14 }, (_, n) => ({
  claimDate: on(i, n), receipt: `${on(i, n)}T0${n % 9}:15:00`, amount: Math.round((18.4 + n * 97.35) * 100) / 100, attachment: n % 4 ? `receipt-${n + 1}.jpg` : 'scanned-receipt-of-the-second-taxi-from-jurong-west-central.pdf', remarks: n % 3 ? 'Taxi to office' : 'Shared by four passengers, two drop-off points, waiting time included in the fare', voucher: n % 2 ? `PV-2026-${1200 + n}` : '-', status: n % 2 ? 'Paid' : 'Unpaid',
}))
const story = (i: Incident): Incident['timeline'] => Array.from({ length: 16 }, (_, n) => ({ date: on(i, Math.floor(n / 4)), time: `${String(6 + (n % 4) * 3).padStart(2, '0')}:${n % 2 ? '20' : '05'}`, description: n % 4 ? `Update ${n + 1} from the operations team.` : LONG.text, attachment: n % 5 ? undefined : `photo-${n + 1}.jpg` }))
/** Each of UAT's 14 categories once, with its longest offence. */
const categories = Object.entries(OFFENCES).map(([category, l]) => ({ category, offence: [...l].sort((a, b) => b.length - a.length)[0] }))
/** From all three groups of the party list. */
const parties = [...PARTIES['Sub-contractor'].slice(0, 2), ...PARTIES['Sub-contractor Driver'].slice(2, 6), ...PARTIES['Tenant Staff'].slice(1, 4)]
const files = () => Array.from({ length: 9 }, (_, n) => ({ label: n % 3 ? `Photo ${n + 1}` : 'Statement of the driver and the two witnesses', file: n % 3 ? `photo-${n + 1}.jpg` : 'signed-statement-of-the-driver-and-both-witnesses-2026.pdf' }))

export const INC_SAMPLES = defineSamples<Incident>({
  url: /^incident$/,
  cases: {
    claims: { label: '14 claims', group: 'many', make: (i) => ({ ...i, taxiClaims: claims(i) }) },
    events: { label: '16 events', group: 'many', make: (i) => ({ ...i, timeline: story(i) }) },
    offences: { label: 'All categories', group: 'many', make: (i) => ({ ...i, categories }) },
    files: { label: '9 attachments', group: 'many', make: (i) => ({ ...i, attachments: files() }) },
    parties: { label: '9 other parties', group: 'many', make: (i) => ({ ...i, otherParties: parties }) },
    names: {
      label: 'Names', group: 'long',
      make: (i) => ({ ...i, liableParty: LONG.owner, reportedBy: LONG.person, otherParties: [LONG.person, ...i.otherParties.slice(1)], schedule: { ...(i.schedule ?? SCHEDULES[0]), customer: LONG.customer, customerCode: LONG.customer, routeCode: LONG.route, busLabel: LONG.route, fleetOwner: LONG.owner, driver: LONG.person } }),
    },
    short: { label: 'Short notes', group: 'also', not: ['notes', 'noNotes'], make: (i) => ({ ...i, remarks: i.remarks || SHORT.note, reason: i.reason || SHORT.reason, response: i.response || SHORT.response }) },
    notes: { label: 'Notes', group: 'long', off: 'short', make: (i) => ({ ...i, remarks: `${LONG.text} ${LONG.text}`, reason: LONG.text, response: `${LONG.text} ${LONG.text}` }) },
    penalty: { label: 'Every penalty', group: 'also', make: (i, on) => ({ ...i, liableParty: isStaff(i.liableParty) ? i.liableParty : on('names') ? PEOPLE[11] : PEOPLE[12], penaltyAmount: 125000.5, performance: 'Penalty $500.00', finalActions: ['Verbal Warning', 'Issue of Warning Letter', 'Deduction'], penaltyRemarks: LONG.text }) },
    weather: { label: 'Bad weather', group: 'also', make: (i) => ({ ...i, weather: 'Heavy Rain', road: 'Construction', visibility: 'Poor' }) },
    noTrip: { label: 'Related Schedule', group: 'none', make: (i) => ({ ...i, schedule: undefined }) },
    noParty: { label: 'Liable Party', group: 'none', make: (i) => ({ ...i, liableParty: '-', performance: undefined }) },
    noOthers: { label: 'Other parties', group: 'none', not: ['parties'], make: (i) => ({ ...i, otherParties: [] }) },
    noClaims: { label: 'Claims', group: 'none', not: ['claims'], make: (i) => ({ ...i, taxiClaims: [] }) },
    noEvents: { label: 'Events', group: 'none', not: ['events'], make: (i) => ({ ...i, timeline: [] }) },
    noNotes: { label: 'Notes', group: 'none', not: ['notes'], off: 'short', make: (i) => ({ ...i, reason: '', remarks: '', response: '' }) },
    noFiles: { label: 'Attachments', group: 'none', not: ['files'], make: (i) => ({ ...i, attachments: [] }) },
    noPenalty: { label: 'Penalties', group: 'none', not: ['penalty'], make: (i) => ({ ...i, penaltyAmount: undefined, performance: undefined, penaltyRemarks: '' }) },
    noWeather: { label: 'Weather', group: 'none', not: ['weather'], make: (i) => ({ ...i, weather: undefined, road: undefined, visibility: undefined }) },
  },
  sets: {
    many: { cases: ['claims', 'events', 'offences', 'files', 'parties'] },
    empty: { label: 'Almost empty', cases: ['noTrip', 'noParty', 'noOthers', 'noClaims', 'noEvents', 'noNotes', 'noFiles', 'noPenalty', 'noWeather'] },
    all: { label: 'Everything at once', cases: ['claims', 'events', 'offences', 'files', 'parties', 'names', 'notes', 'penalty', 'weather'] },
  },
})
