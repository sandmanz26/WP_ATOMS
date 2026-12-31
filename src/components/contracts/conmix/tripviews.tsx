// Ten more ways to show the trips of a contract (user, 24 Dec 2026: "bagian trip ini harus lebih banyak variasi, 10 kalau
// bisa"). Each starts from another question, in the drawer and on the page:
//   cards  boxes side by side      line  one line per trip       time   what leaves when        days   which trips run on the same days
//   rail   the day in order        seats how big a bus           sum    the numbers first       fold   names, the rest on click
//   two    a plain list in two columns                           kind   a box per trip type
// What every trip shares is said once above (see `splitFields`), so a look only shows what differs.
import { SubRow } from './subtotal'
import { usePages } from '../../detailmix/rows'
import { AllCols, useAllCols } from '../../detailmix/AllCols'
import { Fragment, useState, type ReactNode } from 'react'
import { Button } from 'antd'
import { DownOutlined } from '@ant-design/icons'
import type { Trip } from '@/types/contract'
import { TabBar } from '../../detailmix/blocks'
import { TripActs, TripName, TripStatusTag, useCanAct } from './tripacts'
import { ActiveDays } from './activedays'
import { F, firstOf } from './view'

export const VIEWS = { cards: 'Cards', line: 'One line each', time: 'By start time', days: 'By active days', rail: 'Timeline', seats: 'Capacity first', sum: 'Numbers first', fold: 'Collapsible', two: 'Two columns', kind: 'Box per type', kcard: 'Tabs by trip type, cards' } as const

/** The same trips as a table (user, 24 Dec 2026, about Numbers first: "bagian ini saya rasa tambahkan opsi untuk table"). */
export const TABLES = { tsum: 'Numbers and table', tlow: 'Table, type below name', ttime: 'Table by start time', tkind: 'Table by trip type', ktab: 'Tabs by trip type, table', kall: 'Tabs by trip type, All first', tdays: 'Table with active days', tall: 'Table, all columns' } as const

/** A tab per trip type (user, 29 Dec 2026: "tambahkan variant klo pake tab tapi group by trip type ya"). */
export const TYPE_TABS: string[] = ['ktab', 'kall', 'kcard']

export interface Item { t: Trip; name: string; named: boolean; type?: string; start?: string; end?: string; cap?: string; days?: string; route?: string; dates?: string; price?: string }

const minutes = (s?: string) => { const m = s?.match(/(\d+):(\d+)\s*([AP]M)?/i); return m ? (Number(m[1]) % 12 + (m[3]?.toUpperCase() === 'PM' ? 12 : 0)) * 60 + Number(m[2]) : 9999 }
const byTime = (l: Item[]) => [...l].sort((a, b) => minutes(a.t.startTime) - minutes(b.t.startTime))
const range = (l: string[]) => (l.length > 1 && l[0] !== l[l.length - 1] ? `${l[0]} - ${l[l.length - 1]}` : l[0])
const times = (l: Item[]) => range(byTime(l).map((x) => x.t.startTime).filter(Boolean))
const caps = (l: Item[]) => range(l.map((x) => x.t.capacity).sort((a, b) => a - b).map(String))
const group = (l: Item[], of: (x: Item) => string) => { const m = new Map<string, Item[]>(); l.forEach((x) => m.set(of(x), [...(m.get(of(x)) ?? []), x])); return [...m] }

/** Parts with a dot between them. */
const Dots = ({ list }: { list: (string | false | undefined)[] }) => { const l = list.filter(Boolean); return l.length ? <span className="dm-sub tv-dots">{l.map((x, i) => <Fragment key={i}>{i > 0 && ' '}<span className={String(x).length < 28 ? 'cmx-nb' : undefined}>{x}</span></Fragment>)}</span> : null }
const cap = (x: Item) => x.cap && `Capacity ${x.cap}`
const span = (x: Item) => [x.start, x.end].filter(Boolean).join(' - ')

/** `table`: the rows are those of a table, so the theme says how the rest is reached. */
function More<T>({ list, max, table = false, children }: { table?: boolean; list: T[]; max: number; children: (l: T[]) => ReactNode }) {
  const [all, setAll] = useState(false)
  const paged = usePages(list, max, table)
  const shown = all ? list : firstOf(list, max)
  if (paged) return <>{children(paged[0])}{paged[1]}</>
  return <>{children(shown)}{(all ? list.length > max + 1 : shown.length < list.length) && <Button type="link" className="cmx-rest" aria-expanded={all} onClick={() => setAll(!all)}>{all ? 'Show less' : `Show ${list.length - shown.length} more`}</Button>}</>
}

