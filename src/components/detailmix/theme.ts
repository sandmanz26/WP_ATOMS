// The theme: how every drawer, details page and dialog looks. One choice for all modules (user, 23 Dec 2026: "begitu
// theme di apply maka akan ter apply ke semua, kalau customize itu ya specific per module"). What a module shows is
// not theme; it lives in that module's own mix (./engine).
import { useSyncExternalStore } from 'react'
import { readStore, slug, styleChanged, styleParam, writeStore } from '@/url'
import { BAND, BOTTOM, DETAIL, DRAWER_LAYOUT, FACTS, FIELD, FIELD_INK, FIELD_SIZE, HEAD, PAGE_JUMP, PAGE_LAYOUT, PAGE_STICK, PAGE_TOP, PROBLEMS, REC, REC_AGO, ACTS_AS, ACTS_AT, CHIPS_AT, KEEP, KEEP_PAD, NAV, OLD_HEADS, OLD_TONES, NAMED, pairOf, LABEL_INK, VALUE_INK, ROW_HUE, ROW_LINES, ROW_NOTE, ROW_TONE, SEC_AS, SEC_ICON, SEC_AT, SEC_HEAD, SEC_INFO, SPACE, STYLE, TABLE, TABLE_COLS, TABLE_FIX, TABLE_RADIUS, SUBTITLE, ALSO, TITLE_SIZE, SEC_SIZE, TABLE_PAGE, UNDER, WAYS, WAYS_SHOW, type MixOf } from './parts'
import { LOOKS, OLD_NAMES, STYLE_NAMES, type StyleName } from './styles'

const { paint, type, font, ...STYLE_FIRST } = STYLE
/** The order is the order in the address: new parts go last, and `MIN_PARTS` stays. `nav` only keeps its place there: the
 *  breadcrumb is one choice for every page now (../layout/globalMix.ts). */
export const THEME_PARTS = { layout: DRAWER_LAYOUT, head: HEAD, band: BAND, facts: FACTS, problems: PROBLEMS, ...STYLE_FIRST, detail: DETAIL, under: UNDER, table: TABLE, paint, type, font, rowtone: ROW_TONE, bottom: BOTTOM,
  spSec: SPACE.sec, spPad: SPACE.pad, spHead: SPACE.head, spRows: SPACE.rows, spLabel: SPACE.label, rowhue: ROW_HUE,
  actsAt: ACTS_AT, actsAs: ACTS_AS, chipsAt: CHIPS_AT, nav: NAV, keep: KEEP, field: FIELD, fieldSize: FIELD_SIZE, rowline: ROW_LINES, rec: REC, inks: FIELD_INK, ways: WAYS,
  secAt: SEC_AT, secAs: SEC_AS, secInfo: SEC_INFO, secHead: SEC_HEAD, tcols: TABLE_COLS, recAgo: REC_AGO, secIcon: SEC_ICON, waysShow: WAYS_SHOW, tabRad: TABLE_RADIUS, rowNote: ROW_NOTE, keepPad: KEEP_PAD, tabFix: TABLE_FIX, subAt: SUBTITLE, also: ALSO, titleSize: TITLE_SIZE, secSize: SEC_SIZE, tabPage: TABLE_PAGE, labInk: LABEL_INK, valInk: VALUE_INK } as const
