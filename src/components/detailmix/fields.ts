// Which fields the details section shows (user, 23 Dec 2026: "ada value yang tidak penting kita bisa remove via
// switcher"). Content, so one choice per module. Only the mix reads it: the Default and Product designs keep every field.
import { styleParam, slug } from '@/url'
import { THEME, designStore } from './theme'

export const EMPTY = { label: 'Empty fields', options: { dash: 'As "-"', line: 'In one line below', off: 'Hide' } } as const
export const PLACE = { label: 'Hide in', options: { both: 'Drawer and page', drawer: 'Drawer only' } } as const
export interface FieldState { hidden: string[]; empty: keyof typeof EMPTY.options; place: keyof typeof PLACE.options }
export interface FieldsDef {
  /** Every label the section can show, drawer and page. */
  labels: readonly string[]
  use: () => FieldState
  get: () => FieldState
  set: (s: Partial<FieldState>) => void
  reset: () => void
  isSet: (s: FieldState) => boolean
}
const NONE: FieldState = { hidden: [], empty: 'dash', place: 'both' }

export function defineFields({ store: key, labels, url }: { store: string; labels: readonly string[]; url: RegExp }): FieldsDef {
  const bySlug = Object.fromEntries(labels.map((l) => [slug(l), l]))
  const clean = (raw: unknown): FieldState => {
    const s = (raw ?? {}) as Partial<FieldState>
    const hidden = Array.isArray(s.hidden) ? labels.filter((l) => s.hidden!.includes(l)) : []
    return {
      // At least one field stays.
      hidden: hidden.length < labels.length ? hidden : [],
      empty: s.empty && s.empty in EMPTY.options ? s.empty : NONE.empty, place: s.place && s.place in PLACE.options ? s.place : NONE.place,
    }
  }
  const own = designStore<FieldState>(key, clean)
  const isSet = (s: FieldState) => s.hidden.length > 0 || s.empty !== NONE.empty
  // `hide=both.line.contract-id.trip-type`: where, what empty fields do, then the hidden labels.
  styleParam({
    name: 'hide', on: url,
    get: () => { const s = own.get(); return THEME.get().on && isSet(s) ? [s.place, s.empty, ...s.hidden.map(slug)].join('.') : null },
    set: (v) => { const [place, empty, ...l] = v.split('.'); own.put(clean({ place, empty, hidden: l.map((x) => bySlug[x]) })) },
    missing: () => own.put(NONE),
  })
  return { labels, use: own.use, get: own.get, set: (s) => own.put(clean({ ...own.get(), ...s })), reset: () => own.put(NONE), isSet }
}