function Fold({ x }: { x: Item }) {
  const [open, setOpen] = useState(false)
  const all: [string, string | undefined][] = [['Trip Type', x.named ? x.type : undefined], ['Start Time', x.start], ['End Time', x.end], ['Capacity', x.cap], ['Linked Routes', x.route], ['Start Date - End Date', x.dates], ['Trip Price', x.price], ['Active Days', x.days]]
  const has = all.filter(([, v]) => v), acts = useCanAct()
  return (
    <li>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}><DownOutlined aria-hidden /><b>{x.name}</b><span className="dm-sub">{x.start ?? cap(x)}</span></button>
      {acts && <span className="ta-end">{x.t.tripStatus && <TripStatusTag status={x.t.tripStatus} />}<TripActs t={x.t} /></span>}
      {open && <dl>{has.map(([l, v]) => <div key={l} className={l === 'Active Days' ? 'full' : undefined}><dt>{l}</dt><dd>{l === 'Active Days' ? <ActiveDays text={v} /> : v}</dd></div>)}</dl>}
    </li>
  )
}

const Sum = ({ list }: { list: Item[] }) => <dl className="tv-sum"><div><dt>Trips</dt><dd>{list.length}</dd></div><div><dt>Start Time</dt><dd>{times(list) || '-'}</dd></div><div><dt>Capacity</dt><dd>{caps(list)}</dd></div></dl>

export const Scroll = ({ every, name, children }: { every: boolean; name: string; children: ReactNode }) => (every ? <AllCols name={name}>{children}</AllCols> : <div className="cmx-scroll">{children}</div>)

/** One tab type for the whole app: the underline. With a single trip type there is nothing to choose, so no tabs. */
export function TypeTabs({ look, list, page, tight }: { look: string; list: Item[]; page?: boolean; tight?: boolean }) {
  const [picked, pick] = useState('')
  const types = group(list, (x) => x.t.tripType)
  const draw = (l: Item[]) => (look === 'kcard' ? <TripView look="cards" list={l} page={page} /> : <TripTable look="table" list={l} page={page} tight={tight} />)
  if (types.length < 2) return draw(list)
  // The tab names the type, so the rows do not.
  const tabs = [...(look === 'kall' ? [{ key: '*', label: 'All', list }] : []), ...types.map(([k, l]) => ({ key: k, label: k, list: l.map((x, i) => ({ ...x, type: undefined, name: x.named ? x.name : `Trip ${i + 1}` })) }))]
  const now = tabs.find((x) => x.key === picked) ?? tabs[0]
  return <div className="tv-tabs"><TabBar look="line" label="Trips by Trip Type" active={now.key} onChange={pick} items={tabs.map((x) => ({ key: x.key, label: x.label, count: x.list.length }))} /><Fragment key={now.key}>{draw(now.list)}</Fragment></div>
}

