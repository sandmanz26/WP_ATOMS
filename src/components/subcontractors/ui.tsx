// Shared pieces of the Sub-contractor Drivers and Sub-contractor Fleet screens.

import { useState } from 'react'
import { App, Button, DatePicker, Form, Input, Modal, Select, Tag, Timeline, Upload } from 'antd'
import { CheckCircleOutlined, CloseCircleFilled, ExclamationCircleFilled, RollbackOutlined, SearchOutlined, UploadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { DetailDrawer, FilterButton, FilterField, TwoLine, type DateRange } from '../uat'
import { ago, fmtDate, fmtDateTime, type ApprovalStatus, type DriverStatus, type HistoryEntry } from './data'
import './subcon.css'

/* ----------------------------------------------------------------- tags */

const TAG_COLOR: Record<DriverStatus | ApprovalStatus, string | undefined> = {
  Active: 'success',
  Suspended: 'warning',
  Deactivated: 'error',
  'Pending Information': undefined,
  'Pending Approval': 'processing',
  Approved: 'success',
  Rejected: 'error',
}
export function StatusTag({ status }: { status: DriverStatus | ApprovalStatus }) {
  return <Tag color={TAG_COLOR[status]}>{status}</Tag>
}

/* --------------------------------------------------------------- header */

export function ReturnButton({ onClick }: { onClick: () => void }) {
  return <Button icon={<RollbackOutlined />} onClick={onClick}>Return to Listing</Button>
}

export function DateAgo({ iso, now }: { iso?: string; now: string }) {
  return iso ? <TwoLine main={fmtDate(iso)} sub={ago(iso, now)} /> : <>-</>
}

/* ---------------------------------------------------------------- toast */

const TOAST_STYLE = { marginTop: 8 }
/** Needs the `<App>` wrapper of index.tsx, which stays mounted while the pages change. */
export const useToast = () => {
  const { message } = App.useApp()
  return {
    success: (content: string) => message.success({ content, style: TOAST_STYLE }),
    error: (content: string) => message.error({ content, style: TOAST_STYLE }),
  }
}

/* --------------------------------------------------------------- upload */

export function UploadBlock({ types }: { types: string }) {
  return (
    <div>
      <Upload multiple accept={types} beforeUpload={() => false}><Button icon={<UploadOutlined />}>Upload</Button></Upload>
      <div className="sc-help">Maximum image file size: 20MB<br />Accepted file types: {types}</div>
    </div>
  )
}

/* -------------------------------------------------------- change history */

const DOT: Record<HistoryEntry['color'], string> = { green: '#52c41a', blue: '#1677ff', red: '#ff4d4f', orange: '#faad14' }

export function HistoryDrawer({ open, name, entries, onClose, onEdit }: {
  open: boolean
  name: string
  entries: HistoryEntry[]
  onClose: () => void
  /** Drivers show an Edit button beside the title (SCD-20); vehicles do not (SCF-10). */
  onEdit?: () => void
}) {
  const [q, setQ] = useState('')
  const [range, setRange] = useState<DateRange>(null)
  const [by, setBy] = useState<string[]>([])
  const rows = entries
    .filter((e) => !q || [e.title, e.by, e.from, e.to].some((s) => s?.toLowerCase().includes(q.toLowerCase())))
    .filter((e) => inRange(e.on, range))
    .filter((e) => !by.length || by.includes(e.by))
  return (
    <DetailDrawer plain open={open} onClose={onClose} onEdit={onEdit} title={`${name}'s Change History`}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
        <Input prefix={<SearchOutlined />} placeholder="Search for changes" style={{ width: 241 }} value={q} onChange={(e) => setQ(e.target.value)} allowClear />
        <DatePicker.RangePicker placeholder={['Start Date', 'End Date']} style={{ width: 263 }} value={range} onChange={(v) => setRange(v)} />
        <FilterButton width={312} count={by.length ? 1 : 0} onClear={() => setBy([])}>
          <FilterField label="Changed By" span={2}>
            <Select mode="multiple" allowClear maxTagCount="responsive" aria-label="Changed By" value={by} onChange={setBy} options={[...new Set(entries.map((e) => e.by))].map((v) => ({ value: v, label: v }))} />
          </FilterField>
        </FilterButton>
      </div>
      <Timeline
        className="sc-history"
        mode="left"
        items={rows.map((e) => ({
          color: DOT[e.color],
          label: <><div>{fmtDateTime(e.on)}</div><b>{e.by}</b></>,
          children: (
            <div style={{ minHeight: e.from !== undefined ? 86 : 40 }}>
              <div className="sc-history-title">{e.title}</div>
              {e.from !== undefined && <div className="sc-history-line">From: <b>{e.from}</b></div>}
              {e.to !== undefined && <div className="sc-history-line">To: <b>{e.to}</b></div>}
            </div>
          ),
        }))}
      />
      <div style={{ textAlign: 'center', fontSize: 12, color: '#1677ff' }}>
        <CheckCircleOutlined style={{ marginRight: 4 }} />All {rows.length} items loaded
      </div>
    </DetailDrawer>
  )
}

/** "Last Updated On" ranges include both end days. */
export const inRange = (iso: string, r: DateRange) =>
  !r || ((!r[0] || !dayjs(iso).isBefore(r[0], 'day')) && (!r[1] || !dayjs(iso).isAfter(r[1], 'day')))

/** "Filter" heading of the wider popovers (SUB-06, SPY-10). `space` fills them to UAT's height. */
export const FilterTitle = ({ space = 0 }: { space?: number }) => (
  <b style={{ gridColumn: '1 / -1', fontSize: 16, lineHeight: '24px', fontWeight: 600, marginBottom: space }}>Filter</b>
)

/** Multi-select field of a filter popover. */
export function MultiFilter<T extends string>({ label, value, options, onChange }: { label: string; value: T[]; options: T[]; onChange: (v: T[]) => void }) {
  return (
    <FilterField label={label}>
      <Select<T[]> mode="multiple" allowClear maxTagCount="responsive" aria-label={label} value={value} onChange={onChange} options={[...new Set(options)].sort().map((o) => ({ value: o, label: o }))} />
    </FilterField>
  )
}

/* ------------------------------------------------- status confirmations */

export type StatusAction = 'suspend' | 'unsuspend' | 'deactivate'

/** Suspend / Unsuspend / Deactivate confirmation (SCD-11, 12, 15, 16). */
export function StatusDialog({ action, name, onCancel, onConfirm }: {
  action: StatusAction | null
  name: string
  onCancel: () => void
  onConfirm: (reason?: string) => void
}) {
  const [form] = Form.useForm<{ reason: string }>()
  const needsReason = action === 'suspend' || action === 'deactivate'
  const icon = action === 'suspend'
    ? <ExclamationCircleFilled style={{ color: '#faad14', fontSize: 22 }} />
    : action === 'deactivate'
      ? <CloseCircleFilled style={{ color: '#e0282e', fontSize: 22 }} />
      : <ExclamationCircleFilled style={{ color: '#262626', fontSize: 22 }} />
  const noun = action === 'suspend' ? 'suspension' : action === 'deactivate' ? 'deactivation' : 'unsuspension'
  const label = action === 'suspend' ? 'Suspend' : action === 'deactivate' ? 'Deactivate' : 'Unsuspend'

  const ok = async () => {
    if (!needsReason) { onConfirm(); return }
    try {
      const { reason } = await form.validateFields()
      onConfirm(reason.trim())
    } catch { /* the field shows its error */ }
  }

  return (
    <Modal
      open={!!action}
      className="sc-dialog"
      width={700}
      zIndex={1100}
      onCancel={onCancel}
      destroyOnHidden
      title={<>{icon}<span>Confirm {noun} of {name}?</span></>}
      footer={
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: needsReason ? 64 : 0 }}>
          <Button onClick={onCancel}>Cancel</Button>
          <Button type="primary" danger={action === 'deactivate'} onClick={ok}>{label}</Button>
        </div>
      }
    >
      <div className="sc-dialog-body" style={{ marginTop: 26 }}>
        {action === 'unsuspend' ? (
          <p>Upon unsuspension, you will <u>be able to assign trips</u> to {name}.</p>
        ) : (
          <>
            <p>There are currently no active trips assigned to {name}.</p>
            {action === 'suspend'
              ? <p>Upon suspension, <u>you will not be able to assign trips</u> to {name}.</p>
              : <p>Upon deactivation, you will <u>not be able to assign trips</u> to {name}, and it cannot be reactivated.</p>}
            <p>To proceed, please provide the reason for {noun}.</p>
            <Form form={form} preserve={false}>
              <Form.Item name="reason" style={{ marginBottom: 0 }} rules={[{ required: true, whitespace: true, message: `Please input reason for ${noun}` }]}>
                <Input.TextArea autoSize={{ minRows: 1, maxRows: 4 }} maxLength={100} showCount placeholder="e.g. Fail to turn up 3 times in a row" />
              </Form.Item>
            </Form>
          </>
        )}
      </div>
    </Modal>
  )
}
