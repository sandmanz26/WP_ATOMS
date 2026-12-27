// Helpers for the input, upload and repeater component stories (Agent A): CompareRoot, refDoc, at100.
import type { CSSProperties, ReactNode } from 'react'

/**
 * Story root: sizes to its content with a little padding, never clips.
 * `data-compare-root` stays on it for the screenshot helper.
 */
export function CompareRoot({ bg = '#fff', pad = 20, style, children }: { bg?: string; pad?: number; style?: CSSProperties; children?: ReactNode }) {
  return (
    <div data-compare-root style={{ display: 'inline-block', verticalAlign: 'top', background: bg, padding: pad, boxSizing: 'border-box', ...style }}>
      {children}
    </div>
  )
}

/**
 * Docs parameter that shows the reference screenshot under the story.
 * `scale` = the zoom the screenshot was captured at (1 = 100%); stories always render at 100%.
 */
export const refDoc = (file: string, scale = 1) => ({
  docs: {
    description: {
      story:
        'The story shows the whole component; the reference screenshot below is a crop of the production screen.' +
        (scale < 1 ? ` Shown at 100%; the reference was captured at about ${Math.round(scale * 100)}%.` : '') +
        `\n\n![reference](/compare/${encodeURI(file)})`,
    },
  },
})

/** Converts a length measured on a screenshot captured at `scale` to 100% CSS px (rounded to 0.5px). */
export const at100 = (scale: number) => (n: number) => Math.round((n / scale) * 2) / 2
