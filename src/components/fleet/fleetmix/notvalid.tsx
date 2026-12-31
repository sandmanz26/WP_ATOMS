// "Not valid only" (user, 29 Dec 2026: "ada variant klo misalnya kita mau kelompokan yang not valid only"): what is expired,
// and when asked what is due soon or pending, in one section on top instead of spread over four. Drawer and page alike.
import { useRows } from '../../detailmix/rows'
import type { ReactNode } from 'react'
import { Fields, More, type FieldItem } from '../../detailmix/blocks'
import { isExpired, type Vehicle } from '../fleetData'
import type { Shared } from './mix'
import { Expiry } from './parts'
import { bySoonest, inUse, papers, pendingChecks, soon, type Paper } from './view'

type State = 'Not Valid' | 'Due Soon' | 'Pending'
/** `label`: the field it has in its usual section. */
export interface Bad { key: string; name: string; label: string; state: State; date?: string; no?: string; noLabel?: string }
const badOf = (p: Paper, state: State): Bad => ({ key: p.key, name: p.name, label: p.label, state, date: p.date, no: p.no, noLabel: p.noLabel })
/** An expired date keeps its tag on a deactivated vehicle, so it counts there too. `off`: fields hidden by hand. */
export function notValid(v: Vehicle, m: Pick<Shared, 'bad' | 'badWhat'>, off: string[]): Bad[] {
  if (m.bad === 'none') return []
  return [
    ...bySoonest(papers(v).filter((p) => isExpired(p.date))).map((p) => badOf(p, 'Not Valid')),
    ...(m.badWhat === 'over' ? [] : bySoonest(soon(v)).map((p) => badOf(p, 'Due Soon'))),
    ...(m.badWhat === 'all' ? pendingChecks(v).map((l): Bad => ({ key: l, name: l, label: l, state: 'Pending', ...(l === 'CCTV' && !off.includes('ICCID Number') && { no: v.iccid, noLabel: 'ICCID Number' }) })) : []),
  ].filter((b) => !off.includes(b.label))
}
/** Keys and labels the usual sections leave out. "Valid ones on click" holds every date itself. */
export const takenBy = (v: Vehicle, m: Pick<Shared, 'bad' | 'badAt'>, list: Bad[]): string[] =>
  !list.length ? [] : m.bad === 'fold' ? [...list, ...papers(v)].flatMap((b) => [b.key, b.label]) : m.badAt === 'out' ? list.flatMap((b) => [b.key, b.label]) : []

const statesOf = (list: Bad[]) => [...new Set(list.map((b) => b.state))]
/** Says only what is in it: "Not Valid", "Not Valid and Due Soon". */
export const badTitle = (list: Bad[]) => statesOf(list).join(', ').replace(/, ([^,]*)$/, ' and $1')

export function NotValidLook({ v, m, list, page }: { v: Vehicle; m: Shared; list: Bad[]; page?: boolean }) {
  const [shown, more] = useRows(list, page ? 12 : 8, 'items', m.bad === 'table')
  const value = (b: { date?: string }, tag = 'days'): ReactNode => (b.date ? <Expiry iso={b.date} tag={tag} off={!inUse(v)} /> : <span className="fx-due">Pending</span>)
  const no = (b: { no?: string; noLabel?: string }) => b.no && <span className="dm-sub">{b.noLabel === 'ICCID Number' ? `ICCID Number: ${b.no}` : b.no}</span>
  const lines = (l: Bad[]) => <ul className="fx-dates soon">{l.map((b) => <li key={b.key}><span>{b.name}{no(b)}</span><b>{value(b)}</b></li>)}</ul>
  const table = (l: (Bad | Paper)[], tag?: string) => <table className="dm-table fx-papers"><thead><tr><th>Name</th><th>{l.every((b) => b.date) ? 'Expiry Date' : 'Status'}</th></tr></thead><tbody>{l.map((b) => <tr key={b.key}><td>{b.name}{no(b)}</td><td>{value(b, tag)}</td></tr>)}</tbody></table>
  if (m.bad === 'table') return <div className="fx-stack">{table(shown)}{more}</div>
  if (m.bad === 'cards') return <div className="fx-stack"><ul className="fx-cards">{shown.map((b) => <li key={b.key}><span className="dm-sub">{b.name}</span><b>{value(b)}</b>{no(b)}</li>)}</ul>{more}</div>
  if (m.bad === 'fields' || m.bad === 'rows') {
    const items = shown.map((b): FieldItem => [b.label, <>{value(b)}{b.no && <small className="fx-no">{b.noLabel === 'ICCID Number' ? `ICCID Number: ${b.no}` : b.no}</small>}</>])
    return <div className="fx-stack">{m.bad === 'rows' ? <div className="fx-rows"><Fields look="left" items={items} /></div> : <Fields items={items} />}{more}</div>
  }
  if (m.bad === 'names') return <div className="fx-groups">{statesOf(list).map((s) => { const l = list.filter((b) => b.state === s); return <div key={s}>{statesOf(list).length > 1 && <h3>{s} ({l.length})</h3>}<p>{l.map((b) => b.name).join(', ')}</p></div> })}</div>
  if (m.bad === 'state' && statesOf(list).length > 1) return <div className="fx-groups">{statesOf(list).map((s) => { const l = list.filter((b) => b.state === s); return <div key={s}><h3>{s} ({l.length})</h3>{s === 'Pending' ? <p>{l.map((b) => b.name).join(', ')}</p> : lines(l)}</div> })}</div>
  if (m.bad === 'fold') {
    const rest = bySoonest(papers(v).filter((p) => p.date && !list.some((b) => b.key === p.key)))
    const empty = papers(v).filter((p) => !p.date)
    return <div className="fx-stack">{lines(list)}{rest.length > 0 && <More label={`Show ${rest.length} valid`}>{table(rest, 'all')}</More>}{empty.length > 0 && <p className="dm-sub">No expiry date: {empty.map((p) => p.name).join(', ')}</p>}</div>
  }
  return <div className="fx-stack">{lines(shown)}{more}</div>
}
