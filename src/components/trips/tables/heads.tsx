// Table headers are always one line (user, 22 Dec 2026: "user tidak mau adanya 2 line di table header").
// A column that holds two or three data names them side by side: "Driver · Vehicle".

import { isValidElement } from 'react'
import type { ColumnsType } from 'antd/es/table'

export const H = ({ a, b, c }: { a: string; b?: string; c?: string }) => <span className="tt-h">{[a, b, c].filter(Boolean).join(' · ')}</span>

function label(title: unknown): string {
  if (typeof title === 'string') return title
  if (!isValidElement(title)) return ''
  const { a, b, c, items } = title.props as { a?: string; b?: string; c?: string; items?: [unknown, string][] }
  return (items ? items.map((x) => x[1]) : [a, b, c].filter(Boolean)).join(' · ')
}

/** Widens columns whose label needs more room than their content, so no header wraps or is cut. */
export function fitHeads<T>(columns: ColumnsType<T>, charPx = 7.2): ColumnsType<T> {
  return columns.map((c) => (typeof c.width === 'number'
    ? { ...c, width: Math.max(c.width, Math.ceil(label(c.title).length * charPx) + 34 + (c.sorter ? 22 : 0)) }
    : c))
}
export const totalWidth = <T,>(columns: ColumnsType<T>) => columns.reduce((n, c) => n + Number(c.width ?? 0), 0)
