// "Columns in tables", theme part `tcols` (user, 28 Dec 2026: "di table ini km rekap data nya menjadi 1 column dan bisa saja
// saya mau tetap show all tapi horizontal scroll … untuk setiap table yang ada"). A table that has no room may combine
// values in one cell; with "All columns" every value keeps its own column and the table scrolls sideways.
// Every table that combines or drops columns needs both: ask `useAllCols`, and draw the full table inside `AllCols`.
import type { ReactNode } from 'react'
import { THEME } from './theme'
import './allcols.css'

export function useAllCols() {
  const t = THEME.use()
  return t.on && t.mix.tcols === 'all'
}
/** The frame that scrolls. Cells with class `grow` or `w` hold written text and may wrap. Focusable, so the keyboard can scroll it. */
export function AllCols({ on = true, name, children }: { on?: boolean; name: string; children: ReactNode }) {
  return on ? <div className="dm-allcols" role="region" aria-label={`${name}, all columns`} tabIndex={0}>{children}</div> : <>{children}</>
}
