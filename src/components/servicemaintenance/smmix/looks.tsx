// The looks of the sections of a service and maintenance record, the same in the drawer and on the details page. The
// shapes (label rows, cards, tiles, ticks, icons) are those of the vehicle, styled in ../../fleet/fleetmix/fleetmix.css.
import type { ReactNode } from 'react'
import { CheckOutlined, CheckCircleFilled, FileImageOutlined, FileTextOutlined, MinusCircleOutlined, MinusOutlined } from '@ant-design/icons'
import { AllCols, useAllCols } from '../../detailmix/AllCols'
import { Cut } from '../../detailmix/Cut'
import { DetailGrid, Fields, Long, More, filled, type FieldItem } from '../../detailmix/blocks'
import { useRows } from '../../detailmix/rows'
import { ICONS } from '../SmParts'
import { CHECKLIST, CHECKLIST_ITEMS, type SmRecord } from '../smData'
import { FIELDS, showsNone, type Shared } from './mix'
import type { Basic } from './parts'
import { checksOf, count, has, measured, tyresOf, type Category, type Tyre } from './view'

export const None = ({ children }: { children: ReactNode }) => <p className="dm-sub">{children}</p>
const Rows = ({ items }: { items: FieldItem[] }) => <div className="fx-rows"><Fields look="left" items={items} /></div>
/** Fields switched off by hand; "Drawer only" leaves the page complete. */
export function useOff(page?: boolean) { const f = FIELDS.use(); return page && f.place === 'drawer' ? [] : f.hidden }

/* ── Basic Information ── */

function Missing({ items }: { items: FieldItem[] }) {
  const { empty } = FIELDS.use()
  const none = items.filter((i) => !filled([i]).length)
  return empty === 'off' || !none.length ? null : <None>Not filled in: {none.map(([l]) => l).join(', ')}</None>
}
export function BasicLook({ list, look, page }: { list: Basic[]; look: string; page?: boolean }) {
  const items = list.map((b) => b.item)
  if (!items.length) return <None>No fields to show</None>
  if (look === 'groups') return <div className="fx-groups">{[...new Set(list.map((b) => b.group))].map((g) => <div key={g}>{g !== 'Notes' && <h3>{g}</h3>}<DetailGrid fields={FIELDS} wide={page} items={list.filter((b) => b.group === g).map((b) => b.item)} /></div>)}</div>
  if (look === 'rows') return <div className="fx-stack"><Rows items={items} /><Missing items={items} /></div>
  if (look === 'table') return <div className="fx-stack"><table className="dm-table fx-table"><thead><tr><th>Field</th><th>Value</th></tr></thead><tbody>{filled(items).map(([l, v]) => <tr key={l}><td><span className="dm-sub">{l}</span></td><td><Long>{v}</Long></td></tr>)}</tbody></table><Missing items={items} /></div>
  return <DetailGrid fields={FIELDS} wide={page} items={items} />
}

/* ── Attachment ── */

export function FileLook({ name, look }: { name: string; look: string }) {
  const icon = /\.(png|jpe?g|gif|webp|heic)$/i.test(name) ? <FileImageOutlined aria-hidden /> : <FileTextOutlined aria-hidden />
  if (look === 'table') return <table className="dm-table"><thead><tr><th>Attachment</th></tr></thead><tbody><tr><td className="nm"><Cut name={name} /></td></tr></tbody></table>
  if (look === 'tiles') return <ul className="fx-ftiles sx-file"><li><span className="pic">{icon}</span><Cut name={name} /></li></ul>
  return <ul className="fx-files"><li>{icon}<div><Cut name={name} /></div></li></ul>
}

/* ── Preventive Maintenance Checklist ── */

const Name = ({ c, icon, children }: { c: string; icon: string; children?: ReactNode }) => (icon === 'none' ? <>{c}{children}</> : <span className="fx-item"><i className={`fx-ic${icon === 'tile' ? ' tile' : ''}`} aria-hidden>{ICONS[c]}</i><span>{c}{children}</span></span>)
const words = (c: Category) => c.items.join(', ')
const Mark = ({ on, tick }: { on: boolean; tick?: boolean }) => <i className={`fx-mark${tick ? ' tick' : ''} ${on ? 'yes' : 'none'}`} aria-hidden>{tick ? (on ? <CheckOutlined /> : <MinusOutlined />) : on ? <CheckCircleFilled /> : <MinusCircleOutlined />}</i>