const AS_SPACING = { spSec: 'auto', spPad: 'auto', spHead: 'auto', spRows: 'auto', spLabel: 'auto' } as const
/** The title row of a section, and the columns of a table, as they always were. */
const SEC_NOW = { secAt: 'now', secAs: 'now', secInfo: 'right', secHead: 'plain', tcols: 'fit', recAgo: 'show', secIcon: 'now', waysShow: 'both', tabRad: 'style', rowNote: 'label', keepPad: 'now', tabFix: 'none', subAt: 'show', also: 'show', titleSize: 'now', secSize: 'now', tabPage: 'more', labInk: 'auto', valInk: 'auto' } as const
/** Attributes for ./titlesize.css. */
export const titleSizes = (m: { titleSize: string; secSize: string }) => ({ 'data-h1': m.titleSize === 'now' ? undefined : m.titleSize, 'data-h2': m.secSize === 'now' ? undefined : m.secSize })
/** The line below the title is hidden: the module has to say its fact in a section. */
export const useNoSub = () => { const { on, mix } = THEME.use(); return on && mix.subAt === 'hide' }
/** "17 days ago" beside the dates of Additional Information. */
export const agoShown = () => THEME.get().mix.recAgo !== 'hide'
/** Space per element as attributes for the frame; ./spacing.css reads them. */
export const spaceOf = (m: ThemeMix) => {
  const set = ([['sec', m.spSec], ['pad', m.spPad], ['head', m.spHead], ['rows', m.spRows], ['label', m.spLabel]] as const).filter(([, v]) => v !== 'auto')
  return { 'data-sp': set.length ? set.map(([k]) => k).join(' ') : undefined, style: Object.fromEntries(set.map(([k, v]) => [`--s-${k}`, `${v.slice(1)}px`])) }
}
/** Parts in the first links that were shared. */
const MIN_PARTS = 10
/** How a details page is set out. Follows the version until one is picked by hand. */
export const PAGE_PARTS = { layout: PAGE_LAYOUT, top: PAGE_TOP, stick: PAGE_STICK, jump: PAGE_JUMP } as const
export type ThemeMix = MixOf<typeof THEME_PARTS>
export type PageSet = MixOf<typeof PAGE_PARTS>
export type ThemeKey = keyof ThemeMix
type Any = Record<string, string>

/** The arrangement of each page version, the same in every module. */
const VERSIONS: ((m: ThemeMix) => Omit<PageSet, 'stick' | 'jump'>)[] = [
  // v1 is the closest to the drawer: titles on the left stay there.
  (m) => ({ layout: m.layout === 'rail' ? 'sheet' : 'side', top: 'below' }),
  () => ({ layout: 'bento', top: 'below' }),
  () => ({ layout: 'left', top: 'below' }),
  () => ({ layout: 'halves', top: 'beside' }),
  () => ({ layout: 'bento', top: 'slim' }),
  () => ({ layout: 'side', top: 'cards' }),
]
export const VERSION_COUNT = VERSIONS.length

/** A new default replaces what the browser remembered, once (user, 24 Dec 2026: the default did not show, because an older
 *  choice was still stored). The old choice is kept under `before.`. Change the date to make a next default take over. */
const DEFAULT_SINCE = '2026-12-24'
function takeOver() {
  try {
    const tab = sessionStorage.getItem('app.theme') !== null && sessionStorage.getItem('app.default') !== DEFAULT_SINCE
    for (const s of [localStorage, sessionStorage]) {
      if (s.getItem('app.default') === DEFAULT_SINCE) continue
      for (const k of Object.keys(s).filter((x) => /^(app\.theme|(trips|incidents|contracts)\.((drawer|page|assign)\.content|fields|alerts|sections))$/.test(x))) { s.setItem(`before.${k}`, s.getItem(k)!); s.removeItem(k) }
      s.setItem('app.default', DEFAULT_SINCE)
    }
    // A tab that was already open wrote its old choice in its own address. A link opened in a new tab keeps its style.
    const [path, query] = window.location.hash.split('?')
    if (tab && query) {
      const q = new URLSearchParams(query)
      for (const k of ['style', 'v', 'arrange', 'content', 'parts', 'hide', 'mute', 'sections', 'assign']) q.delete(k)
      window.history.replaceState(window.history.state, '', `${path}${q.size ? `?${q}` : ''}`)
    }
  } catch { /* private mode */ }
}
takeOver()
/** The same for one module alone, whose default was sent later. */
function takeOverModule({ mark, since, path: at, keys, params }: { mark: string; since: string; path: string; keys: string[]; params: string[] }) {
  try {
    const tab = sessionStorage.getItem('app.theme') !== null && sessionStorage.getItem(mark) !== since
    for (const s of [localStorage, sessionStorage]) {
      if (s.getItem(mark) === since) continue
      for (const k of keys) { const v = s.getItem(k); if (v !== null) { s.setItem(`before.${k}`, v); s.removeItem(k) } }
      s.setItem(mark, since)
    }
    const [path, query] = window.location.hash.split('?')
    if (tab && query && path.startsWith(at)) {
      const q = new URLSearchParams(query)
      for (const k of params) q.delete(k)
      window.history.replaceState(window.history.state, '', `${path}${q.size ? `?${q}` : ''}`)
    }
  } catch { /* private mode */ }
}
takeOverModule({ mark: 'trips.drawer.default', since: '2026-12-24b', path: '#/trips', keys: ['trips.drawer.content', 'trips.sections', 'trips.order'], params: ['content', 'sections', 'order'] })
takeOverModule({ mark: 'contracts.default', since: '2026-12-24', path: '#/customer-contract', keys: ['contracts.drawer.content', 'contracts.sections', 'contracts.order', 'contracts.head', 'contracts.fields'], params: ['content', 'sections', 'order', 'under', 'chips', 'hide'] })

