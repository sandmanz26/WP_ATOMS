// "Pending" (user, 30 Dec 2026: "section additional … untuk menambahkan informasi yang not done, atau yang pending"): what is
// still to be done on a vehicle, in a section of its own on the details page. The usual sections keep their fields, so
// this one only adds. What approval needs: FLEET_JIRA_RULES.md, chapter 3, column A.
import { useRows } from '../../detailmix/rows'
import type { ReactNode } from 'react'
import { CheckCircleFilled, ClockCircleFilled, ExclamationCircleFilled, UploadOutlined } from '@ant-design/icons'
import { More } from '../../detailmix/blocks'
import type { Vehicle } from '../fleetData'
import type { PageMix } from './mix'
import { has, inUse, isOwn } from './view'

type State = 'Pending' | 'Not filled in' | 'Not uploaded'
export interface Todo { label: string; group: string; done: boolean; state: State; /** Needed to send the vehicle for approval. */ need: boolean }

const [BASIC, EQUIP, CERT, SPECS, MONEY, FILES] = ['Basic Information', 'In-Vehicle Equipment', 'Certificates & Permits', 'Specifications', 'Financial Data', 'Images & Documents']
/** Every item that can be open. `off`: fields hidden by hand. */
function itemsOf(v: Vehicle, off: string[]): Todo[] {
  const own = isOwn(v)
  const [c, s, f] = [v.certificates, v.specifications, v.financial]
  const mark = (group: string, label: string, word: string | undefined, need = true): Todo => ({ group, label, done: has(word) && word !== 'Pending', state: 'Pending', need })
  const field = (group: string, label: string, value: string | number | undefined, need = true): Todo => ({ group, label, done: has(value), state: 'Not filled in', need })
  const file = (label: string): Todo => ({ group: FILES, label, done: !!v.documents?.some((d) => d.type === label), state: 'Not uploaded', need: true })
  return [
    field(BASIC, 'Chassis Number', v.chassisNumber, own),
    // UAT's own word for these two without a date is "Pending" (MOVE-780, MOVE-782).
    mark(BASIC, 'Road Tax Expiry Date', v.roadTaxExpiry), mark(BASIC, 'Bus Check', v.busCheck, !own),
    field(BASIC, 'Driver', v.driver?.name, false), field(BASIC, 'Purchase Date', v.purchaseDate, own), ...(own ? [field(BASIC, 'Registration Date', v.registrationDate)] : []),
    field(BASIC, 'Diesel Tag Number', v.dieselTagNumber, false), field(BASIC, 'Diesel Tag Pin', v.dieselTagPin, false),
    ...(own ? [field(BASIC, 'Assigned Carpark Operator', v.carparkOperator), field(BASIC, 'Assigned Carpark Number', v.carparkNumber), field(BASIC, 'Assigned Carpark Address', v.carparkAddress)] : []),
    mark(EQUIP, 'CCTV', v.cctv), ...(v.cctv === 'Installed' ? [field(EQUIP, 'ICCID Number', v.iccid, false)] : []), mark(EQUIP, 'GPS', v.gps), mark(EQUIP, 'Safety Belt Check', v.safetyBeltCheck), mark(EQUIP, 'Fire Extinguisher Expiry Date', v.fireExtinguisherExpiry), mark(EQUIP, 'First Aid Kit', v.firstAidKit),
    field(EQUIP, 'On-board Unit Number', v.onBoardUnit, own), field(EQUIP, 'Electronic Display System', v.electronicDisplay, false), field(EQUIP, 'Speaker System', v.speakerSystem, false),
    ...(own ? [
      field(CERT, 'Certificate of Entitlement (COE) Number', c?.coeNumber), field(CERT, 'Certificate of Entitlement (COE) Expiry Date', c?.coeExpiry), field(CERT, 'Vehicle Parking Certificate (VPC) Number', c?.vpcNumber), field(CERT, 'Vehicle Parking Certificate (VPC) Expiry Date', c?.vpcExpiry),
      field(SPECS, 'Manufacturing Year', s?.manufacturingYear), field(SPECS, 'Vehicle Make', s?.make), field(SPECS, 'Vehicle Model', s?.model), field(SPECS, 'Fuel Type', s?.fuelType), field(SPECS, 'Unladen Weight', s?.unladenWeight), field(SPECS, 'Maximum Laden Weight', s?.ladenWeight), field(SPECS, 'Height', s?.height), field(SPECS, 'Battery Model', s?.batteryModel),
      field(MONEY, 'Open Market Value', f?.openMarketValue), field(MONEY, 'Quota Premium Price', f?.quotaPremium), field(MONEY, 'Vehicle Tax', f?.vehicleTax), field(MONEY, 'Insurance Provider', f?.insuranceProvider), field(MONEY, 'Insurance Policy Number', f?.insurancePolicyNumber), field(MONEY, 'Insurance Policy Expiry Date', f?.insuranceExpiry), field(MONEY, 'Insurance Premium', f?.insurancePremium), field(MONEY, 'Insurance Payment Plan', f?.paymentPlan),
    ] : []),
    file('Log Card'), file('Inspection Certificate'),
  ].filter((x) => !off.includes(x.label))
}
/** The items the choice covers, done ones too. A deactivated vehicle has nothing left to do. `taken`: listed under "Not valid only". */
export function todosOf(v: Vehicle, m: Pick<PageMix, 'pend' | 'pendWhat'>, off: string[], taken: string[] = []): Todo[] {
  if (m.pend === 'none' || !inUse(v)) return []
  return itemsOf(v, off).filter((x) => !taken.includes(x.label) && (m.pendWhat === 'all' || x.state === 'Pending' || (m.pendWhat === 'need' && x.need)))
}
export const openOf = (list: Todo[]) => list.filter((x) => !x.done)

