// "Pages in tables", theme part `tabPage` (user, 30 Dec 2026: "tambahkan case jika ada pagination, tambahkan variant untuk di
// table, berlaku global"). Every table inside a drawer or page asks here which rows it shows. "Show more button" is how each
// table always was, so there the table keeps its own button. The pages are those of the listings, see ../listmix/Pager.
import { useState, type ReactNode } from 'react'
import { Pager } from '../listmix/Pager'
import { useCap } from './blocks'
import { TABLE_PAGE } from './parts'
import { THEME } from './theme'
import './rows.css'

const LOOK = { inside: 'inside', right: 'right', center: 'center', simple: 'simple', pick: 'pick', jump: 'jump', load: 'more' } as const satisfies Partial<Record<keyof typeof TABLE_PAGE.options, string>>

/** The rows on this page and the pages below the table; null while the table has its own button for the rest.
 *  `table` false: the same rows are drawn as something else, which this choice is not about. */
export function usePages<T>(list: T[], max: number | undefined, table = true): [rows: T[], pages: ReactNode] | null {
  const { on, mix } = THEME.use()
  const [page, setPage] = useState(1)
  const [size, setSize] = useState<number>()
  if (!on || !table || !max || mix.tabPage === 'more') return null
  if (mix.tabPage === 'all' || list.length <= max) return [list, null]
  const look = LOOK[mix.tabPage as keyof typeof LOOK]
  const n = size ?? max
  // The list can get shorter while a later page is open.
  const now = Math.min(page, Math.ceil(list.length / n))
  const rows = look === 'more' ? list.slice(0, now * n) : list.slice((now - 1) * n, now * n)
  return [rows, <Pager key="pages" look={look} page={now} pageSize={n} total={list.length} sizes={[...new Set([max, 10, 20, 50])].sort((a, b) => a - b)} viewing={(r) => r} short onPage={setPage} onPageSize={(v) => { setSize(v); setPage(1) }} />]
}
/** `useCap` for rows of a table. */
export function useRows<T>(list: T[], max: number, noun: string, table = true): [T[], ReactNode] {
  const cap = useCap(list, max, noun)
  return usePages(list, max, table) ?? cap
}
