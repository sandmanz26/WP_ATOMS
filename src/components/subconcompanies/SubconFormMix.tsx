// Create / edit Sub-contractor as mixed (./formMix.ts), in the shared form frame. Values, rules and save: ./useSubconForm.
import type { ReactNode } from 'react'
import { Button, Checkbox, Dropdown, Form, Input, Radio, Segmented, Select, Space } from 'antd'
import { BankOutlined, CheckCircleFilled, DownOutlined, EnvironmentOutlined, FileTextOutlined, UserOutlined } from '@ant-design/icons'
import { FieldGrid, FormFrame, FormTheme, hint, type FormSection } from '../formmix/FormFrame'
import { PhoneInput, PhoneInputWithStatus, countryOptions } from './formControls'
import type { SubconMix } from './formMix'
import type { SubconCompany } from './subconCompaniesData'
import { HINTS, SECTIONS, toValues, type Field, type Phone, type SubconFormState, type SubconFormValues } from './useSubconForm'

const REQUIRED: Field[] = ['name', 'incorporation', 'operation', 'picGiven', 'picFamily', 'picContact']
/** What Send for Approval needs, in the order of the form. */
const FOR_APPROVAL: [Field, string][] = [
  ['name', 'Company Name'], ['uen', 'UEN No.'], ['incorporation', 'Country of Incorporation'], ['operation', 'Country of Operation'],
  ['picGiven', 'Given name'], ['picFamily', 'Family name'], ['picContact', 'Contact No.'], ['picEmail', 'Email address'],
]
const OFFICE: Field[] = ['postalCode', 'street', 'unitNo', 'buildingName']

type Values = Partial<SubconFormValues>
const textOf = (v: Values[Field]) => (typeof v === 'object' ? v.number : typeof v === 'string' ? v : undefined)?.trim()
const phoneText = (p?: Phone) => (p?.number?.trim() ? `${p.code === 'MY' ? '+60' : '+65'} ${p.number}` : undefined)
const joined = (...l: (string | undefined)[]) => l.filter((x) => x?.trim()).join(', ') || undefined

function Gst({ value, onChange, id, look }: { value?: 'Yes' | 'No'; onChange?: (v?: 'Yes' | 'No') => void; id?: string; look: SubconMix['gst'] }) {
  const options = ['Yes', 'No'].map((v) => ({ value: v, label: v }))
  if (look === 'segment') return <Segmented id={id} aria-label="GST Registered?" options={[...options, { value: '', label: 'Not set' }]} value={value ?? ''} onChange={(v) => onChange?.((v || undefined) as 'Yes' | undefined)} />
  if (look === 'select') return <Select id={id} allowClear placeholder="Not set" options={options} value={value} onChange={(v) => onChange?.(v as 'Yes' | undefined)} />
  return <Radio.Group id={id} aria-label="GST Registered?" optionType={look === 'buttons' ? 'button' : 'default'} options={options} value={value} onChange={(e) => onChange?.(e.target.value)} />
}
/** Street Address as text: nobody can type in it. */
const Street = ({ value, id }: { value?: string; id?: string }) => <span id={id} className={value ? 'sco-street' : 'sco-street none'}>{value || 'Search fills this in'}</span>
const SameChoice = ({ value, onChange }: { value?: boolean; onChange?: (v: boolean) => void }) => (
  <Radio.Group aria-label="Billing Address" value={!!value} onChange={(e) => onChange?.(e.target.value)} options={[{ value: true, label: 'Same As Office Address' }, { value: false, label: 'Another address' }]} />
)

