// MOVE-600 (create), MOVE-601 (edit), MOVE-2554 (one page with quick-access sections),
// MOVE-665–669 / 780–783 / 799 / 828 / 2547 (fields).
//
// Layout follows the production screenshots of 21 Dec 2026 (three columns);
// what they don't show — Specifications, Financial Data, Documents, modals —
// follows the Fleet Figma file, section "Updated".

import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Button, Checkbox, DatePicker, Divider, Form, Input, InputNumber, Modal, Radio, Select, Tag, Tooltip, Typography, Upload, message,
  type FormItemProps, type UploadFile,
} from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import { sampleNow } from '../../sampleDay'
import { DeleteOutlined, PlusOutlined, QuestionCircleOutlined, RollbackOutlined, UploadOutlined } from '@ant-design/icons'
import type { AppPage } from '@/App'
import AppLayout from '../layout/AppLayout'
import {
  COUNTRIES, DRIVERS, FLEET, SUBCONTRACTORS, TENANT, createVehicle, expiredFields, isDuplicate, isExpired, updateVehicle,
  type Vehicle, type VehicleInput, type VehicleFile,
} from './fleetData'
import { FleetStatusTag, Flag } from './VehicleFields'
import { FormCard, FormHead } from './formPage'
import { PillTabs, useSectionScroll } from './sectionNav'

const { Paragraph, Text } = Typography

type YesNo = 'yes' | 'no'
type InfoState = 'available' | 'pending'

interface FormValues {
  licensePlate: string
  passengerCapacity: string
  owners: string[]
  driver?: string
  vehicleType: string
  vehicleTypeOther?: string
  country: Vehicle['country']
  chassisNumber?: string
  purchaseDate?: Dayjs
  registrationDate?: Dayjs
  roadTaxInfo: InfoState
  roadTaxExpiry?: Dayjs
  dieselTagNumber?: string
  dieselTagPin?: string
  busCheck?: boolean
  images?: UploadFile[]
  remarks?: string
  onBoardUnit?: string
  fireInfo: InfoState
  fireExpiry?: Dayjs
  safetyBelt?: boolean
  firstAid?: YesNo
  cctv?: YesNo
  iccid?: string
  gps?: YesNo
  display?: YesNo
  speaker?: YesNo
  coeNumber: string
  coeExpiry: Dayjs
  vpcNumber: string
  vpcExpiry: Dayjs
  carparkOperator?: string
  carparkNumber?: string
  carparkAddress?: string
  permits?: { type?: string; typeOther?: string; expiry?: Dayjs }[]
  manufacturingYear?: Dayjs
  make?: string
  makeOther?: string
  model?: string
  modelOther?: string
  fuelType?: string
  unladenWeight?: number
  ladenWeight?: number
  height?: number
  batteryModel?: string
  openMarketValue: number
  quotaPremium: number
  vehicleTax: number
  insuranceProvider: string
  insurancePolicyNumber: string
  insuranceExpiry: Dayjs
  insurancePremium: number
  paymentPlan: string
  logCard?: UploadFile[]
  inspectionCertificate?: UploadFile[]
  roadTaxDocument?: UploadFile[]
  otherDocuments?: { type?: string; file?: UploadFile[] }[]
}

const OTHERS = 'Others'
const VEHICLE_TYPES = ['Bus', 'Lorry', 'Van', 'Car', OTHERS]
const FIXED_DOCUMENTS = ['Log Card', 'Inspection Certificate', 'Road Tax']
const PERMIT_TYPES = [
  'ASEAN Public Service Vehicle Permit', 'Bas Persiaran', 'Malaysia Vehicle Entry Permit', 'Singapore Tourism Board License', OTHERS,
]
const FUEL_TYPES = ['Diesel', 'Electric', 'Diesel-electric', 'Petrol', 'Petrol-electric']
/** Sample list; the full one is an attachment on MOVE-668. */
const MODELS: Record<string, string[]> = {
  'Mercedes-Benz': ['Citaro', 'eCitaro', 'Sprinter'],
  Scania: ['K-series', 'Touring'],
  Volvo: ['B8R', 'B11R'],
}

const OWN_SECTIONS = [
  { key: 'basic', title: 'Basic Information' },
  { key: 'equipment', title: 'In-Vehicle Equipment' },
  { key: 'certificates', title: 'Certificates & Permits' },
  { key: 'specifications', title: 'Specifications' },
  { key: 'financial', title: 'Financial Data' },
  { key: 'documents', title: 'Documents' },
]
/** MOVE-2554 — a sub-contractor's vehicle has three sections. */
const SUBCON_SECTIONS = OWN_SECTIONS.filter((s) => ['basic', 'equipment', 'documents'].includes(s.key))

const MISSING = 'Some required fields are missing. Please check the vehicle information and try again.'
const FOR_APPROVAL = 'Required to send vehicle for approval'

const opts = (values: string[]) => values.map((v) => ({ value: v, label: v }))
const isEmpty = (v: unknown) => v === undefined || v === null || v === '' || v === false || (Array.isArray(v) && v.length === 0)
const isoDay = (d?: Dayjs) => d?.format('YYYY-MM-DD')
const text = (v?: string) => v?.trim() || undefined
const pick = (value?: string, other?: string) => (value === OTHERS ? text(other) : value)
const answer = (v: YesNo | undefined, yes: string, no: string) => (v === 'yes' ? yes : v === 'no' ? no : undefined)

