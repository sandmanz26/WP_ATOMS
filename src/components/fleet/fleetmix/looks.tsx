// The looks of the sections of a vehicle, the same in the drawer and on the details page. An empty field is never lost:
// "Fields" follows "Empty fields" in the panel, the other looks name them in one line at the end.
import { stamp } from '../../detailmix/wording'
import { useRows } from '../../detailmix/rows'
import { Fragment, type ReactNode } from 'react'
import { FileImageOutlined, FileTextOutlined } from '@ant-design/icons'
import { DetailGrid, Fields, More, filled, useCap, type FieldItem } from '../../detailmix/blocks'
import { Cut } from '../../detailmix/Cut'
import { agoLabel, isExpired, isExpiring, type Vehicle } from '../fleetData'
import { Checklist } from './checklist'
import { Item, ItemIcon } from './item'
import { FIELDS, isCheck, type Shared } from './mix'
import { Expiry, Face, Name, Owners, Person, basicOf, type Basic } from './parts'
import { bySoonest, daysLeft, filesOf, has, inUse, leftOf, money, papers, sizeOf, turns, unit, type FileRow, type Paper, type Turn } from './view'

/* ── Shared shapes ── */

const None = ({ children }: { children: ReactNode }) => <p className="dm-sub">{children}</p>
const names = (items: FieldItem[]) => items.map(([l]) => l).join(', ')
function Missing({ items }: { items: FieldItem[] }) {
  const { empty } = FIELDS.use()
  const none = items.filter((i) => !filled([i]).length)
  return empty === 'off' || !none.length ? null : <None>Not filled in: {names(none)}</None>
}
const Rows = ({ items }: { items: FieldItem[] }) => <div className="fx-rows"><Fields look="left" items={items} /></div>
const Table = ({ items }: { items: FieldItem[] }) => <table className="dm-table fx-table"><thead><tr><th>Field</th><th>Value</th></tr></thead><tbody>{filled(items).map(([l, v]) => <tr key={l}><td><span className="dm-sub">{l}</span></td><td>{v}</td></tr>)}</tbody></table>
const Line = ({ items }: { items: FieldItem[] }) => <dl className="fx-inline">{filled(items).map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
const Big = ({ items }: { items: FieldItem[] }) => <dl className="fx-big">{filled(items).map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}</dl>
/** One list of fields in any of the plain looks. Nothing filled in at all takes one line, not a grid of dashes. */
function Plain({ look, items, page }: { look: string; items: FieldItem[]; page?: boolean }) {
  if (!items.length) return <None>No fields to show</None>
  if (!filled(items).length) return <None>Not filled in</None>
  if (look === 'fields' || look === 'all') return <DetailGrid fields={FIELDS} wide={page} items={items} />
  return <div className="fx-stack">{look === 'rows' ? <Rows items={items} /> : look === 'table' ? <Table items={items} /> : <Line items={items} />}<Missing items={items} /></div>
}
/** Fields switched off by hand; "Drawer only" leaves the page complete. */
export function useOff(page?: boolean) { const f = FIELDS.use(); return page && f.place === 'drawer' ? [] : f.hidden }

/* ── Basic Information ── */

export function BasicLook({ v, m, told, page, photo, taken = [] }: { v: Vehicle; m: Shared; told: string[]; page?: boolean; taken?: string[]; photo?: ReactNode }) {
  const every = basicOf(v, m, told, [...useOff(page), ...taken])
  // The page has every field; the drawer only names the rest, see `restOf`.
  const list = m.basic === 'brief' && !page ? every.filter((b) => b.main || b.brief) : every
  const items = (l: Basic[]) => l.map((b) => b.item)
  const rest = list.filter((b) => !b.main)
  const body = m.basic === 'groups'
    ? <div className="fx-groups">{[...new Set(list.map((b) => b.group))].filter((g) => g !== 'Remarks').map((g) => <div key={g}><h3>{g}</h3><Plain look="fields" page={page} items={items(list.filter((b) => b.group === g))} /></div>)}{list.filter((b) => b.group === 'Remarks').map((b) => <div key="r"><Plain look="fields" page={page} items={[b.item]} /></div>)}</div>
    : m.basic === 'main' && rest.length > 1
      ? <><Plain look="fields" page={page} items={items(list.filter((b) => b.main))} /><More label={`Show ${rest.length} more fields`}><Plain look="fields" page={page} items={items(rest)} /></More></>
      : <Plain look={m.basic === 'main' || m.basic === 'brief' ? 'all' : m.basic} page={page} items={items(list)} />
  return photo ? <div className="fx-withphoto">{photo}<div>{body}</div></div> : body
}
export function Photo({ v }: { v: Vehicle }) {
  const [first, ...more] = v.images ?? []
  return first ? <a className="fx-photo" href={first.url} target="_blank" rel="noreferrer"><img src={first.url} alt={`Vehicle ${v.licensePlate}`} />{more.length > 0 && <span>{more.length} more</span>}</a> : null
}

/* ── Fleet Owner and Driver ── */

export function PeopleLook({ v, m, told }: { v: Vehicle; m: Shared; told: string[] }) {
  const [some, more] = useCap(v.owners, m.people === 'table' ? 6 : 4, 'owners')
  const driver = !told.includes('driver'); const owner = !told.includes('owner')
  const all = [...(owner ? some.map((o) => ({ role: 'Fleet Owner', ...o })) : []), ...(driver ? [{ role: 'Driver', name: v.driver?.name ?? '', phone: v.driver?.phone }] : [])]
  const cut = m.names === 'cut'
  if (m.people === 'table') return (
    <div className="fx-stack">
      <table className="dm-table fx-who"><thead><tr><th>Role</th><th>Name</th>{m.phone !== 'hide' && <th>Phone</th>}</tr></thead>
        <tbody>
          {owner && <tr><td><span className="dm-sub">Fleet Owner</span></td><td className="nm"><Owners v={v} m={{ ...m, phone: 'hide' }} /></td>{m.phone !== 'hide' && <td className="fx-nb">{v.owners.length === 1 ? v.owners[0].phone ?? '-' : v.owners.map((o) => <div key={o.name}>{o.phone ?? '-'}</div>)}</td>}</tr>}
          {driver && <tr><td><span className="dm-sub">Driver</span></td><td className="nm">{v.driver ? <Name name={v.driver.name} cut={cut} /> : 'No driver'}</td>{m.phone !== 'hide' && <td className="fx-nb">{v.driver?.phone ?? '-'}</td>}</tr>}
        </tbody></table>
    </div>
  )
  if (m.people === 'rows') return <><div className="fx-rows"><dl className="dm-grid left">{all.map((p, n) => <div key={n}><dt>{all[n - 1]?.role === p.role ? '' : p.role}</dt><dd>{p.name ? <Person name={p.name} phone={p.phone} m={m} /> : 'No driver'}</dd></div>)}</dl></div>{more}</>
  return <><ul className={`fx-people ${m.people}`}>{all.map((p, n) => <li key={n}>{m.people === 'faces' && (p.name ? <Face name={p.name} /> : <i className="fx-face" aria-hidden>-</i>)}<div><span className="dm-lab">{p.role}</span>{p.name ? <Person name={p.name} phone={p.phone} m={m} /> : <span className="dm-sub">No driver</span>}</div></li>)}</ul>{more}</>
}

/* ── Vehicle and Approval Status ── */

const stampOf = (t: Turn) => stamp(t.at.on)
export const turnFields = (t: Turn): FieldItem[] => [[`${t.name} On`, <Fragment key="o">{stampOf(t)}<small>{agoLabel(t.at.on)}</small></Fragment>], [`${t.name} By`, t.at.by], ...(t.whyLabel ? [[t.whyLabel, t.at.reason, true] as FieldItem] : [])]
export function StateLook({ v, look }: { v: Vehicle; look: string }) {
  const list = turns(v)
  if (look === 'table') return <table className="dm-table fx-table"><thead><tr><th>Status</th><th>By</th><th>Reason</th></tr></thead><tbody>{list.map((t) => <tr key={t.key}><td>{t.name}<span className="dm-sub">{stampOf(t)}</span></td><td>{t.at.by}</td><td>{t.at.reason || '-'}</td></tr>)}</tbody></table>
  if (look === 'cards') return <ul className="fx-cards">{list.map((t) => <li key={t.key}><b>{t.name}</b>{t.at.reason && <span>{t.at.reason}</span>}<span className="dm-sub">{stampOf(t)} by {t.at.by}</span></li>)}</ul>
  return <div className="fx-parts">{list.map((t) => <Rows key={t.key} items={turnFields(t)} />)}</div>
}

/* ── Certificates & Permits, or every date that expires ── */

/** `taken`: what stands under "Not Valid" already, see ./notvalid. */
export const papersOf = (v: Vehicle, at: string, taken: string[] = []) => papers(v).filter((p) => (at === 'own' || p.cert) && !taken.includes(p.key))
export function PapersLook({ v, m, page, taken }: { v: Vehicle; m: Shared; page?: boolean; taken?: string[] }) {
  const every = papersOf(v, m.dateAt, taken)
  const list = every.filter((p) => p.date || p.no); const none = every.filter((p) => !p.date && !p.no)
  const sorted = m.papers === 'soon' || m.papers === 'bars' || (m.papers === 'table' && m.dateAt === 'own') ? bySoonest(list) : list
  const [shown, more] = useRows(sorted, page ? 12 : 8, 'dates', m.papers === 'table')
  const off = !inUse(v)
  const date = (p: Paper, tag: string = m.tag) => <Expiry iso={p.date} tag={tag} off={off} />
  const missing = none.length > 0 && <None>Not filled in: {none.map((p) => p.name).join(', ')}</None>
  if (!list.length) return <None>Not filled in</None>
  if (m.papers === 'fields') return <DetailGrid fields={FIELDS} wide={page} items={every.flatMap((p): FieldItem[] => [...(p.noLabel ? [[p.noLabel, p.no] as FieldItem] : []), [p.label, p.date && date(p)]])} />
  if (m.papers === 'table') {
    const nos = list.some((p) => p.no)
    return <div className="fx-stack"><table className="dm-table fx-papers"><thead><tr><th>Name</th>{nos && <th className="no">Number</th>}<th>Expiry Date</th></tr></thead><tbody>{shown.map((p) => <tr key={p.key}><td>{p.name}{p.no && <span className="dm-sub in">{p.no}</span>}</td>{nos && <td className="no">{p.no ?? '-'}</td>}<td>{date(p)}</td></tr>)}</tbody></table>{more}{missing}</div>
  }
  if (m.papers === 'cards') return <div className="fx-stack"><ul className="fx-cards">{shown.map((p) => <li key={p.key}><span className="dm-sub">{p.name}</span><b>{date(p)}</b>{p.no && <span className="dm-sub">{p.no}</span>}</li>)}</ul>{more}{missing}</div>
  if (m.papers === 'bars') return (
    <div className="fx-stack">
      <ul className="fx-bars">{shown.map((p) => {
        const n = p.date ? daysLeft(p.date) : 0
        const tone = !p.date || off ? '' : isExpired(p.date) ? ' over' : isExpiring(p.date) ? ' due' : ''
        // One year is the full width.
        return <li key={p.key} className={tone}><span>{p.name}</span><span className="dm-sub">{p.date ? leftOf(p.date) : '-'}</span><i aria-hidden><i style={{ width: `${Math.min(100, Math.max(n < 0 ? 100 : 2, (n / 365) * 100))}%` }} /></i><span className="dm-sub">{date(p, 'none')}{p.no && `, ${p.no}`}</span></li>
      })}</ul>{more}{missing}
    </div>
  )
  return <div className="fx-stack"><ul className={`fx-dates ${m.papers}`}>{shown.map((p) => <li key={p.key}><span>{p.name}{p.no && <span className="dm-sub">{p.no}</span>}</span><b>{date(p, m.papers === 'soon' && m.tag === 'all' ? 'days' : m.tag)}</b></li>)}</ul>{more}{missing}</div>
}

/* ── In-Vehicle Equipment ── */

export function EquipLook({ v, m, page, taken = [] }: { v: Vehicle; m: Shared; page?: boolean; taken?: string[] }) {
  const off = [...useOff(page), ...taken]
  // The form asks for it only after "Yes" to CCTV, and it may stay empty: then the detail says so.
  const id = !off.includes('ICCID Number') && (v.cctv === 'Installed' || (has(v.iccid) && v.cctv !== 'Not installed'))
  const sim = v.iccid || 'Not filled in'
  const fire = v.fireExtinguisherExpiry && <Expiry iso={v.fireExtinguisherExpiry} tag={m.tag} off={!inUse(v)} />
  const word = (s?: string) => (s === 'Pending' && inUse(v) ? <span className="fx-due">{s}</span> : s)
  const list = ([
    ['CCTV', <>{word(v.cctv)}{id && <small>ICCID Number: {sim}</small>}</>], ['GPS', word(v.gps)], ['Safety Belt Check', word(v.safetyBeltCheck)],
    ...(m.dateAt === 'in' ? [['Fire Extinguisher Expiry Date', fire]] : m.fire !== 'off' && !off.includes('Fire Extinguisher Expiry Date') ? [['Fire Extinguisher', m.fire === 'state' && v.fireExtinguisherExpiry ? (isExpired(v.fireExtinguisherExpiry) ? 'Expired' : 'Valid') : fire]] : []),
    ['First Aid Kit', word(v.firstAidKit)], ['On-board Unit Number', v.onBoardUnit], ['Electronic Display System', v.electronicDisplay], ['Speaker System', v.speakerSystem],
  ] as FieldItem[]).filter(([l]) => !off.includes(l))
  if (isCheck(m.equip)) return <Checklist v={v} m={m} off={off} id={id} items={list} />
  if (m.equip === 'icons' && filled(list).length > 0) return <div className="fx-stack"><dl className="fx-icons">{filled(list).map(([l, x]) => <div key={l}><ItemIcon label={l} tile /><dt>{l}</dt><dd>{x}</dd></div>)}</dl><Missing items={list} /></div>
  if (m.equip === 'table' && m.equipIcon !== 'none' && filled(list).length > 0) return <div className="fx-stack"><table className="dm-table fx-table"><thead><tr><th>Field</th><th>Value</th></tr></thead><tbody>{filled(list).map(([l, x]) => <tr key={l}><td><span className="dm-sub"><Item label={l} icon={m.equipIcon} /></span></td><td>{x}</td></tr>)}</tbody></table><Missing items={list} /></div>
  if (m.equip === 'tiles') return <div className="fx-stack"><dl className="fx-tiles">{filled(list).map(([l, x]) => <div key={l}><dt><Item label={l} icon={m.equipIcon} /></dt><dd>{x}</dd></div>)}</dl><Missing items={list} /></div>
  if (m.equip === 'group') {
    const open = list.filter(([l]) => ({ CCTV: v.cctv, GPS: v.gps, 'Safety Belt Check': v.safetyBeltCheck, 'First Aid Kit': v.firstAidKit } as Record<string, string>)[l] === 'Pending')
    if (open.length && open.length < list.length) return <div className="fx-groups"><div><h3>Pending ({open.length})</h3><p>{names(open)}</p>{open.some(([l]) => l === 'CCTV') && id && <None>ICCID Number: {sim}</None>}</div><div><h3>The rest</h3><Plain look="fields" page={page} items={list.filter((i) => !open.includes(i))} /></div></div>
  }
  return <Plain look={m.equip === 'group' || m.equip === 'icons' ? 'fields' : m.equip} page={page} items={list} />
}

/* ── Specifications, Financial Data ── */

export function SpecsLook({ v, look, page }: { v: Vehicle; look: string; page?: boolean }) {
  const s = v.specifications
  const [year, make, model, ...rest]: FieldItem[] = [
    ['Manufacturing Year', s?.manufacturingYear], ['Vehicle Make', s?.make], ['Vehicle Model', s?.model], ['Fuel Type', s?.fuelType],
    ['Unladen Weight', unit(s?.unladenWeight, 'kg')], ['Maximum Laden Weight', unit(s?.ladenWeight, 'kg')], ['Height', unit(s?.height, 'm')], ['Battery Model', s?.batteryModel],
  ]
  const lead = filled([make, model])
  if (look === 'lead' && lead.length) return <div className="fx-stack"><div className="fx-lead"><div><b>{lead.map(([, x]) => x).join(' ')}</b><span className="dm-sub">{names(lead)}</span></div></div><Plain look="fields" page={page} items={[year, ...rest, ...(lead.length < 2 ? [make, model].filter((i) => !lead.includes(i)) : [])]} /></div>
  return <Plain look={look === 'lead' ? 'fields' : look} page={page} items={[year, make, model, ...rest]} />
}
export function FinanceLook({ v, m, page, taken = [] }: { v: Vehicle; m: Shared; page?: boolean; taken?: string[] }) {
  const f = v.financial
  const dates = m.dateAt === 'in' && !taken.includes('ins')
  const value: FieldItem[] = [['Open Market Value', money(f?.openMarketValue)], ['Quota Premium Price', money(f?.quotaPremium)], ['Vehicle Tax', money(f?.vehicleTax)]]
  const premium: FieldItem = ['Insurance Premium', money(f?.insurancePremium)]
  const policy: FieldItem[] = [
    ['Insurance Provider', f?.insuranceProvider && <Name name={f.insuranceProvider} cut={m.names === 'cut'} />],
    // The number and its date go together.
    ...(dates ? [['Insurance Policy Number', f?.insurancePolicyNumber], ['Insurance Policy Expiry Date', f?.insuranceExpiry && <Expiry iso={f.insuranceExpiry} tag={m.tag} off={!inUse(v)} />]] as FieldItem[] : []),
  ]
  const plan: FieldItem = ['Insurance Payment Plan', f?.paymentPlan]
  const all = [...value, ...policy, premium, plan]
  if (!filled(all).length) return <None>Not filled in</None>
  if (m.finance === 'split') return <div className="fx-groups"><div><h3>Vehicle</h3><Plain look="fields" page={page} items={value} /></div><div><h3>Insurance</h3><Plain look="fields" page={page} items={[...policy, premium, plan]} /></div></div>
  if (m.finance === 'amount') return <div className="fx-stack"><Big items={[...value, premium]} /><Missing items={[...value, premium]} /><Plain look="fields" page={page} items={[...policy, plan]} /></div>
  if (m.finance === 'three') return <div className="fx-three"><Plain look="fields" page={page} items={all} /></div>
  return <Plain look={m.finance} page={page} items={all} />
}

/* ── Images & Documents ── */

const icon = (f: FileRow) => (f.image ? <FileImageOutlined aria-hidden /> : <FileTextOutlined aria-hidden />)
const Open = ({ f, children }: { f: FileRow; children: ReactNode }) => <a href={f.url} target="_blank" rel="noreferrer">{children}</a>
export function FilesLook({ v, look, page }: { v: Vehicle; look: string; page?: boolean }) {
  const all = filesOf(v)
  const [shown, more] = useRows(all, page ? 10 : 6, 'files', look === 'table')
  if (!all.length) return <None>No images or documents</None>
  const list = (l: FileRow[], type = true) => <ul className="fx-files">{l.map((f, n) => <li key={n}>{icon(f)}<div><Open f={f}><Cut name={f.name} /></Open>{type && <span className="dm-sub">{f.type}</span>}</div></li>)}</ul>
  if (look === 'types') {
    const [docs, imgs] = [all.filter((f) => !f.image), all.filter((f) => f.image)]
    return <div className="fx-halves">{([['Documents', docs], ['Images', imgs]] as const).map(([t, l]) => <div key={t}><h3>{t} ({l.length})</h3>{l.length ? list(l, t === 'Documents') : <None>None</None>}</div>)}</div>
  }
  if (look === 'table') return <><table className="dm-table fx-ftable"><thead><tr><th>Type</th><th>File</th>{page && <th>Size</th>}</tr></thead><tbody>{shown.map((f, n) => <tr key={n}><td>{f.type}</td><td className="nm"><Open f={f}><Cut name={f.name} /></Open></td>{page && <td className="fx-nb">{sizeOf(f.size)}</td>}</tr>)}</tbody></table>{more}</>
  if (look === 'tiles' || look === 'shots') return <><ul className={`fx-ftiles ${look}`}>{shown.map((f, n) => <li key={n}><Open f={f}>{look === 'shots' && f.image ? <img src={f.url} alt="" /> : <span className="pic">{icon(f)}</span>}<Cut name={f.type} bold /><Cut name={f.name} /></Open></li>)}</ul>{more}</>
  return <>{list(shown)}{more}</>
}