export function CheckLook({ r, m, page }: { r: SmRecord; m: Shared; page?: boolean }) {
  const { done, none, items } = checksOf(r)
  const look = m.check
  const all = m.checkNone === 'show' && showsNone(look)
  const every: Category[] = all ? CHECKLIST.map((name) => done.find((c) => c.name === name) ?? { name, items: [] }) : done
  const table = look === 'table' || look === 'cols'
  const [list, more] = useRows(every, page ? 16 : 8, 'categories', table)
  const wide = useAllCols()
  const icon = m.checkIcon
  const rest = none.length > 0 && !all && showsNone(look) && m.checkNone !== 'off' && (m.checkNone === 'count'
    ? <More label={`Show ${count(none.length, 'category', 'categories')} without items`}><None>{none.join(', ')}</None></More>
    : <None>No items selected: {none.join(', ')}</None>)
  let body: ReactNode
  if (look === 'cols') {
    // A column only for what occurs, so a short checklist is not a field of empty cells.
    const cols = CHECKLIST_ITEMS.filter((i) => done.some((c) => c.items.includes(i)))
    const grid = <table className="dm-table fx-checktable cols sx-cols"><thead><tr><th>Category</th>{cols.map((i) => <th key={i}>{i}</th>)}</tr></thead><tbody>{list.map((c) => <tr key={c.name}><td><Name c={c.name} icon={icon} /></td>{cols.map((i) => <td key={i}>{c.items.includes(i) && <i className="fx-mark tick yes" role="img" aria-label={i} title={i}><CheckOutlined /></i>}</td>)}</tr>)}</tbody></table>
    body = wide ? <AllCols name="Preventive Maintenance Checklist">{grid}</AllCols> : grid
  } else if (look === 'table') body = <table className="dm-table fx-table"><thead><tr><th>Category</th><th>Items</th></tr></thead><tbody>{list.map((c) => <tr key={c.name}><td><Name c={c.name} icon={icon} /></td><td>{words(c) || '-'}</td></tr>)}</tbody></table>
  else if (look === 'rows') body = <div className="fx-rows"><dl className="dm-grid left">{list.map((c) => <div key={c.name}><dt><Name c={c.name} icon={icon} /></dt><dd>{words(c) || '-'}</dd></div>)}</dl></div>
  else if (look === 'cards') body = <ul className="fx-cards">{list.map((c) => <li key={c.name}><b><Name c={c.name} icon={icon} /></b><span className="dm-sub">{words(c) || 'No items selected'}</span></li>)}</ul>
  else if (look === 'tiles') body = <dl className="fx-tiles">{list.map((c) => <div key={c.name}><dt><Name c={c.name} icon={icon} /></dt><dd>{count(c.items.length, 'item')} selected</dd></div>)}</dl>
  else if (look === 'icons') body = <dl className="fx-icons">{list.map((c) => <div key={c.name}><i className="fx-ic tile" aria-hidden>{ICONS[c.name]}</i><dt>{c.name}</dt><dd>{words(c) || '-'}</dd></div>)}</dl>
  else if (look === 'tags') body = <dl className="sx-tags">{list.map((c) => <div key={c.name}><dt>{c.name}</dt><dd>{c.items.length ? c.items.map((i) => <span key={i}>{i}</span>) : '-'}</dd></div>)}</dl>
  else if (look === 'byitem') body = <div className="fx-groups">{CHECKLIST_ITEMS.map((i) => [i, done.filter((c) => c.items.includes(i)).map((c) => c.name)] as const).filter(([, l]) => l.length).map(([i, l]) => <div key={i}><h3>{i} ({l.length})</h3><p>{l.join(', ')}</p></div>)}</div>
  else if (look === 'count') body = <ul className="sx-count">{list.map((c) => <li key={c.name}><span><Name c={c.name} icon={icon} /></span>{c.items.length ? <More label={count(c.items.length, 'item')}><None>{words(c)}</None></More> : <span className="dm-sub">0 items</span>}</li>)}</ul>
  else if (look === 'line') body = <dl className="fx-inline">{list.map((c) => <div key={c.name}><dt>{c.name}</dt><dd>{words(c)}</dd></div>)}</dl>
  else {
    const plain = look === 'plain'
    const ticks = <ul className={`fx-checks ${look === 'bar' ? 'bar' : 'check'}`}>{list.map((c) => <li key={c.name}><Mark on={c.items.length > 0} tick={plain} /><span className="nm"><Name c={c.name} icon={plain ? 'none' : icon}><small>{words(c) || 'No items selected'}</small></Name></span></li>)}</ul>
    body = look === 'bar' ? <div className="fx-stack"><div className="fx-progress"><span><b>{done.length} of {CHECKLIST.length}</b> categories, {count(items, 'item')}</span><i aria-hidden><i style={{ width: `${(done.length / CHECKLIST.length) * 100}%` }} /></i></div>{ticks}</div> : ticks
  }
  return <div className="fx-stack fx-checklist">{body}{more}{rest}</div>
}

