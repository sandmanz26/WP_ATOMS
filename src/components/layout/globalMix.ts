// What every page shares: the navbar and the breadcrumb (user, 28 Dec 2026: "tambahan tab baru ... namanya global ... isinya
// navbar ... termasuk juga breadcrumb pindahkan ke situ"). Mixed in the tab Global of the Table style panel. One choice for
// every module and every design; it is not part of the theme.
import { store } from '../detailmix/theme'
import { NAV } from '../detailmix/parts'
import { styleParam } from '@/url'

export const GLOBAL_PARTS = {
  surface: { label: 'Navbar', options: { line: 'White with a line', page: 'Grey as the page', blue: 'Light blue', glass: 'See-through', card: 'Rounded card', shadow: 'Deeper shadow' } },
  items: { label: 'Navbar items', options: { center: 'Search in the middle', wide: 'Wide search', icons: 'Search as icon', less: 'Help and language in the account menu', name: 'With account name', title: 'With the page title' } },
  height: { label: 'Navbar height', options: { low: 'Low', high: 'High' } },
  crumb: NAV,
} as const
export type GlobalKey = keyof typeof GLOBAL_PARTS
/** Left out: as in UAT. The breadcrumb always has a place, its own row in UAT. */
export type GlobalMix = { [K in Exclude<GlobalKey, 'crumb'>]?: keyof (typeof GLOBAL_PARTS)[K]['options'] } & { crumb: keyof typeof NAV.options }
export const GLOBAL_KEYS = Object.keys(GLOBAL_PARTS) as GlobalKey[]
const LOCKED: GlobalMix = { crumb: 'bar' }
const UAT: GlobalMix = { crumb: 'row' }
const optionsOf = (k: GlobalKey) => GLOBAL_PARTS[k].options as Record<string, string>
const clean = (m: Record<string, unknown>) => ({ ...LOCKED, ...Object.fromEntries(GLOBAL_KEYS.flatMap((k) => (typeof m[k] === 'string' && (m[k] as string) in optionsOf(k) ? [[k, m[k]]] : []))) }) as GlobalMix
const same = (a: GlobalMix, b: GlobalMix) => GLOBAL_KEYS.every((k) => a[k] === b[k])

const mix = store<GlobalMix>('app.global', (raw) => clean((raw ?? {}) as Record<string, unknown>))
export const GLOBAL = {
  use: mix.use,
  set: (m: Partial<GlobalMix>) => mix.put(clean({ ...mix.get(), ...m })),
  reset: () => mix.put(LOCKED),
  uat: () => mix.put(UAT),
  shuffle: () => mix.put(clean(Object.fromEntries(GLOBAL_KEYS.map((k) => { const o = Object.keys(optionsOf(k)); return [k, o[Math.floor(Math.random() * o.length)]] })))),
  isLocked: (m: GlobalMix) => same(m, LOCKED),
  isUat: (m: GlobalMix) => same(m, UAT),
  text: (m: GlobalMix) => GLOBAL_KEYS.filter((k) => m[k]).map((k) => `${GLOBAL_PARTS[k].label} ${optionsOf(k)[m[k]!]}`).join(' \u00b7 '),
}
/** Height of the navbar with the space around it; the sticky parts of a page stand below it. */
export const barHeight = (m: GlobalMix) => ({ low: 44, high: 64, none: 53 })[m.height ?? 'none'] + (m.surface === 'card' ? 12 : 0)

// `global=surface:card.crumb:title`; nothing for the default.
styleParam({
  name: 'global', on: /./,
  get: () => { const m = mix.get(); return same(m, LOCKED) ? null : same(m, UAT) ? 'uat' : GLOBAL_KEYS.filter((k) => m[k]).map((k) => `${k}:${m[k]}`).join('.') },
  set: (v) => mix.put(v === 'uat' ? UAT : clean(Object.fromEntries(v.split('.').map((x) => x.split(':'))))),
  missing: () => mix.put(LOCKED),
})
