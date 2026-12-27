// Create / edit Sub-contractor: values, rules and the two kinds of save. Both looks of the form use it
// (SubconForm.tsx as in UAT, SubconFormMix.tsx as mixed).
import { useEffect, useRef, useState } from 'react'
import { Form } from 'antd'
import type { Rule } from 'antd/es/form'
import type { MessageInstance } from 'antd/es/message/interface'
import type { SubconCompany } from './subconCompaniesData'

export const MISSING = 'Some required fields are missing or invalid. Please check the form and try again.'

export type Code = 'SG' | 'MY'
export interface Phone { code: Code; number?: string }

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

export type SectionKey = 'basic' | 'pic' | 'billing'
export const SECTIONS: { key: SectionKey; title: string; fields: (keyof SubconFormValues)[] }[] = [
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

export function toValues(c?: SubconCompany): Partial<SubconFormValues> {
  if (!c) return { business: { code: 'SG' }, picContact: { code: 'SG' }, incorporation: 'Singapore', operation: 'Singapore' }
  return {
    name: c.name, uen: c.uen, website: c.website, business: { code: 'SG', number: c.phone }, incorporation: c.incorporation, operation: c.operation,
    postalCode: c.postalCode, street: c.street, unitNo: c.unitNo, buildingName: c.buildingName,
    picGiven: c.picGiven, picFamily: c.picFamily, picContact: { code: 'SG', number: c.picPhone }, picEmail: c.picEmail, remarks: c.remarks, gst: c.gst,
    billUnit: c.billUnit, billBuilding: c.billBuilding, billPostal: c.billPostal, billStreet: c.billStreet, sameAsOffice: c.sameAsOffice,
  }
}

/** Words behind the "?" of a label. */
export const HINTS = {
  uen: 'Unique Entity Number issued by ACRA',
  postal: 'Enter a 6-digit postal code and click Search to fill the street address',
  email: 'Used for approval notifications to the sub-contractor',
  gst: 'Whether the sub-contractor is registered for GST',
}
export type Field = keyof SubconFormValues
export type PostalField = 'postalCode' | 'billPostal'
export type StreetField = 'street' | 'billStreet'

/** Values, rules and both kinds of save, for the UAT form and the mix. Lives above both, so a change of design keeps what
 *  was typed. `design`: what is on screen; a change puts the fields up anew, and their errors have to come back.
 *  `follow`: a ticked "Same As Office Address" also follows later changes of the office address. */
export function useSubconForm({ msg, onSubmit, design, follow }: { msg: MessageInstance; onSubmit: (v: SubconFormValues, send: boolean) => void; design: string; follow: boolean }) {
  const [form] = Form.useForm<SubconFormValues>()
  const sendRef = useRef(false)
  const [errors, setErrors] = useState<{ field: Field; text: string }[]>([])
  /** Goes up with every save that was refused. */
  const [attempt, setAttempt] = useState(0)
  const same = Form.useWatch('sameAsOffice', form)
  const office = Form.useWatch((v: SubconFormValues) => [v.unitNo, v.buildingName, v.postalCode, v.street].join('|'), form)

  const readErrors = () => setErrors(form.getFieldsError().filter((e) => e.errors.length).map((e) => ({ field: e.name[0] as Field, text: e.errors[0] })))

  const submit = async (send: boolean) => {
    sendRef.current = send
    try {
      const v = await form.validateFields()
      readErrors()
      onSubmit(v, send)
    } catch {
      readErrors()
      setAttempt((n) => n + 1)
      msg.error(MISSING)
    }
  }
  const shown = useRef(design)
  useEffect(() => {
    if (shown.current === design) return
    shown.current = design
    if (attempt) form.validateFields().catch(() => {}).then(readErrors)
  }, [design]) // eslint-disable-line react-hooks/exhaustive-deps

  const lookup = (postalField: PostalField, streetField: StreetField) => {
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
  }, [same, follow && office, form])

  const requiredForApproval = (message: string) => ({
    validator: (_: unknown, v?: string) => (sendRef.current && !v?.trim() ? Promise.reject(new Error(message)) : Promise.resolve()),
  })
  const phoneRequired = (message: string) => ({
    validator: (_: unknown, v?: Phone) => (!v?.number?.trim() ? Promise.reject(new Error(message)) : Promise.resolve()),
  })
  const rules: Partial<Record<Field, Rule[]>> = {
    name: [{ required: true, whitespace: true, message: 'Company Name is required' }],
    uen: [requiredForApproval('UEN No. is required for approval')],
    incorporation: [{ required: true, message: 'Country of Incorporation is required' }],
    operation: [{ required: true, message: 'Country of Operation is required' }],
    picGiven: [{ required: true, whitespace: true, message: 'Given name is required' }],
    picFamily: [{ required: true, whitespace: true, message: 'Family name is required' }],
    picContact: [phoneRequired('Contact No. is required')],
    picEmail: [requiredForApproval('Email address is required for approval'), { type: 'email', message: 'Please enter a valid email address' }],
  }
  return { form, same, errors, attempt, readErrors, submit, lookup, rules }
}
export type SubconFormState = ReturnType<typeof useSubconForm>
