// "Every 4 weeks, Week 1 Mon to Sun, Week 2 Mon to Sun, …" in the head of a schedule (user, 29 Dec 2026: "butuh lebih
// banyak variant untuk ini, agar lebih enak dibaca"). A part of the mix, read from ./saying. The names of the looks are
// those of Active Days in Customer Contract (../../contracts/conmix/activedays) where the look is the same.
// Only spans: the head of "Schedule card 5" is a button.
import { useContext } from 'react'
import { Popover } from 'antd'
import { WEEKDAYS, describe, everyLabel } from '../pattern'
import type { Schedule } from '../tripsData'
import { daysText } from '../view'
import { Saying } from './saying'
import './cycle.css'

export const useCycle = () => useContext(Saying).cycle ?? 'text'

interface Group { of: string; days: string; nos: number[] }
const one = (s: Schedule): Group[] => describe(s.pattern, s.pattern.slots).map((t) => {
  const [a, b] = t.split(' | ')
  return b ? { of: a, days: b, nos: [Number(a.replace(/\D/g, ''))] } : { of: '', days: a, nos: [] }
})
/** Weeks with the same days once: "All weeks", "Week 1 to 3", "Week 1, 3". */
const same = (s: Schedule): Group[] => {
  const by = new Map<string, number[]>()
  const all = one(s)
  if (!all.length || !all[0].of) return all
  all.forEach((g) => by.set(g.days, [...(by.get(g.days) ?? []), ...g.nos]))
  const word = s.pattern.unit === 'week' ? 'Week' : 'Month'
  return [...by].map(([days, nos]) => {
    const run = nos.length > 2 && nos.every((n, i) => !i || n === nos[i - 1] + 1)
    return { days, nos, of: nos.length === s.pattern.every ? `All ${word.toLowerCase()}s` : `${word} ${run ? `${nos[0]} to ${nos[nos.length - 1]}` : nos.join(', ')}` }
  })
}
/** The weekdays of a week of the cycle. */
const onDays = (s: Schedule, week: number) => s.pattern.slots.map((x) => x.split(':').map(Number)).filter((x) => x[0] === week).map((x) => x[1])
const inWords = (l: Group[]) => l.map((g) => `${g.of} ${g.days}`.trim()).join(', ')

const Lines = ({ list }: { list: Group[] }) => <span className="ls">{list.map((g) => <span key={g.of + g.days}>{g.of && <span className="wk">{g.of}</span>}<b>{g.days}</b></span>)}</span>

/** `fact`: beside a label of its own, where the repeat is said apart and there is little room. */
export function Cycle({ s, rule, fact }: { s: Schedule; /** Public Holiday, where nothing else names it. */ rule?: string; fact?: boolean }) {
  const chosen = useCycle(), p = s.pattern
  const every = everyLabel(p), each = one(s), few = same(s)
  if (chosen === 'text') return fact ? <>{daysText(s, p.slots)}</> : <span className="dm-sub">{every}, {daysText(s, p.slots)}{rule && ` · Public Holiday: ${rule}`}</span>
  if (fact) return each.length ? <span className="cyc fact"><Lines list={chosen === 'lines' ? each : few} /></span> : <>All active days</>
  // Boxes and strips are for weekdays; days of a month and "every 3 days" are said in words.
  const look = p.unit !== 'week' && ['boxes', 'grid', 'strip'].includes(chosen) ? 'same' : chosen
  const holiday = rule && <span className="ph">Public Holiday: {rule}</span>
  const ev = <span className="ev">{every}</span>
  // Every day, or no repeat: there is nothing more to say.
  if (!each.length) return look === 'pair' ? <span className="cyc pair"><span><span className="wk">Repeats</span><b>{every}</b></span>{rule && <span><span className="wk">Public Holiday</span><b>{rule}</b></span>}</span> : <span className="cyc">{ev}{holiday}</span>

  if (look === 'short') return <span className="cyc short">{every}, {few.map((g, i) => <span key={g.days} className="nb">{g.of && `${g.of.replace('All', 'all')} `}<b>{g.days}</b>{i < few.length - 1 && ', '}</span>)}{holiday}</span>
  if (look === 'pair') return (
    <span className="cyc pair">
      <span><span className="wk">Repeats</span><b>{every}</b></span>
      <span><span className="wk">Active Days</span>{few.map((g) => <b key={g.days}>{few.length > 1 && `${g.of}: `}{g.days}</b>)}</span>
      {rule && <span><span className="wk">Public Holiday</span><b>{rule}</b></span>}
    </span>
  )
  if (look === 'count') {
    const n = p.slots.length
    return <span className="cyc short">{every}, <Popover content={<span className="cyc"><Lines list={each} /></span>} placement="bottomLeft" arrow={false} mouseEnterDelay={0.3}><b className="more">{n} active day{n === 1 ? '' : 's'}</b></Popover>{holiday}</span>
  }
  if (look === 'tags') return <span className="cyc tags">{ev}<span className="tg">{few.map((g) => <span key={g.days}>{g.of && <span className="wk">{g.of}</span>}<b>{g.days}</b></span>)}</span>{holiday}</span>
  if (look === 'side') return <span className="cyc side">{ev}<span className="cols">{each.map((g) => <span key={g.of}>{g.of && <span className="wk">{g.of}</span>}<b>{g.days}</b></span>)}</span>{holiday}</span>
  if (look === 'strip') return (
    <span className="cyc strip">{ev}<span className="cols" role="img" aria-label={inWords(few)}>{Array.from({ length: p.every }, (_, i) => {
      const on = onDays(s, i + 1)
      return <span key={i}><span className="bar">{WEEKDAYS.map((d, x) => <i key={d} className={on.includes(x + 1) ? 'on' : undefined} />)}</span>{p.every > 1 && <span className="wk">Week {i + 1}</span>}</span>
    })}</span>{holiday}</span>
  )
  if (look === 'boxes' || look === 'grid') return (
    <span className="cyc days">{ev}<span className="ls">{(look === 'boxes' ? few : each).map((g) => {
      const on = onDays(s, g.nos[0] ?? 1)
      return <span key={g.of}>{g.of && <span className="wk">{g.of}</span>}<span className="ds" role="img" aria-label={g.days}>{WEEKDAYS.map((d, x) => <i key={d} className={on.includes(x + 1) ? 'on' : undefined}>{d}</i>)}</span></span>
    })}</span>{holiday}</span>
  )
  return <span className="cyc">{ev}<Lines list={look === 'lines' ? each : few} />{holiday}</span>
}
