// One table look for every module (user, 24 Dec 2026: "untuk table itu apply ke semua ya, jadi tidak hanya table trip").
// The look is the one mixed on the Trips listing (../trips/tables/mix.ts, mix.css, store in tableStore.ts). `ListTable`,
// `DataTable` and `LookTable` (AntD's Table) put it on; no module styles its own. With "Default" nothing is added.
import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react'
import { Table, type TableProps } from 'antd'
import { PART_KEYS, inkVars } from '../trips/tables/mix'
import { showTable, useTableMix } from '../trips/tables/tableStore'
import { THEME } from '../detailmix/theme'
import '../trips/tables/mix.css'

/** True inside a frame ('own': the Trips listing, which sets its columns itself), and in the drawers and pages of ../detailmix, whose theme has its own "Tables inside". */
export const Framed = createContext<boolean | 'own'>(false)

/** Columns are the Trips listing's own; status chips stay the current component everywhere. */
const PARTS_ALL = PART_KEYS.filter((k) => k !== 'status')

export function TableLook({ children }: { children: ReactNode }) {
  const framed = useContext(Framed)
  const [mix] = useTableMix()
  const box = useRef<HTMLDivElement>(null)
  // The panel shows on pages with a table; one inside a drawer or modal has the look, not the panel.
  useEffect(() => (box.current && !box.current.closest('.ant-drawer, .ant-modal') ? showTable() : undefined), [framed])
  if (framed) return <>{children}</>
  const data = Object.fromEntries(PARTS_ALL.filter((k) => mix[k] !== undefined).map((k) => [`data-${k}`, mix[k]]))
  return <Framed.Provider value><div ref={box} className={Object.keys(data).length ? 'tm tm-all' : 'tm'} {...data} style={inkVars(mix)}>{children}</div></Framed.Provider>
}

export function LookTable<T>(p: TableProps<T>) {
  const columns = usePinned(p.columns, !!p.scroll?.x)
  return <TableLook><Table<T> {...p} columns={columns} /></TableLook>
}

/** "Fixed columns": the first, the last or both stay while the table scrolls sideways (user, 30 Dec 2026: "fix first column,
 *  fix last column, fix first and last"). It replaces what the module fixed itself. A photo or the row's actions in front
 *  count with the first column; actions that float over the row have no column of their own. */
export function pinEnds<C extends { title?: unknown; key?: unknown; className?: string }>(columns: C[], how?: string): C[] {
  if (how !== 'first' && how !== 'last' && how !== 'ends') return columns
  const floats = (c?: C) => !!c?.className?.includes('is-float')
  const lead = Math.max(columns.findIndex((c) => c.key !== 'actions' && !!c.title), 0)
  const end = columns.length - (floats(columns[columns.length - 1]) ? 2 : 1)
  return columns.map((c, i) => ({ ...c, fixed: how !== 'last' && i <= lead ? 'left' as const : (how !== 'first' && i >= end) || floats(c) ? 'right' as const : undefined }))
}
/** `pinEnds` as chosen: for a listing on the table panel, inside a drawer or details page in the theme. */
export function usePinned<T>(columns: TableProps<T>['columns'], scrolls = true): TableProps<T>['columns'] {
  const [mix] = useTableMix()
  const framed = useContext(Framed)
  const theme = THEME.use()
  if (!columns || !scrolls || framed === 'own') return columns
  return pinEnds(columns, framed ? (theme.on ? theme.mix.tabFix : undefined) : mix.freeze)
}

/** "Fixed columns", Status and Last Updated On: from Status or Last Updated On to the end, when they are among the last three columns. */
export function useFrozen<T>(columns: TableProps<T>['columns']): TableProps<T>['columns'] {
  const [mix] = useTableMix()
  const framed = useContext(Framed)
  if ((mix.freeze !== 'two' && mix.freeze !== 'one') || framed || !columns) return columns
  const from = columns.findIndex((c, i) => i >= columns.length - 3 && typeof c.title === 'string' && /status|last updated/i.test(c.title))
  return from < 1 ? columns : columns.map((c, i) => (i >= from ? { ...c, fixed: 'right' as const } : c))
}
