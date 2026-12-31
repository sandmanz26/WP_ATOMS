// Create / Edit Quotation form. Term (QUO-07…QUO-22), Ad-hoc (QUO-35/36),
// Others (QUO-37/38) and Edit (QUO-27). Title and pill tabs stay put while the
// cards scroll; the tabs follow the scroll and carry the error counts set on
// the last Create / Save press.

import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Button, DatePicker, Dropdown, Form, Input, InputNumber, Select, Space, Tooltip, message } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import { DeleteOutlined, MoreOutlined, PlusOutlined, QuestionCircleOutlined } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import { PageTitle } from '../customer/pageParts'
import { PillTabs } from './QuoParts'
import AddTripDrawer, { type TripDrawerInitial } from './AddTripDrawer'
import {
  ACCOUNTS_PAYABLE, BILLING_COMPANIES, BOOKING_OF, CUSTOMERS, ENQUIRY_SOURCES, PAYMENT_TERMS, PRICE_TYPES, PRICE_UNIT,
  fmtDate, money, totals, tripTime,
  type OtherCharge, type PriceType, type QuoTrip, type Quotation, type QuotationKind,
} from './quotationData'

export type SectionKey = 'basic' | 'customer' | 'trips' | 'charges' | 'discount' | 'payment'

export interface FormValues {
  title?: string
  sentDate?: Dayjs
  expiryDate?: Dayjs
  contractStart?: Dayjs
  contractEnd?: Dayjs
  priceType?: PriceType
  enquirySource?: string
  remarks?: string
  customerCode?: string
  companyName?: string
  postalCode?: string
  streetAddress?: string
  unitNo?: string
  buildingName?: string
  picName?: string
  picCountry?: string
  picPhone?: string
  picEmail?: string
  tripSubTotal?: number
  discountUnit?: '$' | '%'
  discount?: number
  surchargeUnit?: '$' | '%'
  surcharge?: number
  billingCompany?: string
  accountPayable?: string
  paymentTerms?: string
  terminationNotice?: string
}

export interface FormInitial {
  values?: FormValues
  trips?: QuoTrip[]
  /** Show the errors of a Create press without the toast (states after QUO-08). */
  validate?: boolean
  /** Error counts frozen on the tabs, as production leaves them until the next press. */
  badges?: Partial<Record<SectionKey, number>>
  tripError?: boolean
  chargeError?: boolean
  active?: SectionKey
  scrollTop?: number
  /** Scroll so this section's card sits this many px below the top of the scroll area. */
  scrollTo?: { section: string; offset: number }
  open?: 'contractStart' | 'priceType' | 'customerCode'
  tripDrawer?: TripDrawerInitial
}

const SECTION_FIELDS: Record<SectionKey, (keyof FormValues)[]> = {
  basic: ['title', 'sentDate', 'expiryDate', 'contractStart', 'contractEnd', 'priceType', 'enquirySource', 'remarks'],
  customer: ['customerCode', 'companyName', 'picName'],
  trips: ['tripSubTotal'],
  charges: [],
  discount: ['discount', 'surcharge'],
  payment: ['billingCompany', 'accountPayable', 'paymentTerms', 'terminationNotice'],
}

const SECTION_TITLES: Record<SectionKey, string> = {
  basic: 'Basic Information', customer: 'Customer Details', trips: 'Trips', charges: 'Other Charges',
  discount: 'Discount and Surcharge', payment: 'Payment Details',
}

const hint = (title: string) => (
  <Tooltip title={title}><QuestionCircleOutlined style={{ color: 'rgba(0,0,0,0.45)', marginLeft: 4 }} /></Tooltip>
)

const d = (iso?: string) => (iso ? dayjs(iso) : undefined)

export function valuesOf(q: Quotation): FormValues {
  return {
    title: q.title, sentDate: d(q.sentDate), expiryDate: d(q.expiryDate), contractStart: d(q.contractStart), contractEnd: d(q.contractEnd),
    priceType: q.priceType, enquirySource: q.enquirySource, remarks: q.remarks,
    customerCode: q.customerCode, companyName: q.companyName, postalCode: q.postalCode, streetAddress: q.streetAddress, unitNo: q.unitNo,
    buildingName: q.buildingName, picName: q.picName, picCountry: '+65', picPhone: q.picPhone, picEmail: q.picEmail,
    tripSubTotal: q.tripSubTotal, discountUnit: q.discountUnit ?? '$', discount: q.discount, surchargeUnit: q.surchargeUnit ?? '$', surcharge: q.surcharge,
    billingCompany: q.billingCompany, accountPayable: q.accountPayable, paymentTerms: q.paymentTerms, terminationNotice: String(q.terminationNotice ?? 30),
  }
}

