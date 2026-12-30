// What the listing on screen has. Its cards, toolbar and table are siblings that do not know each other, so each tells
// here what the others need: the toolbar shows the table's count, "No results" clears the toolbar, the cards move into it.
import { useEffect, useSyncExternalStore, type ReactNode } from 'react'
import { styleChanged } from '@/url'
import type { FilterTag } from './types'

interface Now {
  /** A listing is on the page, not just a table. */ listing: boolean
  noun: string; /** Rows in the table now. */ total: number
  cards: boolean; /** Cards can name their first record. */ first: boolean; /** Rows have actions, and one of them deletes. */ acts: boolean; deletes: boolean
  /** Search, dates or a filter are set. */ any: boolean
  /** Where the cards stand when they are in the toolbar. */ slot: HTMLElement | null
}
const NONE: Now = { listing: false, noun: '', total: 0, cards: false, first: false, acts: false, deletes: false, any: false, slot: null }
let now = NONE
const listeners = new Set<() => void>()
function tell(p: Partial<Now>) {
  if ((Object.keys(p) as (keyof Now)[]).every((k) => p[k] === now[k])) return
  now = { ...now, ...p }
  listeners.forEach((l) => l())
  styleChanged()
}
export const listNow = () => now
export const useListNow = () => useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => now)

/** Tells it while the caller is on screen. */
export function useTell(p: Partial<Now>) {
  useEffect(() => tell(p))
  useEffect(() => () => tell(Object.fromEntries(Object.keys(p).map((k) => [k, NONE[k as keyof Now]]))), [])
}
export const setSlot = (slot: HTMLElement | null) => tell({ slot })

/** Read only when "No results" is drawn or clicked, so they change without a redraw. */
export const live: { clearCard?: () => void; clearBar?: () => void; tags: FilterTag[]; create?: ReactNode } = { tags: [] }

/** "1 trip", "2 trips". */
export const counted = (n: number, noun: string) => `${n} ${n === 1 ? noun.replace(/ies$/, 'y').replace(/s$/, '') : noun}`