interface Column { label: string; num?: boolean; grow?: boolean; of: (x: Item, before?: Item) => ReactNode }
/** Columns without a value in any trip are left out; what all trips share stands above the table. */
export function TripTable({ look, list, page: full, tight }: { look: string; list: Item[]; page?: boolean; /** A box narrower than the page: what does not fit in a column stands below the name, so nothing is lost. */ tight?: boolean }) {
  const every = useAllCols(), acts = useCanAct()
  const page = full && !tight
  const has = (k: keyof Item) => list.some((x) => x[k])
  const named = list.some((x) => x.named)
  const low = look === 'tlow' || !!tight
  // The day patterns need the width of a drawer, so the type goes below the name there.
  const under = (low && look !== 'tkind') || (look === 'tdays' && !page)
  const sub = (v?: string | false) => v && <span className="dm-sub">{v}</span>
  const cols: (Column | false)[] = [
    look === 'ttime' && { label: F.start.label, of: (x, b) => (b && b.t.startTime === x.t.startTime ? <span className="sr">{x.t.startTime}</span> : x.t.startTime) },
    look === 'ttime' && !!tight && has('end') && { label: F.end.label, of: (x) => x.end },
    { label: !named && has('type') ? F.type.label : !named ? 'Trip' : list.some((x) => x.t.tripDescription) ? F.name.label : F.route.label, grow: true, of: (x) => <>{x.name}{under && sub(x.named && x.type)}{tight && sub([x.route, x.dates, !has('start') && look !== 'ttime' && x.end && `End Time ${x.end}`].filter(Boolean).join(' · '))}{low && look !== 'tdays' && x.days && <div className="dm-sub"><ActiveDays text={x.days} /></div>}</> },
    !under && look !== 'tkind' && named && has('type') && { label: F.type.label, of: (x) => x.type },
    look !== 'ttime' && has('start') && { label: F.start.label, of: (x) => <>{x.start}{low && sub(x.end && `to ${x.end}`)}</> },
    !low && !!page && has('end') && { label: F.end.label, of: (x) => x.end },
    has('cap') && { label: F.cap.label, num: true, of: (x) => x.cap },
    (look === 'tdays' || (!!page && !low)) && has('days') && { label: F.days.label, grow: true, of: (x) => <ActiveDays text={x.days} /> },
    !!page && has('route') && { label: F.route.label, of: (x) => x.route },
    !!page && has('dates') && { label: 'Start Date - End Date', of: (x) => x.dates },
    !!full && has('price') && { label: F.price.label, num: true, of: (x) => x.price },
  ]
  // Every column of UAT, also where all trips have the same value: to compare with another contract, or to copy.
  const shown = look === 'tall' || every ? Object.values(F).filter((f) => list.some((x) => f.of(x.t))).map((f): Column => ({ label: f.label, num: 'num' in f && f.num, grow: f.key === 'name' || f.key === 'days', of: (x) => (f.key === 'days' ? <ActiveDays text={f.of(x.t)} /> : f.of(x.t)) })) : cols.filter((c): c is Column => !!c)
  // Last, as in UAT.
  if (acts) shown.push(...(list.some((x) => x.t.tripStatus) ? [{ label: 'Trip Status', of: (x: Item) => <TripStatusTag status={x.t.tripStatus} /> }] : []), { label: 'Actions', of: (x: Item) => <TripActs t={x.t} /> })
  const cls = (c: Column) => [c.num && 'num', c.grow && 'grow'].filter(Boolean).join(' ') || undefined
  const rows = look === 'ttime' ? byTime(list) : look === 'tkind' ? group(list, (x) => x.t.tripType).flatMap(([, l]) => l) : list
  return (
    <>
      {look === 'tsum' && <Sum list={list} />}
      <More table list={rows} max={full ? 12 : 6}>{(l) => (
        <Scroll every={every} name="Trips">
          <table className={`dm-table tv-table tv-t-${look}`}>
            <thead><tr>{shown.map((c) => <th key={c.label} scope="col" className={cls(c)}>{c.label}</th>)}</tr></thead>
            <tbody>{l.map((x, i) => (
              <Fragment key={x.t.id}>
                {look === 'tkind' && l[i - 1]?.t.tripType !== x.t.tripType && <tr className="grp"><th scope="colgroup" colSpan={shown.length}>{x.t.tripType} <span>{list.filter((y) => y.t.tripType === x.t.tripType).length}</span></th></tr>}
                <tr>{shown.map((c) => <td key={c.label} className={cls(c)}>{c.of(x, l[i - 1]) || '-'}</td>)}</tr>
              </Fragment>
            ))}</tbody>
            <SubRow cols={shown.length} at={shown.findIndex((c) => c.label === F.price.label)} />
          </table>
        </Scroll>
      )}</More>
    </>
  )
}

