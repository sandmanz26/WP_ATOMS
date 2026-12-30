// What one module shows in the shared theme: its own parts, the content suggested for each style, and one store.
// Used by Trips, Incidents, Customer Contract and Assign Driver (23 Dec 2026).
//
// Theme (./theme) is one choice for every module. Content is a module's own. Until the user changes something, a module
// shows the content suggested for the style; after the first change its content is fixed and a new theme leaves it alone.
import { styleParam } from '@/url'
import type { AlertsDef } from './alerts'
import type { BentoDef } from './bentomap'
import type { FieldsDef } from './fields'
import type { SectionsDef } from './sections'
import { HEAD, type MixOf, type Parts } from './parts'
import type { StyleName } from './styles'
import { STYLE_NAMES } from './styles'
import { DEFAULTS, PAGE_PARTS, THEME, VERSION_COUNT, greyed, lookOf, designStore, styleOf, type PageSet, type ThemeKey, type ThemeMix } from './theme'

type Any = Record<string, string>
const LOOK_KEYS: string[] = ['layout', 'band', 'facts', 'problems', 'surface', 'titles', 'radius', 'density', 'gutter', 'tone', 'ink', 'inkat', 'paint', 'type', 'font']
type Themed = keyof ThemeMix | 'top'
/** The parts of P that are not theme. */
type Content<P extends Parts> = Omit<MixOf<P>, Themed>

/** Panel only: rows of Customize under one heading, in the order of the screen. Keys not named come last under "Other".
 *  A key can also name a block of the panel: '@top' (below the header), '@alerts', '@fields' (fields in the details section),
 *  '@rec' (look of Additional Information). Not named, each has a place of its own. "Header" and "Page layout" take the
 *  panel's own rows for them. */
export interface MixGroup { label: string; note?: string; keys: string[] }
/** A ready-made combination of the module's own parts; parts not named take the suggested value. */
export interface MixCombo { key: string; label: string; note: string; mix: Record<string, string> }

export interface MixDef<P extends Parts> {
  module: string
  parts: P
  /** Every part, in the order of the address. */
  keys: (keyof P & string)[]
  /** Theme parts this screen has, and its own parts. */
  theme: string[]; content: string[]
  /** Headlines about this module's data; the others are header models of the theme. */
  headlines: string[]
  presets: { name: StyleName; mix: MixOf<P> }[]
  /** The fields of the details section that can be hidden. */
  fields?: FieldsDef
  /** The alerts that can be turned off, and where the same fact stays visible. */
  alerts?: AlertsDef; alertNote?: string
  /** The sections that can be hidden, drawer and page. */
  sections?: SectionsDef
  /** A create or edit form: the panel adds the input fields and leaves out what only a record has. A dialog has no
   *  breadcrumb and nothing that stays while scrolling. */
  form?: 'page' | 'dialog'
  tidy: (m: MixOf<P>) => MixOf<P>
  /** What a pick really gives: `onSet`, then `tidy`. */
  pick: (next: MixOf<P>, was: MixOf<P>) => MixOf<P>
  /** Parts that change nothing with this mix; the panel leaves their row out. */
  idle: (m: MixOf<P>) => string[]
  /** The rows of the panel, when another order than the address reads better. */
  rows: string[]
  groups?: MixGroup[]; combos?: MixCombo[]
  /** One click sets every part of a combination; `comboNow` is the key of the one on screen. */
  combo: (key: string) => void; comboNow: () => string | undefined
  /** What is on screen when the user has changed nothing. */
  start: () => MixOf<P>
  use: () => { on: boolean; mix: MixOf<P>; custom: boolean }
  get: () => { on: boolean; mix: MixOf<P>; custom: boolean }
  /** Takes over every part that differs: theme parts for all modules, the others for this one. */
  set: (m: MixOf<P>) => void
  /** Back to the content suggested for the theme. */
  reset: () => void
  shuffle: () => void
  text: (m: MixOf<P>) => string
  /** The choices of `more`, in words. */
  moreText: () => string
}

/** Clears what the user changed in any module. */
const clears: (() => void)[] = []
/** A Default button: opens that default as it was left; pressed again, it goes back to how it was saved, in every module.
 *  The other designs keep what was changed in them. */
