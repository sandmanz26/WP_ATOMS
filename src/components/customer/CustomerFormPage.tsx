// Create / Edit Customer (CUS-06…CUS-12, CUS-16, CUS-17). Three cards: Basic Information,
// Person-in-Charge (an entry row + "Add PIC" that moves it into the list above it) and
// Billing Information. Validation and toasts follow the screenshots:
//  - empty required fields → field errors + "Please fill in all required fields"
//  - no PIC added yet → "At least one PIC must be provided. Please select 'Add PIC'."
//  - duplicate customer code → field error + "The customer company code already exists…"

import { useMemo, useState } from 'react'
import { Button, Checkbox, Form, Input, Radio, Select, Space, Upload } from 'antd'
import { DeleteOutlined, EditOutlined, InfoCircleOutlined, QuestionCircleOutlined, UploadOutlined } from '@ant-design/icons'
import {
  ACCOUNT_PAYABLE, BILLING_COMPANIES, COUNTRIES, PAYNOW_TYPES, PIC_ROLES, POSTAL_LOOKUP, validPhone,
  type Customer, type Pic,
} from './customerData'
import './customer.css'

export interface CustomerFormValues {
  companyName?: string
  code?: string
  country: string
  uen?: string
  officePhone?: string
  officeExt?: string
  fax?: string
  postal?: string
  street?: string
  unitNo?: string
  building?: string
  gst?: 'Registered' | 'Not Registered'
  gstNumber?: string
  remarks?: string
  billingPostal?: string
  billingStreet?: string
  billingUnit?: string
  billingBuilding?: string
  sameAddress?: boolean
  attention?: string
  billingEmail?: string
  emailCc?: string[]
  billingCompany?: string
  accountPayable?: string
  payNow?: string
}

export interface PicEntry { picRole: string; picName?: string; picPhone?: string; picExt?: string; picEmail?: string }

export const MISSING = 'Please fill in all required fields'
export const NO_PIC = "At least one PIC must be provided. Please select 'Add PIC'."
export const DUPLICATE_TOAST = 'The customer company code already exists. Please use a different company code.'
export const DUPLICATE_FIELD = 'Customer code already exists in the system. Please contact the administrator.'
const PHONE_FORMAT = 'Your phone number format is incorrect.'

const tipI = (title: string) => ({ title, icon: <InfoCircleOutlined /> })
const tipQ = (title: string) => ({ title, icon: <QuestionCircleOutlined /> })

export const valuesFromCustomer = (c: Customer): CustomerFormValues => ({
  companyName: c.companyName, code: c.code, country: c.country, uen: c.uen,
  officePhone: c.officePhone, officeExt: c.officeExt, fax: c.fax,
  postal: c.address.postal, street: c.address.street, unitNo: c.address.unitNo, building: c.address.building,
  gst: c.gst, gstNumber: c.gstNumber, remarks: c.remarks,
  billingPostal: c.billing.address.postal, billingStreet: c.billing.address.street,
  billingUnit: c.billing.address.unitNo, billingBuilding: c.billing.address.building,
  attention: c.billing.attention, billingEmail: c.billing.email, emailCc: c.billing.emailCc,
  billingCompany: c.billing.billingCompany, accountPayable: c.billing.accountPayable, payNow: c.billing.payNow,
})

function PhoneInput({ value, onChange, ariaLabel }: { value?: string; onChange?: (v: string) => void; ariaLabel: string }) {
  return (
    <Space.Compact block>
      <Select
        value="SG" style={{ width: 96, flex: 'none' }} aria-label="Country code"
        options={[{ value: 'SG', label: <span><span className="cus-flag-sg" style={{ marginRight: 9 }} />SG</span> }]}
      />
      <Input className="cus-phone" aria-label={ariaLabel} prefix="+65" allowClear value={value} onChange={(e) => onChange?.(e.target.value.replace(/[^\d\s]/g, ''))} />
    </Space.Compact>
  )
}

export interface ShellProps { title: React.ReactNode; actions: React.ReactNode; children: React.ReactNode }

