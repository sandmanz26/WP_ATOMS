// Edit Billing Company and Attach Invoice, from a voucher's Actions menu. No UAT screenshot shows
// these two; the fields are the minimum the menu labels promise.

import { useState } from 'react'
import { Button, Form, Modal, Select, Upload, type UploadFile } from 'antd'
import { UploadOutlined } from '@ant-design/icons'
import { BILLING_COMPANIES } from './paymentsData'

export function BillingCompanyModal({ open, value, onCancel, onSave }: { open: boolean; value?: string; onCancel: () => void; onSave: (company: string) => void }) {
  const [form] = Form.useForm<{ company: string }>()
  return (
    <Modal open={open} title="Edit Billing Company" okText="Save" zIndex={1100} destroyOnHidden onCancel={onCancel} onOk={() => form.submit()}>
      <Form form={form} layout="vertical" preserve={false} initialValues={{ company: value }} onFinish={(v) => onSave(v.company)}>
        <Form.Item name="company" label="Billing Company" rules={[{ required: true, message: 'Please select a billing company' }]}>
          <Select aria-label="Billing Company" placeholder="Select billing company" options={BILLING_COMPANIES.map((c) => ({ value: c, label: c }))} />
        </Form.Item>
      </Form>
    </Modal>
  )
}

export function InvoiceModal({ open, onCancel, onSave }: { open: boolean; onCancel: () => void; onSave: (name: string) => void }) {
  const [files, setFiles] = useState<UploadFile[]>([])
  const [error, setError] = useState(false)
  return (
    <Modal
      open={open} title="Attach Invoice" okText="Save" zIndex={1100} destroyOnHidden onCancel={onCancel}
      afterClose={() => { setFiles([]); setError(false) }}
      onOk={() => (files.length ? onSave(files[0].name) : setError(true))}
    >
      <Form layout="vertical">
        <Form.Item label="Invoice" required validateStatus={error ? 'error' : undefined} help={error ? 'Please upload an invoice' : undefined}>
          <Upload accept="application/pdf,image/png,image/jpeg" maxCount={1} fileList={files} beforeUpload={() => false} onChange={(e) => { setFiles(e.fileList); setError(false) }}>
            <Button icon={<UploadOutlined />}>Upload</Button>
          </Upload>
        </Form.Item>
      </Form>
    </Modal>
  )
}