export const openDefault = (n = 0) => {
  const t = THEME.get()
  if (!t.on || t.slot !== DEFAULTS[n].slug) return THEME.open(n)
  THEME.reset(n)
  clears.forEach((f) => f())
}

const isHead = (v: string) => v !== 'title' && v in HEAD.options
const random = (parts: Parts, keys: string[]) => Object.fromEntries(keys.map((k) => { const l = Object.keys(parts[k].options); return [k, l[Math.floor(Math.random() * l.length)]] }))
const say = (parts: Parts, keys: string[], m: Any) => keys.filter((k) => m[k] in parts[k].options).map((k) => `${parts[k].label} ${parts[k].options[m[k]]}`).join(' · ')

export function defineMix<const P extends Parts>({ store: key, module, parts, theme = LOOK_KEYS as ThemeKey[], heads = {}, suggested, fit = (c) => c, tidy = (m) => m, url, param = 'style', since = [], before = () => ({}), migrate = (c) => c, removed = {}, onSet = (m) => m, idle = () => [], after = {}, fields, alerts, alertNote, sections, more, form, as = 'content', groups, combos }: {
  groups?: MixGroup[]; combos?: MixCombo[]
  form?: 'page' | 'dialog'
  /** Its name in the address, for a second mix on the same page; it has no older links to read. */
  as?: string
  /** Rewrites a choice from an older version, before anything else reads it. */
  migrate?: (c: Record<string, string>) => Record<string, string>
  /** Choices only this module has, with their own rows in the panel. */
  more?: { use: () => boolean; reset: () => void; /** For Copy. */ text?: () => string }
  store: string; module: string; parts: P
  /** The theme parts this screen uses; all of them unless it says otherwise. */
  theme?: readonly ThemeKey[]
  /** The module's own name for a header model. */
  heads?: Partial<Record<ThemeMix['head'], string>>
  suggested: Record<StyleName, NoInfer<Content<P>>>
  /** Adjusts what is suggested to the layout of the theme. What the user picks stays as picked. */
  fit?: (c: Record<string, string>, look: ThemeMix, style: StyleName) => Record<string, string>
  /** Fixes combinations that do not read well. The panel turns off the options it would undo. */
  tidy?: (m: MixOf<P>) => MixOf<P>
  url: RegExp
  /** Name in addresses from before theme and content were split, and the parts added since: those links keep working. */
  param?: string; since?: string[]
  /** What such a link or stored choice showed before the part existed, where that is not the suggested value. */
  before?: (c: Record<string, string>) => Record<string, string>
  /** Options taken away from a part. Stored choices and links that still name one get the suggested option there, and keep the rest. */
  removed?: Partial<Record<keyof NoInfer<P> & string, readonly string[]>>
  /** When one choice changes another. */
  onSet?: (next: MixOf<P>, was: MixOf<P>) => MixOf<P>
  idle?: (m: MixOf<P>) => (keyof NoInfer<P> & string)[]
  /** Panel only: this row stands right below that one. */
  after?: Partial<Record<keyof NoInfer<P> & string, keyof NoInfer<P> & string>>
  fields?: FieldsDef; alerts?: AlertsDef; alertNote?: string; sections?: SectionsDef
}): MixDef<P> {
  const keys = Object.keys(parts) as (keyof P & string)[]
  const looks = theme as readonly string[]
  const content = keys.filter((k) => !looks.includes(k))
  const rows: string[] = content.filter((k) => !after[k])
  content.filter((k) => after[k]).forEach((k) => rows.splice(rows.indexOf(after[k]!) + 1, 0, k))
  const headlines = 'headline' in parts ? Object.keys(parts.headline.options).filter((v) => !isHead(v) && !Object.values(heads).includes(v)) : []
  /** Parts that were added later take the suggested value, so older links and stored choices keep working; a value that does not exist makes the whole invalid. */
  const full = (raw: Any): Any | null => {
    const c = migrate(raw) as Any
    const gone = (k: keyof P & string) => !!removed[k]?.includes(c[k])
    const was = before(c)
    const all: Any = Object.fromEntries(content.map((k) => [k, c[k] === undefined && since.includes(k) && was[k] ? was[k] : gone(k) || (c[k] === undefined && since.includes(k)) ? (suggested[THEME.get().style] as unknown as Any)[k] : c[k]]))
    return content.every((k) => all[k] in parts[k].options) ? all : null
  }
  const own = designStore<Any | null>(key, (raw) => {
    return raw ? full(raw as Any) : null
  })
  const compose = (t: { style: StyleName; mix: ThemeMix }, c: Any | null): MixOf<P> => {
    const m: Any = { ...fit(suggested[t.style] as unknown as Any, t.mix, t.style), ...c, ...Object.fromEntries(looks.map((k) => [k, (t.mix as Any)[k]])) }
    if ('headline' in parts && t.mix.head !== 'title') m.headline = heads[t.mix.head] ?? t.mix.head
    return tidy(m as MixOf<P>)
  }
  const get = () => { const t = THEME.get(); const c = own.get(); return { on: t.on, mix: compose(t, c), custom: !!c } }
  const useFields = fields?.use ?? (() => null)
  const useAlerts = alerts?.useAny ?? (() => false)
  const contentNow = (): Any => ({ ...fit(suggested[THEME.get().style] as unknown as Any, THEME.get().mix, THEME.get().style), ...own.get() })
  const headOf = (v: string) => (Object.keys(heads) as ThemeMix['head'][]).find((h) => heads[h] === v) ?? (isHead(v) ? v as ThemeMix['head'] : 'title')
  const set = (next: MixOf<P>) => {
    const was = get().mix as Any
    const m = onSet(next, was as MixOf<P>) as Any
    const changed = keys.filter((k) => m[k] !== was[k])
    const look: Any = Object.fromEntries(changed.filter((k) => looks.includes(k)).map((k) => [k, m[k]]))
    const mine: Any = Object.fromEntries(changed.filter((k) => !looks.includes(k)).map((k) => [k, m[k]]))
    if ('headline' in mine) { look.head = headOf(mine.headline); if (look.head !== 'title') delete mine.headline }
    // First the content: it is filled up from what the theme suggests now.
    if (Object.keys(mine).length) own.put({ ...contentNow(), ...mine })
    if (Object.keys(look).length) THEME.set(look as Partial<ThemeMix>)
    THEME.on()
  }
  /** What is suggested now, with the parts of the combination over it; never a theme part. */
  const comboContent = (c: MixCombo): Any => { const t = THEME.get(); return { ...fit(suggested[t.style] as unknown as Any, t.mix, t.style), ...Object.fromEntries(Object.entries(c.mix).filter(([k, v]) => (content as string[]).includes(k) && v in parts[k].options)) } }
  const combo = (key: string) => { const c = combos?.find((x) => x.key === key); if (c) { own.put(comboContent(c)); THEME.on() } }
  const comboNow = () => {
    const t = THEME.get(); const now = get().mix as Any
    return combos?.find((c) => { const m = compose(t, comboContent(c)) as Any; return content.every((k) => m[k] === now[k]) })?.key
  }
  const presets = STYLE_NAMES.map((name) => ({ name, mix: compose({ style: name, mix: lookOf(name) }, null) }))

  styleParam({
    name: as, on: url, get: () => { const c = own.get(); return THEME.get().on && c ? content.map((k) => c[k]).join('.') : null },
    set: (v) => { const l = v.split('.'); own.put(full(Object.fromEntries(content.map((k, i) => [k, l[i]])))) },
    missing: () => own.put(null),
  })
  const old = keys.filter((k) => !['tone', 'ink', 'inkat', 'paint', 'type', 'font'].includes(k) && !since.includes(k))
  if (as === 'content') styleParam({
    name: param, on: url, get: () => null,
    set: (v) => {
      if (param !== 'style') { const style = styleOf(v); if (v === 'default') THEME.off(); else if (style) { THEME.pick(style); own.put(null) } }
      const l = v.split('.')
      if (l.length === old.length) set({ ...get().mix, ...Object.fromEntries(Object.entries(greyed(migrate(Object.fromEntries(old.map((k, i) => [k, l[i]]))) as Any)).filter(([k, o]) => o in parts[k].options)) })
    },
  })
  const useSections = sections?.useAny ?? (() => false)
  const useMore = more?.use ?? (() => false)
  const useOrder = sections?.order.use ?? (() => null)
  const reset = () => { own.put(null); fields?.reset(); alerts?.reset(); sections?.reset(); sections?.order.reset(); more?.reset() }
  clears.push(reset)
  return {
    module, form, parts, keys, theme: [...looks], content, headlines, presets, tidy, pick: (next, was) => tidy(onSet(next, was)), idle, rows, groups, combos, combo, comboNow, start: () => compose(THEME.get(), null), get, set, fields, alerts, alertNote, sections, reset,
    use: () => { const t = THEME.use(); const c = own.use(); const f = useFields(); const a = useAlerts(); const s = useSections(); const o = useOrder(); const x = useMore(); return { on: t.on, mix: compose(t, c), custom: !!c || x || a || s || !!o || !!(f && fields?.isSet(f)) } },
    shuffle: () => { own.put({ ...random(parts, content), ...(headlines.length && random({ headline: { label: '', options: Object.fromEntries(headlines.map((h) => [h, h])) } }, ['headline'])) }); THEME.on() },
    text: (m) => `${module}: ${say(parts, content, m as Any)}`, moreText: () => more?.text?.() ?? '',
  }
}
/** What a details page adds to its drawer: `Calm v1`, `Calm v2` … */
export interface LinkedPage<P extends Parts> {
  parts: P
  theme: string[]; content: string[]; count: number
  groups?: MixGroup[]
  /** What is on screen when the user has changed nothing. */
  start: () => MixOf<P>
  idle?: (m: MixOf<P>) => string[]
  tidy: (m: MixOf<P>) => MixOf<P>
  use: () => { on: boolean; mix: MixOf<P>; custom: boolean }
  set: (m: MixOf<P>) => void
  reset: () => void
  shuffle: () => void
  text: (m: MixOf<P>) => string
  /** The boxes set out by hand, when a bento is chosen. */
  bento?: BentoDef
  /** Alerts chosen for the page apart from the drawer. */
  alerts?: AlertsDef
  /** The page's own arrangement is on, so the theme's page layout is not used. */
  pinned: (m: MixOf<P>) => boolean
  /** Back to the page layout of the theme. */
  unpin: () => void
}
/** The details page of a drawer (23 Dec 2026: "drawer dan detail page tidak sync"). Theme and shared content are the
 *  drawer's, so a change on one shows on the other. Only the page's own content is stored here. */
