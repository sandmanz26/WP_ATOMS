// Add Adjustment modal (SPY-06 … SPY-08): Deduct Payment / Additional Payment tabs, Reason for
// Adjustment (required, 120 chars), Incident Report, Amount (required, > 0) with a "-" / "+" addon.

import { useState } from 'react'
import { Button, Form, Input, InputNumber, Modal, Select, Space, Tabs } from 'antd'
import { INCIDENT_REPORTS, type Adjustment } from './paymentsData'

type Values = { reason?: string; incident?: string; amount?: number }

export default function AdjustmentModal({ open, onCancel, onSave }: {
  open: boolean
  onCancel: () => void
  onSave: (a: Adjustment) => void
}) {
  const [form] = Form.useForm<Values>()
  const [kind, setKind] = useState<Adjustment['kind']>('deduct')

  const save = async () => {
    try {
      const v = await form.validateFields()
      onSave({ kind, reason: (v.reason ?? '').trim(), incident: v.incident, amount: v.amount ?? 0 })
    } catch { /* fields show their errors */ }
  }

  return (
    <Modal
      open={open} onCancel={onCancel} width={552} destroyOnHidden title="Add Adjustment" zIndex={1100}
      afterOpenChange={(o) => { if (!o) setKind('deduct') }}
      footer={(
        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <Button onClick={onCancel}>Cancel</Button>
          <Button type="primary" onClick={save}>Save</Button>
        </div>
      )}
    >
      <Tabs
        activeKey={kind} onChange={(k) => setKind(k as Adjustment['kind'])}
        items={[{ key: 'deduct', label: 'Deduct Payment' }, { key: 'additional', label: 'Additional Payment' }]}
      />
      <Form form={form} layout="vertical" preserve={false} initialValues={{ amount: 0 }}>
        <Form.Item name="reason" label="Reason for Adjustment" style={{ marginBottom: 32 }} rules={[{ required: true, whitespace: true, message: 'Please enter Reason for Adjustment' }]}>
          <Input.TextArea placeholder="Enter reason for adjustment" maxLength={120} showCount rows={3} />
        </Form.Item>
        <Form.Item name="incident" label="Incident Report">
          <Select placeholder="Select incident report" allowClear options={INCIDENT_REPORTS.map((x) => ({ value: x, label: x }))} />
        </Form.Item>
        <Form.Item
          name="amount" label="Amount" required
          rules={[{ validator: (_, val) => ((val ?? 0) > 0 ? Promise.resolve() : Promise.reject(new Error('Amount must be greater than 0'))) }]}
        >
          <AmountInput deduct={kind === 'deduct'} />
        </Form.Item>
      </Form>
    </Modal>
  )
}

/** Form.Item passes id, value and onChange; the sign box sits in front of the field. */
function AmountInput({ deduct, ...field }: { deduct: boolean; id?: string; value?: number; onChange?: (v: number | null) => void }) {
  return (
    <Space.Compact style={{ width: '100%' }}>
      <Button tabIndex={-1} style={{ pointerEvents: 'none' }}>{deduct ? '-' : '+'}</Button>
      <InputNumber {...field} className={deduct ? 'spy-deduct' : undefined} aria-label="Amount" prefix="$" min={0} precision={2} controls={false} style={{ flex: 1 }} />
    </Space.Compact>
  )
}