const noFuture = (d: Dayjs) => d.isAfter(sampleNow(), 'day')
const noPast = (d: Dayjs) => d.isBefore(sampleNow(), 'day')

const toFile = (f: UploadFile): VehicleFile => ({
  name: f.name, size: f.size ?? 0, url: f.originFileObj ? URL.createObjectURL(f.originFileObj) : f.url ?? '',
})

const toUpload = (f: VehicleFile, i: number): UploadFile => ({ uid: `saved-${i}-${f.name}`, name: f.name, size: f.size, url: f.url, status: 'done' })
const day = (iso?: string) => (iso ? dayjs(iso) : undefined)
const yesNo = (value: string | undefined, yes: string, no: string): YesNo | undefined => (value === yes ? 'yes' : value === no ? 'no' : undefined)
/** A saved value outside the list was typed in under "Others". */
const split = (value: string | undefined, list: string[]) =>
  value === undefined || list.includes(value) ? { value, other: undefined } : { value: OTHERS, other: value }

/** The reverse of the mapping in `save` below: a stored vehicle as form values. */
function toFormValues(v: Vehicle): Partial<FormValues> {
  const { certificates: c, specifications: s, financial: f } = v
  const type = split(v.vehicleType, VEHICLE_TYPES)
  const make = split(s?.make, Object.keys(MODELS))
  const model = split(s?.model, MODELS[make.value ?? ''] ?? [])
  const docs = (t: string) => v.documents?.filter((d) => d.type === t).map(toUpload)
  const others = (v.documents ?? []).filter((d) => !FIXED_DOCUMENTS.includes(d.type)).map((d, i) => ({ type: d.type, file: [toUpload(d, i)] }))
  const permits = (c?.permits ?? []).map((p) => {
    const t = split(p.type, PERMIT_TYPES)
    return { type: t.value, typeOther: t.other, expiry: dayjs(p.expiry) }
  })
  return {
    licensePlate: v.licensePlate, passengerCapacity: String(v.passengerCapacity), owners: v.owners.map((o) => o.name), driver: v.driver?.name,
    vehicleType: type.value, vehicleTypeOther: type.other, country: v.country, chassisNumber: v.chassisNumber,
    purchaseDate: day(v.purchaseDate), registrationDate: day(v.registrationDate),
    roadTaxInfo: v.roadTaxExpiry ? 'available' : 'pending', roadTaxExpiry: day(v.roadTaxExpiry),
    dieselTagNumber: v.dieselTagNumber, dieselTagPin: v.dieselTagPin, busCheck: v.busCheck === 'Completed',
    images: v.images?.map(toUpload), remarks: v.remarks,
    onBoardUnit: v.onBoardUnit, fireInfo: v.fireExtinguisherExpiry ? 'available' : 'pending', fireExpiry: day(v.fireExtinguisherExpiry),
    safetyBelt: v.safetyBeltCheck === 'Completed', firstAid: yesNo(v.firstAidKit, 'Available', 'Not available'),
    cctv: yesNo(v.cctv, 'Installed', 'Not installed'), iccid: v.iccid, gps: yesNo(v.gps, 'Installed', 'Not installed'),
    display: yesNo(v.electronicDisplay, 'Present', 'Not present'), speaker: yesNo(v.speakerSystem, 'Present', 'Not present'),
    coeNumber: c?.coeNumber, coeExpiry: day(c?.coeExpiry), vpcNumber: c?.vpcNumber, vpcExpiry: day(c?.vpcExpiry),
    carparkOperator: v.carparkOperator, carparkNumber: v.carparkNumber, carparkAddress: v.carparkAddress, permits: permits.length ? permits : [{}],
    manufacturingYear: day(s?.manufacturingYear), make: make.value, makeOther: make.other, model: model.value, modelOther: model.other,
    fuelType: s?.fuelType, unladenWeight: s?.unladenWeight, ladenWeight: s?.ladenWeight, height: s?.height, batteryModel: s?.batteryModel,
    openMarketValue: f?.openMarketValue, quotaPremium: f?.quotaPremium, vehicleTax: f?.vehicleTax, insuranceProvider: f?.insuranceProvider,
    insurancePolicyNumber: f?.insurancePolicyNumber, insuranceExpiry: day(f?.insuranceExpiry), insurancePremium: f?.insurancePremium,
    paymentPlan: f?.paymentPlan ?? 'Per Year',
    logCard: docs('Log Card'), inspectionCertificate: docs('Inspection Certificate'), roadTaxDocument: docs('Road Tax'),
    otherDocuments: others.length ? others : [{}],
  }
}

/** One cell of the 12-column form grid. */
function Cell({ span = 4, children }: { span?: number; children?: ReactNode }) {
  return <div style={{ gridColumn: `span ${span}`, minWidth: 0 }}>{children}</div>
}

function ExpiryTag({ date }: { date?: Dayjs }) {
  if (!date) return null
  const expired = isExpired(date.toISOString())
  return <Tag color={expired ? 'error' : 'success'} style={{ marginLeft: 8, marginRight: 0 }}>{expired ? 'Expired' : 'Valid'}</Tag>
}