/** A value in the browser, shared by everything that shows it. Every design choice is stored this way. */
export function store<T>(key: string, parse: (raw: unknown) => T, write: (v: T) => unknown = (v) => v) {
  let now: T = (() => { try { return parse(JSON.parse(readStore(key) ?? 'null')) } catch { return parse(null) } })()
  const listeners = new Set<() => void>()
  const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
  return {
    get: () => now,
    put: (next: T) => {
      now = next
      writeStore(key, JSON.stringify(write(next)))
      listeners.forEach((l) => l())
      styleChanged()
    },
    use: () => useSyncExternalStore(subscribe, () => now),
    subscribe,
  }
}
/** Like `store`, with a value of its own for every design (user, 24 Dec 2026: "save state drawer itu tidak boleh
 *  tercampur"): what is changed in Default stays in Default, and Default 2 or a style keeps its own. What a module
 *  stores about its drawer and page goes here; only what is the same in every design uses `store`. */
export function designStore<T>(key: string, parse: (raw: unknown) => T) {
  // Read when a design is opened: what is missing in it is filled up from that design.
  const seen: Record<string, { raw: unknown; value: T }> = {}
  const all = store<Record<string, unknown>>(key, (raw) => {
    if (raw === null || raw === undefined) return {}
    const by = (raw as { designs?: Record<string, unknown> }).designs
    // From before 24 Dec 2026: one value for all designs. It belongs to the design that was on.
    return by && typeof by === 'object' ? by : { [theme.get().slot]: raw }
  }, (designs) => ({ designs }))
  const get = (): T => {
    const { slot } = theme.get()
    const raw = all.get()[slot] ?? null
    if (!seen[slot] || seen[slot].raw !== raw) seen[slot] = { raw, value: parse(raw) }
    return seen[slot].value
  }
  const subscribe = (l: () => void) => { const a = all.subscribe(l); const b = theme.subscribe(l); return () => { a(); b() } }
  return {
    get,
    put: (next: T) => { const { slot } = theme.get(); seen[slot] = { raw: next ?? null, value: next }; all.put({ ...all.get(), [slot]: next }) },
    use: () => useSyncExternalStore(subscribe, get),
  }
}

