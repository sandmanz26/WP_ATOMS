// One table look for every module (user, 24 Dec 2026: "untuk table itu apply ke semua ya, jadi tidak hanya table trip").
// The look is the one mixed on the Trips listing (../trips/tables/mix.ts, mix.css, store in tableStore.ts). `ListTable`,
// `DataTable` and `LookTable` (AntD's Table) put it on; no module styles its own. With "Default" nothing is added.
import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react'
import { Table, type TableProps } from 'antd'
import { PART_KEYS } from '../trips/tables/mix'
import { showTable, useTableMix } from '../trips/tables/tableStore'
import '../trips/tables/mix.css'

/** True inside a frame, and in the drawers and pages of ../detailmix, whose theme has its own "Tables inside". */
export const Framed = createContext(false)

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
  return <Framed.Provider value><div ref={box} className={Object.keys(data).length ? 'tm tm-all' : undefined} {...data}>{children}</div></Framed.Provider>
}

export const LookTable = <T extends object>(p: TableProps<T>) => <TableLook><Table<T> {...p} /></TableLook>

/** "Freeze": from Status or Last Updated On to the end, when they are among the last three columns. */
export function useFrozen<T>(columns: TableProps<T>['columns']): TableProps<T>['columns'] {
  const [mix] = useTableMix()
  const framed = useContext(Framed)
  if (!mix.freeze || framed || !columns) return columns
  const from = columns.findIndex((c, i) => i >= columns.length - 3 && typeof c.title === 'string' && /status|last updated/i.test(c.title))
  return from < 1 ? columns : columns.map((c, i) => (i >= from ? { ...c, fixed: 'right' as const } : c))
}