function UploadField({ name, label, kind, multiple, saved, locked, ...item }: FormItemProps & {
  kind: 'image' | 'document'
  multiple?: boolean
  /** Already on file: can be replaced but not removed (MOVE-601 biz req 3). */
  saved?: boolean
  /** On file and final: neither. */
  locked?: boolean
}) {
  const image = kind === 'image'
  const maxMb = image ? 20 : 2
  const types = image ? ['image/png', 'image/jpeg', 'image/jpg'] : ['application/pdf']
  return (
    <Form.Item
      name={name}
      label={label}
      valuePropName="fileList"
      getValueFromEvent={(e: { fileList: UploadFile[] }) => e.fileList}
      extra={
        <span style={{ fontSize: 12, lineHeight: '18px', display: 'block', marginTop: 4 }}>
          Maximum {image ? 'image' : 'document'} file size: {maxMb}MB<br />Accepted file types: {types.join(', ')}
        </span>
      }
      {...item}
    >
      <Upload
        accept={types.join(',')}
        multiple={multiple}
        maxCount={multiple ? undefined : 1}
        openFileDialogOnClick={!locked}
        showUploadList={{ showRemoveIcon: !saved && !locked }}
        beforeUpload={(file) => {
          if (!types.includes(file.type)) { message.error(`${file.name} is not an accepted file type`); return Upload.LIST_IGNORE }
          if (file.size > maxMb * 1024 * 1024) { message.error(`${file.name} is larger than ${maxMb}MB`); return Upload.LIST_IGNORE }
          return false
        }}
      >
        <Button icon={<UploadOutlined />} disabled={locked}>{saved ? 'Replace' : 'Upload'}</Button>
      </Upload>
    </Form.Item>
  )
}

function YesNoField({ name, label, needed }: { name: keyof FormValues; label: string; needed?: FormItemProps['rules'] }) {
  return (
    <Form.Item name={name} label={label} tooltip={needed && FOR_APPROVAL} rules={needed}>
      <Radio.Group options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]} />
    </Form.Item>
  )
}

type Props = { onNavigate: (page: AppPage) => void } & (
  | { ownership: 'own' | 'subcon'; vehicleId?: undefined; send?: undefined }
  | { vehicleId: string; ownership?: undefined; send?: boolean }
)

