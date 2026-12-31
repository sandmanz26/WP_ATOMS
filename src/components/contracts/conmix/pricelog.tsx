// Price Change History on the details page (user, 28 Dec 2026: "price change history harusnya menggunakan table").
//   table  the columns of UAT                          short  when and who in one cell, for a small box
//   diff   before, after and difference per item       type   grouped by Edit Type
//   month  grouped by the month of the effective date  line   a line of dates, the story in order
//   ("rows" is the list from before, see HistoryRows in ./parts)
// UAT records the new amount only. "Before" is the amount of the change before it to the same item, so the first change of
// an item has none. In a narrow box the columns that do not fit move into Edit Made; the look itself never changes.
import { usePages } from '../../detailmix/rows'
import { AllCols, useAllCols } from '../../detailmix/AllCols'
import { useState, type ReactNode } from 'react'
import { Button } from 'antd'
import { Long } from '../../detailmix/blocks'
import { fmtDate, money, parse, type ContractRecord } from '../contractStore'
import { priceEdits } from './view'
import './pricelog.css'

export const PRICE_LOG = { table: 'Table', short: 'Compact table', diff: 'Table with difference', type: 'Table by edit type', month: 'Table by month', line: 'Timeline', rows: 'Rows' } as const
/** These need the width of the page; the others also fit beside another section. */
export const wideLog = (look: string) => ['table', 'diff', 'type', 'month'].includes(look)

/** The changes on record, newest first. A contract whose list is empty has none; the sample rows fill in only where nothing is recorded yet. */
export const logOf = priceEdits
export const logCount = (c: ContractRecord) => { const n = logOf(c).length; return n ? <span className="dm-sub">{n} {n === 1 ? 'change' : 'changes'}</span> : null }

interface Entry { id: string; at: string; month: string; type: string; amount: string; name: string; reason?: string; by?: string; before?: string }
/** "[$ 1,200.00] Route A" is an amount and what it is for; "$ 200.00" is only an amount. */
const split = (made: string) => { const m = made.match(/^\[(.+?)\]\s*(.*)$/); return m ? { amount: m[1], name: m[2] } : { amount: made, name: '' } }
/** There is one discount and one surcharge; Edit Made names their reason, "-" when none is given (MOVE-2590). */
const isAdjust = (type: string) => type === 'Discount' || type === 'Surcharge'
function entries(c: ContractRecord): Entry[] {
  const list = logOf(c).map((e) => ({ id: e.id, at: fmtDate(e.effectiveDate), month: parse(e.effectiveDate).format('MMMM YYYY'), type: e.editType, ...split(e.editMade), ...(isAdjust(e.editType) && { name: e.why?.trim() ?? '' }), reason: e.reason && e.reason !== '-' ? e.reason : undefined, by: e.addedBy || undefined }))
  return list.map((e, i) => ({ ...e, before: list.slice(i + 1).find((o) => o.type === e.type && (isAdjust(e.type) || o.name === e.name))?.amount }))
}
/** Only between two plain amounts of the same kind, $ and $ or % and %. */
function difference(e: Entry): string | undefined {
  const read = (s?: string) => { const m = s?.match(/^(\$ ?)?([\d,]+(?:\.\d+)?)(%)?$/); return m && (m[1] || m[3]) ? { n: Number(m[2].replace(/,/g, '')), pct: !!m[3] } : null }
  const [a, b] = [read(e.before), read(e.amount)]
  if (!a || !b || a.pct !== b.pct) return undefined
  const d = Math.round((b.n - a.n) * 100) / 100
  return d === 0 ? 'No change' : `${d > 0 ? '+' : '-'} ${b.pct ? `${Math.abs(d)}%` : money(Math.abs(d))}`
}

const FIRST = 5
/** The first ones, unless that would hide only one. */
const firstFew = <T,>(l: T[], max: number) => (l.length > max + 1 ? l.slice(0, max) : l)
function More({ rest, open, toggle }: { rest: number; open: boolean; toggle: () => void }) {
  return rest > 0 ? <Button type="link" className="dm-cap-more" aria-expanded={open} onClick={toggle}>{open ? 'Show less' : `Show ${rest} more changes`}</Button> : null
}

