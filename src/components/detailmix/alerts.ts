// Which alerts a module shows (user, 23 Dec 2026: "harusnya ada opsi disable alert"). Content, so one choice per module.
// Turning every alert off at once is theme: "Problems" Off (./parts). Only the mix reads either.
import { styleParam } from '@/url'
import type { Issue } from './blocks'
import type { StyleName } from './styles'
import { THEME, designStore } from './theme'

export interface AlertsDef {
  /** Kind to label. An issue's key is its kind, with a number when there can be several. */
  kinds: Record<string, string>
  /** The kinds that are off, by the user or, before that, by the design (`start`). */
  use: () => string[]
  get: () => string[]
  set: (off: string[]) => void
  /** The user switched something. */
  useAny: () => boolean
  /** Back to what the design starts with. */
  reset: () => void
  /** The alerts left to show. */
  keep: (list: Issue[], off: string[], problems: string) => Issue[]
}
/** `start`: what is off from the start in a style. */
export function defineAlerts({ store: key, kinds, url, start = {} }: { start?: Partial<Record<StyleName, string[]>>; store: string; kinds: Record<string, string>; url: RegExp }): AlertsDef {
  const clean = (raw: unknown) => (Array.isArray(raw) ? Object.keys(kinds).filter((k) => raw.includes(k)) : [])
  // Empty: nothing chosen, so the design decides. `none` is a choice too: every alert on.
  const own = designStore<string[]>(key, (raw) => (Array.isArray(raw) && raw.includes('none') ? ['none'] : clean(raw)))
  const first = (style: StyleName) => start[style] ?? []
  const put = (off: string[]) => own.put(off.join() === clean(first(THEME.get().style)).join() ? [] : off.length ? off : ['none'])
  styleParam({
    name: 'mute', on: url, get: () => (THEME.get().on && own.get().length ? own.get().join('.') : null),
    set: (v) => own.put(v === 'none' ? ['none'] : clean(v.split('.'))), missing: () => own.put([]),
  })
  return {
    kinds,
    use: () => { const l = own.use(); const { style } = THEME.use(); return l.length ? clean(l) : first(style) },
    get: () => (own.get().length ? clean(own.get()) : first(THEME.get().style)),
    set: (off) => put(clean(off)), useAny: () => own.use().length > 0, reset: () => own.put([]),
    keep: (list, off, problems) => (problems === 'none' ? [] : list.filter((i) => !off.includes(i.key.replace(/\d+$/, '')))),
  }
}