export default function VehicleFormPage({ ownership, vehicleId, send: sendOnOpen, onNavigate }: Props) {
  /** Undefined while creating. */
  const vehicle = FLEET.find((v) => v.id === vehicleId)
  const own = vehicle ? vehicle.owners.some((o) => o.isTenant) : ownership === 'own'
  /** MOVE-601 — an approved vehicle always needs the approve-flow fields, and is never re-approved. */
  const approved = vehicle?.approvalStatus === 'Approved'
  const sections = own ? OWN_SECTIONS : SUBCON_SECTIONS
  const [form] = Form.useForm<FormValues>()
  const { scroller, active, follow, jumpTo } = useSectionScroll('basic')
  /** Whether the approve-flow fields are required too: Send for Approval needs more than Create or Save. */
  const strict = useRef(approved)
  const [initialValues] = useState<Partial<FormValues>>(() => vehicle ? toFormValues(vehicle) : {
    owners: own ? [TENANT.name] : [], vehicleType: 'Bus', country: 'Singapore', permits: [{}], otherDocuments: [{}],
    manufacturingYear: own ? sampleNow() : undefined, paymentPlan: 'Per Year',
  })
  const [confirm, setConfirm] = useState<'expired' | 'draft' | 'send' | null>(null)
  /** Where to go once the user agrees to discard. */
  const [discardTo, setDiscardTo] = useState<AppPage | null>(null)
  const [driverOpen, setDriverOpen] = useState(false)
  const [driverForm] = Form.useForm<{ name: string; phone: string }>()

  const owners = Form.useWatch('owners', form) ?? []
  const values = Form.useWatch((v: FormValues) => v, form) as FormValues | undefined
  const plate = values?.licensePlate?.trim().toUpperCase() ?? ''
  const roadTaxExpiry = values?.roadTaxInfo === 'available' ? values.roadTaxExpiry : undefined
  const fireExpiry = values?.fireInfo === 'available' ? values.fireExpiry : undefined
  const expired = expiredFields({ roadTaxExpiry: isoDay(roadTaxExpiry), fireExtinguisherExpiry: isoDay(fireExpiry) }).join(' and ')

  const required = (label: string) => ({ required: true, whitespace: true, message: `${label} is required` })
  const requiredAny = (label: string) => ({ required: true, message: `${label} is required` })
  const neededToSend = (label: string) => new Error(approved ? `${label} is required` : `${label} is required to send vehicle for approval.`)
  const toSend = (label: string) => [{
    validator: (_: unknown, v: unknown) => (strict.current && isEmpty(v) ? Promise.reject(neededToSend(label)) : Promise.resolve()),
  }]
  const unique = (field: 'chassisNumber' | 'licensePlate', label: string) => ({
    validator: (_: unknown, v?: string) =>
      v?.trim() && isDuplicate(field, v, vehicle?.id)
        ? Promise.reject(new Error(`An existing vehicle has the same ${label}. To proceed with saving, deactivate existing vehicle, or check that above input is correct.`))
        : Promise.resolve(),
  })

  const leave = (to: AppPage) => (form.isFieldsTouched() ? setDiscardTo(to) : onNavigate(to))
  const cancel = () => leave(vehicle ? { type: 'fleet-detail', vehicleId: vehicle.id } : { type: 'fleet' })

  const check = async (send: boolean) => {
    strict.current = send || approved
    try {
      await form.validateFields()
    } catch (e) {
      const errors = ((e as { errorFields?: { errors: string[] }[] }).errorFields ?? []).flatMap((f) => f.errors)
      message.error(errors.some((m) => m.includes('is required')) ? MISSING : 'Please check the highlighted fields and try again.')
      // The errors render after the rejection settles.
      setTimeout(() => scroller.current?.querySelector('.ant-form-item-has-error')?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 50)
      return
    }
    if (send) setConfirm('send')
    else if (expired) setConfirm('expired')
    else if (vehicle && !approved) setConfirm('draft')
    else save(false)
  }

  const openedToSend = useRef(false)
  useEffect(() => {
    if (!sendOnOpen || openedToSend.current) return
    openedToSend.current = true
    check(true)
  }, [])

  const save = (send: boolean) => {
    const v = form.getFieldsValue(true) as FormValues
    const documents = ([
      ['Log Card', v.logCard],
      ['Inspection Certificate', v.inspectionCertificate],
      ['Road Tax', v.roadTaxDocument],
      ...(v.otherDocuments ?? []).map((d) => [text(d?.type) ?? 'Other Document', d?.file]),
    ] as [string, UploadFile[] | undefined][]).flatMap(([type, files]) => (files ?? []).map((f) => ({ ...toFile(f), type })))
    const driver = DRIVERS.find((d) => d.name === v.driver)

    const input: VehicleInput = {
      licensePlate: plate,
      owners: own ? [TENANT] : SUBCONTRACTORS.filter((o) => v.owners.includes(o.name)),
      passengerCapacity: Number(v.passengerCapacity),
      driver: driver && { name: driver.name, phone: driver.phone },
      remarks: text(v.remarks),
      chassisNumber: text(v.chassisNumber)?.toUpperCase(),
      vehicleType: pick(v.vehicleType, v.vehicleTypeOther) ?? OTHERS,
      dieselTagNumber: text(v.dieselTagNumber),
      dieselTagPin: text(v.dieselTagPin),
      busCheck: v.busCheck ? 'Completed' : 'Pending',
      registrationDate: isoDay(v.registrationDate),
      purchaseDate: isoDay(v.purchaseDate),
      roadTaxExpiry: isoDay(roadTaxExpiry),
      carparkOperator: text(v.carparkOperator),
      carparkNumber: text(v.carparkNumber),
      carparkAddress: text(v.carparkAddress),
      country: v.country,
      cctv: answer(v.cctv, 'Installed', 'Not installed') ?? 'Pending',
      iccid: v.cctv === 'yes' ? text(v.iccid) : undefined,
      gps: answer(v.gps, 'Installed', 'Not installed') ?? 'Pending',
      safetyBeltCheck: v.safetyBelt ? 'Completed' : 'Pending',
      fireExtinguisherExpiry: isoDay(fireExpiry),
      firstAidKit: answer(v.firstAid, 'Available', 'Not available') ?? 'Pending',
      onBoardUnit: text(v.onBoardUnit),
      electronicDisplay: answer(v.display, 'Present', 'Not present'),
      speakerSystem: answer(v.speaker, 'Present', 'Not present'),
      images: v.images?.map(toFile),
      documents,
      ...(own && {
        certificates: {
          coeNumber: v.coeNumber, coeExpiry: isoDay(v.coeExpiry)!, vpcNumber: v.vpcNumber, vpcExpiry: isoDay(v.vpcExpiry)!,
          permits: (v.permits ?? []).filter((p) => p.type && p.expiry).map((p) => ({ type: pick(p.type, p.typeOther) ?? OTHERS, expiry: isoDay(p.expiry)! })),
        },
        specifications: {
          manufacturingYear: v.manufacturingYear?.format('YYYY'), make: pick(v.make, v.makeOther), model: pick(v.model, v.modelOther),
          fuelType: v.fuelType, unladenWeight: v.unladenWeight ?? undefined, ladenWeight: v.ladenWeight ?? undefined,
          height: v.height ?? undefined, batteryModel: text(v.batteryModel),
        },
        financial: {
          openMarketValue: v.openMarketValue, quotaPremium: v.quotaPremium, vehicleTax: v.vehicleTax,
          insuranceProvider: v.insuranceProvider, insurancePolicyNumber: v.insurancePolicyNumber, insuranceExpiry: isoDay(v.insuranceExpiry)!,
          insurancePremium: v.insurancePremium, paymentPlan: v.paymentPlan,
        },
      }),
    }
    if (vehicle) updateVehicle(vehicle, input, send)
    const { id } = vehicle ?? createVehicle(input, send)
    message.success(`${plate} has been ${send ? 'sent for approval' : vehicle ? 'saved' : 'created'}`)
    onNavigate({ type: 'fleet', openVehicleId: id })
  }

  // The assigned driver stays listed even when no longer active, so the form can ask to change it (MOVE-601).
  const drivers = DRIVERS.filter((d) =>
    (own ? d.owner === TENANT.name : owners.includes(d.owner)) && (d.status === 'Active' || d.name === vehicle?.driver?.name))

  const addDriver = async () => {
    const d = await driverForm.validateFields().catch(() => null)
    if (!d) { message.error('Please fill in all required fields'); return }
    DRIVERS.push({ name: d.name.trim(), phone: `+65 ${d.phone.trim()}`, owner: owners[0], status: 'Active' })
    form.setFieldValue('driver', d.name.trim())
    setDriverOpen(false)
    message.success(`${d.name.trim()} has been created`)
  }

  /** "Information Available / Pending Information", with the date only for the former (MOVE-2547). */
  const expiryField = (label: string, info: 'roadTaxInfo' | 'fireInfo', date: 'roadTaxExpiry' | 'fireExpiry', value?: Dayjs) => (
    <>
      <Form.Item
        name={info}
        label={<>{label}<ExpiryTag date={value} /></>}
        style={{ marginBottom: values?.[info] === 'available' ? 8 : undefined }}
        rules={[
          requiredAny(label),
          {
            validator: (_, v) => (strict.current && v === 'pending' ? Promise.reject(neededToSend(label)) : Promise.resolve()),
          },
        ]}
      >
        <Radio.Group options={[{ value: 'available', label: 'Information Available' }, { value: 'pending', label: 'Pending Information' }]} />
      </Form.Item>
      {values?.[info] === 'available' && (
        <Form.Item name={date} rules={[requiredAny(label)]}>
          <DatePicker aria-label={label} format="DD MMM YYYY" style={{ width: '100%' }} />
        </Form.Item>
      )}
    </>
  )

  const dateField = (name: 'coeExpiry' | 'vpcExpiry' | 'insuranceExpiry', label: string) => (
    <Form.Item name={name} label={<>{label}<ExpiryTag date={values?.[name]} /></>} rules={[requiredAny(label)]}>
      <DatePicker format="DD MMM YYYY" disabledDate={noPast} style={{ width: '100%' }} />
    </Form.Item>
  )
  const inputField = (name: keyof FormValues, label: string) => (
    <Form.Item name={name} label={label} rules={[required(label)]}><Input /></Form.Item>
  )
  const moneyField = (name: keyof FormValues, label: string) => (
    <Form.Item name={name} label={label} rules={[requiredAny(label)]}>
      <InputNumber<number>
        prefix="$" min={0} precision={2} controls={false} style={{ width: '100%' }}
        // Two decimals once the user leaves the field, but never while typing.
        formatter={(v, { userTyping, input }) => {
          const [whole, cents] = (userTyping ? input : v === undefined || `${v}` === '' ? '' : Number(v).toFixed(2)).replace(/,/g, '').split('.')
          return whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (cents === undefined ? '' : `.${cents}`)
        }}
        parser={(v) => Number((v ?? '').replace(/,/g, ''))}
      />
    </Form.Item>
  )

  const onFile = (type: string) => !!vehicle?.documents?.some((d) => d.type === type)

  const content: Record<string, ReactNode> = {
    basic: (
      <>
        <Cell span={2}>
          <Form.Item name="licensePlate" label="Vehicle License Plate" rules={[required('Vehicle License Plate'), unique('licensePlate', 'Vehicle Licence Plate')]}>
            <Input />
          </Form.Item>
        </Cell>
        <Cell span={2}>
          <Form.Item
            name="passengerCapacity" label="Passenger Capacity"
            rules={[required('Passenger Capacity'), { pattern: /^[1-9]\d?$/, message: 'Enter a whole number from 1 to 99' }]}
          >
            <Input inputMode="numeric" maxLength={2} />
          </Form.Item>
        </Cell>
        <Cell>
          <Form.Item name="owners" label="Fleet Owner" rules={[requiredAny('Fleet Owner')]}>
            <Select
              mode={own ? undefined : 'multiple'} disabled={own}
              options={opts(own ? [TENANT.name] : SUBCONTRACTORS.map((o) => o.name))}
              onChange={(next: string[]) => {
                const current = DRIVERS.find((d) => d.name === form.getFieldValue('driver'))
                if (current && !next.includes(current.owner)) form.setFieldValue('driver', undefined)
              }}
            />
          </Form.Item>
        </Cell>
        <Cell>
          <Form.Item
            name="driver" label="Driver"
            rules={[{
              validator: (_, name?: string) => {
                const status = DRIVERS.find((d) => d.name === name)?.status
                return status && status !== 'Active'
                  ? Promise.reject(new Error(`This driver is ${status.toLowerCase()}. Change or remove the driver to save the vehicle.`))
                  : Promise.resolve()
              },
            }]}
          >
            <Select
              showSearch allowClear disabled={!own && owners.length === 0}
              options={drivers.map((d) => ({ value: d.name, label: vehicle ? `${d.name} · ${d.status}` : d.name }))}
              popupRender={own ? undefined : (menu) => (
                <>
                  {menu}
                  <Divider style={{ margin: '4px 0' }} />
                  <Button type="link" block style={{ textAlign: 'left' }} icon={<PlusOutlined />} onClick={() => setDriverOpen(true)}>
                    Create new sub-con driver
                  </Button>
                </>
              )}
            />
          </Form.Item>
        </Cell>
        <Cell>
          <Form.Item name="vehicleType" label="Vehicle Type" rules={[requiredAny('Vehicle Type')]}><Select options={opts(VEHICLE_TYPES)} /></Form.Item>
          {values?.vehicleType === OTHERS && inputField('vehicleTypeOther', 'Please enter the vehicle type')}
        </Cell>
        <Cell>
          <Form.Item name="country" label="Country of Registration" rules={[requiredAny('Country of Registration')]}>
            <Select
              options={COUNTRIES.map((c) => ({
                value: c, label: <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Flag country={c} />{c}</span>,
              }))}
            />
          </Form.Item>
        </Cell>
        <Cell>
          <Form.Item
            name="chassisNumber" label="Chassis Number"
            rules={[
              ...(own ? [required('Chassis Number')] : []),
              { len: 17, message: 'Please enter a valid chassis number. Please check that you have entered 17 characters.' },
              unique('chassisNumber', 'Chassis Number'),
            ]}
          >
            <Input disabled={approved} />
          </Form.Item>
        </Cell>
        <Cell>
          <Form.Item name="purchaseDate" label="Purchase Date" rules={own ? [requiredAny('Purchase Date')] : undefined}>
            <DatePicker picker="month" format="MMM YYYY" disabledDate={noFuture} style={{ width: '100%' }} />
          </Form.Item>
        </Cell>
        {/* MOVE-799 — hidden for sub-contractor vehicles. */}
        {own && (
          <Cell>
            <Form.Item name="registrationDate" label="Registration Date" rules={[requiredAny('Registration Date')]}>
              <DatePicker format="DD MMM YYYY" disabledDate={noFuture} style={{ width: '100%' }} />
            </Form.Item>
          </Cell>
        )}
        <Cell>{expiryField('Road Tax Expiry Date', 'roadTaxInfo', 'roadTaxExpiry', roadTaxExpiry)}</Cell>
        <Cell span={2}><Form.Item name="dieselTagNumber" label="Diesel Tag Number"><Input /></Form.Item></Cell>
        <Cell span={2}><Form.Item name="dieselTagPin" label="Diesel Tag Pin"><Input /></Form.Item></Cell>
        <Cell>
          {/* MOVE-781 — needed for approval on sub-contractor vehicles only. */}
          <Form.Item name="busCheck" valuePropName="checked" label=" " colon={false} rules={own ? undefined : toSend('Bus check')}>
            <Checkbox>Has a bus check been conducted?</Checkbox>
          </Form.Item>
        </Cell>
        <Cell><UploadField name="images" label="Vehicle Images" kind="image" multiple /></Cell>
        <Cell span={12}><Form.Item name="remarks" label="Remarks"><Input maxLength={100} /></Form.Item></Cell>
      </>
    ),
    equipment: (
      <>
        <Cell>
          <Form.Item
            name="onBoardUnit" label="On-board Unit Number" tooltip={own ? FOR_APPROVAL : undefined}
            rules={[...(own ? toSend('On-board Unit Number') : []), { pattern: /^\d{10}$/, message: 'On-board Unit Number must be exactly 10 digits' }]}
          >
            <Input inputMode="numeric" />
          </Form.Item>
        </Cell>
        <Cell>{expiryField('Fire Extinguisher Expiry Date', 'fireInfo', 'fireExpiry', fireExpiry)}</Cell>
        <Cell>
          <Form.Item name="safetyBelt" valuePropName="checked" label=" " colon={false} rules={toSend('Safety belt check')}>
            <Checkbox>
              Is the safety belt check completed ?{' '}
              <Tooltip title={FOR_APPROVAL}><QuestionCircleOutlined style={{ color: 'rgba(0,0,0,0.45)' }} /></Tooltip>
            </Checkbox>
          </Form.Item>
        </Cell>
        <Cell><YesNoField name="firstAid" label="Does the vehicle have a first aid kit?" needed={toSend('First aid kit')} /></Cell>
        <Cell>
          <YesNoField name="cctv" label="Does the vehicle have CCTV cameras ?" needed={toSend('CCTV')} />
          {values?.cctv === 'yes' && <Form.Item name="iccid" label="Please enter the SIM card's ICCID number"><Input /></Form.Item>}
        </Cell>
        <Cell><YesNoField name="gps" label="Does the vehicle have a GPS ?" needed={toSend('GPS')} /></Cell>
        <Cell><YesNoField name="display" label="Does the vehicle have an electronic display system ?" /></Cell>
        <Cell><YesNoField name="speaker" label="Does the vehicle have a speaker system ?" /></Cell>
      </>
    ),
    certificates: (
      <>
        <Cell>{inputField('coeNumber', 'Certificate of Entitlement (COE) Number')}</Cell>
        <Cell>{dateField('coeExpiry', 'Certificate of Entitlement (COE) Expiry Date')}</Cell>
        <Cell />
        <Cell>{inputField('vpcNumber', 'Vehicle Parking Certificate (VPC) Number')}</Cell>
        <Cell>{dateField('vpcExpiry', 'Vehicle Parking Certificate (VPC) Expiry Date')}</Cell>
        <Cell />
        <Cell>{inputField('carparkOperator', 'Assigned Carpark Operator')}</Cell>
        <Cell>{inputField('carparkNumber', 'Assigned Carpark Number')}</Cell>
        <Cell>{inputField('carparkAddress', 'Assigned Carpark Address')}</Cell>
        <Cell span={8}>
          <Form.List name="permits">
            {(fields, { add, remove }) => {
              const incomplete = (values?.permits ?? []).some((p) => !p?.type || !p?.expiry || (p.type === OTHERS && !p.typeOther?.trim()))
              return (
                <>
                  {fields.map(({ key, name }, i) => {
                    const permit = values?.permits?.[name]
                    return (
                      <div key={key} style={{ border: '1px solid #f0f0f0', borderRadius: 8, marginBottom: 16 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 12px', borderBottom: '1px solid #f0f0f0' }}>
                          <Text strong>Vehicle Permit {i + 1}</Text>
                          <Button type="text" size="small" aria-label={`Remove permit ${i + 1}`} icon={<DeleteOutlined />} onClick={() => remove(name)} />
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 12, padding: '12px 12px 0' }}>
                          <div>
                            <Form.Item
                              name={[name, 'type']} label="Vehicle Permit Type" dependencies={[['permits', name, 'expiry']]}
                              rules={[{ required: !!permit?.expiry, message: 'Vehicle Permit Type is required' }]}
                            >
                              <Select showSearch allowClear options={opts(PERMIT_TYPES)} />
                            </Form.Item>
                            {permit?.type === OTHERS && (
                              <Form.Item name={[name, 'typeOther']} label="Please enter the permit type" rules={[required('Permit type')]}><Input /></Form.Item>
                            )}
                          </div>
                          <Form.Item
                            name={[name, 'expiry']} label={<>Vehicle Permit Expiry Date<ExpiryTag date={permit?.expiry} /></>} dependencies={[['permits', name, 'type']]}
                            rules={[{ required: !!permit?.type, message: 'Vehicle Permit Expiry Date is required' }]}
                          >
                            <DatePicker format="DD MMM YYYY" disabledDate={noPast} style={{ width: '100%' }} />
                          </Form.Item>
                        </div>
                      </div>
                    )
                  })}
                  <Button icon={<PlusOutlined />} disabled={incomplete} onClick={() => add({})} style={{ marginBottom: 16 }}>Add Additional Permit</Button>
                </>
              )
            }}
          </Form.List>
        </Cell>
      </>
    ),
    specifications: (
      <>
        <Cell>
          <Form.Item name="manufacturingYear" label="Manufacturing Year">
            <DatePicker picker="year" disabledDate={(d) => d.isAfter(sampleNow(), 'year')} style={{ width: '100%' }} />
          </Form.Item>
        </Cell>
        <Cell>
          <Form.Item name="make" label="Vehicle Make">
            <Select showSearch allowClear options={opts([...Object.keys(MODELS), OTHERS])} onChange={() => form.setFieldsValue({ model: undefined, modelOther: undefined })} />
          </Form.Item>
          {values?.make === OTHERS && inputField('makeOther', 'Please enter the vehicle make name')}
        </Cell>
        <Cell>
          <Form.Item name="model" label="Vehicle Model">
            <Select showSearch allowClear disabled={!values?.make} options={opts([...(MODELS[values?.make ?? ''] ?? []), OTHERS])} />
          </Form.Item>
          {values?.model === OTHERS && inputField('modelOther', 'Please enter the vehicle model name')}
        </Cell>
        <Cell><Form.Item name="fuelType" label="Fuel Type"><Select allowClear options={opts(FUEL_TYPES)} /></Form.Item></Cell>
        <Cell><Form.Item name="unladenWeight" label="Unladen Weight"><InputNumber min={0} precision={0} controls={false} suffix="kg" style={{ width: '100%' }} /></Form.Item></Cell>
        <Cell><Form.Item name="ladenWeight" label="Maximum Laden Weight"><InputNumber min={0} precision={0} controls={false} suffix="kg" style={{ width: '100%' }} /></Form.Item></Cell>
        <Cell><Form.Item name="height" label="Height"><InputNumber min={0} precision={2} controls={false} suffix="m" style={{ width: '100%' }} /></Form.Item></Cell>
        <Cell><Form.Item name="batteryModel" label="Battery Model"><Input /></Form.Item></Cell>
      </>
    ),
    financial: (
      <>
        <Cell>{moneyField('openMarketValue', 'Open Market Value')}</Cell>
        <Cell>{moneyField('quotaPremium', 'Quota Premium Price')}</Cell>
        <Cell>{moneyField('vehicleTax', 'Vehicle Tax')}</Cell>
        <Cell>{inputField('insuranceProvider', 'Insurance Provider')}</Cell>
        <Cell>{inputField('insurancePolicyNumber', 'Insurance Policy Number')}</Cell>
        <Cell>{dateField('insuranceExpiry', 'Insurance Policy Expiry Date')}</Cell>
        <Cell>{moneyField('insurancePremium', 'Insurance Premium')}</Cell>
        <Cell>
          <Form.Item name="paymentPlan" label="Insurance Payment Plan" rules={[requiredAny('Insurance Payment Plan')]}>
            <Radio.Group options={['Per Month', 'Per Year']} />
          </Form.Item>
        </Cell>
      </>
    ),
    documents: (
      <>
        <Cell><UploadField name="logCard" label="Log Card" kind="document" tooltip={FOR_APPROVAL} rules={toSend('Log Card')} saved={onFile('Log Card')} locked={approved && onFile('Log Card')} /></Cell>
        <Cell><UploadField name="inspectionCertificate" label="Inspection Certificate" kind="document" tooltip={FOR_APPROVAL} rules={toSend('Inspection Certificate')} saved={onFile('Inspection Certificate')} /></Cell>
        <Cell><UploadField name="roadTaxDocument" label="Road Tax" kind="document" saved={onFile('Road Tax')} /></Cell>
        <Form.List name="otherDocuments">
          {(fields, { add, remove }) => (
            <>
              {fields.map(({ key, name }, i) => (
                <Cell key={key}>
                  <Form.Item
                    name={[name, 'type']} label={i === 0 ? 'Other Documents' : `Other Documents ${i + 1}`} style={{ marginBottom: 8 }}
                    rules={[{ required: !!values?.otherDocuments?.[name]?.file?.length, whitespace: true, message: 'Document type is required' }]}
                  >
                    <Input
                      placeholder="Document type"
                      suffix={fields.length > 1 && (
                        <DeleteOutlined role="button" aria-label={`Remove document ${i + 1}`} onClick={() => remove(name)} />
                      )}
                    />
                  </Form.Item>
                  <UploadField name={[name, 'file']} kind="document" />
                </Cell>
              ))}
              <Cell span={12}>
                <Button
                  icon={<PlusOutlined />} style={{ marginBottom: 16 }} onClick={() => add({})}
                  disabled={(values?.otherDocuments ?? []).some((d) => !d?.file?.length)}
                >
                  Add Other Document
                </Button>
              </Cell>
            </>
          )}
        </Form.List>
      </>
    ),
  }

  return (
    <AppLayout
      activeKey="fleet"
      breadcrumbItems={['Fleet', vehicle ? 'Edit Fleet' : 'Create Fleet']}
      topBarRight={<Button icon={<RollbackOutlined />} onClick={() => leave({ type: 'fleet' })}>Return to Listing</Button>}
      onNavigate={onNavigate}
    >
      <div className="fp full">
        <FormHead
          title={vehicle ? `Edit ${vehicle.licensePlate}` : own ? 'Create Own Vehicle' : 'Create Sub-con Vehicle'}
          status={vehicle && <><FleetStatusTag status={vehicle.vehicleStatus} /><FleetStatusTag status={vehicle.approvalStatus} /></>}
          actions={<>
            <Button onClick={cancel}>Cancel</Button>
            <Button type="primary" onClick={() => check(false)}>{vehicle ? 'Save' : 'Create'}</Button>
            {!approved && <Button type="primary" onClick={() => check(true)}>Send for Approval</Button>}
          </>}
        />

        <PillTabs items={sections} active={active} onSelect={jumpTo} />

        <div ref={scroller} onScroll={follow} style={{ flex: 1, minHeight: 0, overflowY: 'auto', position: 'relative', marginTop: 16 }}>
          <Form<FormValues>
            form={form}
            className="fp-form"
            layout="vertical"
            initialValues={initialValues}
            style={{ height: '100%' }}
          >
            {sections.map((s, i) => (
              // The last section fills the viewport so its tab can become active too.
              <div key={s.key} data-section={s.key} style={i === sections.length - 1 ? { minHeight: '100%' } : { paddingBottom: 32 }}>
                <FormCard title={s.title}>
                  <div className="fp-grid" style={{ gridTemplateColumns: 'repeat(12, minmax(0, 1fr))' }}>{content[s.key]}</div>
                </FormCard>
              </div>
            ))}
          </Form>
        </div>
      </div>

      <Modal
        open={!!discardTo} title={vehicle ? 'Discard your changes?' : 'Discard this vehicle?'} onCancel={() => setDiscardTo(null)}
        okText="Discard" okButtonProps={{ danger: true }} onOk={() => discardTo && onNavigate(discardTo)} cancelText="Back to editing"
      >
        {vehicle ? `Changes to ${vehicle.licensePlate} will not be saved.` : 'The details you entered will not be saved.'}
      </Modal>

      <Modal
        open={!!confirm}
        title={confirm === 'send' ? `Send ${plate} for approval?` : confirm === 'draft' ? 'Save changes for vehicle without approval' : `Save ${plate}`}
        onCancel={() => setConfirm(null)}
        okText={confirm === 'send' ? 'Send for Approval' : 'Save'}
        onOk={() => save(confirm === 'send')}
      >
        {confirm === 'send' && <Paragraph>An approver will review this vehicle. You can’t edit it while it is Pending Approval.</Paragraph>}
        {expired && (
          <Paragraph>
            As {plate} has an expired {expired}, vehicle will automatically be suspended after saving. You will not be able to assign trips to {plate} until it has a valid {expired}.
          </Paragraph>
        )}
        {confirm === 'draft' && <Paragraph>The approval status stays {vehicle?.approvalStatus}. You can send {plate} for approval later.</Paragraph>}
        {confirm === 'expired' && <Paragraph>To proceed, please select Save.</Paragraph>}
      </Modal>

      <Modal
        open={driverOpen} title="Create sub-con driver" okText="Create" onOk={addDriver}
        onCancel={() => setDriverOpen(false)} afterClose={() => driverForm.resetFields()} forceRender
      >
        <Paragraph>The driver is added to {owners[0]} and selected for this vehicle.</Paragraph>
        <Form form={driverForm} layout="vertical">
          <Form.Item
            name="name" label="Full Name"
            rules={[
              required('Full Name'),
              { validator: (_, v?: string) => DRIVERS.some((d) => d.name === v?.trim()) ? Promise.reject(new Error('A driver with this name already exists')) : Promise.resolve() },
            ]}
          >
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="Mobile Number" rules={[required('Mobile Number'), { pattern: /^[\d ]+$/, message: 'Enter numbers only' }]}>
            <Input prefix="+65" inputMode="tel" />
          </Form.Item>
        </Form>
      </Modal>
    </AppLayout>
  )
}
