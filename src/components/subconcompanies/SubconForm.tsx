// Create / edit Sub-contractor page (SUB-02 … SUB-05): one long form in three cards, a tab bar that
// jumps between them and shows each section's error count, Create vs Send for Approval validation.

import { useEffect, useRef, useState } from 'react'
import { Button, Checkbox, Form, Input, Radio, Select, Space } from 'antd'
import type { MessageInstance } from 'antd/es/message/interface'
import { FormCard, FormHead } from '../fleet/formPage'
import { PillTabs } from '../fleet/sectionNav'
import { Flag } from '../fleet/VehicleFields'
import { COUNTRIES, type SubconCompany } from './subconCompaniesData'

export const MISSING = 'Some required fields are missing or invalid. Please check the form and try again.'

type Code = 'SG' | 'MY'
interface Phone { code: Code; number?: string }

export interface SubconFormValues {
  name: string
  uen?: string
  website?: string
  business: Phone
  incorporation: string
  operation: string
  postalCode?: string
  street?: string
  unitNo?: string
  buildingName?: string
  picGiven: string
  picFamily: string
  picContact: Phone
  picEmail?: string
  remarks?: string
  gst?: 'Yes' | 'No'
  billUnit?: string
  billBuilding?: string
  billPostal?: string
  billStreet?: string
  sameAsOffice?: boolean
}

type SectionKey = 'basic' | 'pic' | 'billing'
const SECTIONS: { key: SectionKey; title: string; fields: (keyof SubconFormValues)[] }[] = [
  { key: 'basic', title: 'Basic Information', fields: ['name', 'uen', 'website', 'business', 'incorporation', 'operation', 'postalCode', 'street', 'unitNo', 'buildingName'] },
  { key: 'pic', title: 'Person-in-Charge', fields: ['picGiven', 'picFamily', 'picContact', 'picEmail', 'remarks'] },
  { key: 'billing', title: 'Billing Information', fields: ['gst', 'billUnit', 'billBuilding', 'billPostal', 'billStreet', 'sameAsOffice'] },
]

/** Mock OneMap-style lookup for the postal code Search buttons. */
const POSTAL: Record<string, string> = {
  '628164': '12 Pioneer Sector 1',
  '018989': '10 Marina Boulevard',
  '238859': '391 Orchard Road',
  '569933': '2 Ang Mo Kio Avenue 1',
}

const codeOptions = (['SG', 'MY'] as Code[]).map((c) => ({
  value: c,
  label: <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}><Flag country={c === 'SG' ? 'Singapore' : 'Malaysia'} />{c}</span>,
}))
const countryOptions = COUNTRIES.map((c) => ({
  value: c,
  label: <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}><Flag country={c} />{c}</span>,
}))

function PhoneInput({ value, onChange, id, status }: { value?: Phone; onChange?: (v: Phone) => void; id?: string; status?: 'error' }) {
  const v = value ?? { code: 'SG' as Code }
  return (
    <Space.Compact style={{ width: '100%' }}>
      <Select<Code> style={{ width: 104 }} aria-label="Country code" options={codeOptions} value={v.code} status={status} onChange={(code) => onChange?.({ ...v, code })} />
      <Input id={id} status={status} prefix={<span style={{ color: status ? '#ff4d4f' : 'rgba(0,0,0,0.88)', marginRight: 2 }}>{v.code === 'SG' ? '+65' : '+60'}</span>}
        value={v.number} onChange={(e) => onChange?.({ ...v, number: e.target.value })} />
    </Space.Compact>
  )
}

export function toValues(c?: SubconCompany): Partial<SubconFormValues> {
  if (!c) return { business: { code: 'SG' }, picContact: { code: 'SG' }, incorporation: 'Singapore', operation: 'Singapore' }
  return {
    name: c.name, uen: c.uen, website: c.website, business: { code: 'SG', number: c.phone }, incorporation: c.incorporation, operation: c.operation,
    postalCode: c.postalCode, street: c.street, unitNo: c.unitNo, buildingName: c.buildingName,
    picGiven: c.picGiven, picFamily: c.picFamily, picContact: { code: 'SG', number: c.picPhone }, picEmail: c.picEmail, remarks: c.remarks, gst: c.gst,
    billUnit: c.billUnit, billBuilding: c.billBuilding, billPostal: c.billPostal, billStreet: c.billStreet, sameAsOffice: c.sameAsOffice,
  }
}

