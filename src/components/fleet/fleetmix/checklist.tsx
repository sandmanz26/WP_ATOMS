// In-Vehicle Equipment as a checklist (user, 30 Dec 2026: "beberapa item yang sebetulnya semacam checklist ya"): what is
// installed, done or on board gets a mark, and the word UAT uses stays beside it. Numbers and dates are no checks; they
// follow below as fields.
import type { ReactNode } from 'react'
import { CheckCircleFilled, CheckSquareFilled, ClockCircleFilled, CloseCircleFilled, CloseSquareFilled, MinusCircleOutlined, MinusSquareOutlined } from '@ant-design/icons'
import { DetailGrid, type FieldItem } from '../../detailmix/blocks'
import type { Vehicle } from '../fleetData'
import { FIELDS, type Shared } from './mix'

type State = 'yes' | 'wait' | 'no' | 'none'
interface Check { label: string; word: string; state: State; note?: string }
const stateOf = (s?: string): State => (!s ? 'none' : s === 'Pending' ? 'wait' : s.startsWith('Not ') ? 'no' : 'yes')
const ICONS: Record<State, ReactNode> = { yes: <CheckCircleFilled />, wait: <ClockCircleFilled />, no: <CloseCircleFilled />, none: <MinusCircleOutlined /> }
const BOXES: Record<State, ReactNode> = { ...ICONS, yes: <CheckSquareFilled />, no: <CloseSquareFilled />, wait: <MinusSquareOutlined />, none: <MinusSquareOutlined /> }
const Mark = ({ c, box }: { c: Check; box?: boolean }) => <i className={`fx-mark ${c.state}`} aria-hidden>{(box ? BOXES : ICONS)[c.state]}</i>

export function Checklist({ v, m, off, id, items }: { v: Vehicle; m: Shared; off: string[]; /** The ICCID number is shown. */ id: boolean; items: FieldItem[] }) {
  const checks: Check[] = ([
    ...(m.busAt === 'list' ? [['Bus Check', v.busCheck]] : []),
    ['CCTV', v.cctv], ['GPS', v.gps], ['Safety Belt Check', v.safetyBeltCheck], ['First Aid Kit', v.firstAidKit], ['Electronic Display System', v.electronicDisplay], ['Speaker System', v.speakerSystem],
  ] as [string, string | undefined][]).filter(([l]) => !off.includes(l))
    .map(([label, w]) => ({ label, word: w || 'Not filled in', state: stateOf(w), note: label === 'CCTV' && id ? `ICCID Number: ${v.iccid}` : undefined }))
  const look = m.equip
  const cctv = checks.find((c) => c.note)
  // One line has no room for the number, so it goes below with the other fields.
  const rest: FieldItem[] = [...(look === 'checkline' && cctv ? [['ICCID Number', v.iccid] as FieldItem] : []), ...items.filter(([l]) => !checks.some((c) => c.label === l))]
  const cells = look === 'check' || look === 'checkbox'
  const row = (c: Check) => <li key={c.label}><Mark c={c} box={look === 'checkbox'} /><span className="nm">{c.label}{!cells && c.note && <small>{c.note}</small>}</span><span className={`wd ${c.state}`}>{c.word}{cells && c.note && <small>{c.note}</small>}</span></li>
  const list = (l: Check[]) => <ul className={`fx-checks ${look}`}>{l.map(row)}</ul>
  const done = checks.filter((c) => c.state === 'yes'); const open = checks.filter((c) => c.state !== 'yes')
  const body = look === 'checkfirst' && open.length > 0 && done.length > 0
    ? <div className="fx-groups"><div><h3>Open ({open.length})</h3>{list(open)}</div><div><h3>In place ({done.length})</h3>{list(done)}</div></div>
    : look === 'checkbar'
      ? <div className="fx-stack"><div className="fx-progress"><span><b>{done.length} of {checks.length}</b> in place</span><i aria-hidden><i style={{ width: `${(done.length / Math.max(1, checks.length)) * 100}%` }} /></i></div>{list(checks)}</div>
      : look === 'checktable'
        ? <table className="dm-table fx-checktable"><thead><tr><th>Item</th><th>Status</th></tr></thead><tbody>{checks.map((c) => <tr key={c.label}><td>{c.label}{c.note && <span className="dm-sub">{c.note}</span>}</td><td><span className="st"><Mark c={c} />{c.word}</span></td></tr>)}</tbody></table>
        : list(checks)
  return <div className="fx-stack fx-checklist">{checks.length > 0 && body}{rest.length > 0 && <DetailGrid fields={FIELDS} items={rest} />}</div>
}
