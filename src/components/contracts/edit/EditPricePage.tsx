import { useState } from 'react'
import { Button, DatePicker, Form, Input, Modal, Select, Space, message } from 'antd'
import { LookTable as Table } from '../../common/LookTable'
import type { Dayjs } from 'dayjs'
import type { AppPage } from '@/App'
import type { OtherCharge, Trip } from '@/types/contract'
import { Card, Field } from '../../customer/pageParts'
import ContractPage, { invoiceDay } from '../ContractPage'
import { ContractStatusTag, PriceSummary } from '../ContractParts'
import { ME, chargesTotal, fmtDate, money, priceOf, tripsTotal, updateContracts, useContract } from '../contractStore'

type Unit = '$' | '%'
const Locked = ({ v }: { v?: string | number }) => <Input value={v || '-'} disabled />

/** Amount with a $ / % switch, and its reason (needs an amount first). */
function Adjustment({ name, unit, onUnit, value, onValue, reason, onReason }: {
  name: string; unit: Unit; onUnit: (u: Unit) => void; value: string; onValue: (v: string) => void; reason: string; onReason: (v: string) => void
}) {
  return (
    <>
      <Field label={`${name} Amount`}>
        <Space.Compact block>
          <Select value={unit} onChange={onUnit} style={{ width: 64 }} aria-label={`${name} unit`} options={[{ value: '$', label: '$' }, { value: '%', label: '%' }]} />
          <Input type="number" min={0} placeholder="0" value={value} onChange={(e) => onValue(e.target.value)} />
        </Space.Compact>
      </Field>
      <Field label={`Reason for ${name}`}><Input value={reason} onChange={(e) => onReason(e.target.value)} maxLength={120} showCount disabled={!value} /></Field>
    </>
  )
}

