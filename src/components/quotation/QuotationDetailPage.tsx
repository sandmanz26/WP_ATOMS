// Quotation full details (QUO-33 basic, QUO-34 trips). Title, actions and
// pill tabs stay put; the cards scroll and the tabs follow.

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button, Modal } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import { EyeOutlined } from '@ant-design/icons'
import { PageTitle } from '../customer/pageParts'
import { Field, FieldRow, PillTabs, StatusTag } from './QuoParts'
import QuotationActions, { type ActionsInitial } from './QuotationActions'
import { SummaryCard } from './QuotationFormPage'
import {
  PRICE_UNIT, agoLabel, contractPeriod, fmtDate, fmtStamp, kindOf, money, totals, tripTime,
  type QuoTrip, type Quotation,
} from './quotationData'

type Tab = 'basic' | 'customer' | 'trips' | 'charges' | 'discount' | 'payment' | 'additional'
const TITLES: Record<Tab, string> = {
  basic: 'Basic Information', customer: 'Customer Detail', trips: 'Trips', charges: 'Other Charges',
  discount: 'Discount and Surcharge', payment: 'Payment Details', additional: 'Additional Information',
}

export interface DetailInitial {
  active?: Tab
  scrollTop?: number
  /** Scroll so this section's card sits this many px below the top of the scroll area. */
  scrollTo?: { section: string; offset: number }
  actions?: ActionsInitial
}

const addressOf = (q: Quotation) => [q.streetAddress, q.unitNo, q.buildingName, q.postalCode && `Singapore ${q.postalCode}`].filter(Boolean).join(', ')
const amount = (v?: number, unit?: '$' | '%') => (unit === '%' ? `${v ?? 0}%` : money(v ?? 0))

