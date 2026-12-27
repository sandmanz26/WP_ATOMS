// Helpers for the Agent B component stories (field error, error toast, disabled field,
// page header buttons, page tabs). Moved from the old 03-states-buttons-tabs/shared.tsx.

import type { CSSProperties, ReactNode } from 'react'
import { ConfigProvider, Segmented, message } from 'antd'

/** Page background of the production screens (sampled from the screenshots). */
export const PAGE_BG = '#f6f7f9'

/**
 * Text in the screenshots is Helvetica Neue (the theme here picks
 * -apple-system), so the compare stories pin that face.
 */
export const SCREENSHOT_FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif"

/**
 * Story root: sizes to its content with a little padding, so the component is
 * always shown whole (the reference screenshots are crops). Components are at
 * their real 100% size; `fontSize` is the captured screen's AntD base size.
 */
export function Root({ bg = '#fff', fontSize = 14, padding = 20, style, children }: { bg?: string; fontSize?: number; padding?: number; style?: CSSProperties; children?: ReactNode }) {
  return (
    <ConfigProvider theme={{ token: { fontFamily: SCREENSHOT_FONT, fontSize } }}>
      <div data-compare-root style={{ display: 'inline-block', padding, background: bg, fontFamily: SCREENSHOT_FONT, fontSize, ...style }}>
        {children}
      </div>
    </ConfigProvider>
  )
}

/**
 * Docs parameter: the reference image, and a note that the story shows the
 * whole component at 100% while the screenshot is a crop (captured at `scale`).
 */
export const ref = (file: string, scale = 1) => ({
  docs: {
    description: {
      story: `Shows the whole component at 100%; the reference screenshot below is a crop${scale === 1 ? '' : ` captured at about ${Math.round(scale * 100)}%`}.\n\n![reference](${encodeURI(`/compare/${file}`)})`,
    },
  },
})

/**
 * AntD's own static message notice (the markup `message.error()` renders),
 * placed in the story instead of the global top-centre container.
 */
const Notice = message._InternalPanelDoNotUseOrYouWillBeFired
export const StaticErrorToast = ({ text }: { text: string }) => <Notice type="error" content={text} />

/** Same config as the Fleet/Employees pill tab bar (src/components/fleet/sectionNav.tsx), with ReactNode labels. */
export function PillTabs({ items, active, controlHeight = 32, fontWeight = 600, style }: { items: { key: string; label: ReactNode }[]; active: string; controlHeight?: number; fontWeight?: number; style?: CSSProperties }) {
  return (
    <ConfigProvider theme={{ token: { controlHeight }, components: { Segmented: { trackBg: '#fff', trackPadding: 3, itemSelectedBg: '#1677ff', itemSelectedColor: '#fff' } } }}>
      <Segmented
        block
        value={active}
        options={items.map((i) => ({ value: i.key, label: i.label }))}
        style={{ border: '1px solid #e5e7eb', fontWeight, flexShrink: 0, ...style }}
      />
    </ConfigProvider>
  )
}

/**
 * "All variants" story: the variants side by side (wrapping), each under a
 * small caption, every variant rendered exactly as in its own story.
 */
export function VariantsSideBySide({ items, column = false }: { items: { caption: string; node: ReactNode }[]; column?: boolean }) {
  return (
    <div data-compare-root style={{ display: 'inline-flex', flexDirection: column ? 'column' : 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: 24, padding: 24, background: '#fff' }}>
      {items.map((i) => (
        <div key={i.caption} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div style={{ fontFamily: SCREENSHOT_FONT, fontSize: 11, lineHeight: '16px', color: '#8c8c8c', letterSpacing: 0.2 }}>{i.caption}</div>
          {i.node}
        </div>
      ))}
    </div>
  )
}