interface State {
  /** False: every screen keeps its original (UAT) design. */
  on: boolean
  /** With the theme off: show the product team's own design where a module has one (Trips), to compare with UAT. */
  product: boolean
  /** The style picked last. A module's suggested content goes with it. */
  style: StyleName
  mix: ThemeMix
  version: number
  /** Page parts picked by hand. */
  page: Partial<PageSet>
  /** The design that is open: a default or a style, by its word in the address. Everything changed is kept under it. */
  slot: string
  /** The designs left behind, as they were. */
  saved: Record<string, Saved>
}
type Saved = Pick<State, 'style' | 'mix' | 'version' | 'page'>
export const lookOf = (style: StyleName): ThemeMix => ({ gutter: '16', tone: 'blue-1', ink: 'blue-8', inkat: 'head', detail: 'lines', under: 'none', table: 'inset', paint: 'plain', type: 'standard', font: 'helvetica', rowtone: 'light', rowhue: 'gray-1', actsAt: 'beside', actsAs: 'all', chipsAt: 'after', nav: 'bar', keep: 'none', field: 'outline', fieldSize: 'middle', rowline: 'full', rec: 'fields', inks: 'auto', ways: 'link', ...SEC_NOW, bottom: 'auto', ...AS_SPACING, ...LOOKS[style] })
/** The design every module starts with (user, 24 Dec 2026: "jadikan ini sebagai default"), and what the Default button
 *  brings back. Each module shows the content suggested for this style, which for Trips is what the user chose. The user
 *  sent the theme again on 29 Dec 2026 ("simpan ini untuk theme") and on 31 Dec 2026 ("update detail page template style", then a white header with blue-9 titles). */
const DEFAULT_STYLE: StyleName = 'Sky cards'
export const DEFAULT_MIX: ThemeMix = {
  layout: 'bento', head: 'title', band: 'tint', facts: 'details', problems: 'list', surface: 'cards', titles: 'bold', radius: '16', density: 'medium', gutter: '16',
  tone: 'gray-1', ink: 'blue-9', inkat: 'all', detail: 'lines', under: 'strip', table: 'main', paint: 'plain', type: 'small', font: 'helvetica', rowtone: 'light', rowhue: 'gray-1', actsAt: 'beside', actsAs: 'join', chipsAt: 'own', nav: 'bar', keep: 'facts', field: 'outline', fieldSize: 'middle', rowline: 'full', rec: 'name', inks: 'auto', ways: 'link', ...SEC_NOW, recAgo: 'hide', bottom: 'auto',
  // Sent on 31 Dec 2026 with the Customer Contract page.
  tcols: 'all', tabFix: 'ends', subAt: 'hide', titleSize: '24', tabRad: 'r12', also: 'hide',
  spSec: 'x12', spPad: 'x16', spHead: 'x12', spRows: 'x24', spLabel: 'auto',
}
const DEFAULT: State = { on: true, product: false, style: DEFAULT_STYLE, mix: DEFAULT_MIX, version: 0, page: {}, slot: 'default', saved: {} }
/** A second one to choose from (user, 24 Dec 2026: "simpan ini sebagai default 2 ya"). Every module shows the content
 *  suggested for Tiles; for Trips that is what the user sent. */
const DEFAULT_2: State = { ...DEFAULT, slot: 'default-2', style: 'Tiles', mix: {
  layout: 'bento', head: 'title', band: 'white', facts: 'details', problems: 'list', surface: 'gap', titles: 'icon', radius: '8', density: 'compact', gutter: '16',
  tone: 'blue-1', ink: 'blue-8', inkat: 'head', detail: 'lines', under: 'none', table: 'inset', paint: 'plain', type: 'small', font: 'helvetica', rowtone: 'light', rowhue: 'gray-1', actsAt: 'beside', actsAs: 'small', chipsAt: 'after', nav: 'bar', keep: 'none', field: 'outline', fieldSize: 'middle', rowline: 'full', rec: 'fields', inks: 'auto', ways: 'link', ...SEC_NOW, bottom: 'one',
  spSec: 'x8', spPad: 'auto', spHead: 'x8', spRows: 'auto', spLabel: 'auto',
} }
/** The Default buttons, in order. The slug is the word in the address (`style=default-2`). */
export const DEFAULTS = [{ name: 'Default', slug: 'default', state: DEFAULT }, { name: 'Default 2', slug: 'default-2', state: DEFAULT_2 }]
const KEYS = Object.keys(THEME_PARTS) as ThemeKey[]
const valid = (parts: Record<string, { options: Record<string, string> }>, m: Any = {}) => Object.fromEntries(Object.entries(m).filter(([k, v]) => k in parts && v in parts[k].options))
/** Grey was a background before it became a colour. */
export const greyed = (m: Any): Any => renamed(rowed(m.band === 'grey' ? { ...m, band: 'tint', tone: 'grey' } : m))
/** Options that are gone (user, 28 Dec 2026), in links and saved designs: the nearest one that is left. A colour of the row
 *  below the header was blue, grey or another one, or "As the header". */
