// Bento on a details page: the left or right side stays in view while the box beside it scrolls (user, 24 Dec 2026:
// "berikan opsi sticky juga untuk sisi kanan dan kiri kalau pake bento di detail"). The boxes come from three places
// (./blocks Arrange, ./bentomap, the ready-made bentos), so the side is read from where a box stands. That also leaves
// out boxes over the full width, and everything on a small screen where the boxes stand below each other.
import { useEffect, type RefObject } from 'react'

const ROWS = '.dm-bento, .tb-row, .cmx-bento, .dm-cols'
const GAP = 12
/** Height of the bar in ./pin; the same numbers as `--pin` in detailmix.css. */
const PIN: Record<string, number> = { title: 56, facts: 92, links: 96, tabs: 44 }

export function useStick(ref: RefObject<HTMLElement | null>, side: string, /** What stays above it. */ keep: string) {
  useEffect(() => {
    const root = ref.current
    if (!root || side === 'none') return
    const clear = (e: HTMLElement) => { e.removeAttribute('data-stick'); e.style.removeProperty('--stick') }
    const place = () => {
      const above = keep === 'full' ? root.parentElement?.querySelector<HTMLElement>('.dm-keep')?.offsetHeight ?? 0 : PIN[keep] ?? 0
      const top = (parseFloat(getComputedStyle(root).getPropertyValue('--shell-top')) || 0) + above + (root.parentElement?.querySelector<HTMLElement>('.dm-scrolltabs')?.offsetHeight ?? 0) + GAP
      const now = new Set<HTMLElement>()
      root.querySelectorAll<HTMLElement>(ROWS).forEach((row) => {
        const r = row.getBoundingClientRect()
        for (const box of row.children as HTMLCollectionOf<HTMLElement>) {
          const b = box.getBoundingClientRect()
          const left = b.left - r.left < 2, right = r.right - b.right < 2
          if ((left && right) || !(side === 'both' || (side === 'left' ? left : right))) continue
          now.add(box)
          box.setAttribute('data-stick', '')
          // Higher than the window: it scrolls until its end is in view, so nothing stays out of reach.
          box.style.setProperty('--stick', `${Math.min(top, window.innerHeight - b.height - GAP)}px`)
        }
      })
      root.querySelectorAll<HTMLElement>('[data-stick]').forEach((e) => { if (!now.has(e)) clear(e) })
    }
    const size = new ResizeObserver(place)
    const watch = () => { size.disconnect(); size.observe(root); root.querySelectorAll(ROWS).forEach((row) => { for (const b of row.children) size.observe(b) }) }
    const boxes = new MutationObserver(watch)
    boxes.observe(root, { childList: true, subtree: true })
    window.addEventListener('resize', place)
    watch()
    return () => { size.disconnect(); boxes.disconnect(); window.removeEventListener('resize', place); root.querySelectorAll<HTMLElement>('[data-stick]').forEach(clear) }
  }, [ref, side, keep])
}
