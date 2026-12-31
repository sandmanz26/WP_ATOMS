// The Trips table as a set of parts the user mixes (22 Dec 2026: "beberapa variasi yang bisa di mix
// and match, misal style header table, radius"). A part that is not set keeps the look of the chosen
// columns, so an empty mix is the original table. Every part is one data attribute, styled in mix.css.
// Research behind the options: knowledge/design-system/TABLE_STYLE_RESEARCH.md.

import type { CSSProperties } from 'react'
import { ANT_COLORS, ANT_NAMES } from '@/antPalette'

export const LAYOUTS = {
  original: 'Original', clean: 'Clean', x1: 'X1 Avatars',
} as const
export type LayoutKey = keyof typeof LAYOUTS

/** The first names of the text colours, in links and browsers from before the full palette. */
const OLD_INKS: Record<string, string> = { ink: 'colorText', g9: 'gray-9', g8: 'gray-8', g7: 'gray-7', b8: 'blue-8', n8: 'geekblue-8' }
export const PARTS = {
  head: { label: 'Header', options: { white: 'white', grey: 'gray-2', tint: 'blue-1', brand: 'blue-7', navy: 'blue-10', line: 'Dark line', inset: 'Inset bar', open: 'On page' } },
  text: { label: 'Header text', options: { quiet: 'Quiet', medium: 'Medium', bold: 'Bold' } },
  sort: { label: 'Sort icon', options: { always: 'Always', hover: 'On hover' } },
  radius: { label: 'Radius', options: { 12: '12', 16: '16' } },
  frame: { label: 'Frame', options: { border: 'Border', shadow: 'Shadow', none: 'None' } },
  lines: { label: 'Rows', options: { rows: 'Lines', dotted: 'Dotted', grid: 'Grid', zebra: 'Zebra', none: 'No lines', cards: 'Cards' } },
  density: { label: 'Row height', options: { compact: 'Compact', medium: 'Medium', roomy: 'Roomy' } },
  hover: { label: 'Row hover', options: { grey: 'gray-3', blue: 'blue-1', bar: 'geekblue-1 with a bar' } },
  status: { label: 'Status', options: { tag: 'Tag', pill: 'Pill', dot: 'Dot', solid: 'Solid', text: 'Text' } },
  // Last, so older links with every part in order keep working.
  freeze: { label: 'Fixed columns', options: { two: 'Status and Last Updated On', one: 'Both in one column', first: 'First column', last: 'Last column', ends: 'First and last column' } },
  tx: { label: 'Text color', options: ANT_NAMES },
  l1: { label: 'Two lines, first color', options: ANT_NAMES },
  w1: { label: 'Two lines, first weight', options: { regular: 'Regular', medium: 'Medium', bold: 'Bold' } },
  l2: { label: 'Two lines, second color', options: ANT_NAMES },
  s2: { label: 'Two lines, second size', options: { 12: '12', 13: '13', 14: '14' } },
} as const
/** The colours and sizes of cell text; tables inside a drawer or page follow with "Same as main table". */
export const CELL_KEYS = ['tx', 'l1', 'w1', 'l2', 's2'] as const
export const INK_KEYS: string[] = ['tx', 'l1', 'l2']
/** The chosen text colours as css variables, for the element that carries the parts. */
export const inkVars = (m: { tx?: string; l1?: string; l2?: string }) => Object.fromEntries((['tx', 'l1', 'l2'] as const).flatMap((k) => (m[k] ? [[`--${k}`, ANT_COLORS[m[k]!]]] : []))) as CSSProperties
/** The other columns already freeze their own status column. */
export const CAN_FREEZE: LayoutKey[] = ['original', 'clean']
export type PartKey = keyof typeof PARTS
export type StatusStyleKey = keyof typeof PARTS.status.options
export type TableMix = { layout: LayoutKey } & Partial<Record<PartKey, string>>
export const PART_KEYS = Object.keys(PARTS) as PartKey[]
/** The rows of the panel: cell text stands after the header, not where the address needs it. */
export const PANEL_KEYS: PartKey[] = PART_KEYS.filter((k) => !(CELL_KEYS as readonly string[]).includes(k)).flatMap((k) => (k === 'sort' ? [k, ...CELL_KEYS] : [k]))

export const ORIGINAL: TableMix = { layout: 'original' }

/** The locked look of the listing tables (user, 28 Dec 2026; header gray-2 and the text colours 31 Dec 2026): what everyone starts from and what "Default" gives. */
export const LOCKED: TableMix = { layout: 'clean', head: 'grey', text: 'bold', radius: '16', frame: 'border', lines: 'rows', density: 'compact', hover: 'blue', status: 'pill', freeze: 'two', tx: 'gray-13', l1: 'gray-13', l2: 'gray-9' }
/** Radius and Frame have no "Original" choice: the user kept only these. */
export const NO_ORIGINAL: PartKey[] = ['radius', 'frame']

export const sameMix = (a: TableMix, b: TableMix) => a.layout === b.layout && PART_KEYS.every((k) => a[k] === b[k])

/** Drops anything a stored mix or an old link no longer knows; with columns that were removed it is the locked look. */
export function cleanMix(m: TableMix | null | undefined): TableMix {
  if (!m || !(m.layout in LAYOUTS)) return LOCKED
  const out: TableMix = { layout: m.layout }
  for (const k of PART_KEYS) {
    const v = INK_KEYS.includes(k) ? OLD_INKS[m[k]!] ?? m[k] : m[k]
    if (v !== undefined && v in PARTS[k].options) out[k] = v
  }
  return out
}

/** Shuffle stays within the family of the kept looks: it never brings back a removed one. */
const FAMILY: Partial<Record<PartKey, string[]>> = { head: ['grey', 'tint', 'inset', 'white'], text: ['medium', 'bold'], radius: ['12', '16'], frame: ['border', 'shadow'], lines: ['rows'], density: ['medium', 'roomy'], hover: ['grey', 'blue'], status: ['pill', 'dot'], tx: ['colorText'], l1: ['colorText', 'blue-8', 'geekblue-8'], w1: ['regular', 'medium'], l2: ['gray-8', 'gray-9'], s2: ['12', '13'] }
/** Frozen columns are how the table works, not its look: shuffle leaves them as they are. */
export function shuffleMix({ layout, freeze }: TableMix): TableMix {
  const out: TableMix = { layout, freeze }
  for (const k of PART_KEYS) { if (k === 'freeze') continue; const l = FAMILY[k] ?? Object.keys(PARTS[k].options); out[k] = l[Math.floor(Math.random() * l.length)] }
  return out
}

/** "Clean · Header Navy · Radius 8", to paste in a message. */
export const mixText = (m: TableMix) => [
  `Columns ${LAYOUTS[m.layout]}`,
  ...PART_KEYS.filter((k) => m[k] !== undefined).map((k) => `${PARTS[k].label} ${(PARTS[k].options as Record<string, string>)[m[k]!]}`),
].join(' · ')
