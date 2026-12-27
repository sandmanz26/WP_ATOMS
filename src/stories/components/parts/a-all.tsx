// "All variants" layout for Agent A component stories: each variant under a small caption, side by side.
import type { ReactNode } from 'react'

export type VariantItem = { caption: string; node: ReactNode }

/**
 * Lays variants out in a wrapping row, each under a small caption. Each variant keeps its own root
 * (and its own size), so it renders exactly as in its single story.
 */
export function VariantGrid({ items }: { items: VariantItem[] }) {
  return (
    <div data-compare-root data-all-variants style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 24, padding: 16, background: '#fafafa' }}>
      {items.map((it) => (
        <figure key={it.caption} style={{ margin: 0 }}>
          <figcaption style={{ fontSize: 12, lineHeight: '18px', color: 'rgba(0,0,0,0.55)', marginBottom: 6, fontFamily: 'system-ui, sans-serif' }}>{it.caption}</figcaption>
          {it.node}
        </figure>
      ))}
    </div>
  )
}