export function TripView({ look, list, page }: { look: string; list: Item[]; page?: boolean }) {
  const extra = (x: Item) => [page && x.route, page && x.dates, page && x.price]
  if (look === 'cards') return (
    <More list={list} max={page ? 9 : 4}>{(l) => (
      <ul className="tv-cards">{l.map((x) => <li key={x.t.id}><TripName t={x.t}>{x.name}</TripName><Dots list={[x.named && x.type, cap(x), ...extra(x)]} />{(x.start || x.days) && <span className="ft">{x.start && <span>{span(x)}</span>}{x.days && <span className="dm-sub">{x.days}</span>}</span>}</li>)}</ul>
    )}</More>
  )
  if (look === 'line') return (
    <More list={list} max={page ? 14 : 6}>{(l) => (
      <ul className="tv-line">{l.map((x) => <li key={x.t.id}>{x.start && <span className="t">{x.start}</span>}<TripName t={x.t}>{x.name}</TripName><span className="dm-sub">{[x.named && x.type, cap(x), page && x.days, page && x.price].filter(Boolean).join(', ')}</span></li>)}</ul>
    )}</More>
  )
  if (look === 'time') return (
    <More list={group(byTime(list), (x) => x.t.startTime || 'No Start Time')} max={page ? 8 : 3}>{(l) => (
      <div className="tv-time">{l.map(([t, xs]) => <section key={t}><h3>{t}</h3><More list={xs} max={page ? 6 : 2}>{(s) => <ul>{s.map((x) => <li key={x.t.id}><TripName t={x.t}>{x.name}</TripName><Dots list={[x.named && x.type, cap(x), x.end && `End Time ${x.end}`, x.days, ...extra(x)]} /></li>)}</ul>}</More></section>)}</div>
    )}</More>
  )
  if (look === 'days') return (
    <More list={group(list, (x) => x.t.activeDays || 'No Active Day')} max={page ? 6 : 3}>{(l) => (
      <div className="tv-days">{l.map(([d, xs]) => <section key={d}><h3>{d}<span className="dm-sub">{xs.length} trip{xs.length === 1 ? '' : 's'}</span></h3><More list={byTime(xs)} max={page ? 10 : 4}>{(s) => <ul>{s.map((x) => <li key={x.t.id}>{x.start && <span className="t">{x.start}</span>}<span><TripName t={x.t}>{x.name}</TripName><Dots list={[x.named && x.type, cap(x), ...extra(x)]} /></span></li>)}</ul>}</More></section>)}</div>
    )}</More>
  )
  if (look === 'rail') return (
    <More list={byTime(list)} max={page ? 10 : 5}>{(l) => (
      <ol className="tv-rail">{l.map((x, i) => <li key={x.t.id}><span className="t">{i > 0 && l[i - 1].t.startTime === x.t.startTime ? <span className="sr">{x.t.startTime}</span> : x.t.startTime || '-'}</span><i aria-hidden /><span><TripName t={x.t}>{x.name}</TripName><Dots list={[x.named && x.type, cap(x), x.end && `End Time ${x.end}`, x.days, ...extra(x)]} /></span></li>)}</ol>
    )}</More>
  )
  if (look === 'seats') return (
    <More list={list} max={page ? 10 : 4}>{(l) => (
      <ul className="tv-seats">{l.map((x) => <li key={x.t.id}><span className="n"><b>{x.t.capacity}</b><span className="sr">Capacity</span><span aria-hidden>pax</span></span><span className="w"><TripName t={x.t}>{x.name}</TripName><Dots list={[x.named && x.type, x.days, ...extra(x)]} /></span>{x.start && <span className="t">{span(x)}</span>}</li>)}</ul>
    )}</More>
  )
  if (look === 'sum') return (
    <>
      <Sum list={list} />
      <More list={list} max={page ? 12 : 6}>{(l) => <ul className="tv-names">{l.map((x) => <li key={x.t.id}><TripName t={x.t} bold={false}>{x.name}</TripName><span className="dm-sub">{[x.start, page && x.price].filter(Boolean).join(', ')}</span></li>)}</ul>}</More>
    </>
  )
  if (look === 'fold') return <More list={list} max={page ? 12 : 6}>{(l) => <ul className="tv-fold">{l.map((x) => <Fold key={x.t.id} x={x} />)}</ul>}</More>
  if (look === 'two') return (
    <More list={list} max={page ? 12 : 6}>{(l) => (
      <ul className="tv-two">{l.map((x) => <li key={x.t.id}><TripName t={x.t}>{x.name}</TripName><Dots list={[x.start, x.named && x.type, cap(x), ...extra(x)]} />{x.days && <span className="dm-sub">{x.days}</span>}</li>)}</ul>
    )}</More>
  )
  return (
    <div className="tv-kind">{group(list, (x) => x.t.tripType).map(([k, xs]) => (
      <section key={k}>
        <h3>{k}<span className="dm-sub">{xs.length} trip{xs.length === 1 ? '' : 's'}</span></h3>
        <p className="dm-sub">{times(xs)}</p><p className="dm-sub">Capacity {caps(xs)}</p>
        <More list={byTime(xs)} max={page ? 8 : 4}>{(l) => <ul>{l.map((x) => <li key={x.t.id}><TripName t={x.t} bold={false}>{x.named ? x.name : cap(x) || x.name}</TripName><span className="dm-sub">{[x.start, page && x.price].filter(Boolean).join(', ')}</span></li>)}</ul>}</More>
      </section>
    ))}</div>
  )
}
