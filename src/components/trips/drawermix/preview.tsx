// Looks of the Schedule Preview dialog on the details page (user, 31 Dec 2026: "buatkan beberapa variant untuk ini").
// What the dialog answers (MOVE-1055, "View schedule preview"): on which dates does the trip run, who drives, which dates
// are blacked out. Problems of the calendar as it is: a long name takes four lines and pushes the month out of the
// window, the fleet owner is cut off, a blackout has no reason, and a day without a driver hardly shows. "Calendar" stays as it is.
import { useState, type CSSProperties, type ReactNode } from 'react'
import { Button, Select } from 'antd'
import { LeftOutlined, RightOutlined, WarningFilled } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import { sampleNow } from '../../../sampleDay'
import { ANT_COLORS } from '@/antPalette'
import { OPEN, planFor, within, type DayPlan, type DriverAssignment, type Plannable, type Range } from '../tripsData'
import './preview.css'

export const PREVIEW = { now: 'Calendar', short: 'Calendar, even rows', people: 'Calendar with driver list', bars: 'Calendar, days joined', list: 'List by date', roster: 'Row per driver', week: 'One week', quarter: 'Three months' } as const
export const PREVIEW_SAY = { all: 'Driver, vehicle, owner', vehicle: 'Driver and vehicle', name: 'Driver' } as const
export const PREVIEW_TONE = { blue: 'blue-1', driver: 'Per driver' } as const
export const PREVIEW_NAV = { select: 'Year and month', arrows: 'Arrows and Today' } as const
export type PreviewLook = Exclude<keyof typeof PREVIEW, 'now'>
export interface PreviewSet { look: PreviewLook; say: keyof typeof PREVIEW_SAY; tone: keyof typeof PREVIEW_TONE; nav: keyof typeof PREVIEW_NAV }
/** Looks that use each choice. */
export const PREVIEW_HAS: Record<'say' | 'tone', string[]> = { say: ['short', 'people', 'bars', 'week'], tone: ['short', 'people', 'bars', 'roster', 'week'] }

interface Day extends DayPlan { d: Dayjs; id: string; /** Belongs to the month shown. */ own: boolean; reason?: string }
/** Without orange and gold: those are days without a driver. */
const HUES = ['blue', 'green', 'purple', 'cyan', 'magenta', 'lime', 'geekblue', 'volcano']
const who = (a: DriverAssignment) => `${a.name}|${a.vehicle}`
const many = (n: number, one: string) => `${n} ${one}${n === 1 ? '' : 's'}`
const HEADS = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa']
/** Neighbours that say the same, as one. */
const joined = (days: Day[]) => days.reduce<Day[][]>((out, x) => {
  const last = out[out.length - 1]?.[0]
  const same = last && last.own === x.own && last.active === x.active && last.blackout === x.blackout && last.reason === x.reason && (last.driver && who(last.driver)) === (x.driver && who(x.driver))
  if (same && (x.active || x.blackout)) out[out.length - 1].push(x)
  else out.push([x])
  return out
}, [])