const OLD: Record<string, Record<string, string>> = {
  head: OLD_HEADS, tone: OLD_TONES, band: { duo: 'side', lduo: 'lside' }, gutter: { 8: '16', 12: '16' }, actsAt: { below: 'beside', wide: 'beside' },
  ink: { black: 'blue', teal: 'blue', green: 'blue', brown: 'blue', slate: 'blue', purple: 'navy', plum: 'navy' },
}
function renamed(m: Any): Any {
  const out: Any = { ...m, facts: 'details' }
  for (const k of Object.keys(OLD)) if (out[k] in OLD[k]) out[k] = OLD[k][out[k]]
  if (out.ink === 'match') out.ink = out.tone === 'geekblue' ? 'navy' : 'blue'
  if (out.rowhue && !(out.rowhue in NAMED.rowhue) && !(out.rowhue in ROW_HUE.options)) out.rowhue = (out.rowhue === 'same' ? out.tone : out.rowhue) === 'grey' || out.rowhue === 'stone' ? 'grey' : 'blue'
  // These had no fill: another one could stay chosen behind it.
  if (['white', 'softblue', 'softgrey'].includes(out.rowhue)) out.rowtone = 'light'
  for (const k of Object.keys(NAMED)) if (out[k] in NAMED[k]) out[k] = NAMED[k][out[k]]
  if (out.inks && out.inks !== 'auto') { Object.assign(out, pairOf(out.inks)); out.inks = 'auto' }
  return out
}
/** Until 24 Dec 2026 the row below the header had its colour in the shape ("White strip") and in the fill ("Grey") too.
 *  Links and saved themes from then keep their look, except the grey nobody chose: that is white now. */
