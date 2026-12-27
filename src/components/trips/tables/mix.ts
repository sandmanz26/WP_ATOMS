// The Trips table as a set of parts the user mixes (22 Dec 2026: "beberapa variasi yang bisa di mix
// and match, misal style header table, radius"). A part that is not set keeps the look of the chosen
// columns, so an empty mix is the original table. Every part is one data attribute, styled in mix.css.
// Research behind the options: knowledge/design-system/TABLE_STYLE_RESEARCH.md.

export const LAYOUTS = {
  original: 'Original', clean: 'Clean', x1: 'X1 Avatars', o2: 'O2 Console', o8: 'O8 Paired', p1: 'P1 Next run', p5: 'P5 Status first', p10: 'P10 Now / Next',
} as const
export type LayoutKey = keyof typeof LAYOUTS

export const PARTS = {
  head: { label: 'Header', options: { white: 'White', grey: 'Grey', tint: 'Blue tint', brand: 'Blue', navy: 'Navy', line: 'Dark line', inset: 'Inset bar', open: 'On page' } },
  text: { label: 'Header text', options: { quiet: 'Quiet', medium: 'Medium', bold: 'Bold' } },
  sort: { label: 'Sort icon', options: { always: 'Always', hover: 'On hover' } },
  radius: { label: 'Radius', options: { 0: '0', 4: '4', 8: '8', 12: '12', 16: '16' } },
  frame: { label: 'Frame', options: { border: 'Border', shadow: 'Shadow', plate: 'Grey plate', none: 'None' } },
  lines: { label: 'Rows', options: { rows: 'Lines', dotted: 'Dotted', grid: 'Grid', zebra: 'Zebra', none: 'No lines', cards: 'Cards' } },
  density: { label: 'Row height', options: { compact: 'Compact', medium: 'Medium', roomy: 'Roomy' } },
  hover: { label: 'Row hover', options: { grey: 'Grey', blue: 'Blue', bar: 'Blue bar' } },
  status: { label: 'Status', options: { tag: 'Tag', pill: 'Pill', dot: 'Dot', solid: 'Solid', text: 'Text' } },
  // Last, so older links with every part in order keep working.
  freeze: { label: 'Freeze', options: { two: 'Status and Last Updated On', one: 'Both in one column' } },
} as const
/** The other columns already freeze their own status column. */
export const CAN_FREEZE: LayoutKey[] = ['original', 'clean']
export type PartKey = keyof typeof PARTS
export type StatusStyleKey = keyof typeof PARTS.status.options
export type TableMix = { layout: LayoutKey } & Partial<Record<PartKey, string>>
export const PART_KEYS = Object.keys(PARTS) as PartKey[]

export const ORIGINAL: TableMix = { layout: 'original' }

/** The looks the user kept (22 Dec 2026); the others were removed, see the design-revamp skill, "Removed". */
export const PRESETS: { name: string; mix: TableMix }[] = [
  { name: 'Soft card', mix: { layout: 'clean', head: 'grey', text: 'medium', radius: '16', frame: 'shadow', lines: 'rows', density: 'roomy', hover: 'grey', status: 'pill' } },
  { name: 'Sky', mix: { layout: 'clean', head: 'tint', text: 'medium', radius: '12', frame: 'border', lines: 'rows', density: 'medium', hover: 'blue', status: 'pill' } },
  { name: 'Sky, frozen', mix: { layout: 'clean', head: 'tint', text: 'medium', radius: '12', frame: 'border', lines: 'rows', density: 'medium', hover: 'blue', status: 'pill', freeze: 'two' } },
  { name: 'Inset', mix: { layout: 'clean', head: 'inset', text: 'medium', sort: 'hover', radius: '12', frame: 'border', lines: 'rows', density: 'medium', hover: 'grey', status: 'dot' } },
]

/** Where mixing starts when nothing was picked before (user, 23 Dec 2026). "Default" still gives the original table. */
export const START: TableMix = PRESETS.find((p) => p.name === 'Sky')!.mix

export const sameMix = (a: TableMix, b: TableMix) => a.layout === b.layout && PART_KEYS.every((k) => a[k] === b[k])

/** Drops anything a stored mix no longer knows, so a removed option falls back to the original look. */
export function cleanMix(m: TableMix | null | undefined): TableMix {
  const out: TableMix = { layout: m && m.layout in LAYOUTS ? m.layout : 'original' }
  if (m) for (const k of PART_KEYS) if (m[k] !== undefined && m[k]! in PARTS[k].options) out[k] = m[k]
  return out
}

/** Shuffle stays within the family of the kept looks: it never brings back a removed one. */
const FAMILY: Partial<Record<PartKey, string[]>> = { head: ['grey', 'tint', 'inset', 'white'], text: ['medium', 'bold'], radius: ['8', '12', '16'], frame: ['border', 'shadow'], lines: ['rows'], density: ['medium', 'roomy'], hover: ['grey', 'blue'], status: ['pill', 'dot'] }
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
