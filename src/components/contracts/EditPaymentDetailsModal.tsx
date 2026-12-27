import { useState } from 'react'
import { Modal, Form, Select, Input, DatePicker, Tooltip, Typography, message } from 'antd'
import dayjs from 'dayjs'
import type { Dayjs } from 'dayjs'
import type { Contract } from '@/types/contract'
import { INVOICE_DAYS } from './contractStore'
import PaymentTerms, { termsMissing } from './PaymentTerms'

const { Text } = Typography

interface EditPaymentDetailsModalProps {
  open: boolean
  onClose: () => void
  contract: Contract
  onSave: (patch: Partial<Contract>) => void
}

function RequiredLabel({ children }: { children: React.ReactNode }) {
  return (
    <Text>
      <span style={{ color: '#ff4d4f', marginRight: 3 }}>*</span>
      {children}
    </Text>
  )
}

export default function EditPaymentDetailsModal({ open, onClose, contract, onSave }: EditPaymentDetailsModalProps) {
  const [form] = Form.useForm()

  const isGroupManaged = Boolean(contract.contractGroup?.trim())
  const isAdHoc = contract.bookingType === 'Ad-hoc'

  // Day-of-month values (Term / Others+per-month)
  const [invoiceGenDay, setInvoiceGenDay] = useState(contract.invoiceGenerationDate ?? '')
  const [invoiceDateDay, setInvoiceDateDay] = useState(contract.invoiceDate ?? '')

  // Date picker values (Ad-hoc / once-off)
  const [invoiceGenPicker, setInvoiceGenPicker] = useState<Dayjs | null>(
    contract.invoiceGenerationDate
      ? dayjs(contract.invoiceGenerationDate, ['D MMM YYYY', 'YYYY-MM-DD'])
      : null
  )
  const [invoiceDatePicker, setInvoiceDatePicker] = useState<Dayjs | null>(
    contract.invoiceDate
      ? dayjs(contract.invoiceDate, ['D MMM YYYY', 'YYYY-MM-DD'])
      : null
  )

  const [paymentTerms, setPaymentTerms] = useState(String(contract.paymentTerms ?? ''))
  const [terminationNotice, setTerminationNotice] = useState(String(contract.terminationNotice ?? ''))

  const groupTooltip = 'Tooltip: disable invoice & payment terms fields'

  const handleSave = () => {
    // Every field is required; invoice and payment terms are set on the group when there is one.
    const gen = isAdHoc ? invoiceGenPicker?.format('D MMM YYYY') : invoiceGenDay
    const inv = isAdHoc ? invoiceDatePicker?.format('D MMM YYYY') : invoiceDateDay
    if (!terminationNotice || (!isGroupManaged && (!gen || !inv || termsMissing(paymentTerms)))) {
      message.error('Please fill in all required fields')
      return
    }
    onSave({
      terminationNotice: Number(terminationNotice),
      ...(isGroupManaged ? {} : { invoiceGenerationDate: gen, invoiceDate: inv, paymentTerms }),
    })
    message.success('Saved successfully')
    onClose()
  }

  return (
    <Modal
      open={open}
      title="Edit Payment Details"
      onCancel={onClose}
      onOk={handleSave}
      okText="Save"
      cancelText="Cancel"
      width={640}
    >
      <Form layout="vertical" form={form} style={{ marginTop: 16 }}>

        {/* Row 1: Billing Company + Account Payable */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Form.Item label={<RequiredLabel>Billing Company</RequiredLabel>} style={{ marginBottom: 12 }}>
            <Input value={contract.billingCompany ?? '-'} disabled />
          </Form.Item>

          <Form.Item label={<RequiredLabel>Account Payable</RequiredLabel>} style={{ marginBottom: 12 }}>
            <Input value={contract.accountPayable ?? '-'} disabled />
          </Form.Item>
        </div>

        {/* Row 2: Invoice Generation Date + Invoice Date */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Form.Item label={<RequiredLabel>Invoice Generation Date</RequiredLabel>} style={{ marginBottom: 12 }}>
            <Tooltip title={isGroupManaged ? groupTooltip : undefined}>
              {isAdHoc ? (
                <DatePicker
                  value={invoiceGenPicker}
                  onChange={setInvoiceGenPicker}
                  disabled={isGroupManaged}
                  format="DD MMM YYYY"
                  style={{ width: '100%' }}
                  placeholder="Select date"
                />
              ) : (
                <Select
                  value={invoiceGenDay || undefined}
                  onChange={setInvoiceGenDay}
                  disabled={isGroupManaged}
                  placeholder="Select day"
                  options={INVOICE_DAYS}
                  style={{ width: '100%' }}
                />
              )}
            </Tooltip>
          </Form.Item>

          <Form.Item label={<RequiredLabel>Invoice Date</RequiredLabel>} style={{ marginBottom: 12 }}>
            <Tooltip title={isGroupManaged ? groupTooltip : undefined}>
              {isAdHoc ? (
                <DatePicker
                  value={invoiceDatePicker}
                  onChange={setInvoiceDatePicker}
                  disabled={isGroupManaged}
                  format="DD MMM YYYY"
                  style={{ width: '100%' }}
                  placeholder="Select date"
                />
              ) : (
                <Select
                  value={invoiceDateDay || undefined}
                  onChange={setInvoiceDateDay}
                  disabled={isGroupManaged}
                  placeholder="Select day"
                  options={INVOICE_DAYS}
                  style={{ width: '100%' }}
                />
              )}
            </Tooltip>
          </Form.Item>
        </div>

        {/* Row 3: Payment Terms + Termination Notice */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
          <Form.Item label={<RequiredLabel>Payment Terms</RequiredLabel>} style={{ marginBottom: 0 }}>
            <Tooltip title={isGroupManaged ? groupTooltip : undefined}>
              <div><PaymentTerms booking={contract.bookingType} value={paymentTerms} onChange={setPaymentTerms} disabled={isGroupManaged} /></div>
            </Tooltip>
          </Form.Item>

          <Form.Item label={<RequiredLabel>Termination Notice (days)</RequiredLabel>} style={{ marginBottom: 0 }}>
            <Input
              value={terminationNotice}
              onChange={e => setTerminationNotice(e.target.value)}
              type="number"
              min={0}
              suffix="days"
              placeholder="e.g. 30"
            />
          </Form.Item>
        </div>
      </Form>
    </Modal>
  )
}
