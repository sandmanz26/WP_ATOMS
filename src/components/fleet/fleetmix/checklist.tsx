// In-Vehicle Equipment as a checklist (user, 30 Dec 2026: "beberapa item yang sebetulnya semacam checklist ya"): what is
// installed, done or on board gets a mark, and the word UAT uses stays beside it. Numbers and dates are no checks; they
// follow below as fields.
import type { ReactNode } from 'react'
import { CheckCircleFilled, CheckOutlined, CloseOutlined, ClockCircleOutlined, MinusOutlined, CheckSquareFilled, ClockCircleFilled, CloseCircleFilled, CloseSquareFilled, MinusCircleOutlined, MinusSquareOutlined } from '@ant-design/icons'
import { DetailGrid, type FieldItem } from '../../detailmix/blocks'
import { fmtDate, isExpired, type Vehicle } from '../fleetData'
import { Item } from './item'
import { FIELDS, type Shared } from './mix'

const FIRE = 'Fire Extinguisher'
type State = 'yes' | 'wait' | 'no' | 'none'
interface Check { label: string; word: string; state: State; note?: string }
const stateOf = (s?: string): State => (!s ? 'none' : s === 'Pending' ? 'wait' : s.startsWith('Not ') || s === 'Expired' ? 'no' : 'yes')
const ICONS: Record<State, ReactNode> = { yes: <CheckCircleFilled />, wait: <ClockCircleFilled />, no: <CloseCircleFilled />, none: <MinusCircleOutlined /> }
const BOXES: Record<State, ReactNode> = { ...ICONS, yes: <CheckSquareFilled />, no: <CloseSquareFilled />, wait: <MinusSquareOutlined />, none: <MinusSquareOutlined /> }
/** A plain tick, as on paper. */
const TICKS: Record<State, ReactNode> = { yes: <CheckOutlined />, wait: <ClockCircleOutlined />, no: <CloseOutlined />, none: <MinusOutlined /> }
/** On its own a tick says its word on hover and to a screen reader; what is not in place always has the word. */
const Tick = ({ c, alone }: { c: Check; alone?: boolean }) => (alone && c.state === 'yes'
  ? <i className="fx-mark tick yes" role="img" aria-label={c.word} title={c.word}>{TICKS.yes}</i>
  : <span className="st"><i className={`fx-mark tick ${c.state}`} aria-hidden>{TICKS[c.state]}</i><span className={`wd ${c.state}`}>{c.word}</span></span>)
const COLS: [State, string][] = [['yes', 'In place'], ['wait', 'Pending'], ['no', 'Not in place'], ['none', 'Not filled in']]
const Mark = ({ c, box }: { c: Check; box?: boolean }) => <i className={`fx-mark ${c.state}`} aria-hidden>{(box ? BOXES : ICONS)[c.state]}</i>

