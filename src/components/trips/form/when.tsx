// Start and end of a trip as one block, and the small month that the form shows in four places. The four fields are the
// form's own; what stands around them differs, and every way sets the same values by the same rules.
import { useState, type ReactNode } from 'react'
import { Button } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import { sampleNow } from '../../../sampleDay'
import { ArrowRightOutlined, LeftOutlined, RightOutlined } from '@ant-design/icons'
import { OPEN, fmtDate, planFor, type Plannable } from '../tripsData'
import type { TripFormMix } from './mix'

const iso = (d: Dayjs) => d.format('YYYY-MM-DD')
const KINDS = { active: 'Active days', open: 'No driver', black: 'Blackout days' } as const
type Kind = keyof typeof KINDS

/** One month. With `plan` it shows which days run, with `onPick` a day can be chosen. */
export function Month({ start, end, plan, onPick, can = () => true, what }: {
  start?: string; end: string; plan?: Plannable
  onPick?: (day: string) => void; can?: (d: Dayjs) => boolean
  /** Said for each day that can be chosen: "Start Date". */
  what?: string
}) {
  const home = () => { const now = sampleNow(); return (!start || (start <= iso(now) && end >= iso(now)) ? now : start > iso(now) ? dayjs(start) : dayjs(end)).startOf('month') }
  const [seen, setSeen] = useState({ start, month: home() })
  // A new Start Date brings its month into view.
  if (seen.start !== start) setSeen({ start, month: home() })
  const month = seen.month, go = (n: number) => setSeen({ start, month: month.add(n, 'month') })
  const top = month.startOf('week'), weeks = Math.ceil((month.day() + month.daysInMonth()) / 7)
  const kindOf = (d: Dayjs): Kind | undefined => { if (!plan) return undefined; const p = planFor(plan, d); return p.blackout ? 'black' : !p.active ? undefined : p.driver ? 'active' : 'open' }
  const seenKinds = new Set<Kind>()
  const cell = (d: Dayjs) => {
    if (d.month() !== month.month()) return null
    const day = iso(d), kind = kindOf(d), inside = !plan && !!start && day >= start && day <= end
    if (kind) seenKinds.add(kind)
    const edge = !plan && (day === start || day === end)
    const cls = ['d', kind, inside && 'in', edge && 'edge', day === iso(sampleNow()) && 'today'].filter(Boolean).join(' ')
    const name = `${fmtDate(day)}${kind ? `, ${KINDS[kind]}` : ''}`
    return onPick && can(d)
      ? <button type="button" className={cls} aria-label={what ? `${what} ${name}` : name} aria-pressed={edge || undefined} onClick={() => onPick(day)}>{d.date()}</button>
      : <span className={onPick ? `${cls} off` : cls} title={kind && name}>{d.date()}{kind && <span className="fx-sr">, {KINDS[kind]}</span>}</span>
  }
  const rows = Array.from({ length: weeks }, (_, w) => <tr key={w}>{Array.from({ length: 7 }, (_, i) => <td key={i}>{cell(top.add(w * 7 + i, 'day'))}</td>)}</tr>)
  return (
    <div className="tf-month">
      <div className="hd"><b aria-live="polite">{month.format('MMMM YYYY')}</b><Button type="text" size="small" aria-label="Previous month" icon={<LeftOutlined />} onClick={() => go(-1)} /><Button type="text" size="small" aria-label="Next month" icon={<RightOutlined />} onClick={() => go(1)} /></div>
      <table><thead><tr>{['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'].map((d) => <th key={d} scope="col">{d}</th>)}</tr></thead><tbody>{rows}</tbody></table>
      {seenKinds.size > 0 && <p className="keys">{(Object.keys(KINDS) as Kind[]).filter((k) => seenKinds.has(k)).map((k) => <span key={k}><i className={k} aria-hidden />{KINDS[k]}</span>)}</p>}
    </div>
  )
}

/** Small buttons below a field that fill it in with one click. */
export const Picks = ({ label, list, value, onPick }: { label: string; list: { text: string; value: string | number }[]; value?: string | number; onPick: (v: string | number) => void }) => (
  <span className="tf-picks" role="group" aria-label={label}>{list.map((x) => <Button key={x.text} size="small" type="default" className={x.value === value ? 'on' : undefined} aria-pressed={x.value === value} onClick={() => onPick(x.value)}>{x.text}</Button>)}</span>
)

export interface WhenProps {
  look: TripFormMix['when']
  /** The four fields. */
  startTime: ReactNode; endTime: ReactNode; startDate: ReactNode; endDate: ReactNode
  start?: string; end: string; running: boolean
  /** "Takes 5 hr" and "Trip period of 17 days". */
  long?: string; period?: string
  setStart: (d: string) => void; setEnd: (d: string) => void
}
export function When({ look, startTime, endTime, startDate, endDate, start, end, running, long, period, setStart, setEnd }: WhenProps) {
  const notes = [long, period].filter(Boolean)
  if (look === 'ends') return (
    <div className="tf-ends">
      <div className="fx-grid">{startDate}{startTime}</div>
      <span className="way" aria-hidden><ArrowRightOutlined /></span>
      <div className="fx-grid">{endDate}{endTime}</div>
      {notes.length > 0 && <p className="dm-sub">{notes.join(' · ')}</p>}
    </div>
  )
  const now = sampleNow(), today = iso(now)
  const times = <div className="tf-pair"><div className="fx-grid">{startTime}{endTime}</div>{long && <p className="dm-sub">{long}</p>}</div>
  if (look === 'month') {
    // First click the start, then the end; an earlier or same day starts again. A running trip only moves its end.
    const second = running || (!!start && end === OPEN)
    const pick = (d: string) => (running || (second && d > start!) ? setEnd(d) : (setStart(d), setEnd(OPEN)))
    return (
      <div className="tf-bymonth">
        <Month start={start} end={end} onPick={pick} can={(d) => iso(d) >= today && !(running && iso(d) <= start!)} what={second ? 'End Date' : 'Start Date'} />
        <div className="tf-cells">
          <div className="tf-pair"><div className="fx-grid">{startDate}{endDate}</div><p className="dm-sub">{!start ? 'Click the first day of the trip.' : second && end === OPEN ? 'Click the last day, or leave it open.' : period}</p></div>
          {times}
        </div>
      </div>
    )
  }
  // One click for the usual dates.
  const monday = now.add(((8 - now.day()) % 7) || 7, 'day')
  const after = (n: number) => iso(dayjs(start).add(n, 'month').subtract(1, 'day'))
  return (
    <div className="tf-quick">
      <div>{startDate}{!running && <Picks label="Start Date" value={start} onPick={(v) => setStart(String(v))} list={[{ text: 'Today', value: today }, { text: 'Tomorrow', value: iso(now.add(1, 'day')) }, ...(monday.diff(now, 'day') > 1 ? [{ text: 'Next Monday', value: iso(monday) }] : [])]} />}</div>
      <div>{endDate}<Picks label="End Date" value={end} onPick={(v) => setEnd(String(v))} list={[...(start ? [[1, '1 month'], [3, '3 months'], [12, '1 year']] as const : []).map(([n, text]) => ({ text, value: after(n) })).filter((x) => x.value >= today), { text: 'No end date', value: OPEN }]} />{period && end !== OPEN && <p className="dm-sub">{period}</p>}</div>
      <div className="wide">{times}</div>
    </div>
  )
}