const Name = ({ children }: { children: string }) => <span className="pl-name" title={children}>{children}</span>
/** What a narrow box has no column for. */
const Under = ({ parts, tiny }: { parts: ReactNode[]; /** Only in the smallest box. */ tiny?: boolean }) => { const l = parts.filter(Boolean); return l.length > 0 ? <span className={tiny ? 'pl-under tiny' : 'pl-under'}>{l.map((x, i) => <span key={i}>{x}</span>)}</span> : null }
const by = (e: Entry) => e.by && <>Added By {e.by}</>
/** The new amount, what it is for, and what it was before when that is on record. */
const Made = ({ e, under }: { e: Entry; under: ReactNode[] }) => (
  <div className="pl-made">
    <b>{e.amount}</b>
    <div>{e.name ? <Name>{e.name}</Name> : isAdjust(e.type) && '-'}{e.before && e.before !== e.amount && <span className="pl-was">Before {e.before}</span>}<Under parts={under} /></div>
  </div>
)

interface Col { label: string; cls: string; cell: (e: Entry) => ReactNode }
const DATE: Col = { label: 'Edit Effective Date', cls: 'date', cell: (e) => e.at }
const TYPE: Col = { label: 'Edit Type', cls: 'type off', cell: (e) => e.type }
const WHY: Col = { label: 'Reason for Price Change', cls: 'why off', cell: (e) => (e.reason ? <Long rows={2}>{e.reason}</Long> : '-') }
const WHO: Col = { label: 'Added By', cls: 'who off', cell: (e) => (e.by ? <Name>{e.by}</Name> : '-') }
const made = (withType: boolean): Col => ({ label: 'Edit Made', cls: 'made', cell: (e) => <Made e={e} under={[withType && e.type, e.reason, by(e)]} /> })
const COLS: Record<string, Col[]> = {
  table: [DATE, TYPE, made(true), WHY, WHO],
  type: [DATE, made(false), WHY, WHO],
  month: [DATE, TYPE, made(true), WHY, WHO],
  short: [
    { ...DATE, cls: 'date wide', cell: (e) => <>{e.at}{e.by && <span className="pl-was"><Name>{e.by}</Name></span>}</> },
    { label: 'Edit Made', cls: 'made', cell: (e) => <><Name>{e.name || e.type}</Name>{(e.name || e.reason) && <span className="pl-was">{[e.name && e.type, e.reason].filter(Boolean).join(', ')}</span>}<Under tiny parts={[e.at, by(e)]} /></> },
    { label: 'Amount', cls: 'num', cell: (e) => <b>{e.amount}</b> },
  ],
  diff: [
    { ...DATE, cls: 'date off' },
    { label: 'Edit Made', cls: 'made', cell: (e) => <><Name>{e.name || e.type}</Name><span className="pl-was">{[e.name && e.type, e.reason].filter(Boolean).join(', ')}</span><Under parts={[e.at, by(e)]} /></> },
    { label: 'Before', cls: 'num off', cell: (e) => e.before ?? '-' },
    { label: 'After', cls: 'num', cell: (e) => <><b>{e.amount}</b>{e.before && <Under parts={[<>Before {e.before}</>]} />}{difference(e) && <Under tiny parts={[difference(e)]} />}</> },
    { label: 'Difference', cls: 'num wide', cell: (e) => difference(e) ?? '-' },
    WHO,
  ],
}