/** Tabs that show one group at a time leave nothing to lay out. The ones that scroll are theme, `jump`. */
export const switches = (m: { tabs?: string }) => (m.tabs ?? 'none') !== 'none'

export function linkPage<D extends Parts, const P extends Parts>({ store: key, drawer, parts, base, shared, versions, tidy = (m) => m, url, address, pins = [], onSet = (m) => m, migrate = (c) => c, idle, bento, alerts, groups, laidOut = {}, starts = {} }: {
  groups?: MixGroup[]
  /** The page layout this module starts with in a design, by the design's word in the address; the theme's is for all modules. */
  laidOut?: Record<string, PageSet['layout']>
  /** The page's own content a design starts with, in v1; by the design's word in the address. */
  starts?: Record<string, Partial<NoInfer<Content<P>>>>
  bento?: BentoDef; alerts?: AlertsDef
  migrate?: (c: Record<string, string>) => Record<string, string>
  /** Rows that change nothing with the current choice. */
  idle?: (m: MixOf<P>) => string[]
  store: string; drawer: MixDef<D>; parts: P
  /** Used where the drawer's choice does not exist on the page (a schedule as text). */
  base: Partial<NoInfer<Content<P>>>
  shared: readonly (keyof P & keyof D & string)[]
  /** The page's own content in each version (the arrangement is theme); it may look at the drawer's mix. */
  versions: ((d: MixOf<D>) => Partial<NoInfer<Content<P>>>)[]
  tidy?: (m: MixOf<P>) => MixOf<P>
  url: RegExp
  /** The page's own parts in the order of the address, when the panel has another order. New ones go last. */
  address?: readonly (keyof P & string)[]
  /** Parts that take the place of the theme's page layout; their first option gives it back. */
  pins?: readonly (keyof P & string)[]
  /** When one choice takes the place of another. */
  onSet?: (next: MixOf<P>, was: MixOf<P>) => MixOf<P>
}): LinkedPage<P> {
  const keys = Object.keys(parts)
  const themed = keys.filter((k) => k === 'top' || drawer.theme.includes(k))
  const content = keys.filter((k) => !themed.includes(k))
  const ownKeys: readonly string[] = address ?? content.filter((k) => !(shared as readonly string[]).includes(k))
  const valid = (c: Any) => Object.fromEntries(Object.entries(migrate(c) as Any).filter(([k, v]) => ownKeys.includes(k) && v in parts[k].options))
  const own = designStore<Any>(key, (raw) => valid((raw ?? {}) as Any))
  const compose = (t: { version: number; page: PageSet; laid: boolean; slot: string }, d: MixOf<D>, c: Any): MixOf<P> => {
    const fromDrawer = [...themed, ...shared].filter((k) => k !== 'layout' && k !== 'top' && (d as Any)[k] in parts[k].options).map((k) => [k, (d as Any)[k]])
    return tidy({ ...base, ...versions[t.version](d), ...(!t.version && starts[t.slot]), ...Object.fromEntries(fromDrawer), ...t.page, ...(!t.version && !t.laid && (laidOut[t.slot] || bento?.chosen()) && { layout: laidOut[t.slot] ?? 'bento' }), ...c } as unknown as MixOf<P>)
  }
  styleParam({
    name: 'parts', on: url, get: () => (THEME.get().on && Object.keys(own.get()).length ? ownKeys.map((k) => own.get()[k] ?? '').join('.') : null),
    set: (v) => { const l = v.split('.'); own.put(valid(Object.fromEntries(ownKeys.map((k, i) => [k, l[i] ?? ''])))) },
    missing: () => own.put({}),
  })
  clears.push(() => { own.put({}); bento?.reset(); alerts?.reset() })
  // Any other arrangement puts the map aside.
  const arranges = (k: string, m: Any) => k === 'grid' || k === 'layout' || (k === 'tabs' && switches(m))
  const useAlerts = alerts?.useAny ?? (() => false)
  const useBento = bento?.use ?? (() => null)
  return {
    bento, alerts, groups, start: () => compose(THEME.get(), drawer.start(), {}), idle, parts, theme: themed, content, count: VERSION_COUNT, tidy,
    use: () => {
      const t = THEME.use(); const d = drawer.use(); const c = own.use(); const b = useBento(); const heard = useAlerts()
      return { on: t.on, mix: compose(t, d.mix, c), custom: d.custom || heard || (!!b?.on && !bento?.starts()) || Object.keys(c).length > 0 }
    },
    set: (next) => {
      const d = drawer.get().mix
      const was = compose(THEME.get(), d, own.get()) as Any
      const m = onSet(next, was as unknown as MixOf<P>) as Any
      const changed = keys.filter((k) => m[k] !== was[k])
      const pick = (f: (k: string) => boolean) => Object.fromEntries(changed.filter(f).map((k) => [k, m[k]]))
      const page = pick((k) => k in PAGE_PARTS); const mine = pick((k) => ownKeys.includes(k)); const rest = pick((k) => !(k in PAGE_PARTS) && !ownKeys.includes(k))
      if (changed.some((k) => arranges(k, m))) bento?.off()
      if (Object.keys(page).length) THEME.setPage(page as Partial<PageSet>)
      if (Object.keys(mine).length) own.put({ ...own.get(), ...mine })
      if (Object.keys(rest).length) drawer.set({ ...d, ...rest })
      THEME.on()
    },
    pinned: (m) => pins.some((k) => (m as Any)[k] !== Object.keys(parts[k].options)[0]),
    unpin: () => { const c = own.get(); if (pins.some((k) => k in c)) own.put(Object.fromEntries(Object.entries(c).filter(([k]) => !pins.includes(k)))) },
    reset: () => { drawer.reset(); own.put({}); bento?.reset(); alerts?.reset() },
    shuffle: () => { bento?.off(); drawer.shuffle(); own.put(random(parts, [...ownKeys])) },
    text: (m) => `${drawer.module} details page: ${say(parts, content, m as Any)}`,
  }
}

