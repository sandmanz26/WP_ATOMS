// Shared pieces of the Inspection pages (production look, INS-01..15).

import type { ReactNode } from 'react'
import { Button, Tag } from 'antd'
import { RollbackOutlined } from '@ant-design/icons'
import type { Progress } from './inspectionData'
import './inspection.css'

export function PageHead({ title, tag, right }: { title: ReactNode; tag?: ReactNode; right?: ReactNode }) {
  return (
    <div className="insx-head">
      <h1>{title}</h1>
      {tag}
      {right && <div>{right}</div>}
    </div>
  )
}

export function Card({ title, children, section }: { title?: ReactNode; children: ReactNode; section?: string }) {
  return (
    <div className="insx-card" data-section={section}>
      {title && <h2 className="insx-card-title">{title}</h2>}
      {children}
    </div>
  )
}

export interface InfoItem { label: string; value: ReactNode }
/** Label-over-value rows; rows after the first are split by a thin line (checklist and schedule detail). */
export function InfoGrid({ rows, cols }: { rows: InfoItem[][]; cols: number }) {
  return (
    <div>
      {rows.map((row, i) => (
        <div
          key={i}
          className="insx-grid"
          style={{
            gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`,
            paddingTop: i ? 24 : 0,
            ...(i < rows.length - 1 ? { paddingBottom: 24, borderBottom: '1px solid #f0f0f0' } : {}),
          }}
        >
          {row.map((f) => (
            <div key={f.label} style={{ minWidth: 0 }}>
              <div className="insx-label">{f.label}</div>
              <div className="insx-value">{f.value}</div>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export function Field({ label, required, error, children, help }: { label: ReactNode; required?: boolean; error?: string; children: ReactNode; help?: ReactNode }) {
  return (
    <div className="insx-field">
      <div className="insx-field-label">{required && <span className="req">*</span>}{label}</div>
      {children}
      {help}
      {error && <div className="insx-field-error">{error}</div>}
    </div>
  )
}

export function StatusTag({ status }: { status: string }) {
  const green = status === 'Completed' || status === 'Reviewed'
  const blue = status === 'In Progress' || status === 'Ongoing'
  return (
    <Tag color={green ? 'success' : blue ? 'processing' : undefined} style={{ margin: 0 }}>
      {status}
    </Tag>
  )
}
export const ProgressTag = ({ progress }: { progress: Progress }) => <StatusTag status={progress} />

export function ReturnToListing({ onClick }: { onClick: () => void }) {
  return <Button icon={<RollbackOutlined />} onClick={onClick}>Return to Listing</Button>
}

/** "+1" chip after the first of several values (listing Route Type / Route Code). */
export function FirstPlus({ values }: { values: string[] }) {
  if (!values.length) return <>-</>
  return <span>{values[0]}{values.length > 1 && <Tag style={{ marginLeft: 4 }}>+{values.length - 1}</Tag>}</span>
}

export const opts = (values: readonly string[]) => values.map((v) => ({ value: v, label: v }))