export default function CustomerFormPage({ mode, customer, others, onCancel, onSubmit, toast, shell }: {
  mode: 'create' | 'edit'
  /** Wraps the page in the app layout (title row with actions). */
  shell: (p: ShellProps) => JSX.Element
  customer?: Customer
  /** Every other customer, for the duplicate-code check. */
  others: Customer[]
  onCancel: () => void
  onSubmit: (values: CustomerFormValues, pics: Pic[]) => void
  toast: (type: 'success' | 'error', text: string) => void
}) {
  const [form] = Form.useForm<CustomerFormValues & PicEntry>()
  const [pics, setPics] = useState<Pic[]>(customer?.pics ?? [])
  const billingCompany = Form.useWatch('billingCompany', form)
  const gst = Form.useWatch('gst', form)
  const remarks = Form.useWatch('remarks', form)

  const startValues = useMemo<CustomerFormValues & PicEntry>(() => ({
    country: 'Singapore', emailCc: [], picRole: 'Main',
    ...(customer ? valuesFromCustomer(customer) : {}),
  }), []) // eslint-disable-line react-hooks/exhaustive-deps

  const picRequired = pics.length === 0

  const submit = async () => {
    let errs: { errors: string[] }[] = []
    try { await form.validateFields() } catch (e) { errs = (e as { errorFields?: { errors: string[] }[] }).errorFields ?? [] }
    if (errs.some((f) => f.errors.some((m) => m.startsWith('Please enter') || m.startsWith('Please select')))) { toast('error', MISSING); return }
    if (picRequired) { toast('error', NO_PIC); return }
    if (errs.length) return
    const values = form.getFieldsValue(true) as CustomerFormValues
    const code = (values.code ?? '').trim().toLowerCase()
    if (others.some((o) => o.code.toLowerCase() === code)) {
      form.setFields([{ name: 'code', errors: [DUPLICATE_FIELD] }])
      toast('error', DUPLICATE_TOAST)
      return
    }
    onSubmit(values, pics)
  }

  const addPic = async () => {
    try {
      const p = await form.validateFields(['picRole', 'picName', 'picPhone', 'picExt', 'picEmail'])
      if (!p.picName?.trim() || !p.picPhone?.trim()) {
        form.setFields([
          ...(!p.picName?.trim() ? [{ name: 'picName' as const, errors: ['Please enter a full name'] }] : []),
          ...(!p.picPhone?.trim() ? [{ name: 'picPhone' as const, errors: ['Please enter a contact number'] }] : []),
        ])
        return
      }
      setPics((list) => [...list, { role: p.picRole, name: p.picName!.trim(), phone: p.picPhone!.replace(/\s/g, ''), ext: p.picExt || undefined, email: p.picEmail || undefined }])
      form.setFieldsValue({ picRole: 'Main', picName: undefined, picPhone: undefined, picExt: undefined, picEmail: undefined })
      toast('success', 'PIC added successfully')
    } catch { /* field errors are shown */ }
  }

  const editPic = (i: number) => {
    const p = pics[i]
    form.setFieldsValue({ picRole: p.role, picName: p.name, picPhone: p.phone, picExt: p.ext, picEmail: p.email })
    setPics((list) => list.filter((_, j) => j !== i))
  }

  const lookup = (field: 'street' | 'billingStreet', postalField: 'postal' | 'billingPostal') => {
    const postal = (form.getFieldValue(postalField) ?? '').trim()
    const street = POSTAL_LOOKUP[postal]
    if (!street) { toast('error', 'No address found for this postal code'); return }
    form.setFieldValue(field, street)
  }

  const copyAddress = (on: boolean) => {
    if (!on) return
    const v = form.getFieldsValue(['postal', 'street', 'unitNo', 'building'])
    form.setFieldsValue({ billingPostal: v.postal, billingStreet: v.street, billingUnit: v.unitNo, billingBuilding: v.building })
  }

  const postalRow = (prefix: '' | 'billing') => {
    const postal = prefix ? 'billingPostal' : 'postal'
    const street = prefix ? 'billingStreet' : 'street'
    return (
      <div className="cus-split" style={{ gridTemplateColumns: '180px minmax(0, 1fr)' }}>
        <Form.Item label="Postal Code" tooltip={tipQ('Enter a 6-digit postal code, then press Search to fill the street address.')}>
          <Space.Compact style={{ width: '100%' }}>
            <Form.Item name={postal} noStyle><Input aria-label={prefix ? 'Billing postal code' : 'Postal code'} maxLength={6} /></Form.Item>
            <Button type="primary" style={{ width: 72, flex: 'none' }} onClick={() => lookup(street as 'street', postal as 'postal')}>Search</Button>
          </Space.Compact>
        </Form.Item>
        <Form.Item name={street} label="Street Address" tooltip={tipQ('Filled in from the postal code.')}>
          <Input aria-label={prefix ? 'Billing street address' : 'Street address'} disabled={!prefix} />
        </Form.Item>
      </div>
    )
  }

  const title = mode === 'create' ? 'Create Customer' : `Edit ${customer?.code ?? ''}`
  const accountOptions = (billingCompany ? ACCOUNT_PAYABLE[billingCompany] ?? [] : []).map((v) => ({ value: v, label: v }))
  const picEmails = [...new Set(pics.map((p) => p.email).filter(Boolean) as string[])].map((v) => ({ value: v, label: v }))

  return shell({
    title,
    actions: (
      <>
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="primary" onClick={() => void submit()}>{mode === 'create' ? 'Create Customer' : 'Save Changes'}</Button>
      </>
    ),
    children: (
      <div className="pg">
        <Form form={form} layout="vertical" className="pg-form" initialValues={startValues} requiredMark>
          <section className="pg-card">
            <h2 className="pg-h">Basic Information</h2>
            <div className="pg-grid">
              <Form.Item name="companyName" label="Company Name" tooltip={tipI('The registered name of the customer company.')}
                rules={[{ required: true, whitespace: true, message: 'Please enter a company name' }]}>
                <Input allowClear aria-label="Company Name" />
              </Form.Item>
              <Form.Item name="code" label="Customer Code" tooltip={tipI('A unique short code for this customer, used across quotations and contracts.')}
                rules={[{ required: true, whitespace: true, message: 'Please enter a customer code' }]}>
                <Input allowClear aria-label="Customer Code" />
              </Form.Item>
              <Form.Item name="country" label="Country of Operation" tooltip={tipQ('The country where this customer operates.')}>
                <Select aria-label="Country of Operation" options={COUNTRIES.map((c) => ({ value: c, label: c }))} />
              </Form.Item>

              <Form.Item name="uen" label="UEN" tooltip={tipQ('Unique Entity Number issued by ACRA.')}>
                <Input aria-label="UEN" />
              </Form.Item>
              <div className="cus-split" style={{ gridTemplateColumns: 'minmax(0, 1fr) 115px' }}>
                <Form.Item name="officePhone" label="Office Contact Number" tooltip={tipQ('The main office line.')}
                  rules={[{ validator: (_, v) => (!v || validPhone(v) ? Promise.resolve() : Promise.reject(new Error(PHONE_FORMAT))) }]}>
                  <PhoneInput ariaLabel="Office Contact Number" />
                </Form.Item>
                <Form.Item name="officeExt" label="Extension"><Input aria-label="Office extension" /></Form.Item>
              </div>
              <Form.Item name="fax" label="Fax Number"><Input aria-label="Fax Number" /></Form.Item>

              <div style={{ gridColumn: 'span 2' }}>{postalRow('')}</div>
              <div className="cus-split" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <Form.Item name="unitNo" label="Unit No"><Input aria-label="Unit No" /></Form.Item>
                <Form.Item name="building" label="Building Name"><Input aria-label="Building Name" /></Form.Item>
              </div>

              <div>
                <Form.Item name="gst" label="GST Registration Status" tooltip={tipQ('Whether the customer is registered for GST.')}>
                  <Radio.Group options={['Registered', 'Not Registered']} />
                </Form.Item>
                {gst === 'Registered' && (
                  <Form.Item name="gstNumber" label="GST Registration Number"><Input aria-label="GST Registration Number" /></Form.Item>
                )}
              </div>
              <Form.Item label="Company Logo">
                <Upload accept=".png,.jpg,.jpeg" maxCount={5} beforeUpload={(f) => {
                  if (f.size > 2 * 1024 * 1024) { toast('error', `${f.name} is larger than 2MB`); return Upload.LIST_IGNORE }
                  return false
                }}>
                  <Button icon={<UploadOutlined />}>Upload</Button>
                </Upload>
                <div className="cus-hint">Maximum file size: 2MB<br />Accepted file formats: .png, .jpg, .jpeg (up to 5 images)</div>
              </Form.Item>
              <Form.Item label="Remarks" style={{ marginBottom: 0 }}>
                <Form.Item name="remarks" noStyle>
                  <Input.TextArea aria-label="Remarks" maxLength={120} rows={3} style={{ resize: 'none' }} />
                </Form.Item>
                <div style={{ textAlign: 'right', color: 'rgba(0,0,0,0.45)', fontSize: 14, lineHeight: '22px', marginTop: 2 }}>
                  {(remarks ?? '').length} / 120
                </div>
              </Form.Item>
            </div>
          </section>

        <section className="pg-card">
          <h2 className="pg-h">Person-in-Charge</h2>
          {pics.length > 0 && (
            <div className="cus-pic-table">
              <div className="cus-pic-head"><span>Role</span><span>Full Name</span><span>Contact Number</span><span>Extension</span><span>Email</span><span /></div>
              {pics.map((p, i) => (
                <div className="cus-pic-row" key={`${p.name}-${i}`}>
                  <span>{p.role}</span><span>{p.name}</span><span>+65 {p.phone}</span><span>{p.ext || '-'}</span><span>{p.email || '-'}</span>
                  <span style={{ display: 'flex', justifyContent: 'flex-end', gap: 4 }}>
                    <Button type="text" size="small" aria-label={`Edit ${p.name}`} icon={<EditOutlined />} onClick={() => editPic(i)} />
                    <Button type="text" size="small" danger aria-label={`Delete ${p.name}`} icon={<DeleteOutlined />}
                      onClick={() => setPics((list) => list.filter((_, j) => j !== i))} />
                  </span>
                </div>
              ))}
            </div>
          )}
          <div>
            <div className="pg-grid">
              <div className="cus-split" style={{ gridTemplateColumns: '120px minmax(0, 1fr)' }}>
                <Form.Item name="picRole" label="Role" rules={[{ required: picRequired, message: 'Please select a role' }]}>
                  <Select aria-label="Role" options={PIC_ROLES.map((r) => ({ value: r, label: r }))} />
                </Form.Item>
                <Form.Item name="picName" label="Full Name" rules={[{ required: picRequired, whitespace: true, message: 'Please enter a full name' }]}>
                  <Input allowClear aria-label="Full Name" />
                </Form.Item>
              </div>
              <div className="cus-split" style={{ gridTemplateColumns: 'minmax(0, 1fr) 115px' }}>
                <Form.Item name="picPhone" label="Contact Number" rules={[
                  { required: picRequired, message: 'Please enter a contact number' },
                  { validator: (_, v) => (!v || validPhone(v) ? Promise.resolve() : Promise.reject(new Error(PHONE_FORMAT))) },
                ]}>
                  <PhoneInput ariaLabel="Contact Number" />
                </Form.Item>
                <Form.Item name="picExt" label="Extension"><Input aria-label="PIC extension" /></Form.Item>
              </div>
              <Form.Item name="picEmail" label="Email" tooltip={tipQ('Used for quotations and notifications to this person.')}
                rules={[{ type: 'email', message: 'The email format is incorrect.' }]}>
                <Input aria-label="Email" />
              </Form.Item>
            </div>
            <div style={{ textAlign: 'center' }}>
              <Button onClick={() => void addPic()}>Add PIC</Button>
            </div>
          </div>
        </section>

          <section className="pg-card">
            <h2 className="pg-h">Billing Information</h2>
            <div className="pg-grid">
              <div style={{ gridColumn: 'span 2' }}>
                {postalRow('billing')}
              </div>
              <div className="cus-split" style={{ gridTemplateColumns: '1fr 1fr' }}>
                <Form.Item name="billingUnit" label="Unit No"><Input aria-label="Billing unit no" /></Form.Item>
                <Form.Item name="billingBuilding" label="Building Name"><Input aria-label="Billing building name" /></Form.Item>
              </div>
            </div>
            <Form.Item name="sameAddress" valuePropName="checked" style={{ marginTop: -10 }}>
              <Checkbox onChange={(e) => copyAddress(e.target.checked)}>Same as company address</Checkbox>
            </Form.Item>
            <div className="pg-grid">
              <Form.Item name="attention" label="Attention" tooltip={tipQ('The person invoices are addressed to.')}>
                <Input aria-label="Attention" />
              </Form.Item>
              <Form.Item name="billingEmail" label="Email" tooltip={tipQ('Invoices are sent to this address. Pick one of the PIC emails.')}>
                <Select aria-label="Billing email" showSearch allowClear options={picEmails} />
              </Form.Item>
              <Form.Item name="emailCc" label="Email Cc">
                <Select aria-label="Email Cc" mode="tags" placeholder="Select or input email" options={picEmails} />
              </Form.Item>
              <Form.Item name="billingCompany" label="Billing Company" tooltip={tipQ('Our company entity that bills this customer.')}>
                <Select aria-label="Billing Company" allowClear options={BILLING_COMPANIES.map((v) => ({ value: v, label: v }))}
                  onChange={() => form.setFieldValue('accountPayable', undefined)} />
              </Form.Item>
              <Form.Item name="accountPayable" label="Account Payable" tooltip={tipQ('The bank account payments go to.')}>
                <Select aria-label="Account Payable" disabled={!billingCompany} options={accountOptions}
                  placeholder={billingCompany ? undefined : 'Select billing company first'} />
              </Form.Item>
              <Form.Item name="payNow" label="PayNow Account Type">
                <Select aria-label="PayNow Account Type" allowClear options={PAYNOW_TYPES.map((v) => ({ value: v, label: v }))} />
              </Form.Item>
            </div>
          </section>
        </Form>
      </div>
    ),
  })
}
