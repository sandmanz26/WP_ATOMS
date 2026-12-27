import { useState } from 'react'
import { Button, DatePicker, Input, Select, Tag, message } from 'antd'
import { LookTable as Table } from '../../common/LookTable'
import type { Dayjs } from 'dayjs'
import type { AppPage } from '@/App'
import type { OtherCharge, Trip } from '@/types/contract'
import { Card, Field, SectionTabs } from '../../customer/pageParts'
import ContractPage, { TABS, goTo, invoiceDay } from '../ContractPage'
import { ContractStatusTag, PriceSummary } from '../ContractParts'
import { NOW, REMARK_MAX, chargesTotal, money, parse, priceOf, tripsTotal, updateContracts, useContract } from '../contractStore'

const Locked = ({ v }: { v?: string | number }) => <Input value={v || '-'} disabled />

export default function EditBasicInformationPage({ contractId, onNavigate, onBack }: { contractId: string; onNavigate: (page: AppPage) => void; onBack: () => void }) {
  const c = useContract(contractId)
  const [remarks, setRemarks] = useState(c.contractRemark ?? '')
  const [picName, setPicName] = useState(c.picName)
  const [start, setStart] = useState<Dayjs | null>(() => parse(c.contractPeriodStart))
  const [end, setEnd] = useState<Dayjs | null>(() => (c.contractPeriodEnd ? parse(c.contractPeriodEnd) : null))
  const [tab, setTab] = useState('basic')

  const editable = c.status !== 'Ended' && c.status !== 'Voided'
  // The start date can only move while the contract has not started.
  const startEditable = editable && !parse(c.contractPeriodStart).isBefore(NOW, 'day')
  const price = priceOf(tripsTotal(c), chargesTotal(c), c.discountType, c.discount ?? 0, c.surchargeType, c.surcharge ?? 0)
  const badPeriod = !!start && !!end && end.isBefore(start, 'day')

  const save = () => {
    if (!start || badPeriod) return void message.error(start ? 'Contract End Date must be after the Contract Start Date' : 'Please fill in all required fields')
    updateContracts([c.id], { contractRemark: remarks, picName, contractPeriodStart: start.format('D MMM YYYY'), contractPeriodEnd: end ? end.format('D MMM YYYY') : null })
    message.success('Saved successfully')
    onBack()
  }

  return (
    <ContractPage
      crumb="Edit Customer Contract" title={`Edit ${c.contractNo} - Basic Information`} status={<ContractStatusTag status={c.status} />} onBack={onBack} onNavigate={onNavigate}
      actions={<><Button onClick={onBack}>Cancel</Button><Button type="primary" onClick={save}>Save</Button></>}
    >
      <SectionTabs items={TABS} active={tab} onSelect={(k) => { setTab(k); goTo(k) }} />

      <Card id="basic" title="Basic Information">
        <div className="pg-grid">
          <Field label="Contract Title" required><Locked v={c.contractTitle} /></Field>
          <Field label="Booking Type"><Locked v={c.bookingType} /></Field>
          <Field label="Price Type"><Locked v={c.priceType} /></Field>
          <Field label="Contract Start Date" required><DatePicker value={start} onChange={setStart} disabled={!startEditable} status={start ? undefined : 'error'} format="DD MMM YYYY" /></Field>
          <Field label="Contract End Date"><DatePicker value={end} onChange={setEnd} disabled={!editable} status={badPeriod ? 'error' : undefined} format="DD MMM YYYY" placeholder="No End Date" /></Field>
          <Field label="Contract Group"><Locked v={c.contractGroup} /></Field>
          <Field label="Source Quotation"><Locked /></Field>
          <Field label="Contract Remarks" span={2}>
            <Input.TextArea value={remarks} onChange={(e) => setRemarks(e.target.value)} maxLength={REMARK_MAX} showCount rows={3} disabled={!editable} style={{ marginBottom: 22 }} />
          </Field>
        </div>
      </Card>

      <Card id="customer" title="Customer Details">
        <div className="pg-grid">
          <Field label="Customer Code" required><Locked v={c.customerCode} /></Field>
          <Field label="Company Name" span={2}><Locked v={c.companyName} /></Field>
        </div>
        <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(4, minmax(0, 1fr))' }}>
          <Field label="Postal Code"><Input.Search value={c.postalCode} enterButton="Search" disabled /></Field>
          <Field label="Street Address"><Locked v={c.address} /></Field>
          <Field label="Unit No"><Locked v={c.unitNo} /></Field>
          <Field label="Building Name"><Locked v={c.buildingName} /></Field>
        </div>
        <div className="pg-grid">
          <Field label="PIC Name" required>
            <Select value={picName} onChange={setPicName} disabled={!editable} placeholder="Select" options={c.picName ? [{ label: c.picName, value: c.picName }] : []} />
          </Field>
          <Field label="PIC Email"><Locked v={c.picEmail} /></Field>
          <Field label="PIC Contact Number"><Locked v={c.picContact} /></Field>
        </div>
      </Card>

      <Card id="trips" title="Trips" extra={money(tripsTotal(c))}>
        <Table<Trip>
          size="small" rowKey="id" dataSource={c.trips} pagination={false} scroll={{ x: 960 }}
          columns={[
            { title: 'Trip Type', dataIndex: 'tripType', width: 100 },
            { title: 'Start Date', dataIndex: 'startDate', width: 120, render: (v?: string) => v || '-' },
            { title: 'End Date', dataIndex: 'endDate', width: 120, render: (v?: string) => v || '-' },
            { title: 'Start Time', dataIndex: 'startTime', width: 100 },
            { title: 'Capacity', dataIndex: 'capacity', width: 90 },
            { title: 'Active Days', dataIndex: 'activeDays' },
            { title: 'Linked Routes', dataIndex: 'linkedRoute', width: 130 },
            { title: 'Trip Status', dataIndex: 'tripStatus', width: 110, render: (v?: string) => (v ? <Tag color={v === 'Active' ? 'success' : v === 'Upcoming' ? 'processing' : undefined}>{v}</Tag> : '-') },
          ]}
        />
      </Card>

      <Card id="charges" title="Other Charges" extra={money(chargesTotal(c))}>
        <Table<OtherCharge>
          size="small" rowKey="id" dataSource={c.otherCharges} pagination={false} locale={{ emptyText: 'No other charges' }}
          columns={[
            { title: 'Item Description', dataIndex: 'description' },
            { title: 'Quantity', dataIndex: 'quantity', width: 100 },
            { title: 'Unit Price', dataIndex: 'unitPrice', width: 130, render: money },
            { title: 'Amount', dataIndex: 'amount', width: 130, render: money },
            { title: 'Item Remarks', dataIndex: 'itemRemarks', render: (v?: string) => v || '-' },
          ]}
        />
      </Card>

      <div className="pg-row" style={{ gridTemplateColumns: 'minmax(0, 1fr) 372px' }}>
        <Card title="Discount and Surcharge">
          <div className="pg-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>
            <Field label="Discount Amount"><Input prefix={c.discountType ?? '$'} value={c.discount} disabled /></Field>
            <Field label="Reason for Discount"><Locked v={c.discountReason} /></Field>
            <Field label="Surcharge Amount"><Input prefix={c.surchargeType ?? '$'} value={c.surcharge} disabled /></Field>
            <Field label="Reason for Surcharge"><Locked v={c.surchargeReason} /></Field>
          </div>
        </Card>
        <Card title="Price Summary">
          <PriceSummary term={c.bookingType === 'Term'} price={price} discountType={c.discountType} discount={c.discount ?? 0} surchargeType={c.surchargeType} surcharge={c.surcharge ?? 0} />
        </Card>
      </div>

      <Card id="payment" title="Payment Details">
        <div className="pg-grid">
          <Field label="Billing Company"><Locked v={c.billingCompany} /></Field>
          <Field label="Invoice Generation Date"><Locked v={invoiceDay(c.invoiceGenerationDate)} /></Field>
          <Field label="Invoice Date"><Locked v={invoiceDay(c.invoiceDate)} /></Field>
          <Field label="Account Payable"><Locked v={c.accountPayable} /></Field>
          <Field label="Payment Terms" required><Locked v={c.paymentTerms} /></Field>
          <Field label="Termination Notice (days)" required><Locked v={c.terminationNotice} /></Field>
        </div>
      </Card>
    </ContractPage>
  )
}
