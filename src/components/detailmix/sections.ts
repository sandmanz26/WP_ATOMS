// Which sections a drawer and its details page show (user, 24 Dec 2026: "bagaimana kalau saya tidak mau ada trip dan
// route, cuman butuh additional information"). Content, so set per module, apart for drawer and page. Only the mix reads it.
import { useSyncExternalStore } from 'react'
import { styleParam } from '@/url'
import { defineHeads, type HeadsDef } from './ownheads'
import type { StyleName } from './styles'
import { THEME, designStore } from './theme'

export type Where = 'drawer' | 'page'
export interface SectionKind {
  label: string
  /** Only there; without it the section is on both, and each hides it on its own. */
  only?: Where
  /** Off until the user turns it on. */
  extra?: boolean
}
export interface Seen { key: string; title: string; on: boolean }
/** The order of the drawer's sections (user, 24 Dec 2026: "bisa mengatur urutan section di drawer"). The part "Order" is
 *  where it starts; moving one section makes an order of the user's own. */
export interface OrderDef {
  /** Every section key in the user's order, null as long as nothing was moved. */
  use: () => string[] | null
  sort: <T extends { key: string }>(list: T[], own: string[] | null) => T[]
  /** What the drawer has on screen now; `on` false for an empty or hidden section. */
  seen: () => Seen[]
  see: (list: Seen[]) => void
  /** The order on screen, in words. */
  names: () => string[]
  /** Puts a section in the place of another one. */
  move: (key: string, to: string) => void
  reset: () => void
}
function defineOrder(key: string, url: RegExp): OrderDef {
  const own = designStore<string[] | null>(key, (raw) => (Array.isArray(raw) && raw.length && raw.every((k) => typeof k === 'string') ? raw as string[] : null))
  let now: Seen[] = []
  const listeners = new Set<() => void>()
  const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
  styleParam({ name: 'order', on: url, get: () => (THEME.get().on && own.get()?.join('.')) || null, set: (v) => own.put(v ? v.split('.') : null), missing: () => own.put(null) })
  return {
    use: own.use, reset: () => own.put(null),
    sort: (list, l) => {
      if (!l) return list
      const out = l.flatMap((k) => list.find((s) => s.key === k) ?? [])
      // One this order does not know yet stays behind the section it normally follows.
      list.forEach((s, i) => { if (!out.includes(s)) out.splice(i ? out.indexOf(list[i - 1]) + 1 : 0, 0, s) })
      return out
    },
    seen: () => useSyncExternalStore(subscribe, () => now),
    names: () => now.filter((s) => s.on).map((s) => s.title),
    see: (l) => { now = l; listeners.forEach((f) => f()) },
    move: (k, to) => {
      const all = now.map((s) => s.key)
      const [from, at] = [all.indexOf(k), all.indexOf(to)]
      if (from < 0 || at < 0 || from === at) return
      all.splice(from, 1); all.splice(at, 0, k)
      own.put(all)
    },
  }
}
export interface SectionsDef {
  order: OrderDef
  /** Title rows apart from the theme. */
  heads: Record<Where, HeadsDef>
  kinds: Record<string, SectionKind>
  /** The keys that are switched, by the user or, before that, by the design (`start`). */
  use: (where: Where) => string[]
  get: (where: Where) => string[]
  /** Drawer and page together: the user switched something, or gave a section its own title row. */
  useAny: () => boolean
  shown: (switched: string[], key: string) => boolean
  /** The section that cannot be turned off now, because nothing else is left. */
  last: (switched: string[], where: Where) => string | undefined
  toggle: (key: string, where: Where) => void
  showAll: (where: Where) => void
  /** Drawer and page back to what the design starts with. */
  reset: () => void
}

/** `rest`: what drawer and page show when every other section is off. `start`: what a style's drawer switches from the start. */
export function defineSections({ store: key, kinds, rest, url, start = {} }: { start?: Partial<Record<StyleName, string[]>>; store: string; kinds: Record<string, SectionKind>; rest: Record<Where, string>; url: RegExp }): SectionsDef {
  const shown = (l: string[], k: string) => !!kinds[k].extra === l.includes(k)
  const on = (l: string[], where: Where) => Object.keys(kinds).filter((k) => (kinds[k].only ?? where) === where && shown(l, k))
  const flip = (l: string[], k: string) => (l.includes(k) ? l.filter((x) => x !== k) : [...l, k])
  const clean = (where: Where) => (raw: unknown) => {
    const l = Array.isArray(raw) ? Object.keys(kinds).filter((k) => raw.includes(k) && (kinds[k].only ?? where) === where) : []
    return on(l, where).length ? l : flip(l, rest[where])
  }
  // Each place its own choice (user, 24 Dec 2026: "kenapa kok tidak ada route disitu"): hidden in the drawer it was gone
  // from the page and its bento too. What was stored before counts for the drawer.
  // Null: nothing chosen, so the design decides. An empty list is a choice too: everything on.
  const saved = (where: Where) => (raw: unknown) => (Array.isArray(raw) && (raw.length || where === 'drawer') ? clean(where)(raw) : null)
  const own = { drawer: designStore<string[] | null>(key, saved('drawer')), page: designStore<string[] | null>(`${key}.page`, saved('page')) }
  const first = (where: Where, style: StyleName) => (where === 'drawer' && start[style]) || []
  const put = (where: Where, l: string[]) => own[where].put(l.join() === clean(where)(first(where, THEME.get().style)).join() ? null : l)
  // `sections=no-schedule.no-route.record`: hidden ones start with "no-", the others were off at first. `all`: nothing switched.
  for (const where of ['drawer', 'page'] as const) {
    styleParam({
      name: where === 'page' ? 'pagesections' : 'sections', on: url,
      get: () => { const l = own[where].get(); return THEME.get().on && l ? l.map((k) => (kinds[k].extra ? k : `no-${k}`)).join('.') || 'all' : null },
      set: (v) => own[where].put(clean(where)(v.split('.').map((x) => x.replace(/^no-/, '')))), missing: () => own[where].put(null),
    })
  }
  const heads = defineHeads(key.replace(/sections$/, 'heads'), url)
  return {
    heads, order: defineOrder(key.replace(/sections$/, 'order'), url),
    kinds, shown, use: (w) => { const l = own[w].use(); const { style } = THEME.use(); return l ?? first(w, style) }, get: (w) => own[w].get() ?? first(w, THEME.get().style), useAny: () => { const [d, p] = [own.drawer.use(), own.page.use()]; const [h, g] = [heads.drawer.use(), heads.page.use()]; return !!(d || p) || Object.keys({ ...h, ...g }).length > 0 },
    toggle: (k, w) => put(w, clean(w)(flip(own[w].get() ?? first(w, THEME.get().style), k))), showAll: (w) => put(w, []), reset: () => { own.drawer.put(null); own.page.put(null); heads.drawer.clear(); heads.page.clear() },
    last: (l, w) => { const s = on(l, w); return s.length === 1 ? s[0] : undefined },
  }
}