export function Checklist({ v, m, off, id, items }: { v: Vehicle; m: Shared; off: string[]; /** The ICCID number is shown. */ id: boolean; items: FieldItem[] }) {
  // In place while its date has not passed. The date itself stands below the name, or with the other dates.
  const fire = v.fireExtinguisherExpiry
  const withFire = !off.includes(`${FIRE} Expiry Date`) && (m.dateAt === 'in' || m.fire !== 'off')
  const checks: Check[] = ([
    ...(m.busAt === 'list' ? [['Bus Check', v.busCheck]] : []),
    ['CCTV', v.cctv], ['GPS', v.gps], ['Safety Belt Check', v.safetyBeltCheck], ...(withFire ? [[FIRE, !fire ? undefined : isExpired(fire) ? 'Expired' : 'Valid']] : []), ['First Aid Kit', v.firstAidKit], ['Electronic Display System', v.electronicDisplay], ['Speaker System', v.speakerSystem],
  ] as [string, string | undefined][]).filter(([l]) => !off.includes(l))
    .map(([label, w]) => ({ label, word: w || 'Not filled in', state: stateOf(w), note: label === 'CCTV' && id ? `ICCID Number: ${v.iccid || 'Not filled in'}` : label === FIRE && fire && (m.dateAt === 'in' || m.fire === 'date') ? `${isExpired(fire) ? 'Expired' : 'Expires'} ${fmtDate(fire)}` : undefined }))
  const look = m.equip
  const cctv = checks.find((c) => c.label === 'CCTV' && c.note)
  const cells = look === 'check' || look === 'checkbox' || look === 'checkplain'
  // One line and a cell have no room for the long number, so it goes below with the other fields.
  const rest: FieldItem[] = [...((look === 'checkline' || cells) && cctv ? [['ICCID Number', v.iccid] as FieldItem] : []), ...items.filter(([l]) => !checks.some((c) => c.label === l || (l === `${FIRE} Expiry Date` && c.label === FIRE && !(look === 'checkline' || cells))))]
  const row = (c: Check) => <li key={c.label}><Mark c={c} box={look === 'checkbox'} /><span className="nm"><Item label={c.label} icon={m.equipIcon}>{!cells && c.note && <small>{c.note}</small>}</Item></span><span className={`wd ${c.state}`}>{c.word}</span></li>
  const list = (l: Check[]) => <ul className={`fx-checks ${look}`}>{l.map(row)}</ul>
  const done = checks.filter((c) => c.state === 'yes'); const open = checks.filter((c) => c.state !== 'yes')
  const name = (c: Check) => <td><Item label={c.label} icon={m.equipIcon}>{c.note && <span className="dm-sub">{c.note}</span>}</Item></td>
  // One table with everything, so numbers and dates stand in it too.
  if ((look === 'checktick' || look === 'checkonly') && checks.length > 0) return <table className="dm-table fx-checktable"><thead><tr><th>Item</th><th>Status</th></tr></thead><tbody>
    {checks.map((c) => <tr key={c.label}>{name(c)}<td><Tick c={c} alone={look === 'checkonly'} /></td></tr>)}
    {rest.map(([l, x]) => <tr key={l}><td><Item label={l} icon={m.equipIcon} /></td><td>{x || '-'}</td></tr>)}
  </tbody></table>
  // A column only for what occurs; "In place" always.
  const cols = COLS.filter(([s]) => s === 'yes' || checks.some((c) => c.state === s))
  const body = look === 'checkcols'
    ? <table className="dm-table fx-checktable cols"><thead><tr><th>Item</th>{cols.map(([s, l]) => <th key={s}>{l}</th>)}</tr></thead><tbody>{checks.map((c) => <tr key={c.label}>{name(c)}{cols.map(([s]) => <td key={s}>{c.state === s && <i className={`fx-mark tick ${s}`} role="img" aria-label={c.word} title={c.word}>{s === 'no' ? <CloseOutlined /> : <CheckOutlined />}</i>}</td>)}</tr>)}</tbody></table>
    : look === 'checkplain'
      ? <ul className="fx-checks check">{checks.map((c) => <li key={c.label}><i className={`fx-mark tick ${c.state}`} role="img" aria-label={c.word} title={c.word}>{TICKS[c.state]}</i><span className="nm"><Item label={c.label} icon={m.equipIcon}>{c.state !== 'yes' && <small className={`wd ${c.state}`}>{c.word}</small>}</Item></span></li>)}</ul>
    : look === 'checkfirst' && open.length > 0 && done.length > 0
    ? <div className="fx-groups"><div><h3>Open ({open.length})</h3>{list(open)}</div><div><h3>In place ({done.length})</h3>{list(done)}</div></div>
    : look === 'checkbar'
      ? <div className="fx-stack"><div className="fx-progress"><span><b>{done.length} of {checks.length}</b> in place</span><i aria-hidden><i style={{ width: `${(done.length / Math.max(1, checks.length)) * 100}%` }} /></i></div>{list(checks)}</div>
      : look === 'checktable'
        ? <table className="dm-table fx-checktable"><thead><tr><th>Item</th><th>Status</th></tr></thead><tbody>{checks.map((c) => <tr key={c.label}>{name(c)}<td><span className="st"><Mark c={c} />{c.word}</span></td></tr>)}</tbody></table>
        : list(checks)
  return <div className="fx-stack fx-checklist">{checks.length > 0 && body}{rest.length > 0 && <DetailGrid fields={FIELDS} items={rest} />}</div>
}