export default function QuotationDetailPage({ quotation: q, initial, onEdit, onConfirm, onDuplicate, onDelete, onDownload }: {
  quotation: Quotation
  initial?: DetailInitial
  onEdit: () => void
  onConfirm: () => void
  onDuplicate: () => void
  onDelete: () => void
  onDownload: () => void
}) {
  const tabs: Tab[] = [
    'basic', 'customer',
    ...(q.bookingType !== null ? ['trips' as Tab] : []),
    ...(q.otherCharges.length ? ['charges' as Tab] : []),
    'discount', 'payment', 'additional',
  ]
  const [active, setActive] = useState<Tab>(initial?.active ?? 'basic')
  const [viewTrip, setViewTrip] = useState<QuoTrip | null>(null)
  const scroller = useRef<HTMLDivElement>(null)
  const clicked = useRef<Tab | null>(null)

  useEffect(() => initialScroll(), []) // eslint-disable-line react-hooks/exhaustive-deps

  const lock = useRef(0)
  /** Story states: start scrolled, keeping the tab the screenshot shows. */
  const initialScroll = () => {
    if (initial?.scrollTop == null && !initial?.scrollTo) return
    lock.current = Date.now() + 600
    const t = setTimeout(() => {
      const el = scroller.current
      if (!el) return
      const block = initial.scrollTo && el.querySelector<HTMLElement>(`[data-section="${initial.scrollTo.section}"]`)
      el.scrollTop = block ? block.offsetTop - initial.scrollTo!.offset : initial.scrollTop!
    }, 60)
    return () => clearTimeout(t)
  }
  const follow = () => {
    const el = scroller.current
    if (!el || Date.now() < lock.current) return
    const blocks = Array.from(el.querySelectorAll<HTMLElement>('[data-section]'))
    const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 2
    const passed = blocks.filter((b) => b.offsetTop <= el.scrollTop + 60)
    setActive((atEnd && clicked.current) || (passed[passed.length - 1]?.dataset.section as Tab | undefined) || 'basic')
  }
  const jumpTo = (key: Tab) => {
    clicked.current = key
    setActive(key)
    const el = scroller.current
    const block = el?.querySelector<HTMLElement>(`[data-section="${key}"]`)
    if (el && block) el.scrollTo({ top: key === 'basic' ? 0 : block.offsetTop, behavior: 'smooth' })
  }

  const card = (key: Tab, children: ReactNode, extra?: ReactNode, style?: React.CSSProperties) => (
    <section data-section={key} className="quo-card" style={{ paddingBottom: 0, display: 'flow-root', ...style }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 className="quo-card-title" style={{ margin: 0 }}>{TITLES[key]}</h2>
        {extra}
      </div>
      {children}
    </section>
  )
  const last = { marginBottom: 0, borderBottom: undefined } as const

  return (
    <div style={{ height: 'calc(var(--quo-vh, 100vh) - var(--shell-top, 105px))', display: 'flex', flexDirection: 'column' }}>
      <PageTitle title={q.id} status={<StatusTag status={q.status} />} actions={(
        <>
          <QuotationActions quotation={q} initial={initial?.actions} onConfirm={onConfirm} onDuplicate={onDuplicate} onDelete={onDelete} onDownload={onDownload} />
          <Button type="primary" disabled={q.status === 'Confirmed'} onClick={onEdit}>Edit</Button>
        </>
      )} />

      <PillTabs items={tabs.map((k) => ({ key: k, title: TITLES[k] }))} active={active} onSelect={(k) => jumpTo(k as Tab)} />

      <div ref={scroller} onScroll={follow} onWheel={() => { clicked.current = null }} style={{ flex: 1, overflowY: 'auto', marginTop: 12, padding: '0 16px 24px', position: 'relative' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 372px', gap: 16, marginBottom: 32 }}>
          {card('basic', (
            <>
              <FieldRow cols={1}><Field label="Quotation Title">{q.title}</Field></FieldRow>
              <FieldRow>
                <Field label="Quotation Sent Date">{q.sentDate ? fmtDate(q.sentDate) : 'NA'}</Field>
                <Field label="Quotation Expiry Date">{fmtDate(q.expiryDate)}</Field>
              </FieldRow>
              <FieldRow>
                <Field label="Booking Type">{q.bookingType ?? '-'}</Field>
                <Field label="Price Type">{q.priceType ?? '-'}</Field>
              </FieldRow>
              <FieldRow>
                <Field label="Contract Period">{contractPeriod(q)}</Field>
                <Field label="Enquiry Source">{q.enquirySource ?? '-'}</Field>
              </FieldRow>
              <FieldRow cols={1} style={{ ...last, paddingBottom: 24 }}><Field label="Quotation Remarks">{q.remarks || '-'}</Field></FieldRow>
            </>
          ), undefined, { marginBottom: 0 })}
          <SummaryCard t={totals(q)} kind={kindOf(q.bookingType)} />
        </div>

        {card('customer', (
          <>
            <FieldRow cols={4}>
              <Field label="Customer Code">{q.customerCode}</Field>
              <Field label="PIC Name">{q.picName ?? '-'}</Field>
              <Field label="PIC Contact Number">{q.picPhone ? `+65 ${q.picPhone}` : '-'}</Field>
              <Field label="PIC Email">{q.picEmail ?? '-'}</Field>
            </FieldRow>
            <FieldRow cols={4} style={{ ...last, paddingBottom: 32 }}>
              <Field label="Company Name">{q.companyName}</Field>
              <Field label="Address" style={{ gridColumn: 'span 3' }}>{addressOf(q) || '-'}</Field>
            </FieldRow>
          </>
        ))}

        {tabs.includes('trips') && card('trips', (
          <Table<QuoTrip>
            className="quo-card-table quo-detail-table"
            rowKey="id"
            dataSource={q.trips}
            pagination={false}
            showSorterTooltip={false}
            style={{ marginBottom: 24 }}
            columns={[
              { title: 'Trip Type', dataIndex: 'tripType', width: 119, sorter: (a, b) => a.tripType.localeCompare(b.tripType) },
              { title: 'Start Date', key: 'startDate', width: 130, sorter: (a, b) => a.startDate.localeCompare(b.startDate), render: (_, r) => fmtDate(r.startDate) },
              { title: 'Time', key: 'time', width: 151, sorter: (a, b) => a.startTime.localeCompare(b.startTime), render: (_, r) => tripTime(r) },
              { title: 'Capacity', dataIndex: 'capacity', width: 108 },
              { title: 'Active Days', dataIndex: 'activeDays', width: 173 },
              { title: 'Linked Routes', key: 'route', width: 140, render: (_, r) => r.linkedRoute ?? '-' },
              { title: 'Trip Description', dataIndex: 'description' },
              {
                title: 'Action', key: 'action', width: 78,
                render: (_, r) => <Button type="link" size="small" aria-label="View trip" icon={<EyeOutlined />} onClick={() => setViewTrip(r)} style={{ marginLeft: 6 }} />,
              },
            ]}
          />
        ), q.priceType && (
          <span style={{ fontSize: 14, fontWeight: 700, color: '#434343' }}>{money(q.tripSubTotal ?? 0)} {PRICE_UNIT[q.priceType]}</span>
        ))}

        {tabs.includes('charges') && card('charges', (
          <Table
            className="quo-card-table quo-detail-table"
            rowKey="id"
            dataSource={q.otherCharges}
            pagination={false}
            style={{ marginBottom: 24 }}
            columns={[{ title: 'Item Description', dataIndex: 'description' }, { title: 'Quantity', dataIndex: 'quantity', width: 200 }]}
          />
        ))}

        {card('discount', (
          <FieldRow cols={4} style={{ ...last, paddingBottom: 24 }}>
            <Field label="Discount Amount">{amount(q.discount, q.discountUnit)}</Field>
            <Field label="Surcharge Amount">{amount(q.surcharge, q.surchargeUnit)}</Field>
            <Field label="Reason for Discount">{q.reasonDiscount ?? '-'}</Field>
            <Field label="Reason for Surcharge">{q.reasonSurcharge ?? '-'}</Field>
          </FieldRow>
        ))}

        {card('payment', (
          <>
            <FieldRow cols={4}>
              <Field label="Billing Company">{q.billingCompany ?? '-'}</Field>
              <Field label="Account Payable">{q.accountPayable ?? '-'}</Field>
              <Field label="Invoice Generation Date">{q.invoiceGenerationDate ?? '-'}</Field>
              <Field label="Invoice Date">{q.invoiceDate ?? '-'}</Field>
            </FieldRow>
            <FieldRow cols={4} style={{ ...last, paddingBottom: 24 }}>
              <Field label="Payment Terms">{q.paymentTerms ?? '-'}</Field>
              <Field label="Termination Notice (days)">{q.terminationNotice ?? '-'}</Field>
            </FieldRow>
          </>
        ))}

        {card('additional', (
          <>
            <FieldRow cols={4}>
              <Field label="Last Updated On" sub={agoLabel(q.updatedOn)}>{fmtStamp(q.updatedOn)}</Field>
              <Field label="Last Updated By">{q.updatedBy}</Field>
              <Field label="Created On" sub={agoLabel(q.createdOn)}>{fmtStamp(q.createdOn)}</Field>
              <Field label="Created By">{q.createdBy}</Field>
            </FieldRow>
            <FieldRow cols={4} style={{ ...last, paddingBottom: 24 }}>
              <Field label="Confirmed On" sub={q.confirmedOn && agoLabel(q.confirmedOn)}>{q.confirmedOn ? fmtStamp(q.confirmedOn) : '-'}</Field>
              <Field label="Confirmed By">{q.confirmedBy ?? '-'}</Field>
            </FieldRow>
          </>
        ), undefined, { marginBottom: 0 })}
      </div>

      <Modal open={!!viewTrip} title="Trip Details" footer={null} onCancel={() => setViewTrip(null)} width={560}>
        {viewTrip && (
          <div style={{ paddingTop: 8 }}>
            <FieldRow><Field label="Trip Type">{viewTrip.tripType}</Field><Field label="Capacity">{viewTrip.capacity}</Field></FieldRow>
            <FieldRow><Field label="Start Date">{fmtDate(viewTrip.startDate)}</Field><Field label="End Date">{fmtDate(viewTrip.endDate)}</Field></FieldRow>
            <FieldRow><Field label="Time">{tripTime(viewTrip)}</Field><Field label="Active Days">{viewTrip.activeDays}</Field></FieldRow>
            <FieldRow><Field label="Linked Route">{viewTrip.linkedRoute ?? '-'}</Field><Field label="Customer Request">{viewTrip.customerRequest ?? '-'}</Field></FieldRow>
            <FieldRow cols={1} style={{ ...last, paddingBottom: 0 }}><Field label="Trip Description">{viewTrip.description}</Field></FieldRow>
          </div>
        )}
      </Modal>
    </div>
  )
}
