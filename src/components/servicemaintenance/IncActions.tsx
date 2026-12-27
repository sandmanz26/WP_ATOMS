// The Incident Actions menu (INC-ACT-01) and its dialogs, shared by the drawer and the details page.

import { useState } from 'react'
import { Button, DatePicker, InputNumber, Input, Modal, TimePicker, Upload, message } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import type { MenuProps } from 'antd'
import { DeleteOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { ConfirmDialog } from './SmParts'
import { HistoryDrawer } from './ui'
import { UNRESOLVED, claimStatusOf, type Incident, type TaxiClaim } from './incData'
import { fmtDate } from './smData'

export type IncAction = 'resolve' | 'reopen' | 'cancel' | 'claims'
export interface IncActionState { dialog?: IncAction; historyOpen?: boolean }

/** `onHistory` replaces the built-in history drawer (the listing closes its incident drawer first). */
export function useIncActions(inc: Incident, onAct: (action: IncAction, claims?: TaxiClaim[]) => void, initial?: IncActionState, onHistory?: () => void) {
  const [dialog, setDialog] = useState<IncAction | undefined>(initial?.dialog)
  const [historyOpen, setHistoryOpen] = useState(!!initial?.historyOpen)
  const [claims, setClaims] = useState<TaxiClaim[]>(inc.taxiClaims)
  const open = UNRESOLVED.includes(inc.status)

  const download = () => {
    const rows = [
      ['Incident No.', inc.no], ['Status', inc.status], ['Reported Date', fmtDate(inc.reportedDate)], ['Incident Date', fmtDate(inc.incidentDate)],
      ['Liable Party', inc.liableParty], ['Incident Category', inc.categories.map((c) => `${c.category} (${c.offence})`).join('; ')],
      ['Remarks', inc.remarks || '-'],
    ]
    const csv = rows.map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    Object.assign(document.createElement('a'), { href: url, download: `${inc.no}.csv` }).click()
    URL.revokeObjectURL(url)
  }

  const items: MenuProps['items'] = [
    { key: 'claims', label: 'Manage Taxi Claims', onClick: () => { setClaims(inc.taxiClaims); setDialog('claims') } },
    { key: 'resolve', label: 'Mark as Resolved', disabled: !open, onClick: () => setDialog('resolve') },
    { key: 'reopen', label: 'Reopen', disabled: open, onClick: () => setDialog('reopen') },
    { type: 'divider' },
    { key: 'cancel', label: 'Cancel', danger: open, disabled: !open, onClick: () => setDialog('cancel') },
    { key: 'download', label: 'Download', onClick: download },
    { key: 'history', label: 'View Change History', onClick: () => (onHistory ? onHistory() : setHistoryOpen(true)) },
  ]

  const close = () => setDialog(undefined)
  const done = (a: IncAction) => { close(); onAct(a, a === 'claims' ? claims : undefined) }
  const claim = (i: number, p: Partial<TaxiClaim>) => setClaims(claims.map((c, j) => (j === i ? { ...c, ...p } : c)))

  const modals = (
    <>
      <ConfirmDialog open={dialog === 'resolve'} title={`Mark ${inc.no} as Resolved`} confirmText="Confirm"
        text={`Please confirm if you would like to mark ${inc.no} as resolved.`} onCancel={close} onConfirm={() => done('resolve')} />
      <ConfirmDialog open={dialog === 'reopen'} title={`Reopen ${inc.no}`}
        text={`Please confirm if you would like to reopen ${inc.no}.`} onCancel={close} onConfirm={() => done('reopen')} />
      <ConfirmDialog open={dialog === 'cancel'} danger title={`Cancel ${inc.no}`}
        text={`This action cannot be undone. Please confirm if you would like to cancel ${inc.no}.`} onCancel={close} onConfirm={() => done('cancel')} />
      <Modal open={dialog === 'claims'} title="Manage Taxi Claims" width={1240} okText="Save" onCancel={close} onOk={() => done('claims')}>
        <Table<TaxiClaim>
          size="small" pagination={false} rowKey={(c) => String((c as TaxiClaim & { _k: number })._k)} dataSource={claims.map((c, k) => ({ ...c, _k: k }))}
          columns={[
            { title: 'Claim Date', render: (_, c, i) => <DatePicker format="DD MMM YYYY" value={dayjs(c.claimDate)} allowClear={false} onChange={(d) => d && claim(i, { claimDate: d.format('YYYY-MM-DD') })} /> },
            { title: 'Receipt Date', render: (_, c, i) => <DatePicker format="DD MMM YYYY" value={dayjs(c.receipt)} allowClear={false} onChange={(d) => d && claim(i, { receipt: `${d.format('YYYY-MM-DD')}${c.receipt.slice(10)}` })} /> },
            { title: 'Receipt Time', render: (_, c, i) => <TimePicker format="h:mm A" use12Hours value={dayjs(c.receipt)} allowClear={false} onChange={(d) => d && claim(i, { receipt: `${c.receipt.slice(0, 10)}T${d.format('HH:mm')}:00` })} /> },
            { title: 'Amount', render: (_, c, i) => <InputNumber prefix="$" min={0} value={c.amount} onChange={(n) => claim(i, { amount: Number(n ?? 0) })} /> },
            {
              title: 'Attachment', width: 170,
              render: (_, c, i) => (
                <Upload accept=".jpg,.jpeg,.png,.pdf" showUploadList={false} beforeUpload={(f) => { if (f.size > 2 * 1024 * 1024) message.error('File size exceeds 2MB'); else claim(i, { attachment: f.name }); return false }}>
                  <Button icon={<UploadOutlined />} title={c.attachment} style={{ maxWidth: 154 }}><span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.attachment && c.attachment !== '-' ? c.attachment : 'Upload'}</span></Button>
                </Upload>
              ),
            },
            { title: 'Remarks', render: (_, c, i) => <Input maxLength={120} value={c.remarks} onChange={(e) => claim(i, { remarks: e.target.value })} /> },
            { title: 'Payment Voucher No', render: (_, c, i) => <Input aria-label="Payment Voucher No" value={c.voucher === '-' ? '' : c.voucher} onChange={(e) => claim(i, { voucher: e.target.value || '-', status: claimStatusOf(e.target.value) })} /> },
            { title: 'Payment Status', width: 120, render: (_, c) => c.status },
            { title: 'Action', width: 64, render: (_, __, i) => <Button type="text" aria-label="Remove claim" icon={<DeleteOutlined />} onClick={() => setClaims(claims.filter((_, j) => j !== i))} /> },
          ]}
        />
        <Button type="dashed" block icon={<PlusOutlined />} style={{ marginTop: 12 }}
          onClick={() => setClaims([...claims, { claimDate: '2026-12-07', receipt: '2026-12-07T08:00:00', amount: 0, attachment: '-', remarks: '', voucher: '-', status: 'Unpaid' }])}>
          Add Taxi Claim
        </Button>
      </Modal>
      <HistoryDrawer open={historyOpen} width={600} title={`${inc.no}'s Change History`} items={inc.history} onClose={() => setHistoryOpen(false)} />
    </>
  )
  return { items, modals }
}