/** All columns: nothing stands below something else. */
const plain = (label: string, cell: Col['cell'], cls = ''): Col => ({ label, cls, cell })
const FULL = {
  start: [plain('Edit Effective Date', (e) => e.at, 'date')], type: plain('Edit Type', (e) => e.type),
  item: plain('Edit Made', (e) => e.name || '-', 'w'), amount: plain('Amount', (e) => <b>{e.amount}</b>, 'num'),
  was: [plain('Before', (e) => e.before ?? '-', 'num'), plain('After', (e) => <b>{e.amount}</b>, 'num'), plain('Difference', (e) => difference(e) ?? '-', 'num')],
  end: [plain('Reason for Price Change', (e) => (e.reason ? <Long rows={2}>{e.reason}</Long> : '-'), 'w'), plain('Added By', (e) => e.by ?? '-')],
}
const fullOf = (look: string): Col[] => [...FULL.start, ...(look === 'type' ? [] : [FULL.type]), FULL.item, ...(look === 'diff' ? FULL.was : [FULL.amount]), ...FULL.end]

export function PriceLog({ c, look }: { c: ContractRecord; look: string }) {
  const every = useAllCols()
  const [open, setOpen] = useState(false)
  const all = entries(c)
  // Pages go through the changes in the order the table groups them.
  const paged = usePages(look === 'type' ? [...new Set(all.map((e) => e.type))].flatMap((k) => all.filter((e) => e.type === k)) : all, FIRST, look !== 'line')
  if (!all.length) return <p className="dm-sub">No price changes</p>
  const toggle = () => setOpen(!open)
  // By type every group shows its newest ones; else a type changed long ago would be out of sight.
  const kinds = look === 'type' ? [...new Set(all.map((e) => e.type))].map((k) => { const l = all.filter((e) => e.type === k); return { key: k, count: l.length, list: paged ? l.filter((e) => paged[0].includes(e)) : open ? l : firstFew(l, 3) } }).filter((k) => k.list.length) : null
  const few = firstFew(all, FIRST)
  const shown = kinds ? kinds.flatMap((k) => k.list) : paged ? paged[0] : open ? all : few
  const rest = all.length - (kinds ? kinds.reduce((n, k) => n + firstFew(all.filter((e) => e.type === k.key), 3).length, 0) : few.length)
  const more = paged ? paged[1] : <More rest={rest} open={open} toggle={toggle} />

  if (look === 'line') {
    return (
      <div className="pl">
        <ol className="pl-line">
          {shown.map((e, i) => (
            <li key={e.id}>
              {/* Changes of the same day stand under one date. */}
              <span className="d">{shown[i - 1]?.at === e.at ? <span className="sr">{e.at}</span> : e.at}</span>
              <div>
                <p><b>{e.type}</b> <span className="a">{e.before && e.before !== e.amount && <>{e.before} <span aria-hidden>→</span><span className="sr"> to </span> </>}<b>{e.amount}</b></span></p>
                {e.name && <p>{e.name}</p>}
                {(e.reason || e.by) && <p className="dm-sub">{e.reason && <span>{e.reason}</span>}{e.by && <span>Added By {e.by}</span>}</p>}
              </div>
            </li>
          ))}
        </ol>
        {more}
      </div>
    )
  }

  const cols = every ? fullOf(look) : COLS[look] ?? COLS.table
  const row = (e: Entry) => <tr key={e.id}>{cols.map((k) => <td key={k.label} className={k.cls}>{k.cell(e)}</td>)}</tr>
  const months = look === 'month' ? [...new Set(shown.map((e) => e.month))].map((k) => ({ key: k, count: all.filter((e) => e.month === k).length, list: shown.filter((e) => e.month === k) })) : null
  const groups = kinds ?? months
  return (
    <div className="pl">
      <AllCols on={every} name="Price Change History"><table className={`dm-table pl-table ${look}`}>
        <thead><tr>{cols.map((k) => <th key={k.label} scope="col" className={k.cls}>{k.label}</th>)}</tr></thead>
        {groups
          ? groups.map((g) => <tbody key={g.key}><tr className="pl-group"><th scope="rowgroup" colSpan={2}>{g.key}<span>{g.count} {g.count === 1 ? 'change' : 'changes'}</span></th><td className={every ? undefined : 'off'} colSpan={cols.length - 2} /></tr>{g.list.map(row)}</tbody>)
          : <tbody>{shown.map(row)}</tbody>}
      </table></AllCols>
      {more}
    </div>
  )
}