export default function EditPricePage({ contractId, onNavigate, onBack }: { contractId: string; onNavigate: (page: AppPage) => void; onBack: () => void }) {
  const c = useContract(contractId)
  const [trips, setTrips] = useState<Trip[]>(c.trips)
  const [charges, setCharges] = useState<OtherCharge[]>(c.otherCharges)
  const [dUnit, setDUnit] = useState<Unit>(c.discountType ?? '$')
  const [discount, setDiscount] = useState(String(c.discount ?? ''))
  const [dReason, setDReason] = useState(c.discountReason ?? '')
  const [sUnit, setSUnit] = useState<Unit>(c.surchargeType ?? '$')
  const [surcharge, setSurcharge] = useState(String(c.surcharge ?? ''))
  const [sReason, setSReason] = useState(c.surchargeReason ?? '')
  const [confirm, setConfirm] = useState(false)
  const [form] = Form.useForm<{ effectiveDate: Dayjs; reason: string }>()

  // PRD: trip prices are editable for Per Trip and Per Month.
  const tripEditable = c.priceType === 'Per Trip' || c.priceType === 'Per Month'
  const next = { ...c, trips, otherCharges: charges }
  const price = priceOf(tripsTotal(next), chargesTotal(next), dUnit, +discount || 0, sUnit, +surcharge || 0)

  const setCharge = (id: string, patch: Partial<OtherCharge>) => setCharges((list) => list.map((o) => {
    if (o.id !== id) return o
    const x = { ...o, ...patch }
    return { ...x, amount: x.quantity * (x.unitPrice ?? 0) }
  }))

  const save = async () => {
    const v = await form.validateFields().catch(() => null)
    if (!v) return
    // One line per kind of change, as UAT lists them: the trips whose price changed, with the new price first.
    const adjusted = (u: Unit, amount: string) => (u === '%' ? `${+amount || 0}%` : money(+amount || 0))
    const same = (a: OtherCharge, b?: OtherCharge) => !!b && a.quantity === b.quantity && a.unitPrice === b.unitPrice
    const changes = ([
      ['Trips', trips.filter((t) => t.tripPrice !== c.trips.find((x) => x.id === t.id)?.tripPrice).map((t) => `[${money(t.tripPrice)}] ${t.tripDescription ?? t.linkedRoute}`).join('; ')],
      ['Other Charges', charges.filter((o) => !same(o, c.otherCharges.find((x) => x.id === o.id))).map((o) => `[${money(o.quantity * (o.unitPrice ?? 0))}] ${o.description}`).join('; ')],
      ['Discount', (+discount || 0) !== (c.discount ?? 0) || dUnit !== (c.discountType ?? '$') || dReason.trim() !== (c.discountReason ?? '') ? adjusted(dUnit, discount) : ''],
      ['Surcharge', (+surcharge || 0) !== (c.surcharge ?? 0) || sUnit !== (c.surchargeType ?? '$') || sReason.trim() !== (c.surchargeReason ?? '') ? adjusted(sUnit, surcharge) : ''],
    ] as const).filter(([, made]) => made)
    updateContracts([c.id], {
      trips, otherCharges: charges, price: price.total,
      discountType: dUnit, discount: +discount || 0, discountReason: dReason, surchargeType: sUnit, surcharge: +surcharge || 0, surchargeReason: sReason,
      priceEdits: [...changes.map(([editType, editMade], i) => ({ id: `edit-${(c.priceEdits?.length ?? 0) + i + 1}`, effectiveDate: v.effectiveDate.format('D MMM YYYY'), editType, editMade, why: { Discount: dReason, Surcharge: sReason }[editType as string]?.trim() || undefined, reason: v.reason, addedBy: ME })), ...(c.priceEdits ?? [])],
    })
    message.success('Price edits saved successfully')
    onBack()
  }

  return (
    <ContractPage
      crumb="Edit Customer Contract" title={`Edit ${c.contractNo} - Price`} status={<ContractStatusTag status={c.status} />} onBack={onBack} onNavigate={onNavigate}
      actions={<><Button onClick={onBack}>Cancel</Button><Button type="primary" onClick={() => setConfirm(true)}>Save</Button></>}
    >
      <Card title="Basic Information">
        <div className="pg-grid">
          <Field label="Contract Title"><Locked v={c.contractTitle} /></Field>
          <Field label="Booking Type"><Locked v={c.bookingType} /></Field>
          <Field label="Price Type"><Locked v={c.priceType} /></Field>
          <Field label="Contract Start Date"><Locked v={fmtDate(c.contractPeriodStart)} /></Field>
          <Field label="Contract End Date"><Locked v={c.contractPeriodEnd ? fmtDate(c.contractPeriodEnd) : 'No End Date'} /></Field>
          <Field label="Contract Group"><Locked v={c.contractGroup} /></Field>
        </div>
      </Card>

      <Card title="Customer Details">
        <div className="pg-grid">
          <Field label="Customer Code"><Locked v={c.customerCode} /></Field>
          <Field label="Company Name"><Locked v={c.companyName} /></Field>
          <Field label="PIC Name"><Locked v={c.picName} /></Field>
          <Field label="PIC Email"><Locked v={c.picEmail} /></Field>
          <Field label="PIC Contact Number"><Locked v={c.picContact} /></Field>
        </div>
      </Card>

      <Card title="Trips" extra={money(tripsTotal(next))}>
        <Table<Trip>
          size="small" rowKey="id" dataSource={trips} pagination={false} scroll={{ x: 960 }}
          columns={[
            { title: 'Trip Type', dataIndex: 'tripType', width: 100 },
            { title: 'Start Date', dataIndex: 'startDate', width: 120, render: (v?: string) => v || '-' },
            { title: 'Start Time', dataIndex: 'startTime', width: 110 },
            { title: 'Capacity', dataIndex: 'capacity', width: 90 },
            { title: 'Linked Routes', dataIndex: 'linkedRoute', width: 130 },
            { title: 'Active Days', dataIndex: 'activeDays' },
            {
              title: 'Trip Price', dataIndex: 'tripPrice', width: 150,
              render: (v: number | null | undefined, t) => (tripEditable
                ? <Input prefix="$" type="number" min={0} placeholder="0.00" aria-label="Trip Price" value={v ?? ''} onChange={(e) => setTrips((l) => l.map((x) => (x.id === t.id ? { ...x, tripPrice: e.target.value === '' ? null : +e.target.value } : x)))} />
                : money(v)),
            },
          ]}
        />
      </Card>

      <Card title="Other Charges" extra={money(chargesTotal(next))}>
        <Table<OtherCharge>
          size="small" rowKey="id" dataSource={charges} pagination={false}
          columns={[
            { title: 'Item Description', dataIndex: 'description', render: (v, o) => <Input aria-label="Item Description" value={v} onChange={(e) => setCharge(o.id, { description: e.target.value })} /> },
            { title: 'Quantity', dataIndex: 'quantity', width: 120, render: (v, o) => <Input type="number" min={0} aria-label="Quantity" value={v} onChange={(e) => setCharge(o.id, { quantity: +e.target.value })} /> },
            { title: 'Unit Price', dataIndex: 'unitPrice', width: 150, render: (v, o) => <Input prefix="$" type="number" min={0} placeholder="0.00" aria-label="Unit Price" value={v ?? ''} onChange={(e) => setCharge(o.id, { unitPrice: +e.target.value })} /> },
            { title: 'Amount', width: 140, render: (_, o) => money(o.quantity * (o.unitPrice ?? 0)) },
            { title: 'Item Remarks', dataIndex: 'itemRemarks', render: (v, o) => <Input aria-label="Item Remarks" value={v} onChange={(e) => setCharge(o.id, { itemRemarks: e.target.value })} /> },
          ]}
        />
      </Card>

      <div className="pg-row" style={{ gridTemplateColumns: 'minmax(0, 1fr) 372px' }}>
        <Card title="Discount and Surcharge">
          <div className="pg-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <Adjustment name="Discount" unit={dUnit} onUnit={setDUnit} value={discount} onValue={setDiscount} reason={dReason} onReason={setDReason} />
            <Adjustment name="Surcharge" unit={sUnit} onUnit={setSUnit} value={surcharge} onValue={setSurcharge} reason={sReason} onReason={setSReason} />
          </div>
        </Card>
        <Card title="Price Summary">
          <PriceSummary term={c.bookingType === 'Term'} price={price} discountType={dUnit} discount={+discount || 0} surchargeType={sUnit} surcharge={+surcharge || 0} />
        </Card>
      </div>

      <Card title="Payment Details">
        <div className="pg-grid">
          <Field label="Billing Company"><Locked v={c.billingCompany} /></Field>
          <Field label="Invoice Generation Date"><Locked v={invoiceDay(c.invoiceGenerationDate)} /></Field>
          <Field label="Invoice Date"><Locked v={invoiceDay(c.invoiceDate)} /></Field>
          <Field label="Account Payable"><Locked v={c.accountPayable} /></Field>
          <Field label="Payment Terms"><Locked v={c.paymentTerms} /></Field>
          <Field label="Termination Notice (days)"><Locked v={c.terminationNotice} /></Field>
        </div>
      </Card>

      <Modal open={confirm} title="Confirm Price Edit" okText="Save" onOk={save} onCancel={() => setConfirm(false)} width={480}>
        <Form form={form} layout="vertical">
          <Form.Item label="Edit Effective Date" name="effectiveDate" rules={[{ required: true, message: 'Effective date is required' }]}>
            <DatePicker format="DD MMM YYYY" style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item label="Reason for Price Change" name="reason" rules={[{ required: true, message: 'Reason is required' }]}>
            <Input.TextArea maxLength={120} showCount rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </ContractPage>
  )
}
