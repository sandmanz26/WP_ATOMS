// Looks of the tables inside drawers and details pages (user, 23 Dec 2026: "variasi table drawer ini juga theme, berlaku
// hanya jika ada table di drawer … tambahkan opsi same as main table"). They stay in the family of the kept table looks
// (Soft card, Sky, Inset); the removed ones are not options here. "Same as main table" can still show any part the user
// mixed for the main table, so the css knows them all. Styled in detailmix.css, "Tables in a drawer or page".

export interface TableSet { head: string; text: string; frame: string; lines: string; radius: string; density: string
  /** Cell text of the main table, see trips/tables/mix.ts. */
  tx?: string; l1?: string; w1?: string; l2?: string; s2?: string }
const set = (s: Partial<TableSet>): TableSet => ({ head: 'white', text: 'medium', frame: 'border', lines: 'rows', radius: '12', density: 'medium', ...s })

/** The table of every module but Trips before anything is mixed (UAT). */
export const UAT_TABLE = set({ head: 'uat', text: 'bold', frame: 'none', radius: '8' })
/** The Trips table before anything is mixed. */
export const ORIGINAL_TABLE = set({ head: 'plain', text: 'bold', radius: '8' })

const LOOKS: Record<string, TableSet> = {
  sky: set({ head: 'tint' }), soft: set({ head: 'grey', frame: 'shadow', radius: '16', density: 'roomy' }), inset: set({ head: 'inset' }),
  tone: set({ head: 'tone' }), bar: set({ head: 'tonebar', frame: 'none' }), grey: UAT_TABLE, box: set({}), key: set({ lines: 'key' }),
}
/** `radius`: the theme part `tabRad`. Attributes for the frame; none for "Lines", which is the tables as they were. */
export function tableAttrs(look: string, main: TableSet = UAT_TABLE, radius = 'style') {
  const s = look === 'main' ? main : LOOKS[look]
  return s && { 'data-th': s.head, 'data-tt': s.text, 'data-tf': s.frame, 'data-tl': s.lines, 'data-tr': radius === 'style' ? s.radius : radius.replace('r', ''), 'data-trown': radius === 'style' ? undefined : '', 'data-td': s.density, 'data-tx': s.tx, 'data-l1': s.l1, 'data-w1': s.w1, 'data-l2': s.l2, 'data-s2': s.s2 }
}