/* ── Tyre Check ── */

const DEPTH = 'Tread Depth (mm)'
export function TyreLook({ r, m, page }: { r: SmRecord; m: Shared; page?: boolean }) {
  const every = tyresOf(r)
  const list = every.filter(measured)
  const none = every.filter((t) => !measured(t))
  const cond = (t: Tyre) => (has(t.condition) ? <span className={m.tyreMark !== 'none' && t.condition === 'Replace' ? 'sx-bad' : m.tyreMark === 'due' && t.condition === 'Worn' ? 'sx-due' : undefined}>{t.condition}</span> : '-')
  const both = (t: Tyre) => <>{cond(t)}{has(t.depth) && <small>{DEPTH}: {t.depth}</small>}</>
  const rest = none.length > 0 && <None>Not filled in: {none.map((t) => t.name).join(', ')}</None>
  const table = (l: Tyre[]) => <table className="dm-table sx-tyres"><thead><tr><th>Tyre</th><th>{DEPTH}</th><th>Condition</th></tr></thead><tbody>{l.map((t) => <tr key={t.name}><td>{t.name}</td><td>{t.depth || '-'}</td><td>{cond(t)}</td></tr>)}</tbody></table>
  let body: ReactNode
  if (m.tyre === 'fields') body = <DetailGrid fields={FIELDS} wide={page} items={list.map((t): FieldItem => [t.name, both(t)])} />
  else if (m.tyre === 'rows') body = <Rows items={list.map((t): FieldItem => [t.name, both(t)])} />
  else if (m.tyre === 'cards') body = <ul className="fx-cards">{list.map((t) => <li key={t.name}><span className="dm-sub">{t.name}</span><b>{cond(t)}</b><span className="dm-sub">{DEPTH}: {t.depth || '-'}</span></li>)}</ul>
  else if (m.tyre === 'line') body = <dl className="fx-inline">{list.map((t) => <div key={t.name}><dt>{t.name}</dt><dd>{cond(t)}{has(t.depth) && `, ${t.depth} mm`}</dd></div>)}</dl>
  else if (m.tyre === 'sides') body = <div className="fx-halves">{(['left', 'right'] as const).map((side) => [side, list.filter((t) => t.name.includes(` ${side} `))] as const).filter(([, l]) => l.length).map(([side, l]) => <div key={side}><h3>{side === 'left' ? 'Left' : 'Right'}</h3><dl className="sx-side">{l.map((t) => <div key={t.name}><dt>{t.name}</dt><dd>{both(t)}</dd></div>)}</dl></div>)}</div>
  else if (m.tyre === 'state') body = <div className="fx-groups">{[...['Replace', 'Worn', 'Good'].map((c) => [c, list.filter((t) => t.condition === c)] as const), ['No condition', list.filter((t) => !has(t.condition))] as const].filter(([, l]) => l.length).map(([c, l]) => <div key={c}><h3>{c} ({l.length})</h3><dl className="sx-side">{l.map((t) => <div key={t.name}><dt>{t.name}</dt><dd>{has(t.depth) ? `${t.depth} mm` : '-'}</dd></div>)}</dl></div>)}</div>
  else {
    const rank = (t: Tyre) => (t.condition === 'Replace' ? 0 : t.condition === 'Worn' ? 1 : 2)
    body = table(m.tyre === 'bad' ? [...list].sort((a, b) => rank(a) - rank(b)) : list)
  }
  return <div className="fx-stack">{body}{rest}</div>
}

/* ── Damage, Replacement ── */

export function DamageLook({ list, look, noun, page }: { list: string[]; look: string; noun: string; page?: boolean }) {
  const [shown, more] = useRows(list, page ? 10 : 5, 'lines', look === 'table')
  // One line has no rows to cut.
  if (look === 'line') return <Long>{list.join('; ')}</Long>
  if (look === 'table') return <><table className="dm-table sx-dmg"><thead><tr><th>No.</th><th>{noun}</th></tr></thead><tbody>{shown.map((d, n) => <tr key={n}><td>{list.indexOf(d) + 1}</td><td><Long rows={3}>{d}</Long></td></tr>)}</tbody></table>{more}</>
  if (look === 'cards') return <><ul className="fx-cards">{shown.map((d, n) => <li key={n}><Long rows={3}>{d}</Long></li>)}</ul>{more}</>
  const lines = shown.map((d, n) => <li key={n}><Long rows={3}>{d}</Long></li>)
  return <>{look === 'number' ? <ol className="sx-list">{lines}</ol> : <ul className="sx-list">{lines}</ul>}{more}</>
}
