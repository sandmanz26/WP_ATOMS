// What stands in the row below the header, item by item, and the extra chips beside the status (user, 24 Dec 2026).
// Content, so one choice per module, for its drawer and page. What is left out goes to the details section.
import { styleParam } from '@/url'
import type { StyleName } from './styles'
import { THEME, designStore } from './theme'

export interface HeadData<K extends string> { n: number; /** One per item; empty is automatic. */ slots: (K | '')[]; chips: K[] }
export interface HeadDef<K extends string> {
  data: Record<K, string>; chipKeys: readonly K[]; max: number
  use: () => HeadData<K>; get: () => HeadData<K>; set: (s: Partial<HeadData<K>>) => void
  isSet: (s: HeadData<K>) => boolean; reset: () => void; text: () => string
  /** An item that is already in another place changes places with it. */
  put: (i: number, k: K | '') => void
  chip: (k: K) => void
}

/** `chips`: short enough to be a chip, or cut off with the full text on hover. `max`: the most items the row takes. `start`: how many a style begins with, three unless it says otherwise. */
export function defineHead<K extends string>({ store: key, url, data, chips: chipKeys = [], max, start = {} }: { start?: Partial<Record<StyleName, number>>; store: string; url: RegExp; data: Record<K, string>; chips?: readonly K[]; max: number }): HeadDef<K> {
  /** As stored: `n` null means nothing was chosen, so the design decides. */
  type Own = Omit<HeadData<K>, 'n'> & { n: number | null }
  const first = () => start[THEME.get().style] ?? 3
  const NONE: Own = { n: null, slots: Array.from({ length: max }, () => ''), chips: [] }
  const clean = (raw: unknown): Own => {
    const s = (raw ?? {}) as Partial<HeadData<K>>
    const chips = chipKeys.filter((k) => Array.isArray(s.chips) && s.chips.includes(k))
    const used = new Set<string>(chips)
    const slots = NONE.slots.map((_, i) => { const k = Array.isArray(s.slots) ? s.slots[i] : ''; if (!k || !(k in data) || used.has(k)) return ''; used.add(k); return k })
    return { n: Number.isInteger(s.n) && s.n! >= 0 && s.n! <= max ? s.n! : NONE.n, slots, chips }
  }
  const own = designStore<Own>(key, clean)
  const full = (s: Own): HeadData<K> => ({ ...s, n: s.n ?? first() })
  const get = () => full(own.get())
  const rowSet = (s: HeadData<K>) => s.n !== first() || s.slots.some(Boolean)
  const save = (raw: unknown) => { const s = clean(raw); own.put(s.n === first() ? { ...s, n: null } : s) }
  const set = (s: Partial<HeadData<K>>) => { save({ ...own.get(), ...s }); THEME.on() }

  // `under=2.type.auto.auto.auto` and `chips=type.group`.
  styleParam({
    name: 'under', on: url, get: () => { const s = get(); return THEME.get().on && rowSet(s) ? [s.n, ...s.slots.map((k) => k || 'auto')].join('.') : null },
    set: (v) => { const [n, ...slots] = v.split('.'); own.put(clean({ ...own.get(), n: Number(n), slots })) }, missing: () => own.put({ ...own.get(), n: NONE.n, slots: NONE.slots }),
  })
  if (chipKeys.length) styleParam({ name: 'chips', on: url, get: () => (THEME.get().on && own.get().chips.join('.')) || null, set: (v) => own.put(clean({ ...own.get(), chips: v.split('.') })), missing: () => own.put({ ...own.get(), chips: [] }) })

  return {
    data, chipKeys, max, use: () => { const s = own.use(); THEME.use(); return full(s) }, get, set,
    isSet: (s) => rowSet(s) || s.chips.length > 0,
    reset: () => own.put(NONE),
    text: () => { const s = get(); return `Below the header: ${s.n} items${s.n ? `, ${s.slots.slice(0, s.n).map((k) => (k ? data[k] : 'Automatic')).join(', ')}` : ''}${chipKeys.length ? ` · Extra chips ${s.chips.map((k) => data[k]).join(', ') || 'None'}` : ''}` },
    put: (i, k) => { const s = own.get(); const from = k ? s.slots.indexOf(k) : -1; set({ slots: s.slots.map((x, n) => (n === i ? k : n === from ? s.slots[i] : x)) }) },
    chip: (k) => { const s = own.get(); const on = s.chips.includes(k); set({ chips: on ? s.chips.filter((x) => x !== k) : [...s.chips, k], slots: s.slots.map((x) => (!on && x === k ? '' : x)) }) },
  }
}