export default function SubconForm({ company, msg, onCancel, onSubmit }: {
  company?: SubconCompany
  msg: MessageInstance
  onCancel: () => void
  onSubmit: (v: SubconFormValues, send: boolean) => void
}) {
  const [form] = Form.useForm<SubconFormValues>()
  const sendRef = useRef(false)
  const [active, setActive] = useState<SectionKey>('basic')
  const [errors, setErrors] = useState<Record<SectionKey, number>>({ basic: 0, pic: 0, billing: 0 })
  const same = Form.useWatch('sameAsOffice', form)

  const countErrors = () => {
    const errs = form.getFieldsError()
    const next = { basic: 0, pic: 0, billing: 0 }
    for (const s of SECTIONS) next[s.key] = errs.filter((e) => e.errors.length && s.fields.includes(e.name[0] as keyof SubconFormValues)).length
    setErrors(next)
  }

  const jump = (key: SectionKey) => {
    setActive(key)
    document.getElementById(`sco-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const submit = async (send: boolean) => {
    sendRef.current = send
    try {
      const v = await form.validateFields()
      countErrors()
      onSubmit(v, send)
    } catch {
      countErrors()
      msg.error(MISSING)
    }
  }

  const lookup = (postalField: 'postalCode' | 'billPostal', streetField: 'street' | 'billStreet') => {
    const code = (form.getFieldValue(postalField) as string | undefined)?.trim()
    const street = code ? POSTAL[code] : undefined
    if (street) form.setFieldValue(streetField, street)
    else msg.error('No address found for this postal code.')
  }

  // Same As Office Address copies the office address into the billing address while ticked.
  useEffect(() => {
    if (!same) return
    const v = form.getFieldsValue(['unitNo', 'buildingName', 'postalCode', 'street'])
    form.setFieldsValue({ billUnit: v.unitNo, billBuilding: v.buildingName, billPostal: v.postalCode, billStreet: v.street })
  }, [same, form])

  const requiredForApproval = (message: string) => ({
    validator: (_: unknown, v?: string) => (sendRef.current && !v?.trim() ? Promise.reject(new Error(message)) : Promise.resolve()),
  })
  const phoneRequired = (message: string) => ({
    validator: (_: unknown, v?: Phone) => (!v?.number?.trim() ? Promise.reject(new Error(message)) : Promise.resolve()),
  })

  const postal = (postalField: 'postalCode' | 'billPostal', streetField: 'street' | 'billStreet', disabled?: boolean) => (
    <Form.Item label="Postal Code" tooltip="Enter a 6-digit postal code and click Search to fill the street address" style={{ width: 184, flexShrink: 0 }}>
      <Space.Compact style={{ width: '100%' }}>
        <Form.Item name={postalField} noStyle><Input aria-label="Postal Code" disabled={disabled} /></Form.Item>
        <Button type="primary" style={{ width: 74 }} disabled={disabled} onClick={() => lookup(postalField, streetField)}>Search</Button>
      </Space.Compact>
    </Form.Item>
  )

  return (
    <div className="fp">
      <FormHead
        title={company ? `Edit ${company.name}` : 'Create Sub-contractors'}
        actions={<>
          <Button onClick={onCancel}>Cancel</Button>
          <Button type="primary" onClick={() => submit(false)}>{company ? 'Save' : 'Create'}</Button>
          <Button type="primary" onClick={() => submit(true)}>Send for Approval</Button>
        </>}
      />
      <PillTabs
        items={SECTIONS.map((s) => ({ key: s.key, title: <>{s.title}{errors[s.key] > 0 && <span className="sco-badge">{errors[s.key]}</span>}</> }))}
        active={active}
        onSelect={(k) => jump(k as SectionKey)}
      />

      <Form form={form} layout="vertical" className="fp-form" style={{ marginTop: 16 }} initialValues={toValues(company)} onFieldsChange={countErrors}>
        <FormCard id="sco-basic" title="Basic Information">
          <div className="fp-grid">
            <Form.Item name="name" label="Company Name" rules={[{ required: true, whitespace: true, message: 'Company Name is required' }]}>
              <Input />
            </Form.Item>
            <Form.Item name="uen" label="UEN No." tooltip="Unique Entity Number issued by ACRA" rules={[requiredForApproval('UEN No. is required for approval')]}>
              <Input />
            </Form.Item>
            <Form.Item name="website" label="Website"><Input /></Form.Item>
            <Form.Item name="business" label="Business Contact No."><PhoneInput /></Form.Item>
            <Form.Item name="incorporation" label="Country of Incorporation" rules={[{ required: true, message: 'Country of Incorporation is required' }]}>
              <Select options={countryOptions} aria-label="Country of Incorporation" />
            </Form.Item>
            <Form.Item name="operation" label="Country of Operation" rules={[{ required: true, message: 'Country of Operation is required' }]}>
              <Select options={countryOptions} aria-label="Country of Operation" />
            </Form.Item>
            <div className="sco-split" style={{ gridColumn: 'span 2' }}>
              {postal('postalCode', 'street')}
              <Form.Item name="street" label="Street Address" style={{ flex: 1, minWidth: 0 }}><Input disabled /></Form.Item>
            </div>
            <div className="sco-split">
              <Form.Item name="unitNo" label="Unit No." style={{ width: 114, flexShrink: 0 }}><Input /></Form.Item>
              <Form.Item name="buildingName" label="Building Name" style={{ flex: 1, minWidth: 0 }}><Input /></Form.Item>
            </div>
          </div>
        </FormCard>

        <FormCard id="sco-pic" title="Person-in-Charge">
          <div className="fp-grid">
            <Form.Item name="picGiven" label="Given name" rules={[{ required: true, whitespace: true, message: 'Given name is required' }]}><Input /></Form.Item>
            <Form.Item name="picFamily" label="Family name" rules={[{ required: true, whitespace: true, message: 'Family name is required' }]}><Input /></Form.Item>
            <Form.Item name="picContact" label="Contact No." required rules={[phoneRequired('Contact No. is required')]}><PhoneInputWithStatus /></Form.Item>
            <Form.Item name="picEmail" label="Email address" tooltip="Used for approval notifications to the sub-contractor"
              rules={[requiredForApproval('Email address is required for approval'), { type: 'email', message: 'Please enter a valid email address' }]}>
              <Input />
            </Form.Item>
            <Form.Item name="remarks" label="Remarks" style={{ gridColumn: 'span 2' }}><Input maxLength={500} showCount /></Form.Item>
          </div>
        </FormCard>

        <FormCard id="sco-billing" title="Billing Information">
          <Form.Item name="gst" label="GST Registered?" tooltip="Whether the sub-contractor is registered for GST">
            <Radio.Group options={['Yes', 'No']} />
          </Form.Item>
          <div className="fp-grid">
            <div className="sco-split">
              <Form.Item name="billUnit" label="Unit No." style={{ width: 114, flexShrink: 0 }}><Input disabled={same} /></Form.Item>
              <Form.Item name="billBuilding" label="Building Name" style={{ flex: 1, minWidth: 0 }}><Input disabled={same} /></Form.Item>
            </div>
            <div className="sco-split" style={{ gridColumn: 'span 2' }}>
              {postal('billPostal', 'billStreet', same)}
              <div style={{ flex: 1, minWidth: 0 }}>
                <Form.Item name="billStreet" label="Street Address" style={{ marginBottom: 4 }}><Input disabled /></Form.Item>
                <Form.Item name="sameAsOffice" valuePropName="checked" style={{ marginBottom: 16 }}><Checkbox>Same As Office Address</Checkbox></Form.Item>
              </div>
            </div>
          </div>
        </FormCard>
      </Form>
    </div>
  )
}

/** Passes the Form.Item error status down to both halves of the phone input. */
function PhoneInputWithStatus(props: { value?: Phone; onChange?: (v: Phone) => void; id?: string }) {
  const { status } = Form.Item.useStatus()
  return <PhoneInput {...props} status={status === 'error' ? 'error' : undefined} />
}