export type FormResult = Omit<Quotation, 'id' | 'status' | 'createdBy' | 'createdOn' | 'updatedBy' | 'updatedOn' | 'history'>

export default function QuotationFormPage({ kind, editing, initial, onCancel, onSubmit }: {
  kind: QuotationKind
  editing?: Quotation
  initial?: FormInitial
  onCancel: () => void
  onSubmit: (result: FormResult) => void
}) {
  const [form] = Form.useForm<FormValues>()
  const [trips, setTrips] = useState<QuoTrip[]>(initial?.trips ?? editing?.trips ?? [])
  const [charges, setCharges] = useState<OtherCharge[]>(editing?.otherCharges ?? [])
  const [tripError, setTripError] = useState(!!initial?.tripError)
  const [chargeError, setChargeError] = useState(!!initial?.chargeError)
  const [badges, setBadges] = useState<Partial<Record<SectionKey, number>>>(initial?.badges ?? {})
  const [tripDrawer, setTripDrawer] = useState(!!initial?.tripDrawer)
  const [openField, setOpenField] = useState(initial?.open)
  const scroller = useRef<HTMLDivElement>(null)
  const clicked = useRef<SectionKey | null>(null)
  const [active, setActive] = useState<SectionKey>(initial?.active ?? 'basic')

  const values = Form.useWatch([], form) as FormValues | undefined
  const customerCode = Form.useWatch('customerCode', form)
  const priceType = Form.useWatch('priceType', form)
  const contractStart = Form.useWatch('contractStart', form)
  const customer = CUSTOMERS.find((c) => c.code === customerCode)

  const sections: SectionKey[] = kind === 'others'
    ? ['basic', 'customer', 'charges', 'discount', 'payment']
    : ['basic', 'customer', 'trips', 'charges', 'discount', 'payment']

  useEffect(() => {
    form.setFieldsValue({
      picCountry: '+65', discountUnit: '$', surchargeUnit: '$', terminationNotice: '30',
      ...(editing ? valuesOf(editing) : {}),
      ...initial?.values,
    })
    if (initial?.validate) form.validateFields().catch(() => undefined)
    return initialScroll()
  }, []) // eslint-disable-line react-hooks/exhaustive-deps

  const pickCustomer = (code: string) => {
    if (code === '__new') {
      message.info('Create the customer in the Customer module, then pick its code here.')
      form.setFieldValue('customerCode', undefined)
      return
    }
    const c = CUSTOMERS.find((x) => x.code === code)
    form.setFieldsValue({
      companyName: c?.companyName, postalCode: c?.postalCode, streetAddress: c?.streetAddress, unitNo: c?.unitNo, buildingName: c?.buildingName,
      picName: c?.pics[0]?.name, picPhone: c?.pics[0]?.phone, picEmail: c?.pics[0]?.email,
    })
    form.validateFields(['companyName', 'picName']).catch(() => undefined)
  }
  const pickPic = (name: string) => {
    const pic = customer?.pics.find((x) => x.name === name)
    form.setFieldsValue({ picPhone: pic?.phone, picEmail: pic?.email })
  }

  // ---- scroll-following tabs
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
    const current = (atEnd && clicked.current) || (passed[passed.length - 1]?.dataset.section as SectionKey | undefined)
    setActive(current ?? sections[0])
  }
  const jumpTo = (key: SectionKey) => {
    clicked.current = key
    setActive(key)
    const el = scroller.current
    const block = el?.querySelector<HTMLElement>(`[data-section="${key}"]`)
    if (el && block) el.scrollTo({ top: key === sections[0] ? 0 : block.offsetTop, behavior: 'smooth' })
  }

  // ---- submit
  const submit = async () => {
    let failed: { name: (string | number)[] }[] = []
    let v: FormValues | null = null
    try {
      v = await form.validateFields()
    } catch (e) {
      failed = (e as { errorFields: { name: (string | number)[] }[] }).errorFields
    }
    const noTrips = kind !== 'others' && trips.length === 0
    const noCharges = kind === 'others' && charges.length === 0
    setTripError(noTrips)
    setChargeError(noCharges)
    const counts: Partial<Record<SectionKey, number>> = {}
    for (const f of failed) {
      const s = (Object.keys(SECTION_FIELDS) as SectionKey[]).find((k) => SECTION_FIELDS[k].includes(f.name[0] as keyof FormValues))
      if (s) counts[s] = (counts[s] ?? 0) + 1
    }
    if (noTrips) counts.trips = 1
    if (noCharges) counts.charges = 1
    setBadges(counts)
    if (!v || noTrips || noCharges) {
      message.error('Some required fields are missing. Please check the form and try again.')
      const first = sections.find((s) => counts[s])
      if (first) jumpTo(first)
      return
    }
    const pt = v.priceType
    const t = totals({ priceType: pt, tripSubTotal: v.tripSubTotal, discount: v.discount, discountUnit: v.discountUnit, surcharge: v.surcharge, surchargeUnit: v.surchargeUnit })
    onSubmit({
      title: v.title!.trim(),
      bookingType: BOOKING_OF[kind],
      sentDate: v.sentDate?.format('YYYY-MM-DD'),
      expiryDate: v.expiryDate?.format('YYYY-MM-DD'),
      contractStart: v.contractStart!.format('YYYY-MM-DD'),
      contractEnd: v.contractEnd?.format('YYYY-MM-DD'),
      priceType: pt,
      enquirySource: v.enquirySource,
      remarks: v.remarks?.trim() || undefined,
      customerCode: v.customerCode!,
      companyName: v.companyName!,
      postalCode: v.postalCode, streetAddress: v.streetAddress, unitNo: v.unitNo, buildingName: v.buildingName,
      picName: v.picName, picPhone: v.picPhone, picEmail: v.picEmail,
      trips: kind === 'others' ? [] : trips,
      tripSubTotal: v.tripSubTotal ?? undefined,
      otherCharges: charges.filter((c) => c.description.trim()),
      discount: v.discount ?? undefined, discountUnit: v.discountUnit, surcharge: v.surcharge ?? undefined, surchargeUnit: v.surchargeUnit,
      billingCompany: v.billingCompany, accountPayable: v.accountPayable, paymentTerms: v.paymentTerms,
      terminationNotice: v.terminationNotice ? Number(v.terminationNotice) : undefined,
      price: t.total,
    })
  }

  const t = useMemo(() => totals({
    priceType: values?.priceType, tripSubTotal: values?.tripSubTotal ?? undefined,
    discount: values?.discount ?? undefined, discountUnit: values?.discountUnit, surcharge: values?.surcharge ?? undefined, surchargeUnit: values?.surchargeUnit,
  }), [values])

  const unitSelect = (name: 'discountUnit' | 'surchargeUnit') => (
    <Form.Item name={name} noStyle>
      <Select style={{ width: 62 }} options={[{ value: '$', label: '$' }, { value: '%', label: '%' }]} />
    </Form.Item>
  )
  const grid = (cols: number, children: ReactNode) => (
    <div style={{ display: 'grid', gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))`, columnGap: 12 }}>{children}</div>
  )

  const card = (key: SectionKey, title: string, children: ReactNode, extra?: ReactNode, style?: React.CSSProperties) => (
    <section data-section={key} className="quo-card" style={style}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
        <h2 className="quo-card-title" style={{ margin: 0 }}>{title}</h2>
        {extra}
      </div>
      {children}
    </section>
  )

  return (
    <div style={{ height: 'calc(var(--quo-vh, 100vh) - var(--shell-top, 105px))', display: 'flex', flexDirection: 'column' }}>
      <PageTitle title={editing ? `Edit ${editing.id}` : 'Create Quotation'} actions={(
        <>
          <Button onClick={onCancel}>Cancel</Button>
          <Button type="primary" onClick={submit}>{editing ? 'Save' : 'Create'}</Button>
        </>
      )} />

      <PillTabs
        items={sections.map((k) => ({ key: k, title: SECTION_TITLES[k] }))}
        active={active}
        badges={badges}
        onSelect={(k) => jumpTo(k as SectionKey)}
      />

      <div
        ref={scroller}
        onScroll={follow}
        onWheel={() => { clicked.current = null }}
        style={{ flex: 1, overflowY: 'auto', marginTop: 12, padding: '0 16px 24px', position: 'relative' }}
      >
        <Form form={form} layout="vertical" className="pg-form quo-form" requiredMark>
          {card('basic', 'Basic Information', (
            <>
              {grid(3, (
                <>
                  <Form.Item name="title" label="Quotation Title" rules={[{ required: true, whitespace: true, message: 'Please enter a quotation title.' }]}>
                    <Input allowClear maxLength={120} />
                  </Form.Item>
                  <Form.Item name="sentDate" label={<>Quotation Sent Date{hint('The date the quotation was sent to the customer.')}</>}>
                    <DatePicker format="DD MMM YYYY" placeholder="" style={{ width: '100%' }} />
                  </Form.Item>
                  <Form.Item name="expiryDate" label={<>Quotation Expiry Date{hint('The customer must accept the quotation by this date.')}</>}>
                    <DatePicker format="DD MMM YYYY" placeholder="" style={{ width: '100%' }} />
                  </Form.Item>
                  <Form.Item label="Booking Type">
                    <Input disabled value={BOOKING_OF[kind] ?? '-'} />
                  </Form.Item>
                  <Form.Item name="contractStart" label="Contract Start Date" rules={[{ required: true, message: 'Please select a contract start date.' }]}>
                    <DatePicker
                      format="DD MMM YYYY" placeholder="" style={{ width: '100%' }}
                      open={openField === 'contractStart' ? true : undefined}
                      onOpenChange={(o) => { if (!o) setOpenField(undefined) }}
                    />
                  </Form.Item>
                  <Form.Item
                    name="contractEnd" label="Contract End Date"
                    rules={[
                      { required: kind === 'adhoc', message: 'Please select a contract end date.' },
                      { validator: (_, v?: Dayjs) => (v && contractStart && v.isBefore(contractStart, 'day') ? Promise.reject(new Error('Contract end date cannot be before the start date.')) : Promise.resolve()) },
                    ]}
                  >
                    <DatePicker format="DD MMM YYYY" placeholder="" style={{ width: '100%' }} />
                  </Form.Item>
                  <Form.Item name="priceType" label="Price Type" rules={[{ required: true, message: 'Please select a price type.' }]}>
                    <Select
                      placeholder="Select price type" options={PRICE_TYPES.map((p) => ({ value: p, label: p }))}
                      open={openField === 'priceType' ? true : undefined}
                      onOpenChange={(o) => { if (!o) setOpenField(undefined) }}
                    />
                  </Form.Item>
                  <Form.Item name="enquirySource" label="Enquiry Source">
                    <Select placeholder="Select" allowClear options={ENQUIRY_SOURCES.map((p) => ({ value: p, label: p }))} />
                  </Form.Item>
                  <Form.Item name="remarks" label="Quotation Remarks">
                    <Input.TextArea showCount maxLength={120} style={{ height: 80 }} />
                  </Form.Item>
                </>
              ))}
            </>
          ))}

          {card('customer', 'Customer Detail', (
            <>
              {grid(3, (
                <>
                  <Form.Item name="customerCode" label="Customer Code" rules={[{ required: true, message: 'Please select a customer code.' }]}>
                    <Select
                      showSearch placeholder="Select" optionFilterProp="label" onChange={pickCustomer}
                      open={openField === 'customerCode' ? true : undefined}
                      placement={openField === 'customerCode' ? 'topLeft' : undefined}
                      onOpenChange={(o) => { if (!o) setOpenField(undefined) }}
                      options={[{ value: '__new', label: '+ Create New Customer Code' }, ...CUSTOMERS.map((c) => ({ value: c.code, label: c.code }))]}
                    />
                  </Form.Item>
                  <Form.Item name="companyName" label="Company Name" rules={[{ required: true, message: 'Please enter a company name.' }]}>
                    <Input disabled />
                  </Form.Item>
                  <div />
                </>
              ))}
              {grid(4, (
                <>
                  <Form.Item label="Postal Code">
                    <Space.Compact style={{ width: '100%' }}>
                      <Form.Item name="postalCode" noStyle><Input disabled /></Form.Item>
                      <Button disabled style={{ width: 72 }}>Search</Button>
                    </Space.Compact>
                  </Form.Item>
                  <Form.Item name="streetAddress" label="Street Address"><Input disabled /></Form.Item>
                  <Form.Item name="unitNo" label="Unit No"><Input disabled /></Form.Item>
                  <Form.Item name="buildingName" label="Building Name"><Input disabled /></Form.Item>
                </>
              ))}
              {grid(3, (
                <>
                  <Form.Item name="picName" label="PIC Name" rules={[{ required: true, message: 'Please select a PIC name.' }]}>
                    <Select placeholder="Select" disabled={!customer} onChange={pickPic} options={(customer?.pics ?? []).map((p) => ({ value: p.name, label: p.name }))} />
                  </Form.Item>
                  <Form.Item label={<>PIC Contact Number{hint('Taken from the customer record.')}</>}>
                    <Space.Compact style={{ width: '100%' }}>
                      <Form.Item name="picCountry" noStyle>
                        <Select disabled style={{ width: 91 }} options={[{ value: '+65', label: '+65' }]} />
                      </Form.Item>
                      <Form.Item name="picPhone" noStyle><Input disabled /></Form.Item>
                    </Space.Compact>
                  </Form.Item>
                  <Form.Item name="picEmail" label={<>PIC Email{hint('Taken from the customer record.')}</>}><Input disabled /></Form.Item>
                </>
              ))}
            </>
          ))}

          {kind !== 'others' && card('trips', 'Trips', (
            <>
              {trips.length === 0 ? (
                <Button block icon={<PlusOutlined />} onClick={() => setTripDrawer(true)}>Add Trip</Button>
              ) : (
                <div>
                  <Table<QuoTrip>
                    className="quo-card-table"
                    rowKey="id"
                    dataSource={trips}
                    pagination={false}
                    columns={[
                      { title: 'Trip Type', dataIndex: 'tripType', width: 130, sorter: (a, b) => a.tripType.localeCompare(b.tripType) },
                      { title: 'Start Date', key: 'startDate', width: 138, sorter: (a, b) => a.startDate.localeCompare(b.startDate), render: (_, r) => fmtDate(r.startDate) },
                      { title: 'Time', key: 'time', width: 174, sorter: (a, b) => a.startTime.localeCompare(b.startTime), render: (_, r) => tripTime(r) },
                      { title: 'Capacity', dataIndex: 'capacity', width: 107 },
                      { title: 'Active Days', dataIndex: 'activeDays', width: 130 },
                      { title: 'Linked Route', key: 'route', width: 141, render: (_, r) => r.linkedRoute ?? '-' },
                      { title: 'Trip Description', dataIndex: 'description' },
                      {
                        title: 'Action', key: 'action', width: 70,
                        render: (_, r) => (
                          <Dropdown trigger={['click']} menu={{ items: [{ key: 'delete', label: 'Delete', danger: true }], onClick: () => setTrips((x) => x.filter((y) => y.id !== r.id)) }}>
                            <Button type="text" size="small" aria-label="Trip actions" icon={<MoreOutlined />} />
                          </Dropdown>
                        ),
                      },
                    ]}
                    showSorterTooltip={false}
                  />
                  <div style={{ background: '#fafafa', padding: 16 }}>
                    <Button block icon={<PlusOutlined />} onClick={() => setTripDrawer(true)}>Trip</Button>
                  </div>
                </div>
              )}
              {tripError && trips.length === 0 && <div style={{ color: '#ff4d4f', fontSize: 14, lineHeight: '22px', marginTop: 4 }}>Please add at least one trip.</div>}
            </>
          ), trips.length > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ color: 'rgba(0,0,0,0.45)', fontSize: 14 }}>Sub-total</span>
              <Form.Item name="tripSubTotal" noStyle>
                <InputNumber
                  min={0} precision={2} controls={false} prefix="$" suffix={<span style={{ color: 'rgba(0,0,0,0.88)' }}>{priceType ? PRICE_UNIT[priceType] : ''}</span>}
                  style={{ width: 190 }}
                />
              </Form.Item>
            </div>
          ))}

          {card('charges', 'Other Charges', (
            <>
              {charges.map((c, i) => (
                <div key={c.id} style={{ display: 'flex', gap: 16, marginBottom: 12 }}>
                  <Input
                    placeholder="Item description" value={c.description} style={{ flex: 1 }}
                    onChange={(e) => setCharges((x) => x.map((y, j) => (j === i ? { ...y, description: e.target.value } : y)))}
                  />
                  <InputNumber
                    placeholder="Quantity" min={1} precision={0} value={c.quantity} style={{ width: 160 }}
                    onChange={(n) => setCharges((x) => x.map((y, j) => (j === i ? { ...y, quantity: n ?? 1 } : y)))}
                  />
                  <Button type="text" aria-label="Remove charge" icon={<DeleteOutlined />} onClick={() => setCharges((x) => x.filter((_, j) => j !== i))} />
                </div>
              ))}
              <Button block icon={<PlusOutlined />}
                onClick={() => { setChargeError(false); setCharges((x) => [...x, { id: `oc-${Date.now()}`, description: '', quantity: 1 }]) }}
              >
                Add Other Charges
              </Button>
              {chargeError && charges.length === 0 && <div style={{ color: '#ff4d4f', fontSize: 14, lineHeight: '22px', marginTop: 4 }}>Please add at least one other charge.</div>}
            </>
          ))}

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 372px', gap: 16, marginBottom: 32 }}>
            {card('discount', 'Discount and Surcharge', grid(2, (
              <>
                <Form.Item label="Discount Amount">
                  <Space.Compact style={{ width: '100%' }}>
                    {unitSelect('discountUnit')}
                    <Form.Item name="discount" noStyle><InputNumber min={0} controls={false} style={{ width: '100%' }} /></Form.Item>
                  </Space.Compact>
                </Form.Item>
                <Form.Item label="Surcharge Amount">
                  <Space.Compact style={{ width: '100%' }}>
                    {unitSelect('surchargeUnit')}
                    <Form.Item name="surcharge" noStyle><InputNumber min={0} controls={false} style={{ width: '100%' }} /></Form.Item>
                  </Space.Compact>
                </Form.Item>
              </>
            )), undefined, { marginBottom: 0 })}
            <SummaryCard t={t} kind={kind} />
          </div>

          {card('payment', 'Payment Details', (
            <>
              {grid(3, (
                <>
                  <Form.Item name="billingCompany" label={<>Billing Company{hint('The company that issues the invoice.')}</>}>
                    <Select placeholder="Select" allowClear options={BILLING_COMPANIES.map((x) => ({ value: x, label: x }))} />
                  </Form.Item>
                  <Form.Item name="accountPayable" label={<>Account Payable{hint('Who pays the invoice on the customer side.')}</>}>
                    <Select placeholder="Select" allowClear options={ACCOUNTS_PAYABLE.map((x) => ({ value: x, label: x }))} />
                  </Form.Item>
                  <Form.Item name="paymentTerms" label={<>Payment Terms{hint('Days the customer has to pay an invoice.')}</>}>
                    <Select placeholder="Select" allowClear options={PAYMENT_TERMS.map((x) => ({ value: x, label: x }))} />
                  </Form.Item>
                  <Form.Item name="terminationNotice" label={<>Termination Notice (days){hint('Notice the customer must give to end the contract.')}</>}>
                    <Input inputMode="numeric" />
                  </Form.Item>
                </>
              ))}
            </>
          ))}
        </Form>
      </div>

      <AddTripDrawer
        open={tripDrawer}
        contractStart={() => form.getFieldValue('contractStart')}
        initial={initial?.tripDrawer}
        onCancel={() => setTripDrawer(false)}
        onSubmit={(trip) => { setTrips((x) => [...x, trip]); setTripError(false); setTripDrawer(false) }}
      />
    </div>
  )
}

export function SummaryCard({ t, kind, style }: { t: ReturnType<typeof totals>; kind: QuotationKind; style?: React.CSSProperties }) {
  const row = (label: string, value: number, last = false) => (
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, lineHeight: '22px', padding: '12px 0', borderBottom: last ? undefined : '1px solid #f0f0f0' }}>
      <span style={{ color: 'rgba(0,0,0,0.75)' }}>{label}</span>
      <span style={{ fontWeight: 700, color: '#434343' }}>{money(value)}</span>
    </div>
  )
  return (
    <div className="quo-card" style={{ marginBottom: 0, ...style }}>
      <div>
        {row('Sub-total', t.sub)}
        {row('Discount', t.discount)}
        {row('Surcharge', t.surcharge)}
        {row('GST (9%)', t.gst)}
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginTop: 16 }}>
        <span style={{ fontSize: 14, fontWeight: 700, color: '#434343' }}>{kind === 'term' ? 'Actual Total for 1st Full Month of Service' : 'Actual Total'}</span>
        <span style={{ fontSize: 18, fontWeight: 700, color: '#434343', whiteSpace: 'nowrap', marginLeft: 4 }}>{money(t.total)}</span>
      </div>
    </div>
  )
}
