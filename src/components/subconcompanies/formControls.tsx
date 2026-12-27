// Controls both looks of the Sub-contractor form share.
import { Form, Input, Select, Space } from 'antd'
import { Flag } from '../fleet/VehicleFields'
import { COUNTRIES } from './subconCompaniesData'
import type { Code, Phone } from './useSubconForm'

const codeOptions = (['SG', 'MY'] as Code[]).map((c) => ({
  value: c,
  label: <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}><Flag country={c === 'SG' ? 'Singapore' : 'Malaysia'} />{c}</span>,
}))
export const countryOptions = COUNTRIES.map((c) => ({
  value: c,
  label: <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}><Flag country={c} />{c}</span>,
}))

export function PhoneInput({ value, onChange, id, status }: { value?: Phone; onChange?: (v: Phone) => void; id?: string; status?: 'error' }) {
  const v = value ?? { code: 'SG' as Code }
  return (
    <Space.Compact style={{ width: '100%' }}>
      <Select<Code> style={{ width: 104 }} aria-label="Country code" options={codeOptions} value={v.code} status={status} onChange={(code) => onChange?.({ ...v, code })} />
      <Input id={id} status={status} prefix={<span style={{ color: status ? '#ff4d4f' : 'rgba(0,0,0,0.88)', marginRight: 2 }}>{v.code === 'SG' ? '+65' : '+60'}</span>}
        value={v.number} onChange={(e) => onChange?.({ ...v, number: e.target.value })} />
    </Space.Compact>
  )
}

/** Passes the Form.Item error status down to both halves of the phone input. */
export function PhoneInputWithStatus(props: { value?: Phone; onChange?: (v: Phone) => void; id?: string }) {
  const { status } = Form.Item.useStatus()
  return <PhoneInput {...props} status={status === 'error' ? 'error' : undefined} />
}
