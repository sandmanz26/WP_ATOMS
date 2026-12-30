import { useState } from 'react'
import { Button, Dropdown } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import { DownOutlined } from '@ant-design/icons'
import type { AppPage } from '@/App'
import type { OtherCharge, Trip } from '@/types/contract'
import { TwoLine } from '../uat'
import { Card, InfoGrid, SectionTabs } from '../customer/pageParts'
import { DesignPanel } from '../detailmix/MixPanel'
import { CONTRACT_SAMPLES } from './samples'
import PageMix from './conmix/PageMix'
import { TripActions, TripActs, TripStatusTag } from './conmix/tripacts'
import { pageAudit } from './conmix/audit'
import { HeadRows } from './conmix/HeadRows'
import { DRAWER, LINK } from './conmix/mix'
import ContractPage, { TABS, goTo, invoiceDay } from './ContractPage'
import { ContractStatusTag, PriceHistoryTable, PriceSummary, useContractActions } from './ContractParts'
import { ago, chargesTotal, fmtStamp, money, parse, period, priceOf, tripsTotal, useContract } from './contractStore'

const stamp = (s: string) => <TwoLine main={fmtStamp(s)} sub={ago(s)} />
const day = (s?: string) => (s ? parse(s).valueOf() || 0 : 0)

/** Minutes since midnight of "7:10 AM". */
const clock = (s: string) => { const m = s.match(/(\d+):(\d+)\s*([AP])/i); return m ? (Number(m[1]) % 12 + (m[3].toUpperCase() === 'P' ? 12 : 0)) * 60 + Number(m[2]) : 0 }

