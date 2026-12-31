// UX audit of the Default Trip drawer and page (23 Dec 2026), and how each option answers it. User: "option mix and
// match itu harus didasarkan ux audit juga". A new option needs a line here. Measured per option: TRIPS_KNOWLEDGE "UX audit".
import { THEME } from '../../detailmix/theme'
import { HEAD_DATA } from './headstore'
import type { Check } from '../../detailmix/MixPanel'
import type { InsideLook } from './inside'
import { DRAWER, ROSTER, TELLS_ROUTE, pageOff, type DrawerMix, type PageMix, type ScheduleName } from './mix'

const WHO: Record<ScheduleName, [how: string, slow?: boolean]> = {
  matrix: ['One row per driver, one column per day'], blocks: ['Driver name in every day'], ranges: ['Days listed with their driver'], table: ['Table of drivers with their days'],
  dots: ['Initials per day, names beside them', true], grid: ['Initials per day, names in the list', true], bar: ['Coloured bar per day, names in the list', true],
  week: ['This week by date, days in the driver list'], runs: ['Next five runs with their driver'], now: ['Today and next run, days in the driver list'],
  n1: ['Next run with driver and phone, days in the driver list'], n2: ['Who takes over from whom, and when'], n3: ['Next run in one sentence, days in the driver list'], n4: ['Next four runs with their driver'],
  plain: ['Drivers below the dates'], slip: ['Drivers under the dates, in short'], card: ['Drivers in the card'], s2: ['Drivers under the dates'], s3: ['Drivers beside the dates'], s4: ['Per week, driver with their days'], s5: ['Behind one click', true],
}
const INSIDE_WHO: Record<InsideLook, [how: string, slow?: boolean]> = {
  rows: ['a row per driver with their days'], lines: ['a line per driver with their days'], words: ['a sentence per driver, open days marked'], cards: ['a card per driver with their days'],
  d3: ['a card per driver, days per week'], d5: ['vehicle first, then driver and days'], d7: ['name and days in a small card'],
  k1: ['a short line per driver, the rest on click'], k2: ['one driver at a time, tap a face'], k3: ['a line per week with its drivers'], k4: ['small tiles, the rest on click'], k5: ['days without a driver first', true], k6: ['counted, names on click', true],
}

const OTHERS: Record<DrawerMix['others'], string> = { rows: 'Next three below the current one, the rest on click', cards: 'Next four as cards, the rest on click', same: 'All in the same look, passed ones on click', count: 'Counted below the current one, open on click', page: 'Only on the details page' }
const IN_BOX = 'In a box of their own, below the other fields'
const notes = (n: DrawerMix['notes']): Check => ({
  need: 'Instructions are one field among many', slow: n === 'in' || n === 'dialog' || n === 'fold',
  how: { in: 'Still with the other fields', own: 'In their own section', driver: 'Below the driver they are for', quote: 'Set apart as a quote', short: 'One line each, the rest on click', steps: 'One step per sentence', icons: 'A row each, with an icon', dialog: 'First line, in full in a dialog', lead: 'First sentence large, the rest below', bullets: 'One point per sentence', message: 'As messages to the driver', paper: 'On note paper, apart from the facts', banner: 'In one coloured banner', titled: 'A card each, named on top', divided: 'In their own section, a line between', fold: 'First words, the rest on click', box: IN_BOX, frame: IN_BOX, tint: IN_BOX, bar: IN_BOX, pair: IN_BOX }[n],
})

const SEVERAL: Record<PageMix['periods'], string> = {
  list: 'Upcoming in full, Passed behind one click', line: 'Still tabs, with the number on each', pills: 'Still tabs, with the number on each', bar: 'Still tabs, with the number on each', card: 'Still tabs, with the number on each', side: 'Still tabs, with the number on each',
  aside: 'All in a list, the chosen one beside it', table: 'All in a table, the chosen one below it', fold: 'A row each, opens in place', cards: 'A card each, the chosen one below', dates: 'All on one line by date, the chosen one below', select: 'In a dropdown, one at a time',
}
const WIDE_WHO: Record<Exclude<PageMix['wide'], 'same'>, string> = { owner: 'Days beside each driver, under their fleet owner', split: 'Days beside each driver', profile: 'Days in each driver\'s profile', days: 'Days first, then who drives', share: 'How many of the days each driver has', brief: 'Days, drivers and open days in three columns' }

