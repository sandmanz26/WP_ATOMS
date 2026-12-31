// Blackout days in the Schedule section (user, 28 Dec 2026: "blackout date masih missing di area schedule"). They belong
// to the trip, so they are the same under every period tab: the running one first, then what comes, passed ones last.
// More answers (user, 29 Dec 2026: "tambahkan variasi blackout date"):
//   table  compare them    dates  short, no reasons to read    dots  in the order of time    month  what falls out in a month    fold  how many, the rest on click    text  one sentence
// And more (user, 29 Dec 2026: "blackout date butuh lebih banyak variasi di drawer dan di detail"):
//   rows  dates under each other, reasons too    reason  why, said once    two  half the height    next  the one that matters now
//   notice  hard to miss    year  which months    cal  the days in the week    dialog  out of the way
//   line  is there one soon    list  all of them with reasons    days  which week days fall out    own  apart from the schedule
import { useRows } from '../../detailmix/rows'
import { createContext, useContext, useState } from 'react'
import { Button, Modal } from 'antd'
import { CalendarOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { AllCols, useAllCols } from '../../detailmix/AllCols'
import { Cut } from '../../detailmix/Cut'
import { More, useCap } from '../../detailmix/blocks'
import { periodOf, type Blackout, type Trip } from '../tripsData'
import { away, days } from '../view'
import './blackouts.css'

export const OFF = { line: 'One line, the next one', list: 'List of dates', days: 'With the week days', own: 'Own block',
  table: 'Table', dates: 'Dates side by side', dots: 'Dots on a line', month: 'By month', fold: 'Count, opens on click', text: 'Sentence',
  rows: 'Date and reason in columns', reason: 'By reason', two: 'Two columns', next: 'Next one large', notice: 'Notice bar', year: 'Months of the year', cal: 'Small calendars', dialog: 'Count, list in a dialog' } as const
/** Inside the "Blackout Days" tab of the page (user, 29 Dec 2026: "klo memang dengan tab maka harus ada variant dalam
 *  penyajian datanya juga"). The looks that hide the dates behind a click are left out: the tab was the click. */
export const OFF_TAB = { own: 'Cards', table: OFF.table, rows: OFF.rows, list: OFF.list, days: OFF.days, dots: OFF.dots, month: OFF.month, year: OFF.year, cal: OFF.cal, reason: OFF.reason, two: OFF.two, next: OFF.next, dates: OFF.dates, text: OFF.text } as const
/** The passed ones in that tab. */
export const OFF_OLD = { last: 'At the end', split: 'Below a heading', fold: 'Behind a click' } as const
/** "In 20 days" beside a blackout to come; `Now` and `Passed` always show. */
export const OFF_WHEN = { show: 'Shown', hide: 'Hidden' } as const
/** The columns of the two looks that have them (user, 29 Dec 2026: "tambahkan variasi untuk memilih column nya juga"). The
 *  date always stands first; a key is the letters of the others, in this order, or "-" for none. */
const COLS = { s: 'Start and end apart', d: 'Week day', l: 'Length', w: 'When', r: 'Reason' } as const
export const OFF_COLS = {
  label: 'Blackout columns', checks: COLS,
  options: Object.fromEntries(Array.from({ length: 32 }, (_, n) => {
    const on = (Object.keys(COLS) as (keyof typeof COLS)[]).filter((_, i) => n & (1 << i))
    return [on.join('') || '-', ['Date', ...on.map((k) => COLS[k])].join(', ')]
  })) as Record<string, string>,
}
export const HAS_COLS: string[] = ['table', 'rows']
/** Looks that say it. */
export const OFF_COUNTS: string[] = ['line', 'days', 'own', 'table', 'dots', 'rows', 'two', 'next', 'notice', 'dialog']
export type OffLook = keyof typeof OFF

const sorted = (l: Blackout[]) => {
  const old = l.filter((b) => periodOf(b) === 'Passed'), near = l.filter((b) => periodOf(b) !== 'Passed')
  return [...near.sort((a, b) => a.start.localeCompare(b.start)), ...old.sort((a, b) => b.start.localeCompare(a.start))]
}
/** One date for one day; the year once when both share it. */
const span = (b: Blackout, week = false) => {
  const f = `${week ? 'ddd, ' : ''}DD MMM`, a = dayjs(b.start), z = dayjs(b.end)
  return a.isSame(z, 'day') ? a.format(`${f} YYYY`) : `${a.format(a.year() === z.year() ? f : `${f} YYYY`)} – ${z.format(`${f} YYYY`)}`
}
const when = (b: Blackout) => ({ Current: 'Now', Passed: 'Passed', Upcoming: away(dayjs(b.start)) })[periodOf(b)]
const Count = createContext(true)
const Cols = createContext('wr')
/** When it is, unless "Days until blackout" is off and it is still to come. */
const useWhen = () => { const on = useContext(Count); return (b: Blackout) => (on || periodOf(b) !== 'Upcoming' ? when(b) : undefined) }
/** "Mon", or "Wed – Thu". */
const weekday = (b: Blackout) => (b.start === b.end ? dayjs(b.start).format('ddd') : `${dayjs(b.start).format('ddd')} – ${dayjs(b.end).format('ddd')}`)
const date = (d: string) => dayjs(d).format('DD MMM YYYY')
const long = (b: Blackout) => days(dayjs(b.end).diff(dayjs(b.start), 'day') + 1)

function List({ list, look }: { list: Blackout[]; look: 'list' | 'days' | 'own' }) {
  const [some, more] = useCap(list, look === 'own' ? 6 : 3, 'blackout periods')
  const at = useWhen()
  return (
    <>
      <ul className={`bo ${look}`}>{some.map((b, i) => (
        <li key={`${b.start}${i}`}>
          <b>{span(b, look === 'days')}</b>
          {look === 'days' && <span className="dm-sub">{long(b)}</span>}
          {look !== 'list' && <span className="dm-sub at">{at(b)}</span>}
          {look === 'list' && periodOf(b) !== 'Upcoming' && <span className="dm-sub at">{when(b)}</span>}
          {b.reason && <span className="why">{look === 'own' ? <Cut name={b.reason} /> : b.reason}</span>}
        </li>
      ))}</ul>
      {more}
    </>
  )
}

/** Dates and reasons each in a column. */
const Lined = ({ list, cols = 'wr' }: { list: Blackout[]; cols?: string }) => {
  const at = useWhen(), on = (k: keyof typeof COLS) => cols.includes(k)
  if (cols !== 'wr') return (
    <ul className="bo rows more" style={{ gridTemplateColumns: [on('s') && 'max-content', 'max-content', on('d') && 'max-content', on('l') && 'max-content', on('r') && 'minmax(0, 1fr)', on('w') && 'max-content'].filter(Boolean).join(' ') }}>
      {list.map((b, i) => (
        <li key={`${b.start}${i}`}>
          {on('s') ? <><b>{date(b.start)}</b><b>{date(b.end)}</b></> : <b>{span(b)}</b>}
          {on('d') && <span className="dm-sub">{weekday(b)}</span>}
          {on('l') && <span className="dm-sub">{long(b)}</span>}
          {on('r') && <span className="why">{b.reason || '-'}</span>}
          {on('w') ? <span className="dm-sub at">{at(b)}</span> : null}
        </li>
      ))}
    </ul>
  )
  return <ul className="bo rows">{list.map((b, i) => <li key={`${b.start}${i}`}><b>{span(b)}</b><span className="why">{b.reason || '-'}</span><span className="dm-sub at">{at(b)}</span></li>)}</ul>
}

function Line({ list }: { list: Blackout[] }) {
  const [open, setOpen] = useState(false)
  const at = useWhen(), [first, ...rest] = list
  const button = rest.length > 0 && <Button type="link" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show less' : `${rest.length} more`}</Button>
  if (open) return <div className="bo-line-all"><Lined list={list} />{button}</div>
  return <div><p className="bo-line"><b>{span(first)}</b>{at(first) && <span className="dm-sub">{at(first)}</span>}{first.reason && <span className="why"><Cut name={first.reason} /></span>}{button}</p></div>
}

/* ── The looks of 29 Dec 2026. `Now` and `Passed` are said in every one; the reason too, where there is room for it. ── */

type Look = (p: { list: Blackout[] }) => JSX.Element
const Why = ({ b }: { b: Blackout }) => (b.reason ? <span className="why">{b.reason}</span> : null)

function Table({ list }: { list: Blackout[] }) {
  const every = useAllCols(), at = useWhen(), cols = useContext(Cols), on = (k: keyof typeof COLS) => cols.includes(k)
  // The length stands below the date, unless every value has its own column or there are two dates.
  const apart = on('l') && (every || on('s'))
  const [some, more] = useRows(list, 5, 'blackout periods')
  return (
    <>
      <AllCols on={every} name="Blackout days"><table className="dm-table">
        <thead><tr>{on('s') ? <><th>Start Date</th><th>End Date</th></> : <th>Date</th>}{on('d') && <th>Day</th>}{apart && <th>Length</th>}{on('w') && <th>When</th>}{on('r') && <th>Reason</th>}</tr></thead>
        <tbody>{some.map((b, i) => <tr key={`${b.start}${i}`}><td><b>{on('s') ? date(b.start) : span(b)}</b>{on('l') && !apart && <span className="dm-sub">{long(b)}</span>}</td>{on('s') && <td><b>{date(b.end)}</b></td>}{on('d') && <td>{weekday(b)}</td>}{apart && <td>{long(b)}</td>}{on('w') && <td>{at(b) ?? 'Upcoming'}</td>}{on('r') && <td className="w">{b.reason || '-'}</td>}</tr>)}</tbody>
      </table></AllCols>
      {more}
    </>
  )
}
/** The reason is behind the date: on hover, and for a screen reader. */
function Dates({ list, max = 8 }: { list: Blackout[]; max?: number }) {
  const [some, more] = useCap(list, max, 'blackout periods')
  return <><ul className="bo dates">{some.map((b, i) => <li key={`${b.start}${i}`} title={b.reason}><b>{span(b)}</b>{periodOf(b) !== 'Upcoming' && <span className="dm-sub">{when(b)}</span>}{b.reason && <span className="bo-sr">{b.reason}</span>}</li>)}</ul>{more}</>
}
function Dots({ list }: { list: Blackout[] }) {
  const at = useWhen()
  const [some, more] = useCap(list, 4, 'blackout periods')
  return <><ul className="bo dots">{some.map((b, i) => <li key={`${b.start}${i}`} className={periodOf(b) === 'Passed' ? 'old' : undefined}><b>{span(b, true)}</b><span className="dm-sub at">{at(b)}</span><Why b={b} /></li>)}</ul>{more}</>
}
function Months({ list }: { list: Blackout[] }) {
  const [some, more] = useCap(list, 6, 'blackout periods')
  const groups: { name: string; list: Blackout[] }[] = []
  some.forEach((b) => {
    const name = dayjs(b.start).format('MMM YYYY'), last = groups[groups.length - 1]
    if (last?.name === name) last.list.push(b); else groups.push({ name, list: [b] })
  })
  return <><dl className="bo month">{groups.map((g, i) => <div key={`${g.name}${i}`}><dt>{g.name}</dt><dd><ul>{g.list.map((b, n) => <li key={n}><b>{span(b, true)}</b>{periodOf(b) !== 'Upcoming' && <span className="dm-sub">{when(b)}</span>}<Why b={b} /></li>)}</ul></dd></div>)}</dl>{more}</>
}
function Fold({ list }: { list: Blackout[] }) {
  const near = list[0]
  // One is as short as the button for it.
  if (list.length === 1) return <Line list={list} />
  return <div className="bo-fold"><p><b>{list.length} periods</b><span className="dm-sub">{periodOf(near) === 'Passed' ? 'All passed' : periodOf(near) === 'Current' ? `Now: ${span(near)}` : `Next: ${span(near)}`}</span></p><More label="Show dates"><List list={list} look="list" /></More></div>
}
function Text({ list }: { list: Blackout[] }) {
  const [open, setOpen] = useState(false)
  const near = list.filter((b) => periodOf(b) !== 'Passed'), all = near.length ? near : list
  const some = open || all.length <= 4 ? all : all.slice(0, 3)
  return <p className="bo-text">{near.length ? 'No trips on ' : 'There were no trips on '}{some.map((b, i) => <span key={`${b.start}${i}`}>{i > 0 && (i === some.length - 1 && some.length === all.length ? ' and ' : ', ')}<b>{span(b)}</b>{b.reason && ` (${b.reason})`}</span>)}{all.length > 4 ? <>{!open && ` and ${all.length - some.length} more`}. <Button type="link" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show less' : 'Show all'}</Button></> : '.'}</p>
}
function Rows({ list }: { list: Blackout[] }) {
  const [some, more] = useCap(list, 5, 'blackout periods')
  return <><Lined list={some} cols={useContext(Cols)} />{more}</>
}
/** The same reason often stands beside many dates: it is said once. */
function Reasons({ list }: { list: Blackout[] }) {
  const by = new Map<string, Blackout[]>()
  list.forEach((b) => by.set(b.reason ?? '', [...(by.get(b.reason ?? '') ?? []), b]))
  const [some, more] = useCap([...by].sort((a, b) => Number(!a[0]) - Number(!b[0])), 4, 'reasons')
  return <><dl className="bo reason">{some.map(([why, l]) => <div key={why}><dt>{why || 'No reason given'}</dt><dd>{l.map((b, i) => <span key={i}>{span(b)}{periodOf(b) !== 'Upcoming' && <span className="dm-sub"> ({when(b).toLowerCase()})</span>}{i < l.length - 1 && ', '}</span>)}</dd></div>)}</dl>{more}</>
}
function Two({ list }: { list: Blackout[] }) {
  const at = useWhen()
  const [some, more] = useCap(list, 6, 'blackout periods')
  return <><ul className="bo two">{some.map((b, i) => <li key={`${b.start}${i}`}><span className="top"><b>{span(b)}</b><span className="dm-sub">{at(b)}</span></span><Why b={b} /></li>)}</ul>{more}</>
}
function Next({ list: [first, ...rest] }: { list: Blackout[] }) {
  const at = useWhen()
  const said = { Current: 'Now', Upcoming: 'Next', Passed: 'Last' }[periodOf(first)]
  return (
    <div className="bo-next">
      <div><span className="dm-sub">{said}{periodOf(first) === 'Upcoming' && at(first) && `, ${at(first)!.toLowerCase()}`}</span><b className="big">{span(first, true)}</b><Why b={first} /></div>
      {rest.length > 0 && <div><span className="dm-sub">After that</span><Dates list={rest} max={5} /></div>}
    </div>
  )
}
function Notice({ list }: { list: Blackout[] }) {
  const [open, setOpen] = useState(false)
  const at = useWhen(), [first, ...rest] = list, state = periodOf(first)
  return (
    <div className="bo-notice">
      <CalendarOutlined aria-hidden />
      <div><p>{state === 'Passed' ? 'No trips ran on ' : 'No trips on '}<b>{span(first)}</b>{at(first) && <span className="dm-sub"> {at(first)}</span>}</p><Why b={first} />{open && <Lined list={rest} />}</div>
      {rest.length > 0 && <Button type="link" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show less' : `${rest.length} more`}</Button>}
    </div>
  )
}
/** The part of every blackout that falls in each month, by month. */
const monthsOf = (list: Blackout[]) => {
  const by = new Map<string, { from: number; to: number; b: Blackout }[]>()
  list.forEach((b) => {
    const z = dayjs(b.end)
    for (let m = dayjs(b.start).startOf('month'); !m.isAfter(z, 'month'); m = m.add(1, 'month')) {
      const key = m.format('YYYY-MM')
      by.set(key, [...(by.get(key) ?? []), { from: m.isSame(b.start, 'month') ? dayjs(b.start).date() : 1, to: m.isSame(z, 'month') ? z.date() : m.daysInMonth(), b }])
    }
  })
  return new Map([...by].sort(([a], [b]) => a.localeCompare(b)).map(([k, l]) => [k, l.sort((a, b) => a.from - b.from)]))
}
const nums = (l: { from: number; to: number }[]) => l.map((x) => (x.from === x.to ? `${x.from}` : `${x.from}–${x.to}`)).join(', ')
function Year({ list }: { list: Blackout[] }) {
  const by = monthsOf(list)
  const [some, more] = useCap([...new Set([...by.keys()].map((k) => k.slice(0, 4)))], 1, 'years')
  return <>{some.map((y) => <div key={y} className="bo-year"><h4>{y}</h4><ul>{Array.from({ length: 12 }, (_, i) => { const m = dayjs(`${y}-01-01`).month(i), l = by.get(m.format('YYYY-MM')); return <li key={i} className={l ? 'on' : undefined} title={l && [...new Set(l.map((x) => x.b.reason).filter(Boolean))].join(', ')}><span>{m.format('MMM')}</span><b>{l ? nums(l) : <span aria-label="None">-</span>}</b></li> })}</ul></div>)}{more}</>
}
function Calendars({ list }: { list: Blackout[] }) {
  const [some, more] = useCap([...monthsOf(list)], 3, 'months')
  return (
    <>
      <ul className="bo-cals">{some.map(([key, l]) => {
        const m = dayjs(`${key}-01`), lead = (m.day() + 6) % 7
        return (
          <li key={key}>
            <b>{m.format('MMM YYYY')}</b>
            <div className="days" role="img" aria-label={`Blackout on ${nums(l)} ${m.format('MMM YYYY')}`}>
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <i key={`h${i}`} className="h">{d}</i>)}
              {Array.from({ length: lead }, (_, i) => <i key={`l${i}`} />)}
              {Array.from({ length: m.daysInMonth() }, (_, i) => <i key={i} className={l.some((x) => i + 1 >= x.from && i + 1 <= x.to) ? 'on' : undefined}>{i + 1}</i>)}
            </div>
            {l.map((x, i) => x.b.reason && <span key={i} className="why">{nums([x])}: {x.b.reason}</span>)}
          </li>
        )
      })}</ul>
      {more}
    </>
  )
}
function Dialog({ list }: { list: Blackout[] }) {
  const [open, setOpen] = useState(false)
  const at = useWhen()
  if (list.length === 1) return <Line list={list} />
  return (
    <div className="bo-fold">
      <p><b>{list.length} periods</b><span className="dm-sub">{{ Current: 'Now: ', Upcoming: 'Next: ', Passed: 'Last: ' }[periodOf(list[0])]}{span(list[0])}</span><Button type="link" onClick={() => setOpen(true)}>View dates</Button></p>
      <Modal open={open} onCancel={() => setOpen(false)} footer={null} title="Blackout Days" width={640}>
        <div className="dm ax bo-box bo-all"><ul className="bo rows">{list.map((b, i) => <li key={i}><b>{span(b, true)}</b><span className="why">{b.reason || '-'}</span><span className="dm-sub at">{at(b)}</span></li>)}</ul></div>
      </Modal>
    </div>
  )
}
const LOOKS: Partial<Record<OffLook, Look>> = { rows: Rows, reason: Reasons, two: Two, next: Next, notice: Notice, year: Year, cal: Calendars, dialog: Dialog, table: Table, dates: Dates, dots: Dots, month: Months, fold: Fold, text: Text }

/** `bare` in a tab of its own, which names it. */
export const BlackoutDays = ({ count, cols, ...rest }: { count: keyof typeof OFF_WHEN; cols: string } & Parameters<typeof Block>[0]) => <Count.Provider value={count === 'show'}><Cols.Provider value={cols}><Block {...rest} /></Cols.Provider></Count.Provider>
function Tab({ list, look }: { list: Blackout[]; look: OffLook }) {
  const New = LOOKS[look]
  return New ? <div className={`bo-box bo-new bare ${look}`}><New list={list} /></div> : <div className={`bo-box bare ${look}`}><List list={list} look={look as 'list' | 'days' | 'own'} /></div>
}
function Block({ trip, look, bare, old = 'last' }: { trip: Trip; look: OffLook; bare?: boolean; old?: keyof typeof OFF_OLD }) {
  const list = sorted(trip.blackouts)
  if (!list.length) return null
  if (bare) {
    // The sentence is about the days to come, so the passed ones get one of their own.
    const past = old === 'last' && look !== 'text' ? [] : list.filter((b) => periodOf(b) === 'Passed'), near = list.filter((b) => !past.includes(b))
    if (!past.length || !near.length) return <Tab list={list} look={look} />
    return <><Tab list={near} look={look} />{old === 'fold' ? <More label={`Show ${past.length} passed blackout period${past.length === 1 ? '' : 's'}`}><Tab list={past} look={look} /></More> : <div className="bo-old"><h3>Passed <span className="dm-count">{past.length}</span></h3><Tab list={past} look={look} /></div>}</>
  }
  const New = LOOKS[look]
  if (New) return <div className={`bo-box bo-new ${look}`}><span className="dm-lab">Blackout Days</span><div><New list={list} /></div></div>
  return (
    <div className={`bo-box ${look}`}>
      {look === 'own' ? <h3>Blackout Days <span className="dm-count">{list.length}</span></h3> : <span className="dm-lab">Blackout Days</span>}
      {look === 'line' ? <Line list={list} /> : <div><List list={list} look={look as 'list' | 'days' | 'own'} /></div>}
    </div>
  )
}
