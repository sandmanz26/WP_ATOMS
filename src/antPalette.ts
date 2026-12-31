// Every colour Ant Design has a name for, read from its own tokens, for the colour lists of the panels
// (user, 31 Dec 2026: "mending bisa ada dropdown color yang diambil dari ant saja"). Pink is left out: Ant Design
// replaced it by magenta and gives both the same values.
import { theme } from 'antd'

const token = theme.getDesignToken() as unknown as Record<string, string>
const steps = (hue: string) => Array.from({ length: 10 }, (_, i) => `${hue}-${i + 1}`)
/** Ant Design's neutral palette; it has no tokens for the gray steps. */
const GRAY = ['#ffffff', '#fafafa', '#f5f5f5', '#f0f0f0', '#d9d9d9', '#bfbfbf', '#8c8c8c', '#595959', '#434343', '#262626', '#1f1f1f', '#141414', '#000000']
const TEXT = ['colorText', 'colorTextSecondary', 'colorTextTertiary', 'colorTextQuaternary']
const HUES = ['blue', 'geekblue', 'purple', 'magenta', 'red', 'volcano', 'orange', 'gold', 'yellow', 'lime', 'green', 'cyan']

export const ANT_GROUPS: { label: string; names: string[] }[] = [
  { label: 'text', names: TEXT },
  { label: 'gray', names: GRAY.map((_, i) => `gray-${i + 1}`) },
  ...HUES.map((h) => ({ label: h, names: steps(h) })),
]
const GRAYS = Object.fromEntries(GRAY.map((v, i) => [`gray-${i + 1}`, v]))
/** The light steps, for a fill behind text: black and gray-8 text stay readable on them. */
export const ANT_LIGHT = ANT_GROUPS.filter((g) => g.label !== 'text').map((g) => ({ ...g, names: g.names.slice(0, g.label === 'gray' ? 5 : 3) }))
/** Name to value. */
export const ANT_COLORS: Record<string, string> = Object.fromEntries(ANT_GROUPS.flatMap((g) => g.names).map((n) => [n, GRAYS[n] ?? token[n]]))
/** Name to name, as the options of a part. */
export const ANT_NAMES: Record<string, string> = Object.fromEntries(Object.keys(ANT_COLORS).map((n) => [n, n]))

export const ANT_LIGHT_NAMES: Record<string, string> = Object.fromEntries(ANT_LIGHT.flatMap((g) => g.names).map((n) => [n, n]))
/** The palette beside it, for a second colour. */
const NEXT: Record<string, string> = { blue: 'cyan', geekblue: 'purple', purple: 'magenta', magenta: 'purple', red: 'volcano', volcano: 'orange', orange: 'gold', gold: 'orange', yellow: 'gold', lime: 'green', green: 'cyan', cyan: 'blue' }
/** What a design draws with one light colour: the colour, the next step, the second colour (two steps), lines, marks, text. */
export function shadesOf(name: string) {
  const [hue, n] = [name.slice(0, name.lastIndexOf('-')), Number(name.slice(name.lastIndexOf('-') + 1))]
  const c = (h: string, i: number) => ANT_COLORS[`${h}-${i}`]
  return hue === 'gray'
    ? { '--t1': c(hue, n), '--t2': c(hue, n + 1), '--t3': c(hue, 2), '--t4': c(hue, 4), '--tl': c(hue, Math.max(n + 2, 5)), '--tm': c(hue, 8), '--tk': c(hue, 9) }
    : { '--t1': c(hue, n), '--t2': c(hue, n + 1), '--t3': c(NEXT[hue], 1), '--t4': c(NEXT[hue], 2), '--tl': c(hue, n + 2), '--tm': c(hue, 7), '--tk': c(hue, 9) }
}

/** Contrast of a named colour as text on white. */
export function onWhite(name: string) {
  const v = ANT_COLORS[name]
  const n = v[0] === '#' ? [1, 3, 5].map((i) => parseInt(v.slice(i, i + 2), 16)) : v.match(/[\d.]+/g)!.map(Number)
  const a = v[0] === '#' ? 1 : n[3] ?? 1
  const [r, g, b] = n.slice(0, 3).map((c) => { const s = (c * a + 255 * (1 - a)) / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4 })
  return 1.05 / (0.2126 * r + 0.7152 * g + 0.0722 * b + 0.05)
}