function rowed(m: Any): Any {
  const { under = 'none', rowtone = 'auto', rowhue = 'same' } = m
  const shape = under === 'white' || under === 'tone' ? { ...m, under: 'strip' } : m
  if (rowtone === 'white' || rowtone === 'grey') return { ...shape, rowhue: rowtone, rowtone: 'light' }
  if (rowtone !== 'auto') return shape
  if (under === 'tone') return { ...shape, rowhue, rowtone: 'deep' }
  return { ...shape, rowhue: 'white', rowtone: 'light' }
}
const known = (n: unknown): n is StyleName => STYLE_NAMES.includes(n as StyleName)
const theme = store<State>('app.theme', (raw) => {
  if (!raw) return DEFAULT
  const s = raw as Partial<State>
  const read = (x: Partial<Saved>, slot?: string): Saved => {
    const style = known(x.style) ? x.style : 'Calm'
    // The second part: remembered from before `keepPad` was there.
    return { style, mix: { ...lookOf(style), ...(slot === 'default' && { keepPad: DEFAULT_MIX.keepPad }), ...valid(THEME_PARTS, greyed((x.mix ?? {}) as Any)) } as ThemeMix, version: VERSIONS[x.version ?? 0] ? x.version ?? 0 : 0, page: valid(PAGE_PARTS, x.page) }
  }
  const now = read(s, s.slot)
  return { on: !!s.on, product: !!s.product, ...now, slot: s.slot ?? DEFAULTS.find((d) => d.state.style === now.style)?.slug ?? slug(now.style), saved: Object.fromEntries(Object.entries(s.saved ?? {}).map(([k, x]) => [k, read(x, k)])) }
})
const edited = (s: State) => KEYS.some((k) => s.mix[k] !== lookOf(s.style)[k])
/** Opens another design as it was left, or `first` when it was never changed. */
const leave = (s: State): State['saved'] => ({ ...s.saved, [s.slot]: { style: s.style, mix: s.mix, version: s.version, page: s.page } })
const open = (slot: string, first: Saved) => {
  const s = theme.get()
  const saved = leave(s)
  theme.put({ ...s, on: true, ...(saved[slot] ?? first), slot, saved })
}
const defaultOf = (s: State) => DEFAULTS.find((d) => s.slot === d.slug && KEYS.every((k) => s.mix[k] === d.state.mix[k]))
const view = (s: State) => ({ ...s, /** Which default is on, its name; a module's own changes do not count. */ default: s.on ? defaultOf(s)?.name : undefined, name: defaultOf(s)?.name ?? (edited(s) ? `${DEFAULTS.find((d) => d.slug === s.slot)?.name ?? s.style}, changed` : s.style as string), page: { stick: 'none', jump: 'none', ...VERSIONS[s.version](s.mix), ...s.page } as PageSet, pageEdited: Object.keys(s.page).length > 0, /** The page layout was picked by hand. */ laid: 'layout' in s.page })
const random = (parts: Record<string, { options: Record<string, string> }>) => Object.fromEntries(Object.entries(parts).map(([k, p]) => { const l = Object.keys(p.options); return [k, l[Math.floor(Math.random() * l.length)]] }))

export const THEME = {
  get: () => view(theme.get()),
  use: () => view(theme.use()),
  on: () => { if (!theme.get().on) theme.put({ ...theme.get(), on: true }) },
  /** Back to the design as it was saved; ./engine `openDefault` also clears what each module changed in it. */
  reset: (n = 0) => theme.put({ ...DEFAULTS[n].state, saved: leave(theme.get()) }),
  /** A default as it was left. */
  open: (n: number) => open(DEFAULTS[n].slug, DEFAULTS[n].state),
  /** The original UAT design of every module. */
  off: () => theme.put({ ...theme.get(), on: false, product: false }),
  product: () => theme.put({ ...theme.get(), on: false, product: true }),
  /** A style as it was left; the one that is open goes back to its own look. */
  pick: (style: StyleName) => {
    const s = theme.get()
    if (s.on && s.slot === slug(style)) theme.put({ ...s, style, mix: lookOf(style) })
    else open(slug(style), { style, mix: lookOf(style), version: s.version, page: s.page })
  },
  set: (m: Partial<ThemeMix>) => theme.put({ ...theme.get(), on: true, mix: { ...theme.get().mix, ...m } }),
  setVersion: (version: number) => theme.put({ ...theme.get(), on: true, version, page: {} }),
  setPage: (p: Partial<PageSet>) => theme.put({ ...theme.get(), on: true, page: { ...theme.get().page, ...p } }),
  shuffle: (page?: boolean) => {
    const s = theme.get()
    const one = (...l: string[]) => l[Math.floor(Math.random() * l.length)]
    // Of the whole palette only a few: most colours do not go together.
    const mix = { ...random(THEME_PARTS), tone: one('blue-1', 'geekblue-1', 'orange-1', 'gray-4'), ink: one('blue-8', 'geekblue-9'), rowhue: one('gray-1', 'geekblue-1', 'blue-1', 'gray-2', 'gray-4'), inks: 'auto', labInk: s.mix.labInk, valInk: s.mix.valInk } as ThemeMix
    // Square corners only without boxes.
    theme.put({ ...s, on: true, mix: { ...mix, radius: mix.radius === '0' ? '8' : mix.radius, gutter: s.mix.gutter, nav: s.mix.nav, tabFix: s.mix.tabFix, subAt: s.mix.subAt, also: s.mix.also, titleSize: s.mix.titleSize, secSize: s.mix.secSize, tabPage: s.mix.tabPage, spSec: s.mix.spSec, spPad: s.mix.spPad, spHead: s.mix.spHead, spRows: s.mix.spRows, spLabel: s.mix.spLabel }, ...(page && { page: random(PAGE_PARTS) as PageSet }) })
  },
  text: () => { const s = theme.get(); return `Theme: ${KEYS.filter((k) => k !== 'nav' && k !== 'inks').map((k) => `${THEME_PARTS[k].label} ${(THEME_PARTS[k].options as Any)[s.mix[k]]}`).join(' · ')}` },
}

