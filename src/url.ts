// The address of a screen (23 Dec 2026: "URL tolong dipisahkan, saya susah kalau mau buka 2 browser dan lihat 2 sample").
// `#/trips/TR-1?style=calm&v=2`: the path is the page (routes.ts), the query is what is open on it plus the design
// style. So two tabs or browsers can show two samples side by side, and a copied address opens the same screen.
// Off (Storybook), the hooks are plain state and the address is left alone.
import { useState, useSyncExternalStore } from 'react'

type Params = Record<string, string>
interface Place { path: string; params: Params }
/** A design choice that is part of the address on some pages, and stays on screen when the page changes. */
interface StyleParam {
  name: string; on: RegExp; get: () => string | null; set: (v: string) => void
  /** The address names a style but not this: a copied link shows the same on every screen, whatever was stored. */
  missing?: () => void
}

let live = false
let place: Place = { path: '', params: {} }
const styles: StyleParam[] = []
const listeners = new Set<() => void>()
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }
const here = (path: string) => styles.filter((s) => s.on.test(path))

/** Standalone pages with their own address format; not ours to touch. */
const foreign = () => window.location.hash.startsWith('#/web-tracking/')

function parse(): Place {
  const [path, query = ''] = window.location.hash.replace(/^#\/?/, '').split('?')
  return { path, params: Object.fromEntries(new URLSearchParams(query)) }
}
function address() {
  const all: [string, string][] = Object.entries(place.params)
  for (const s of here(place.path)) { const v = s.get(); if (v !== null) all.push([s.name, v]) }
  const query = all.map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v).replace(/%2C/g, ',')}`).join('&')
  return `#/${place.path}${query && `?${query}`}`
}
let pushed = false
function write(push: boolean) {
  const to = address()
  if (to === window.location.hash) return
  // Several changes in one click (close the drawer, open the page) are one step for the Back button.
  if (push && !pushed) {
    pushed = true
    queueMicrotask(() => { pushed = false })
    window.history.pushState({ app: true }, '', to)
  } else window.history.replaceState({ app: true }, '', to)
}
function move(next: Place, push = true) {
  place = next
  write(push)
  listeners.forEach((l) => l())
}
function load(applyStyles: boolean) {
  const { path, params } = parse()
  const mine = here(path)
  if (applyStyles) mine.forEach((s) => { if (s.name in params) s.set(params[s.name]); else if ('style' in params) s.missing?.() })
  place = { path, params: Object.fromEntries(Object.entries(params).filter(([k]) => !mine.some((s) => s.name === k))) }
}

/** Called once by the app, after every module has registered its style. `home` is the page of an empty address. */
export function startUrl(home: string) {
  if (live) return
  live = true
  load(true)
  if (!place.path) place = { path: home, params: {} }
  if (!foreign()) write(false)
  window.addEventListener('popstate', () => {
    if (foreign()) return
    // Back and Forward keep the style on screen; an address typed or pasted by hand brings its own.
    load(!window.history.state?.app)
    if (!place.path) place = { path: home, params: {} }
    write(false)
    listeners.forEach((l) => l())
  })
}

export function styleParam(s: StyleParam) { styles.push(s) }
/** A style changed: same page, new address, no extra step for the Back button. */
export function styleChanged() { if (live && !foreign()) write(false) }

export const goTo = (path: string, params: Params = {}) => move({ path, params })
export const useUrlPath = () => useSyncExternalStore(subscribe, () => place.path)
const usePlace = () => useSyncExternalStore(subscribe, () => place)

/** Like useState for one text value, kept in the address: an open record, a tab. */
export function useUrlParam<T extends string = string>(name: string, initial: T): [T, (v: T) => void]
export function useUrlParam<T extends string = string>(name: string, initial?: null): [T | null, (v: T | null | undefined) => void]
export function useUrlParam(name: string, initial: string | null = null) {
  const params = usePlace().params
  const state = useState(initial)
  const set = (v: string | null | undefined) => {
    const next = { ...place.params }
    if ((v ?? null) === initial) delete next[name]
    else next[name] = v ?? ''
    if (next[name] !== place.params[name]) move({ ...place, params: next })
  }
  if (!live) return [state[0], (v: string | null | undefined) => state[1](v ?? null)]
  return [name in params ? params[name] || null : initial, set]
}
export function useUrlFlag(name: string) {
  const [v, set] = useUrlParam(name)
  return [v === '1', (on: boolean) => set(on ? '1' : null)] as const
}
/** The record in the listing's drawer. The id stays while the drawer slides out, so it does not go blank. */
export function useUrlDrawer(initial: string | null = null) {
  const [id, open] = useUrlParam<string>('open', initial as null)
  const [last, setLast] = useState(id)
  if (id && id !== last) setLast(id)
  return [id ?? last, !!id, open] as const
}

/** Like useState for a module's own page: a flat object whose first key names the page, `{ kind: 'detail', id }`.
 *  A page that does not pass `valid` (a record made before a refresh) falls back to `initial`. */
export function useUrlPage<T extends object>(initial: T, valid: (p: T) => boolean = () => true) {
  const params = usePlace().params
  const state = useState(initial)
  if (!live) return state as [T, (p: T) => void]
  const key = Object.keys(initial)[0]
  const current = (): T => {
    if (!params.page) return initial
    const p = Object.fromEntries(Object.entries(params).map(([k, v]) => (k === 'page' ? [key, v] : k.endsWith('[]') ? [k.slice(0, -2), v.split(',')] : [k, v]))) as T
    return valid(p) ? p : initial
  }
  const set = (p: T) => {
    const next: Params = {}
    if (JSON.stringify(p) !== JSON.stringify(initial)) {
      for (const [k, v] of Object.entries(p)) {
        if (v !== undefined && v !== null) next[k === key ? 'page' : Array.isArray(v) ? `${k}[]` : k] = String(v)
      }
    }
    move({ ...place, params: next })
  }
  return [current(), set] as [T, (p: T) => void]
}

/** Design choices: this tab first, then the last one used anywhere. A tab never changes another tab. */
export function readStore(key: string): string | null {
  try { return sessionStorage.getItem(key) ?? localStorage.getItem(key) } catch { return null }
}
export function writeStore(key: string, value: string) {
  try { sessionStorage.setItem(key, value); localStorage.setItem(key, value) } catch { /* private mode */ }
}
export const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-')
