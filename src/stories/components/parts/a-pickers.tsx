// Helpers for the picker and select component stories (Agent A): Root, Field, reference, FixedDatePicker.
import type { ReactNode } from 'react'
import { ConfigProvider, Form } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import generatePicker from 'antd/es/date-picker/generatePicker'
import dayjsGenerateConfig from 'rc-picker/es/generate/dayjs'

/** The production screenshots render in Helvetica / Arial at 14px (measured text widths), not the system UI font. */
export const SHOT_FONT = 'Helvetica, Arial, sans-serif'

/**
 * Docs parameter: the reference screenshot plus notes. `scale` is the zoom the screenshot was
 * captured at; stories always render at 100%.
 */
export const reference = (file: string, scale = 1) => ({
  docs: {
    description: {
      story:
        'The story shows the whole component; the screenshot below is a crop of the production screen.' +
        (scale === 1 ? '' : ` Shown at 100%; the reference was captured at about ${Math.round(scale * 100)}%.`) +
        `\n\n![reference](/compare/${encodeURI(file)})`,
    },
  },
})

/**
 * Story root: sized to its content with 20px padding, white. `w` is the field width at 100%
 * (screenshot width / capture scale). `popupRoom` reserves space below the field for a panel
 * that is open, since popups are positioned absolutely inside this root.
 */
export function Root({ w, popupRoom = 0, children }: { w: number; popupRoom?: number; children: ReactNode }) {
  return (
    <ConfigProvider
      theme={{ token: { fontFamily: SHOT_FONT } }}
      getPopupContainer={(node) => (node?.closest('[data-compare-root]') as HTMLElement) ?? document.body}
    >
      <div data-compare-root style={{ position: 'relative', boxSizing: 'content-box', width: w, padding: 20, paddingBottom: 20 + popupRoom, background: '#fff', fontFamily: SHOT_FONT }}>
        {children}
      </div>
    </ConfigProvider>
  )
}

/** One vertical AntD form field: real Form.Item label (required star) and control. */
export function Field({ label, required, children }: { label?: ReactNode; required?: boolean; children: ReactNode }) {
  return (
    <Form layout="vertical" component="div">
      <Form.Item label={label} required={required} colon={false} style={{ margin: 0 }}>
        {children}
      </Form.Item>
    </Form>
  )
}

/** DatePicker whose "today" is fixed to the day the screenshots were taken (22 Dec 2026). */
export const SHOT_DAY = dayjs('2026-12-22')
export const FixedDatePicker = generatePicker<Dayjs>({ ...dayjsGenerateConfig, getNow: () => SHOT_DAY.clone() })
