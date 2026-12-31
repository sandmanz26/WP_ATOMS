// The quick-view drawer of the modules without a mix of their own, in the shared theme (user, 30 Dec 2026: "update all
// drawer yang kita punya dengan style yang baru"). `DetailDrawer`, `DetailSection` and `DetailGrid` of ../uat draw
// themselves with these parts while the theme is on, so a module only says what goes in the header row (`facts`), what the
// header already tells (`said`) and what is only on its details page (`also`).
import { useRows } from './rows'
import { AllCols, useAllCols } from './AllCols'
import { createContext, isValidElement, useContext, type Key, type ReactNode } from 'react'
import { Button, Dropdown, type MenuProps, type TableProps } from 'antd'
import type { ColumnType } from 'antd/es/table'
import { DownOutlined } from '@ant-design/icons'
import { HeadActs, type ActSet } from './acts'
import { AlsoOnPage, Head, Long, Sec, Shell, blank, isWritten, takeUnder } from './blocks'
import { recordSec, type RecEvent } from './Record'
import { LookTable } from '../common/LookTable'
import { THEME, agoShown, useNoSub } from './theme'

export interface QuickFact { label: string; value: ReactNode; /** Beside the label. */ note?: string; /** The note matters now. */ now?: boolean; /** Labels of the fields it stands for, when they differ from its own. */ of?: string[] }
export interface QuickItem { label: ReactNode; value: ReactNode; span?: 1 | 2 }

/** Labels the header tells already; null outside a themed drawer. */
const Told = createContext<string[] | null>(null)
export const useQuick = () => useContext(Told)
/** The header row is there. Without it (Default 2) a fact that no section repeats has to stay in the drawer. */
export function useHeadRow() {
  const { on, mix } = THEME.use()
  return on && mix.under !== 'none'
}

/** The words in a node, in order: "22 Sep 2026" and "3 months ago" of a `TwoLine`. */
function words(n: ReactNode): string[] {
  if (typeof n === 'string' || typeof n === 'number') return String(n).trim() ? [String(n).trim()] : []
  if (Array.isArray(n)) return n.flatMap(words)
  if (!isValidElement(n)) return []
  // A small component without children of its own, like `DateAgo` of the sub-contractor pages: draw it to read it.
  if (typeof n.type === 'function' && (n.props as { children?: ReactNode }).children === undefined && !('main' in (n.props as object))) return 'iso' in (n.props as object) ? words((n.type as (p: unknown) => ReactNode)(n.props)) : []
  const p = n.props as { main?: ReactNode; sub?: ReactNode; children?: ReactNode }
  return p.main === undefined ? words(p.children) : [...words(p.main), ...words(p.sub)]
}

/** The buttons of the header. Edit is left out where the module has none for this record, as in UAT. */
export function QuickActs({ actions, edit }: { actions?: MenuProps; edit?: ActSet['edit'] }) {
  if (actions && edit) return <HeadActs menu={actions} edit={edit} />
  if (actions) return <div className="dm-acts"><Dropdown menu={actions} trigger={['click']} placement="bottomRight"><Button type="primary">Actions <DownOutlined /></Button></Dropdown></div>
  if (!edit) return null
  const b = <Button type="primary" disabled={edit.disabled} onClick={edit.onClick}>Edit{edit.menu && <> <DownOutlined /></>}</Button>
  return <div className="dm-acts">{edit.menu ? <Dropdown menu={edit.menu} trigger={['click']} placement="bottomRight">{b}</Dropdown> : b}</div>
}

export function QuickBody({ bar, title, status, sub, actions, facts = [], said = [], also, children }: {
  bar: ReactNode; title: ReactNode; status?: ReactNode; sub?: ReactNode; actions?: ReactNode; facts?: QuickFact[]; said?: string[]; also?: string; children?: ReactNode
}) {
  const { mix } = THEME.use()
  const { under, top } = takeUnder(facts.filter((f) => !blank(f.value)).map((f) => ({ key: f.label, label: f.label, value: f.value, note: f.note, now: f.now })), facts.map((f) => f.label), 4)
  const noSub = useNoSub()
  // The subtitle said it (company name): hidden, the section says it.
  const told = [...(noSub ? [] : said), ...facts.filter((f) => under.some((u) => u.key === f.label)).flatMap((f) => f.of ?? [f.label])]
  return (
    <Shell mix={{ ...mix, layout: 'stack' }} className="quick" under={under} pin={top} head={<Head bar={bar} title={title} status={status} sub={noSub ? undefined : sub} actions={actions ?? null} />}>
      <Told.Provider value={told}>{children}</Told.Provider>
      {also && <div className="dm-foot"><AlsoOnPage what={also} /></div>}
    </Shell>
  )
}