const ICONS: Record<State, ReactNode> = { Pending: <ClockCircleFilled />, 'Not filled in': <ExclamationCircleFilled />, 'Not uploaded': <UploadOutlined /> }
const Mark = ({ x }: { x: Todo }) => <i className={`fx-mark ${x.done ? 'yes' : x.state === 'Pending' ? 'wait' : 'none'}`} aria-hidden>{x.done ? <CheckCircleFilled /> : ICONS[x.state]}</i>
const Word = ({ x }: { x: Todo }) => <span className={`wd ${!x.done && x.state === 'Pending' ? 'wait' : ''}`}>{x.done ? 'Done' : x.state}</span>

export function PendingLook({ list, look }: { list: Todo[]; look: string }) {
  const open = openOf(list)
  const [shown, more] = useRows(open, 8, 'items', look === 'table')
  const groups = [...new Set(open.map((x) => x.group))].map((name) => ({ name, open: open.filter((x) => x.group === name), all: list.filter((x) => x.group === name) }))
  const names = (l: Todo[]) => l.map((x) => x.label).join(', ')
  const lines = (l: Todo[], where = true, kind = 'checkrows') => <ul className={`fx-checks ${kind}`}>{l.map((x) => <li key={x.label}><Mark x={x} /><span className="nm">{x.label}{where && <small>{x.group}</small>}</span><Word x={x} /></li>)}</ul>
  const bar = (done: number, all: number) => <i aria-hidden><i style={{ width: `${(done / Math.max(1, all)) * 100}%` }} /></i>
  switch (look) {
    case 'cells': return <div className="fx-stack">{lines(shown, false, 'check')}{more}</div>
    case 'group': return <div className="fx-halves fx-pend">{groups.map((g) => <div key={g.name}><h3>{g.name} ({g.open.length})</h3>{lines(g.open, false)}</div>)}</div>
    case 'table': return <div className="fx-stack"><table className="dm-table"><thead><tr><th>Item</th><th>Section</th><th>Status</th></tr></thead><tbody>{shown.map((x) => <tr key={x.label}><td>{x.label}</td><td>{x.group}</td><td><Word x={x} /></td></tr>)}</tbody></table>{more}</div>
    case 'cards': return <div className="fx-stack"><ul className="fx-cards">{shown.map((x) => <li key={x.label}><span className="dm-sub">{x.group}</span><b>{x.label}</b><Word x={x} /></li>)}</ul>{more}</div>
    case 'names': return <dl className="fx-pendnames">{groups.map((g) => <div key={g.name}><dt>{g.name}</dt><dd>{names(g.open)}</dd></div>)}</dl>
    case 'bars': return <ul className="fx-pendbars">{groups.map((g) => <li key={g.name}><div className="fx-progress"><span><b>{g.name}</b> {g.all.length - g.open.length} of {g.all.length} done</span>{bar(g.all.length - g.open.length, g.all.length)}</div><p>{names(g.open)}</p></li>)}</ul>
    case 'progress': return <div className="fx-stack"><div className="fx-progress"><span><b>{list.length - open.length} of {list.length}</b> done</span>{bar(list.length - open.length, list.length)}</div>{lines(shown)}{more}</div>
    case 'done': return <div className="fx-stack">{lines(shown)}{more}{list.length > open.length && <More label={`Show ${list.length - open.length} done`}>{lines(list.filter((x) => x.done))}</More>}</div>
    default: return <div className="fx-stack">{lines(shown)}{more}</div>
  }
}