export default function ContractDetailPage({ contractId, onNavigate, onBack }: {
  contractId: string
  onNavigate: (page: AppPage) => void
  onBack: () => void
}) {
  const c = CONTRACT_SAMPLES.useShown(useContract(contractId))
  const [tab, setTab] = useState('basic')
  const { actions, editItems, modals } = useContractActions(c, onNavigate, () => goTo('price-history'))
  const price = priceOf(tripsTotal(c), chargesTotal(c), c.discountType, c.discount ?? 0, c.surchargeType, c.surcharge ?? 0)
  const tabs = TABS.filter((t) => (t.key !== 'trips' || c.trips.length) && (t.key !== 'charges' || c.otherCharges.length))

  // Opt-in styles; off shows the UAT page below.
  const { on, mix } = LINK.use()
  const panel = (
    <DesignPanel def={DRAWER} link={LINK} audit={pageAudit(mix)} store="contracts.page.panel" samples={CONTRACT_SAMPLES} top={<HeadRows c={c} mix={mix} page />} />
  )
  if (on) {
    return (
      <ContractPage bare crumb="Customer Contract Details" title={c.contractNo} actions={null} onBack={onBack} onNavigate={onNavigate}>
        <TripActions c={c} onNavigate={onNavigate}><PageMix c={c} mix={mix} actions={actions} editItems={editItems} /></TripActions>
        {modals}
        {panel}
      </ContractPage>
    )
  }

  return (
    <ContractPage
      crumb="Customer Contract Details" title={c.contractNo} status={<ContractStatusTag status={c.status} />} onBack={onBack} onNavigate={onNavigate}
      actions={(
        <>
          <Dropdown menu={actions} trigger={['click']} placement="bottomRight"><Button>Actions <DownOutlined /></Button></Dropdown>
          <Dropdown menu={editItems} trigger={['click']} placement="bottomRight"><Button type="primary">Edit <DownOutlined /></Button></Dropdown>
        </>
      )}
    >
      <SectionTabs items={tabs} active={tab} onSelect={(k) => { setTab(k); goTo(k) }} />

      <div className="pg-row" style={{ gridTemplateColumns: 'minmax(0, 1fr) 372px' }}>
        <Card id="basic" title="Basic Information">
          <InfoGrid cols={2} items={[
            { label: 'Contract Title', value: c.contractTitle, span: 2 },
            { label: 'Booking Type', value: c.bookingType },
            { label: 'Price Type', value: c.priceType },
            { label: 'Contract Period', value: period(c) },
            { label: 'Contract Group', value: c.contractGroup },
            { label: 'Source Quotation', value: '-' },
            { label: 'Contract Remarks', value: c.contractRemark },
          ]} />
        </Card>
        <Card title="Price Summary">
          <PriceSummary term={c.bookingType === 'Term'} price={price} discountType={c.discountType} discount={c.discount ?? 0} surchargeType={c.surchargeType} surcharge={c.surcharge ?? 0} />
        </Card>
      </div>

      <Card id="customer" title="Customer Details">
        <InfoGrid items={[
          { label: 'Customer Code', value: c.customerCode },
          { label: 'Company Name', value: c.companyName },
          { label: 'PIC Name', value: c.picName },
          { label: 'PIC Contact Number', value: c.picContact },
          { label: 'PIC Email', value: c.picEmail },
          { label: 'Address', value: [c.address, c.unitNo, c.buildingName].filter(Boolean).join(', ') },
        ]} />
      </Card>

      {c.trips.length > 0 && (
        <Card id="trips" title="Trips" extra={money(tripsTotal(c))}>
          <TripActions c={c} onNavigate={onNavigate}><Table<Trip>
            size="small" rowKey="id" dataSource={c.trips} pagination={false} scroll={{ x: 1100 }} showSorterTooltip={false}
            columns={[
              { title: 'Trip Type', dataIndex: 'tripType', width: 100 },
              { title: 'Start Date', dataIndex: 'startDate', width: 120, sorter: (a, b) => day(a.startDate) - day(b.startDate), render: (v?: string) => v || '-' },
              { title: 'End Date', dataIndex: 'endDate', width: 120, render: (v?: string) => v || '-' },
              { title: 'Start Time', dataIndex: 'startTime', width: 120, sorter: (a, b) => clock(a.startTime) - clock(b.startTime) },
              { title: 'Capacity', dataIndex: 'capacity', width: 90 },
              { title: 'Active Days', dataIndex: 'activeDays' },
              { title: 'Trip Description', dataIndex: 'tripDescription', render: (v?: string) => v || '-' },
              // MOVE-2593: no Trip Price where the price is per day or a lump sum.
              ...(/day|lump/i.test(c.priceType ?? '') ? [] : [{ title: 'Trip Price', dataIndex: 'tripPrice', width: 110, render: (v?: number | null) => money(v) }]),
              { title: 'Trip Status', dataIndex: 'tripStatus', width: 110, render: (v?: string) => <TripStatusTag status={v} /> },
              { title: 'Actions', width: 90, render: (_, t) => <TripActs t={t} /> },
            ]}
          /></TripActions>
        </Card>
      )}

      {c.otherCharges.length > 0 && (
        <Card id="charges" title="Other Charges" extra={money(chargesTotal(c))}>
          <Table<OtherCharge>
            size="small" rowKey="id" dataSource={c.otherCharges} pagination={false}
            columns={[
              { title: 'Item Description', dataIndex: 'description' },
              { title: 'Quantity', dataIndex: 'quantity', width: 100 },
              { title: 'Unit Price', dataIndex: 'unitPrice', width: 130, render: money },
              { title: 'Amount', dataIndex: 'amount', width: 130, render: money },
              { title: 'Item Remarks', dataIndex: 'itemRemarks', render: (v?: string) => v || '-' },
            ]}
          />
        </Card>
      )}

      <Card id="payment" title="Payment Details">
        <InfoGrid items={[
          { label: 'Billing Company', value: c.billingCompany },
          { label: 'Invoice Generation Date', value: invoiceDay(c.invoiceGenerationDate) },
          { label: 'Invoice Date', value: invoiceDay(c.invoiceDate) },
          { label: 'Account Payable', value: c.accountPayable },
          { label: 'Payment Terms', value: c.paymentTerms },
          { label: 'Termination Notice', value: c.terminationNotice != null ? `${c.terminationNotice} days` : '-' },
        ]} />
      </Card>

      <Card id="price-history" title="Price Change History"><PriceHistoryTable contract={c} /></Card>

      <Card title="Additional Information">
        <InfoGrid cols={4} items={[
          { label: 'Last Updated On', value: stamp(c.lastUpdatedOn) },
          { label: 'Last Updated By', value: c.lastUpdatedBy },
          { label: 'Created On', value: stamp(c.createdOn) },
          { label: 'Created By', value: c.createdBy },
          ...(c.voided ? [
            { label: 'Voided On', value: stamp(c.voided.on) },
            { label: 'Voided By', value: c.voided.by },
            { label: 'Reason for Voiding', value: c.voided.reason, span: 2 },
          ] : []),
        ]} />
      </Card>
      {modals}
      {panel}
    </ContractPage>
  )
}
