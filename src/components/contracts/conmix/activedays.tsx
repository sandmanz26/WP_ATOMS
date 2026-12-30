// "Active Days" of a trip in the Trips table (user, 29 Dec 2026: "active days masih sangat jelek"). UAT's text puts the
// cycle, week numbers and days in one run: "Every 4 weeks - Week 1 | Mon, Sat · Week 2 | Tue, Fri".
//   lines  a line per week     one   the text without the repeats     boxes  only the days, per week     grid   the seven days in fixed places, to compare trips
//   side   weeks next to each other     strip  the whole cycle, free weeks too     count  how many, the days on click
import { createContext, useContext, useState } from 'react'
import { Button } from 'antd'
import './activedays.css'

export const DAYS_AS = { text: 'Text, as UAT', lines: 'Line per week', one: 'Short text', boxes: 'Day boxes', grid: 'Week grid', side: 'Weeks side by side', strip: 'Strip of the cycle', count: 'Number, days on click' } as const
export type DaysAs = keyof typeof DAYS_AS
/** Chosen for the section, read by every place that shows the days as a value of their own. */
export const DaysLook = createContext<DaysAs>('text')

const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
interface Week { no?: number; days: string[] }
interface Pattern { every: string; cycle: number; weeks: Week[] }

const daysOf = (s: string): string[] | null => {
  const run = s.trim().match(/^(\w{3}) to (\w{3})$/)
  if (run) { const [a, b] = [WEEK.indexOf(run[1]), WEEK.indexOf(run[2])]; return a < 0 || b < a ? null : WEEK.slice(a, b + 1) }
  const l = s.split(',').map((x) => x.trim())
  return l.length && l.every((x) => WEEK.includes(x)) ? l : null
}
/** Null for a text that is not a pattern: it is shown as it is. */
export function patternOf(text: string): Pattern | null {
  const plain = daysOf(text.replace(/^Every /, ''))
  if (plain) return { every: 'Every week', cycle: 1, weeks: [{ days: plain }] }
  const [every, ...rest] = text.split(' - ')
  if (!rest.length) return null
  const cycle = Number(every.match(/^Every (\d+) weeks?$/)?.[1] ?? (/^(Every week|Daily)$/.test(every) ? 1 : 0))
  const weeks = rest.join(' - ').split(/ · |\n/).map((part): Week | null => {
    const m = part.match(/^Week (\d+) \| (.+)$/), days = daysOf(m ? m[2] : part)
    return days && { no: m ? Number(m[1]) : undefined, days }
  })
  return cycle && weeks.every(Boolean) ? { every, cycle, weeks: weeks as Week[] } : null
}
/** "Mon to Fri" for three days or more in a row. */
const short = (days: string[]) => {
  const at = days.map((d) => WEEK.indexOf(d))
  return days.length > 2 && at.every((n, i) => !i || n === at[i - 1] + 1) ? `${days[0]} to ${days[days.length - 1]}` : days.join(', ')
}

export function ActiveDays({ text }: { text?: string }) {
  const look = useContext(DaysLook)
  const [open, setOpen] = useState(false)
  const p = text && look !== 'text' ? patternOf(text) : null
  if (!text) return <>-</>
  if (!p) return <>{text}</>
  const name = (w: Week) => w.no !== undefined && <span className="wk">Week {w.no}</span>
  const every = <span className="ev">{p.every}</span>
  const lines = <ul>{p.weeks.map((w, i) => <li key={i}>{name(w)}<b>{short(w.days)}</b></li>)}</ul>
  if (look === 'one') return <span className="ad ad-one"><span className="ev">{p.every}:</span> {p.weeks.map((w, i) => <span key={i} className="ad-nb">{name(w)}{name(w) && ' '}<b>{short(w.days)}</b>{i < p.weeks.length - 1 && ', '}</span>)}</span>
  if (look === 'count') {
    const n = p.weeks.reduce((sum, w) => sum + w.days.length, 0)
    return <div className="ad count"><Button type="link" aria-expanded={open} onClick={() => setOpen(!open)}>{n} day{n === 1 ? '' : 's'}</Button>{every}{open && lines}</div>
  }
  if (look === 'strip') {
    // Without week numbers it is not known which week of the cycle runs: one week is drawn.
    const all: Week[] = p.weeks.some((w) => w.no !== undefined) ? Array.from({ length: Math.max(p.cycle, ...p.weeks.map((w) => w.no ?? 0)) }, (_, i) => p.weeks.find((w) => w.no === i + 1) ?? { no: i + 1, days: [] }) : p.weeks
    return <div className="ad strip">{every}<div role="img" aria-label={text}>{all.map((w, i) => <span key={i} title={`${w.no ? `Week ${w.no}: ` : ''}${w.days.length ? short(w.days) : 'No Active Day'}`}><span className="bar">{WEEK.map((d) => <i key={d} className={w.days.includes(d) ? 'on' : undefined} />)}</span>{w.no && <small>W{w.no}</small>}</span>)}</div></div>
  }
  if (look === 'side') return <div className="ad side">{every}<div>{p.weeks.map((w, i) => <span key={i}>{name(w)}<b>{short(w.days)}</b></span>)}</div></div>
  if (look === 'boxes' || look === 'grid') return (
    <div className={`ad ${look}`}>{every}<ul>{p.weeks.map((w, i) => (
      <li key={i}>{name(w)}<span className="ds">{(look === 'grid' ? WEEK : w.days).map((d) => (w.days.includes(d) ? <i key={d} className="on">{d}</i> : <i key={d} aria-hidden>·</i>))}</span></li>
    ))}</ul></div>
  )
  return <div className="ad lines">{every}{lines}</div>
}
