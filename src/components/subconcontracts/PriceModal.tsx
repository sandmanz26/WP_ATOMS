// Add / edit a contract's price, also used when contracts are merged.
// MOVE-2570: Price Type has no default selection.

import { Button, Form, InputNumber, Modal, Radio } from 'antd'
import { PRICE_TYPES, type PriceType } from './contractsData'

export interface Price { price: number; priceType: PriceType }

export default function PriceModal({ open, title, suffix = '', initial, onCancel, onSave }: {
  open: boolean
  title: string
  /** " and Merge" when merging. */
  suffix?: string
  initial?: Partial<Price>
  onCancel: () => void
  onSave: (p: Price, confirm: boolean) => void
}) {
  const [form] = Form.useForm<Price>()
  const save = async (confirm: boolean) => {
    const v = await form.validateFields().catch(() => null)
    if (v) onSave(v, confirm)
  }
  return (
    <Modal
      open={open} title={title} zIndex={1100} destroyOnHidden onCancel={onCancel}
      footer={[
        <Button key="cancel" onClick={onCancel}>Cancel</Button>,
        <Button key="save" onClick={() => save(false)}>Save Price{suffix}</Button>,
        <Button key="confirm" type="primary" onClick={() => save(true)}>Confirm Price{suffix}</Button>,
      ]}
    >
      <Form form={form} layout="vertical" preserve={false} initialValues={initial}>
        <Form.Item name="priceType" label="Price Type" rules={[{ required: true, message: 'Please select a price type' }]}>
          <Radio.Group options={PRICE_TYPES} />
        </Form.Item>
        <Form.Item name="price" label="Contract Price" rules={[{ required: true, message: 'Please enter the contract price' }, { type: 'number', min: 0.01, message: 'Contract Price must be greater than 0' }]}>
          <InputNumber prefix="$" min={0} precision={2} controls={false} style={{ width: '100%' }} />
        </Form.Item>
      </Form>
    </Modal>
  )
}