const OFF_HOW: Record<DrawerMix['off'], string> = { line: 'The next one below the schedule, the rest on click', list: 'Dates and reasons below the schedule', days: 'With week days and length below the schedule', own: 'Apart from the schedule, all in view',
  table: 'In a table below the schedule', dates: 'Dates below the schedule, the reason on hover', dots: 'In the order of time, below the schedule', month: 'Per month, below the schedule', fold: 'Counted below the schedule, dates on click', text: 'In one sentence below the schedule',
  rows: 'Dates and reasons in columns below the schedule', reason: 'Per reason, below the schedule', two: 'In two columns below the schedule', next: 'The next one large, the others beside it', notice: 'The next one in a bar, the rest on click', year: 'Per month of the year, below the schedule', cal: 'Marked in small calendars below the schedule', dialog: 'Counted below the schedule, dates in a dialog' }
const off = (m: { off: DrawerMix['off'] }): Check => ({ need: 'Blackout days are missing in the schedule', how: OFF_HOW[m.off] })
const open = (problems: string): Check => ({ need: 'Days without a driver are not shown', how: problems === 'none' ? 'Alerts are off: only in the schedule' : 'Named on top, with Assign Driver', slow: problems === 'none' })
const who = ({ schedule: s, inside: i }: { schedule: ScheduleName; inside: InsideLook }): Check => {
  const has = ROSTER.includes(s) && s !== 's4'
  return { need: 'Hard to see who drives which day', how: has ? `${WHO[s][0]}: ${INSIDE_WHO[i][0]}` : WHO[s][0], slow: WHO[s][1] || (has && INSIDE_WHO[i][1]) }
}
const ROUTE: Partial<Record<PageMix['route'], string>> = { tips: 'Only the first and the last stop', row: 'In a dialog, behind the eye', fold: 'Behind one click', side: 'In a panel beside the page', key: 'First, last, waiting and busiest stop', cols: 'Next to each other', hours: 'A line per hour, opens in place',
  short: 'First and last two stops, the rest behind one click', facts: 'Start, end, wait and most pax; all stops behind one click', pax: 'Five stops with the most pax, the rest behind one click', step: 'One stop at a time on a line' }

/** The details section keeps the full field list the product team knows, empty ones too. */
const fields = (where: string, facts: string, empty: string): Check => ({ need: `Empty and repeated fields fill the ${where}`, how: facts === 'details' ? 'Each field once; choose fields and empty ones below' : `Each fact once, empty ones ${empty}`, slow: facts === 'details' })

/** The row below the header; three items are what the design starts with. */
const items = (): Check[] => { const { n } = HEAD_DATA.get(); return THEME.get().mix.under === 'none' || n >= 3 ? [] : [{ need: 'Key facts below the header', how: n ? `${n} below the header, the rest in the details` : 'All in the details', slow: n === 0 }] }

export const drawerAudit = (m: DrawerMix): Check[] => [
  open(m.problems), who(m), off(m),
  { need: 'Next run is missing', how: 'Under Coming up' },
  { need: 'Stops are one click away', how: TELLS_ROUTE.includes(m.headline) ? 'First and last stop in the header' : 'Stops as a list with times' },
  { need: 'Upcoming and Passed are hidden in tabs', how: OTHERS[m.others], slow: m.others === 'page' || m.others === 'count' }, notes(m.notes),
  fields('drawer', m.facts, 'left out'), ...items(),
]
const PREVIEWS: Record<Exclude<PageMix['preview'], 'now'>, string> = { short: 'Even rows, long names cut', people: 'Even rows, all drivers of the month beside it', bars: 'A driver once per run of days', list: 'In full, one date below the other', roster: 'A row per driver, days across', week: 'In full, seven days at a time', quarter: 'Three months, one day in full on click' }
export const pageAudit = (m: PageMix): Check[] => [
  { need: 'Schedule Preview: long names stretch the month, no blackout reason', how: m.preview === 'now' ? 'As it was' : `${PREVIEWS[m.preview]}; reasons shown`, slow: m.preview === 'now' },
  open(m.problems), m.wide === 'same' ? who(m) : { need: 'Hard to see who drives which day', how: WIDE_WHO[m.wide] }, off(pageOff(m, DRAWER.get().mix)),
  { need: 'Upcoming and Passed are hidden in tabs', how: SEVERAL[m.periods], slow: ['line', 'pills', 'bar', 'card', 'side', 'select'].includes(m.periods) },
  ...(m.route === 'code' ? [{ need: 'Route Details is empty for trips without a route', how: 'Route code only, it opens the stops', slow: true }] : []),
  ...(ROUTE[m.route] ? [{ need: 'A long stop list pushes the rest down', how: ROUTE[m.route]! }] : []),
  notes(m.notes),
  fields('page', m.facts, 'in one line'), ...items(),
]