export default function SubconFormMix({ company, state, mix: m, onCancel }: { company?: SubconCompany; state: SubconFormState; mix: SubconMix; onCancel: () => void }) {
  const { form, same, errors, attempt, readErrors, submit, lookup, rules } = state
  const v: Values = Form.useWatch([], form) ?? {}
  const wrong = (f: Field) => errors.some((e) => e.field === f)
  const open = FOR_APPROVAL.filter(([f]) => !textOf(v[f]) || wrong(f))

  const approval = (label: string) => (m.approval === 'mark' ? <>{label}<small className="sco-mark">For approval</small></> : label)
  const country = (name: 'incorporation' | 'operation', label: string) => (
    <Form.Item name={name} label={label} rules={rules[name]}><Select options={countryOptions} aria-label={label} /></Form.Item>
  )

  /** The four address fields, in the order each section has now. */
  const address = (bill: boolean) => {
    const f = bill ? { postal: 'billPostal', street: 'billStreet', unit: 'billUnit', building: 'billBuilding' } as const : { postal: 'postalCode', street: 'street', unit: 'unitNo', building: 'buildingName' } as const
    const off = bill && !!same
    const found = [
      <Form.Item key="postal" className="postal" label="Postal Code" htmlFor={f.postal} {...hint(m, HINTS.postal)}>
        <Space.Compact style={{ width: '100%' }}>
          <Form.Item name={f.postal} noStyle><Input disabled={off} /></Form.Item>
          <Button type={m.acts === 'two' ? 'primary' : 'default'} disabled={off} onClick={() => lookup(f.postal, f.street)}>Search</Button>
        </Space.Compact>
      </Form.Item>,
      <Form.Item key="street" className="street" name={f.street} label="Street Address">{m.address === 'line' ? <Street /> : <Input disabled />}</Form.Item>,
    ]
    const door = [
      <Form.Item key="unit" className="unit" name={f.unit} label="Unit No."><Input disabled={off} /></Form.Item>,
      <Form.Item key="building" className="building" name={f.building} label="Building Name"><Input disabled={off} /></Form.Item>,
    ]
    const title = bill ? 'Billing Address' : 'Office Address'
    return (
      <div className="wide sco-addr" data-look={m.address}>
        {m.address === 'block' && (bill ? m.same !== 'hide' : m.group !== 'apart') && <h3 className="sco-sub">{title}</h3>}
        {bill ? [...door, ...found] : [...found, ...door]}
      </div>
    )
  }

  const sub = (title: string) => m.group === 'heads' && <h3 className="wide sco-sub">{title}</h3>
  const basic = (
    <FieldGrid>
      {sub('Company')}
      <Form.Item name="name" label="Company Name" rules={rules.name}><Input /></Form.Item>
      <Form.Item name="uen" label={approval('UEN No.')} {...hint(m, HINTS.uen)} rules={rules.uen}><Input /></Form.Item>
      {sub('Contact')}
      <Form.Item name="website" label="Website"><Input /></Form.Item>
      <Form.Item name="business" label="Business Contact No."><PhoneInput /></Form.Item>
      {sub('Location')}
      {country('incorporation', 'Country of Incorporation')}
      {country('operation', 'Country of Operation')}
      {m.group !== 'apart' && address(false)}
    </FieldGrid>
  )
  const pic = (
    <FieldGrid>
      <Form.Item name="picGiven" label="Given name" rules={rules.picGiven}><Input /></Form.Item>
      <Form.Item name="picFamily" label="Family name" rules={rules.picFamily}><Input /></Form.Item>
      <Form.Item name="picContact" label="Contact No." required rules={rules.picContact}><PhoneInputWithStatus /></Form.Item>
      <Form.Item name="picEmail" label={approval('Email address')} {...hint(m, HINTS.email)} rules={rules.picEmail}><Input /></Form.Item>
      <div className="wide sco-rest"><Form.Item name="remarks" label="Remarks"><Input maxLength={500} showCount /></Form.Item></div>
    </FieldGrid>
  )
  const billLine = joined(v.billUnit, v.billBuilding, v.billStreet, v.billPostal)
  const check = <Form.Item name="sameAsOffice" valuePropName="checked" className={m.same === 'below' ? 'wide sco-check' : 'sco-check on-top'}><Checkbox>Same As Office Address</Checkbox></Form.Item>
  const billing = (
    <FieldGrid>
      <Form.Item name="gst" label="GST Registered?" {...hint(m, HINTS.gst)}><Gst look={m.gst} /></Form.Item>
      {m.same === 'top' && check}
      {m.same === 'hide' && <div className="wide"><Form.Item name="sameAsOffice" label="Billing Address"><SameChoice /></Form.Item></div>}
      {m.same === 'hide' && same && <p className="wide sco-line">{billLine ?? 'The office address is not filled in yet.'}</p>}
      {/* Stays in the form when it is hidden: only fields that are there are saved. */}
      {m.same === 'hide' ? <div className="wide" hidden={!!same}>{address(true)}</div> : address(true)}
      {m.same === 'below' && check}
    </FieldGrid>
  )

  const section = (key: string, title: string, icon: ReactNode, fields: Field[], node: ReactNode, summary: FormSection['summary'], side?: boolean): FormSection => {
    const need = REQUIRED.filter((f) => fields.includes(f))
    return {
      key, title, icon, node, summary, side,
      need: { total: need.length, done: need.filter((f) => textOf(v[f])).length },
      // In the order of the form.
      errors: fields.flatMap((f) => errors.filter((e) => e.field === f).map((e) => ({ field: f, text: e.text }))),
    }
  }
  const [b, p, bill] = SECTIONS
  const apart = m.group === 'apart'
  const officeLine: [string, ReactNode] = ['Office Address', joined(v.unitNo, v.buildingName, v.street, v.postalCode)]
  const sections = [
    section(b.key, b.title, <BankOutlined />, apart ? b.fields.filter((f) => !OFFICE.includes(f)) : b.fields, basic, [
      ['Company Name', v.name], ['UEN No.', v.uen], ['Website', v.website], ['Business Contact No.', phoneText(v.business)], ['Country of Incorporation', v.incorporation], ['Country of Operation', v.operation], ...(apart ? [] : [officeLine]),
    ], true),
    ...(apart ? [section('office', 'Office Address', <EnvironmentOutlined />, OFFICE, <FieldGrid>{address(false)}</FieldGrid>, [officeLine], true)] : []),
    section(p.key, p.title, <UserOutlined />, p.fields, pic, [['Name', [v.picGiven, v.picFamily].filter((x) => x?.trim()).join(' ')], ['Contact No.', phoneText(v.picContact)], ['Email address', v.picEmail], ['Remarks', v.remarks]]),
    section(bill.key, bill.title, <FileTextOutlined />, bill.fields, billing, [['GST Registered?', v.gst], ['Billing Address', billLine]]),
  ]

  const save = company ? 'Save' : 'Create'
  const actions = <>
    <Button onClick={onCancel}>Cancel</Button>
    {m.acts === 'menu'
      ? <Space.Compact>
          <Button type="primary" onClick={() => submit(false)}>{save}</Button>
          <Dropdown trigger={['click']} placement="bottomRight" menu={{ items: [{ key: 'send', label: 'Send for Approval' }], onClick: () => submit(true) }}><Button type="primary" icon={<DownOutlined />} aria-label="More ways to save" /></Dropdown>
        </Space.Compact>
      : <>
          <Button type={m.acts === 'send' ? 'default' : 'primary'} onClick={() => submit(false)}>{save}</Button>
          <Button type={m.acts === 'save' ? 'default' : 'primary'} onClick={() => submit(true)}>Send for Approval</Button>
        </>}
    {m.approval === 'left' && <span className="sco-left" role="status">{open.length ? `${open.length} ${open.length === 1 ? 'field' : 'fields'} left for approval` : 'Ready for approval'}</span>}
  </>

  const checklist = m.approval === 'list' && ((go: (section: string, field?: string) => void) => (
    <div className="sco-list">
      <b>{open.length ? 'Send for Approval needs' : 'Ready for approval'}</b>
      <ul>
        {FOR_APPROVAL.map(([f, label]) => {
          const done = !open.some(([x]) => x === f)
          return <li key={f} className={done ? 'done' : undefined}>{done ? <CheckCircleFilled aria-label="Filled in" /> : <i aria-hidden />}{done ? label : <button type="button" onClick={() => go(SECTIONS.find((x) => x.fields.includes(f))!.key, f)}>{label}</button>}</li>
        })}
      </ul>
    </div>
  ))

  return (
    <FormTheme mix={m}>
      <Form form={form} layout="vertical" initialValues={toValues(company)} onFieldsChange={readErrors}>
        <FormFrame mix={m} title={company ? `Edit ${company.name}` : 'Create Sub-contractors'} sections={sections} actions={actions} attempt={attempt} note={checklist} />
      </Form>
    </FormTheme>
  )
}
