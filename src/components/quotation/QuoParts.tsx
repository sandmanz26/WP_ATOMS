// Small pieces shared by the Quotation screens: status tag, read-only field,
// pill tabs with error badges, confirmation modal, static toast.

import type { CSSProperties, ReactNode } from 'react'
import { Button, Modal, Segmented, Tag } from 'antd'
import { CheckCircleFilled, CloseCircleFilled, ExclamationCircleFilled, InfoCircleFilled } from '@ant-design/icons'
import type { QuotationStatus } from './quotationData'
import './quotation.css'

export function StatusTag({ status, style }: { status: QuotationStatus; style?: CSSProperties }) {
  return (
    <Tag color={status === 'Confirmed' ? 'success' : 'processing'} style={{ marginInlineEnd: 0, ...style }}>
      {status}
    </Tag>
  )
}

export function Field({ label, children, sub, style }: { label: ReactNode; children: ReactNode; sub?: ReactNode; style?: CSSProperties }) {
  return (
    <div style={{ minWidth: 0, ...style }}>
      <div className="quo-field-label">{label}</div>
      <div className="quo-field-value">{children === '' || children == null ? '-' : children}</div>
      {sub && <div className="quo-field-sub" style={{ marginBottom: 3 }}>{sub}</div>}
    </div>
  )
}

/** A row of read-only fields with the thin divider under it (drawer and details layout). */
export function FieldRow({ children, cols = 2, divider = true, style }: { children: ReactNode; cols?: number; divider?: boolean; style?: CSSProperties }) {
  return (
    <div
      style={{
        display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, columnGap: 16,
        paddingBottom: 24, marginBottom: 24, borderBottom: divider ? '1px solid #f0f0f0' : undefined, ...style,
      }}
    >
      {children}
    </div>
  )
}

export function PillTabs({ items, active, onSelect, badges }: {
  items: { key: string; title: string }[]
  active: string
  onSelect: (key: string) => void
  badges?: Partial<Record<string, number>>
}) {
  return (
    <Segmented
      block
      className="quo-pills"
      value={active}
      onChange={(v) => onSelect(v as string)}
      options={items.map((i) => ({
        value: i.key,
        label: (
          <span>
            {i.title}
            {!!badges?.[i.key] && <span className="quo-badge">{badges[i.key]}</span>}
          </span>
        ),
      }))}
    />
  )
}

/** The confirm dialog shape production uses (Modal.confirm look, with a close button). */
export function ConfirmModal({ open, tone, title, children, onCancel, onConfirm }: {
  open: boolean
  tone: 'info' | 'warning'
  title: ReactNode
  children: ReactNode
  onCancel: () => void
  onConfirm: () => void
}) {
  const Icon = tone === 'info' ? InfoCircleFilled : ExclamationCircleFilled
  return (
    <Modal open={open} width={416} footer={null} onCancel={onCancel} centered={false} style={{ top: 100 }} styles={{ content: { padding: '20px 24px' } }}>
      <div style={{ display: 'flex', gap: 12 }}>
        <Icon style={{ fontSize: 22, color: tone === 'info' ? '#1677ff' : '#faad14', alignSelf: 'flex-start', marginTop: 1 }} />
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 16, fontWeight: 600, lineHeight: '24px', color: 'rgba(0,0,0,0.88)', paddingRight: 16 }}>{title}</div>
          <div style={{ fontSize: 14, lineHeight: '22px', color: 'rgba(0,0,0,0.88)', marginTop: 8 }}>{children}</div>
        </div>
      </div>
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8, marginTop: 12 }}>
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="primary" danger={tone === 'warning'} onClick={onConfirm}>Confirm</Button>
      </div>
    </Modal>
  )
}

/** A message toast frozen on screen, for stories (the app uses antd `message`). */
export function StaticToast({ type, children, top = 17 }: { type: 'success' | 'error'; children: ReactNode; top?: number }) {
  return (
    <div
      style={{
        position: 'absolute', top, left: '50%', transform: 'translateX(-50%)', zIndex: 2000,
        background: '#fff', borderRadius: 8, padding: '9px 12px', boxShadow: '0 6px 16px rgba(0,0,0,0.08), 0 3px 6px -4px rgba(0,0,0,0.12), 0 9px 28px 8px rgba(0,0,0,0.05)',
        display: 'flex', alignItems: 'center', gap: 8, fontSize: 14, lineHeight: '22px', color: 'rgba(0,0,0,0.88)', whiteSpace: 'nowrap',
      }}
    >
      {type === 'success' ? <CheckCircleFilled style={{ color: '#52c41a', fontSize: 16 }} /> : <CloseCircleFilled style={{ color: '#ff4d4f', fontSize: 16 }} />}
      {children}
    </div>
  )
}
