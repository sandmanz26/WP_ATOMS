// Create / edit Sub-contractor page (SUB-02 … SUB-05): one long form in three cards, a tab bar that
// jumps between them and shows each section's error count, Create vs Send for Approval validation.
// This is the UAT look; with a design on, SubconFormMix.tsx shows the same form as mixed.

import { useState } from 'react'
import { Button, Checkbox, Form, Input, Radio, Select, Space } from 'antd'
import type { MessageInstance } from 'antd/es/message/interface'
import { DesignPanel } from '../detailmix/MixPanel'
import { FormCard, FormHead } from '../fleet/formPage'
import { PillTabs } from '../fleet/sectionNav'
import { PhoneInput, PhoneInputWithStatus, countryOptions } from './formControls'
import { SUBCON_FORM, subconFormAudit } from './formMix'
import SubconFormMix from './SubconFormMix'
import type { SubconCompany } from './subconCompaniesData'
import { HINTS, SECTIONS, toValues, useSubconForm, type PostalField, type SectionKey, type StreetField, type SubconFormState, type SubconFormValues } from './useSubconForm'

export default function SubconForm({ company, msg, onCancel, onSubmit }: {
  company?: SubconCompany
  msg: MessageInstance
  onCancel: () => void
  onSubmit: (v: SubconFormValues, send: boolean) => void
}) {
  const { on, mix } = SUBCON_FORM.use()
  // Above both looks, so what is typed survives a change of design.
  const state = useSubconForm({ msg, onSubmit, follow: on, design: on ? [mix.flow, mix.cols, mix.address, mix.same, mix.group].join() : 'uat' })
  return (
    <>
      {on ? <SubconFormMix company={company} state={state} mix={mix} onCancel={onCancel} /> : <UatForm company={company} state={state} onCancel={onCancel} />}
      {/* Room to scroll the last fields clear of the panel. */}
      {!on && <div style={{ height: 64 }} />}
      <DesignPanel def={SUBCON_FORM} floating what="Sub-contractor form" audit={subconFormAudit(mix)} store="subcontractors.form.panel" />
    </>
  )
}

function UatForm({ company, state, onCancel }: { company?: SubconCompany; state: SubconFormState; onCancel: () => void }) {
  const { form, same, errors: wrong, readErrors, submit, lookup, rules } = state
  const [active, setActive] = useState<SectionKey>('basic')
  const errors = Object.fromEntries(SECTIONS.map((s) => [s.key, wrong.filter((e) => s.fields.includes(e.field)).length])) as Record<SectionKey, number>

  const jump = (key: SectionKey) => {
    setActive(key)
    document.getElementById(`sco-${key}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const postal = (postalField: PostalField, streetField: StreetField, disabled?: boolean) => (
    <Form.Item label="Postal Code" tooltip={HINTS.postal} style={{ width: 184, flexShrink: 0 }}>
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

      <Form form={form} layout="vertical" className="fp-form" style={{ marginTop: 16 }} initialValues={toValues(company)} onFieldsChange={readErrors}>
        <FormCard id="sco-basic" title="Basic Information">
          <div className="fp-grid">
            <Form.Item name="name" label="Company Name" rules={rules.name}>
              <Input />
            </Form.Item>
            <Form.Item name="uen" label="UEN No." tooltip={HINTS.uen} rules={rules.uen}>
              <Input />
            </Form.Item>
            <Form.Item name="website" label="Website"><Input /></Form.Item>
            <Form.Item name="business" label="Business Contact No."><PhoneInput /></Form.Item>
            <Form.Item name="incorporation" label="Country of Incorporation" rules={rules.incorporation}>
              <Select options={countryOptions} aria-label="Country of Incorporation" />
            </Form.Item>
            <Form.Item name="operation" label="Country of Operation" rules={rules.operation}>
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
            <Form.Item name="picGiven" label="Given name" rules={rules.picGiven}><Input /></Form.Item>
            <Form.Item name="picFamily" label="Family name" rules={rules.picFamily}><Input /></Form.Item>
            <Form.Item name="picContact" label="Contact No." required rules={rules.picContact}><PhoneInputWithStatus /></Form.Item>
            <Form.Item name="picEmail" label="Email address" tooltip={HINTS.email}
              rules={rules.picEmail}>
              <Input />
            </Form.Item>
            <Form.Item name="remarks" label="Remarks" style={{ gridColumn: 'span 2' }}><Input maxLength={500} showCount /></Form.Item>
          </div>
        </FormCard>

        <FormCard id="sco-billing" title="Billing Information">
          <Form.Item name="gst" label="GST Registered?" tooltip={HINTS.gst}>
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