export function SchedulePreview({ plan, range, look, say, tone, nav }: PreviewSet & { plan: Plannable; range: Range }) {
  const today = sampleNow().startOf('day')
  const first = dayjs(range.start), last = range.end === OPEN ? first.add(2, 'year') : dayjs(range.end)
  const start = today.isBefore(first) ? first : today.isAfter(last) ? last : today
  const [at, setAt] = useState(start)
  const [picked, pick] = useState<string>()
  const weekly = look === 'week'
  const month = at.startOf('month')
  const dayOf = (d: Dayjs): Day => { const p = planFor(plan, d); return { ...p, d, id: d.format('YYYY-MM-DD'), own: d.isSame(month, 'month'), reason: p.blackout ? plan.blackouts.find((b) => within(b, d))?.reason : undefined } }
  const run = (from: Dayjs, n: number) => Array.from({ length: n }, (_, i) => dayOf(from.add(i, 'day')))
  const days = weekly ? run(at.startOf('week'), 7) : run(month, month.daysInMonth())
  const shown = days.filter((x) => weekly || x.own)
  const active = shown.filter((x) => x.active), open = active.filter((x) => !x.driver)

  // The color of a driver stays the same in every month.
  const everyone = [...new Set(plan.schedules.flatMap((s) => s.drivers.map(who)))]
  const paint = (a?: DriverAssignment): CSSProperties | undefined => {
    if (tone === 'blue' || !a) return undefined
    const i = everyone.indexOf(who(a)), hue = HUES[i % HUES.length], step = i >= HUES.length ? 2 : 1
    return { '--c': ANT_COLORS[`${hue}-${step}`], '--e': ANT_COLORS[`${hue}-${step + 2}`] } as CSSProperties
  }
  const people = [...new Map(active.flatMap((x) => (x.driver ? [[who(x.driver), x.driver] as const] : []))).entries()].map(([key, a]) => ({ key, a, n: active.filter((x) => x.driver && who(x.driver) === key).length }))
  const chosen = people.some((p) => p.key === picked) ? picked : undefined

  const noOne = <b className="tp-open"><WarningFilled aria-hidden /> No driver</b>
  const crew = (a: DriverAssignment) => <><b title={a.name}>{a.name}</b>{say !== 'name' && <span>{a.vehicle}</span>}{say === 'all' && <span title={a.owner}>{a.owner}</span>}</>
  const kind = (x: Day) => (x.blackout ? 'off' : x.active ? (x.driver ? 'on' : 'open') : '')
  const inside = (x: Day): ReactNode => (x.blackout ? <span title={x.reason}>{x.reason || 'Blackout'}</span> : x.active ? (x.driver ? crew(x.driver) : noOne) : null)
  const num = (x: Day) => <span className="n">{x.holiday && <i title={x.holiday}>{x.holiday}</i>}<time dateTime={x.id} aria-current={x.d.isSame(today, 'day') ? 'date' : undefined}>{x.d.date()}</time></span>

  const lead = (m: Dayjs) => Array.from({ length: m.day() }, (_, i) => <span key={i} />)
  const head = <div className="tp-7 tp-head" aria-hidden>{HEADS.map((h) => <b key={h}>{h}</b>)}</div>
  const calendar = (
    <div>
      {head}
      <div className={`tp-7 tp-cal say-${say}`}>
        {lead(month)}
        {days.map((x) => <div key={x.id} className={`cell ${kind(x)}${chosen && (!x.driver || who(x.driver) !== chosen) ? ' dim' : ''}`} style={paint(x.driver)}>{num(x)}{inside(x)}</div>)}
      </div>
    </div>
  )

  const bars = () => {
    const from = month.startOf('week'), weeks = Math.ceil((month.day() + month.daysInMonth()) / 7)
    return (
      <div>
        {head}
        <div className={`tp-bars say-${say}`}>
          {Array.from({ length: weeks }, (_, w) => run(from.add(w, 'week'), 7)).map((week) => (
            <div key={week[0].id} className="tp-7">
              {week.map((x) => <div key={x.id} className="day">{x.own && num(x)}</div>)}
              {joined(week).filter(([x]) => x.own && kind(x)).map((g) => <div key={g[0].id} className={`bar ${kind(g[0])}`} style={{ ...paint(g[0].driver), gridColumn: `${g[0].d.day() + 1} / span ${g.length}` }}>{inside(g[0])}</div>)}
            </div>
          ))}
        </div>
      </div>
    )
  }

  const list = () => {
    const groups = joined(shown).filter(([x]) => x.active || x.blackout)
    return (
      <div className="tp-scroll">
        <table className="tp-list">
          <thead><tr><th>Date</th><th>Driver</th><th>Vehicle</th><th>Fleet Owner</th></tr></thead>
          <tbody>
            {groups.map((g) => {
              const [x] = g, z = g[g.length - 1]
              return (
                <tr key={x.id} className={`${kind(x)}${g.some((y) => y.d.isSame(today, 'day')) ? ' today' : ''}`}>
                  <td><b>{g.length > 1 ? `${x.d.format('DD')} – ${z.d.format('DD MMM')}` : x.d.format('DD MMM')}</b> <span>{g.length > 1 ? `${x.d.format('ddd')} – ${z.d.format('ddd')}` : x.d.format('ddd')}</span>{g.filter((y) => y.holiday).map((y) => <i key={y.id}>{y.holiday}</i>)}</td>
                  {x.blackout ? <td colSpan={3}>Blackout{x.reason && `: ${x.reason}`}</td> : x.driver ? <><td><b>{x.driver.name}</b></td><td>{x.driver.vehicle}</td><td>{x.driver.owner}</td></> : <td colSpan={3}>{noOne}</td>}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    )
  }

  const roster = () => {
    const line = (key: string, name: ReactNode, n: number, on: (x: Day) => boolean, cls: string, a?: DriverAssignment) => (
      <tr key={key}>
        <th scope="row"><div>{name}<span>{many(n, 'day')}</span></div></th>
        {days.map((x) => <td key={x.id} className={x.blackout ? 'off' : undefined} title={x.blackout ? x.reason || 'Blackout' : undefined}>{on(x) && <i className={cls} style={paint(a)}><span className="sr">{x.d.format('DD MMM')}</span>{x.d.format('dd')}</i>}</td>)}
      </tr>
    )
    return (
      <div className="tp-scroll">
        <table className="tp-roster">
          <thead><tr><th>Driver</th>{days.map((x) => <th key={x.id} title={x.holiday} className={x.holiday ? 'hol' : undefined} aria-current={x.d.isSame(today, 'day') ? 'date' : undefined}>{x.d.date()}</th>)}</tr></thead>
          <tbody>
            {open.length > 0 && line('open', noOne, open.length, (x) => x.active && !x.driver, 'open')}
            {people.map(({ key, a, n }) => line(key, <><b title={a.name}>{a.name}</b><small title={`${a.vehicle}, ${a.owner}`}>{a.vehicle}</small></>, n, (x) => !!x.driver && who(x.driver) === key, 'on', a))}
          </tbody>
        </table>
      </div>
    )
  }

  const quarter = () => {
    const months = [0, 1, 2].map((i) => month.add(i, 'month'))
    const all = months.flatMap((m) => run(m, m.daysInMonth()))
    const sel = all.find((x) => x.id === picked) ?? all.find((x) => x.d.isSame(today, 'day')) ?? all.find((x) => x.active) ?? all[0]
    return (
      <>
        <div className="tp-three">
          {months.map((m) => (
            <section key={m.format('YYYY-MM')}>
              <h4>{m.format('MMMM YYYY')}</h4>
              <div className="tp-7 tp-mini">
                {HEADS.map((h) => <small key={h} aria-hidden>{h}</small>)}
                {lead(m)}
                {run(m, m.daysInMonth()).map((x) => <button key={x.id} type="button" className={kind(x)} aria-pressed={x.id === sel.id} aria-label={`${x.d.format('DD MMM YYYY')}, ${x.blackout ? 'blackout' : x.active ? x.driver?.name ?? 'no driver' : 'no trip'}`} onClick={() => pick(x.id)}>{x.d.date()}</button>)}
              </div>
            </section>
          ))}
        </div>
        <div className="tp-day" aria-live="polite">
          <b>{sel.d.format('ddd, DD MMM YYYY')}</b>
          {sel.holiday && <i>{sel.holiday}</i>}
          {sel.blackout ? <span>Blackout{sel.reason && `: ${sel.reason}`}</span> : !sel.active ? <span>No trip</span> : sel.driver ? <><span className="d">{sel.driver.name}</span><span>{sel.driver.vehicle}</span><span>{sel.driver.owner}</span></> : noOne}
        </div>
      </>
    )
  }

  const step = (n: number) => setAt(weekly ? at.startOf('week').add(n, 'week') : month.add(n, 'month'))
  const from = weekly ? at.startOf('week') : month, to = weekly ? from.add(6, 'day') : look === 'quarter' ? month.add(2, 'month').endOf('month') : month.endOf('month')
  const name = weekly ? `${from.format('DD MMM')} – ${to.format('DD MMM YYYY')}` : look === 'quarter' ? `${month.format(month.isSame(to, 'year') ? 'MMM' : 'MMM YYYY')} – ${to.format('MMM YYYY')}` : month.format('MMMM YYYY')
  const years = Array.from({ length: last.year() - first.year() + 1 }, (_, i) => first.year() + i)
  return (
    <div className="tp">
      <div className="tp-bar">
        <div className="tp-key">
          <span><i className="on" />Active days{look !== 'quarter' && <b>{active.length}</b>}</span>
          <span><i className="off" />Blackout days{look !== 'quarter' && <b>{shown.filter((x) => x.blackout).length}</b>}</span>
          {(open.length > 0 || look === 'quarter') && <span><i className="open" />No driver{look !== 'quarter' && <b>{open.length}</b>}</span>}
        </div>
        <div className="tp-nav">
          {nav === 'select' && <>
            <Select aria-label="Year" value={month.year()} onChange={(y) => setAt(month.year(y))} options={years.map((y) => ({ value: y, label: y }))} />
            <Select aria-label="Month" style={{ width: 80 }} value={month.month()} onChange={(m) => setAt(month.month(m))} options={Array.from({ length: 12 }, (_, m) => ({ value: m, label: dayjs('2026-01-01').month(m).format('MMM') }))} />
          </>}
          {(nav === 'arrows' || weekly) && <>
            {nav === 'arrows' && <Button onClick={() => setAt(start)} disabled={start.isSame(at, 'day')}>{start.isSame(today, 'day') ? 'Today' : 'Nearest date'}</Button>}
            <Button aria-label={weekly ? 'Previous week' : 'Previous month'} icon={<LeftOutlined />} disabled={!from.isAfter(first, 'day')} onClick={() => step(-1)} />
            <b className="at" aria-live="polite">{name}</b>
            <Button aria-label={weekly ? 'Next week' : 'Next month'} icon={<RightOutlined />} disabled={!to.isBefore(last, 'day')} onClick={() => step(1)} />
          </>}
        </div>
      </div>
      {look === 'people' ? (
        <div className="tp-side">
          {calendar}
          <ul className="tp-people" aria-label="Drivers this month">
            {people.map(({ key, a, n }) => <li key={key}><button type="button" aria-pressed={chosen === key} style={paint(a)} onClick={() => pick(chosen === key ? undefined : key)}><i aria-hidden /><b title={a.name}>{a.name}</b><span className="v">{a.vehicle}</span><span className="c">{many(n, 'day')}</span></button></li>)}
            {open.length > 0 && <li className="none">{noOne}<span className="c">{many(open.length, 'day')}</span></li>}
          </ul>
        </div>
      ) : look === 'short' ? calendar
        : look === 'bars' ? bars()
          : look === 'quarter' ? quarter()
            : look === 'week' ? <div className="tp-7 tp-week">{days.map((x) => <div key={x.id} className={`cell ${kind(x)}`} style={paint(x.driver)}><span className="n"><b>{x.d.format('ddd')}</b><time dateTime={x.id} aria-current={x.d.isSame(today, 'day') ? 'date' : undefined}>{x.d.format('DD MMM')}</time></span>{x.holiday && <i>{x.holiday}</i>}{inside(x) ?? <span className="no">No trip</span>}</div>)}</div>
              : !active.length && !shown.some((x) => x.blackout) ? <p className="tp-none">No trips in {name}.</p>
                : look === 'list' ? list() : roster()}
    </div>
  )
}
