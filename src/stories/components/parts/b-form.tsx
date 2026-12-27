// Form helpers for the Field error / Disabled field stories (Agent B).

import type { ReactNode } from 'react'
import { Form } from 'antd'

/**
 * One required form field showing an error. The captured forms sit the label
 * 4px further above the control (12px instead of AntD's 8px) and the error
 * line 2.5px tighter under it than AntD's defaults (same in Fleet, Customer
 * and Employees, measured after correcting for capture scale).
 */
export function ErrField({ label, help, required = true, children }: { label: ReactNode; help?: ReactNode; required?: boolean; children: ReactNode }) {
  return (
    <Form.Item
      label={label}
      required={required}
      labelCol={{ style: { paddingBottom: 12 } }}
      validateStatus={help ? 'error' : undefined}
      help={help && <div style={{ marginTop: -2.5 }}>{help}</div>}
      style={{ marginBottom: 0 }}
    >
      {children}
    </Form.Item>
  )
}

/** Vertical form laid out as the captured grid (column widths at 100%). */
export const Grid = ({ columns, columnGap = 12, rowGap = 0, children }: { columns: string; columnGap?: number; rowGap?: number; children: ReactNode }) => (
  <Form layout="vertical" style={{ display: 'grid', gridTemplateColumns: columns, columnGap, rowGap }}>
    {children}
  </Form>
)

/** Singapore flag for the country code picker. */
export const SgFlag = () => (
  <svg width="18" height="12" viewBox="0 0 18 12" style={{ display: 'block' }}>
    <rect width="18" height="6" fill="#ef3340" />
    <rect y="6" width="18" height="6" fill="#fff" />
    <rect x="0.25" y="0.25" width="17.5" height="11.5" fill="none" stroke="rgba(0,0,0,0.15)" strokeWidth="0.5" />
  </svg>
)