/** Pages with a themed screen: the address carries the theme there. */
export const THEMED = /^(trips|incident$|service-maintenance$|customer-contract|(subcontractors|subcon-contracts|subcon-drivers|subcon-fleet|subcon-payments|customer|quotation|staff|employees|routes|route-point|driver-app-accounts|account-management|leave|leave\/[^/]+|claims|personal-dashboard)$|fleet$|fleet\/(?!create)[^/]+$)/
export const styleOf = (v: string) => STYLE_NAMES.find((n) => slug(n) === v) ?? STYLE_NAMES.find((n) => slug(n) === OLD_NAMES[v])
styleParam({
  name: 'style', on: THEMED,
  // `calm`, or `calm.` plus every part in order for a theme of one's own. Links from before the colours are shorter; those come last.
  get: () => { const s = theme.get(); return !s.on ? (s.product ? 'product' : 'uat') : defaultOf(s)?.slug ?? (edited(s) || DEFAULTS.some((d) => d.slug === s.slot) ? [s.slot, ...KEYS.map((k) => s.mix[k])].join('.') : slug(s.style)) },
  set: (v) => {
    // Until 24 Dec 2026 `default` was the UAT original. It now opens what the Default button opens; `uat` is the original.
    const def = DEFAULTS.find((d) => d.slug === v)
    if (def) return THEME.reset(DEFAULTS.indexOf(def))
    if (v === 'uat') return THEME.off()
    if (v === 'product') return THEME.product()
    const [name, ...rest] = v.split('.')
    // A changed default keeps its name in front, so it stays apart from the style it is made of.
    const base = DEFAULTS.find((d) => d.slug === name)?.state
    const style = base?.style ?? styleOf(name)
    if (style && !rest.length) theme.put({ ...theme.get(), on: true, style, mix: lookOf(style), slot: slug(style), saved: leave(theme.get()) })
    else if (style && rest.length >= MIN_PARTS) theme.put({ ...theme.get(), on: true, style, slot: base ? name : slug(style), saved: leave(theme.get()), mix: { ...lookOf(style), ...valid(THEME_PARTS, greyed(Object.fromEntries(KEYS.map((k, i) => [k, rest[i]])))) } as ThemeMix })
  },
})
styleParam({ name: 'v', on: THEMED, get: () => { const s = theme.get(); return s.on && s.version ? String(s.version + 1) : null }, set: (v) => theme.put({ ...theme.get(), version: VERSIONS[Number(v) - 1] ? Number(v) - 1 : 0, page: {} }), missing: () => theme.put({ ...theme.get(), version: 0, page: {} }) })
styleParam({
  name: 'arrange', on: THEMED,
  // Only what was picked by hand: a layout in the address would put a module's own default map aside.
  get: () => { const { on, page } = theme.get(); const l = (['layout', 'top', 'stick', 'jump'] as const).map((k) => page[k] ?? '').join('.').replace(/\.+$/, ''); return on && l ? l : null },
  set: (v) => { const [layout, top, stick, jump] = v.split('.'); theme.put({ ...theme.get(), page: valid(PAGE_PARTS, { layout, top, stick, jump }) }) },
})
