// How drivers are named in the head of a schedule, and where the text stands in a driver row. Both are parts of the mix,
// read from a context so every look gets them without passing them on (28 Dec 2026).
//   Driver names: initials alone do not say who drives. One driver is always named in full; everybody is in the list on
//   hover, and one click away in the schedule itself.
import { createContext, useContext, type CSSProperties } from 'react'
import { Popover } from 'antd'
import { Cut } from '../../detailmix/Cut'
import type { DriverAssignment, Schedule } from '../tripsData'
import { FaceLook, mute } from '../sets2/face'
import { Ava, uniqBy } from '../sets2/kit'
import type { RowLook } from './driverrow'
import { Faces } from './others'
import './saying.css'

export const NAMES = {
  faces: 'Round initials', first: 'First names', beside: 'Initials with name', lead: 'First driver in full', under: 'Names below the days', chips: 'Name chips', count: 'Count only',
} as const
/** "No driver: Week 4 Fri to Sun" (user, 29 Dec 2026: "apakah mau menampilkan no driver tidak"). */
export const NO_DRIVER = { show: 'Shown', hide: 'Hidden' } as const
/** How much of a driver row the days take (user, 29 Dec 2026: "harus ada prosentase nya ... width area terlalu besar"). */
export const DAY_WIDTH = { auto: 'As the text needs', p15: '15%', p20: '20%', p25: '25%', p30: '30%', p35: '35%', p40: '40%', p50: '50%' } as const
/** Repeat and active days in the head of a schedule, see ./cycle (user, 29 Dec 2026). */
export const CYCLE = { text: 'Text in one line', short: 'Short text', pair: 'Labels above', same: 'Same weeks together', lines: 'Line per week', side: 'Weeks side by side', tags: 'Tags', boxes: 'Day boxes', grid: 'Week grid', strip: 'Strip of the cycle', count: 'Number of days' } as const
export type NamesLook = keyof typeof NAMES
export const Saying = createContext<{ names: NamesLook; row: RowLook; noDriver?: keyof typeof NO_DRIVER; dayWidth?: keyof typeof DAY_WIDTH; cycle?: keyof typeof CYCLE }>({ names: 'faces', row: 'now' })
/** Whether active days without a driver are named (29 Dec 2026). */
export const useNoDriver = () => useContext(Saying).noDriver !== 'hide'

/** For the list of driver rows; saying.css reads it. Nothing when the text decides. */
export function useDayWidth() {
  const { dayWidth = 'auto' } = useContext(Saying)
  return dayWidth === 'auto' ? {} : { 'data-dw': '', style: { '--dw': `${dayWidth.slice(1)}%` } as CSSProperties }
}
/** Pictures that are off, or say nothing alone, leave the number of drivers. */
export function useNames(): NamesLook {
  const { names } = useContext(Saying), off = mute(useContext(FaceLook))
  return names === 'faces' && off ? 'count' : names
}

/** The first word; two where that would name two people. */
const shorts = (all: string[]) => {
  const word = (n: string) => n.split(' ')[0]
  return all.map((n) => (all.filter((x) => word(x) === word(n)).length > 1 ? n.split(' ').slice(0, 2).join(' ') : word(n)))
}
const All = ({ people }: { people: DriverAssignment[] }) => <ul className="dn-all">{people.map((d) => <li key={d.id}><b>{d.name}</b><span>{d.vehicle}</span></li>)}</ul>

/** `alone` where nothing around it takes the focus. */
export function DriverNames({ people, look, alone, small }: { /** Little room. */ small?: boolean; people: DriverAssignment[]; look: Exclude<NamesLook, 'faces'>; alone?: boolean }) {
  if (!people.length) return null
  if (people.length === 1) return <span className={`dn ${look} one`}>{(look === 'beside' || look === 'chips') && <Ava name={people[0].name} size={24} head />}<Cut name={people[0].name} /></span>
  const full = people.map((d) => d.name), short = shorts(full)
  let n = Math.min(people.length, { first: 3, beside: 2, lead: 1, under: 3, chips: 3, count: 0 }[look])
  // Fewer whole names say more than three cut ones.
  if (look !== 'under') while (n > 1 && short.slice(0, n).join('').length > (small ? 10 : 24)) n--
  const left = people.length - n
  const more = left > 0 && <span className="more">{look === 'lead' || look === 'under' ? `and ${left} more` : look === 'count' ? `${left} drivers` : `+${left}${look === 'first' ? ' more' : ''}`}</span>
  return (
    <Popover content={<All people={people} />} trigger={alone ? ['hover', 'focus'] : ['hover']} placement="bottomRight" arrow={false} mouseEnterDelay={0.3}>
      <span className={`dn ${look}`} tabIndex={alone ? 0 : undefined}>
        {look === 'beside' ? people.slice(0, n).map((d, i) => <span key={d.id} className="p"><Ava name={d.name} size={24} head /><span className="t">{short[i]}</span></span>)
          : look === 'chips' ? short.slice(0, n).map((x, i) => <span key={people[i].id} className="chip">{x}</span>)
            : n > 0 && <span className="t">{(look === 'first' ? short : full).slice(0, n).join(', ')}</span>}
        {more}
      </span>
    </Popover>
  )
}

/** In the lists of schedules: the initials, or the names as chosen. */
export function Named({ s, alone }: { s: Schedule; alone?: boolean }) {
  const names = useNames()
  const people = uniqBy(s.drivers)
  return names === 'faces' || !people.length ? <Faces s={s} /> : <DriverNames people={people} look={names} alone={alone} small />
}
