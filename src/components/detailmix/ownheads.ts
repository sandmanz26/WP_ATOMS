// The title row of one section, apart from the theme (user, 29 Dec 2026: "section ini harus bisa di override per section di
// specific module karena tidak semuanya selalu sama"). Content of a module, kept per design, apart for drawer and page: their
// sections differ. A part that is not named here follows the theme.
import { createContext, useSyncExternalStore } from 'react'
import { styleParam } from '@/url'
import { THEME, THEME_PARTS, designStore, type ThemeMix } from './theme'

/** The theme parts a section can have of its own, in the order of the address; new ones go last. */
export const HEAD_PARTS = ['secAt', 'secAs', 'secIcon', 'secInfo', 'secHead'] as const
export type HeadPart = (typeof HEAD_PARTS)[number]
export type OwnHead = Partial<Pick<ThemeMix, HeadPart>>
type Own = Record<string, OwnHead>
type Where = 'drawer' | 'page'
/** A section on screen, and what stands in its title row. */
export interface HeadSeen { key: string; title: string; acts: boolean; info: boolean }
export interface HeadsDef {
  use: () => Own
  get: () => Own
  /** Undefined: as the theme. */
  set: (key: string, part: HeadPart, v?: string) => void
  /** One section back to the theme, or all of them. */
  clear: (key?: string) => void
  seen: () => HeadSeen[]
  /** Called by every section on screen; gives back how to leave. */
  see: (el: HTMLElement, s: HeadSeen) => () => void
}
/** Set by `Shell` for the sections in it. */
export const Heads = createContext<HeadsDef | undefined>(undefined)

const clean = (raw: unknown): Own => Object.fromEntries(Object.entries((raw ?? {}) as Own).flatMap(([k, o]) => {
  const l = Object.entries(o ?? {}).filter(([p, v]) => (HEAD_PARTS as readonly string[]).includes(p) && v in THEME_PARTS[p as HeadPart].options)
  return l.length ? [[k, Object.fromEntries(l)]] : []
}))

function defineOne(key: string, url: RegExp, name: string): HeadsDef {
  const own = designStore<Own>(key, clean)
  const on = new Map<HTMLElement, HeadSeen>()
  let now: HeadSeen[] = []
  const listeners = new Set<() => void>()
  const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
  const tell = () => {
    const l = [...on].sort(([a], [b]) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1)).map(([, s]) => s)
    const next = l.filter((s, i) => l.findIndex((x) => x.key === s.key) === i)
    if (JSON.stringify(next) === JSON.stringify(now)) return
    now = next
    listeners.forEach((f) => f())
  }
  // `heads=route.now.small.none..~schedule...line`
  styleParam({
    name, on: url,
    get: () => { const l = Object.entries(own.get()); return THEME.get().on && l.length ? l.map(([k, o]) => [k, ...HEAD_PARTS.map((p) => o[p] ?? '')].join('.')).join('~') : null },
    set: (v) => own.put(clean(Object.fromEntries(v.split('~').map((x) => { const [k, ...l] = x.split('.'); return [k, Object.fromEntries(HEAD_PARTS.map((p, i) => [p, l[i] ?? '']))] })))),
    missing: () => own.put({}),
  })
  return {
    use: own.use, get: own.get, seen: () => useSyncExternalStore(subscribe, () => now),
    set: (k, part, v) => { const all = own.get(); own.put(clean({ ...all, [k]: { ...all[k], [part]: v ?? '' } })); THEME.on() },
    clear: (k) => own.put(k ? Object.fromEntries(Object.entries(own.get()).filter(([x]) => x !== k)) : {}),
    see: (el, s) => { on.set(el, s); tell(); return () => { on.delete(el); tell() } },
  }
}
export const defineHeads = (key: string, url: RegExp): Record<Where, HeadsDef> => ({ drawer: defineOne(key, url, 'heads'), page: defineOne(`${key}.page`, url, 'pageheads') })
/** For Copy: "Route Details Section button as Small". */
export const headsText = (own: Own, titles: Record<string, string>) => Object.entries(own).map(([k, o]) => `${titles[k] ?? k} ${HEAD_PARTS.filter((p) => o[p]).map((p) => `${THEME_PARTS[p].label} ${(THEME_PARTS[p].options as Record<string, string>)[o[p]!]}`).join(', ')}`).join(' \u00b7 ')