export function QuickSection({ title, extra, children }: { title: ReactNode; extra?: ReactNode; children: ReactNode }) {
  const name = words(title).join(' ')
  return <Sec s={{ key: name, title: name, extra, node: children }} />
}

const WHY = /^(Reason for |Deactivate Reason)/
/** Label over value. "… On" and "… By" of the same event become one entry, as in the theme's Additional Information. */
export function QuickGrid({ items, told }: { items: QuickItem[]; told: string[] }) {
  const { detail, rec } = THEME.use().mix
  agoShown()
  const all = items.map((i) => ({ ...i, name: words(i.label).join(' ') })).filter((i) => i.name && !told.includes(i.name))
  const events: (RecEvent & { labels: string[] })[] = []
  if (rec !== 'fields') all.forEach((i, n) => {
    const event = i.name.match(/^(.+) On$/)?.[1]
    const by = event && all.find((x) => x.name === `${event} By`)
    if (!by) return
    const next = all[Math.max(n, all.indexOf(by)) + 1]
    const why = next && WHY.test(next.name) ? next : undefined
    const [at, ago] = words(i.value)
    events.push({ name: event, at, ago, by: words(by.value).join(' ') || undefined, why: why && [why.name, words(why.value).join(' ')], labels: [i.name, by.name, ...(why ? [why.name] : [])] })
  })
  const rest = all.filter((i) => !events.some((e) => e.labels.includes(i.name)))
  // Created is the oldest one.
  const list = [...events.filter((e) => e.name !== 'Created'), ...events.filter((e) => e.name === 'Created')]
  return (
    <div className="dm-quick">
      {rest.length > 0 && <div className="dm-detail" data-look={detail}><dl>{rest.map((i) => <div key={i.name} className={i.span === 2 ? 'full' : undefined}><dt>{i.label}</dt><dd className={!blank(i.value) && isWritten(i.name) ? 'txt' : undefined}>{blank(i.value) ? '-' : <Long>{i.value}</Long>}</dd></div>)}</dl></div>}
      {list.length > 0 && recordSec({ events: list, fields: null }).node}
      {!rest.length && !list.length && <p className="dm-sub">No more fields</p>}
    </div>
  )
}

/** A table in a drawer: the first rows and a button for the rest, as Trips in the contract drawer. Pages in the original design. */
export function DrawerTable<T,>({ max = 3, noun, pagination, ...p }: TableProps<T> & { max?: number; noun: string }) {
  const themed = useQuick()
  const every = useAllCols()
  const [shown, more] = useRows([...(p.dataSource ?? [])], max, noun)
  if (!themed) return <LookTable<T> {...p} pagination={pagination} />
  // The theme's own table ("Tables inside"), from the same columns.
  const cols = (p.columns ?? []) as ColumnType<T>[]
  const cell = (c: ColumnType<T>, r: T, i: number) => {
    const v = c.dataIndex === undefined ? r : (r as Record<string, unknown>)[String(c.dataIndex)]
    return (c.render ? c.render(v, r, i) : v) as ReactNode
  }
  const id = (r: T, i: number) => (typeof p.rowKey === 'function' ? p.rowKey(r, i) : (r as Record<string, Key>)[String(p.rowKey)]) ?? i
  return (
    <div className="dm-qtable">
      <AllCols on={every} name={noun}><table className="dm-table">
        <thead><tr>{cols.map((c, i) => <th key={i} style={{ textAlign: c.align, width: c.width }}>{c.title as ReactNode}</th>)}</tr></thead>
        <tbody>
          {shown.map((r, i) => <tr key={String(id(r, i))}>{cols.map((c, n) => { const x = cell(c, r, i); return <td key={n} style={{ textAlign: c.align }}>{blank(x) ? '-' : x}</td> })}</tr>)}
          {!shown.length && <tr><td colSpan={cols.length} className="dm-sub">{(p.locale?.emptyText as ReactNode) ?? 'No data'}</td></tr>}
        </tbody>
      </table></AllCols>
      {more}
    </div>
  )
}
