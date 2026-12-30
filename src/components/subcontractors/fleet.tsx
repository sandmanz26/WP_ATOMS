// Sub-contractor Fleet: the Fleet listing with its Create Vehicle menu, the Create Sub-contractor
// Vehicle form (owner and driver pickers), drawer, details page, Actions menu and change history.
// Built from production screenshots SCF-01 … SCF-10 (docs/screens).

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useUrlPage, useUrlParam } from '@/url'
import { Button, Checkbox, DatePicker, Dropdown, Form, Input, InputNumber, Radio, Select, Tag, Tooltip, type MenuProps } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { DownOutlined, PlusOutlined, QuestionCircleOutlined } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import { DetailBody, FormCard, FormHead, useLast, type Facts } from '../fleet/formPage'
import { PillTabs } from '../fleet/sectionNav'
import { Flag } from '../fleet/VehicleFields'
import { THEME } from '../detailmix/theme'
import { DetailDrawer, DetailGrid, DetailSection, FilterButton, FilterField, ListPage, ListTable, ListToolbar, StatCards, TwoLine, type DateRange } from '../uat'
import {
  APPROVAL_STATUSES, DRIVER_STATUSES, FLEET_HIGHLIGHTS, FLEET_NOW, OWNERS, VEHICLE_TYPES,
  ago, driverName, fmtDate, ownerPhone, seedDrivers, seedVehicles,
  type ApprovalStatus, type Vehicle, type VehicleStatus,
} from './data'
import { DateAgo, HistoryDrawer, MultiFilter, ReturnButton, StatusDialog, StatusTag, UploadBlock, inRange, useToast, type StatusAction } from './ui'

const MISSING = 'Some required fields are missing. Please check the form and try again.'

type Page = { type: 'list' } | { type: 'create' } | { type: 'edit'; id: string } | { type: 'details'; id: string }

let appVehicles: Vehicle[] | null = null

export default function FleetModule({ module, onNavigate }: { module: ModuleKey; onNavigate: (p: AppPage) => void }) {
  const toast = useToast()
  const [vehicles, setVehicles] = useState<Vehicle[]>(() => (appVehicles ??= seedVehicles()))
  useEffect(() => { appVehicles = vehicles }, [vehicles])
  const [page, setPage] = useUrlPage<Page>({ type: 'list' }, (p) => !('id' in p) || vehicles.some((r) => r.id === p.id))
  const themed = THEME.use().on
  const [drawerId, setDrawerId] = useUrlParam('open')
  const [historyOpen, setHistoryOpen] = useState(false)
  const [dialog, setDialog] = useState<StatusAction | null>(null)

  const byId = (id: string | null) => vehicles.find((v) => v.id === id)
  const current = page.type === 'details' || page.type === 'edit' ? byId(page.id) : byId(drawerId)
  const dv = useLast(byId(drawerId))
  const go = (p: Page) => { setPage(p); setDrawerId(null); setHistoryOpen(false); window.scrollTo?.(0, 0) }
  const toList = () => go({ type: 'list' })
  const update = (id: string, patch: Partial<Vehicle>) => setVehicles((list) => list.map((v) => (v.id === id ? { ...v, ...patch } : v)))

  const runAction = (reason?: string) => {
    if (!current || !dialog) return
    const status: VehicleStatus = dialog === 'suspend' ? 'Suspended' : dialog === 'deactivate' ? 'Deactivated' : 'Active'
    const verb = dialog === 'suspend' ? 'suspended' : dialog === 'deactivate' ? 'deactivated' : 'unsuspended'
    update(current.id, {
      status, lastUpdated: dayjs(FLEET_NOW).toISOString(),
      history: [{ on: FLEET_NOW, by: 'Roy Daniel', title: 'Updated Vehicle Status', from: current.status, to: reason ? `${status} (${reason})` : status, color: 'orange' }, ...current.history],
    })
    setDialog(null)
    toast.success(`${current.licensePlate} is now ${verb}.`)
  }

  const actionsMenu = (v: Vehicle): MenuProps => ({
    items: [
      ...(v.status === 'Deactivated' ? [] : [
        v.status === 'Suspended' ? { key: 'unsuspend', label: 'Unsuspend' } : { key: 'suspend', label: 'Suspend' },
        { key: 'deactivate', label: 'Deactivate' },
        { type: 'divider' as const },
      ]),
      { key: 'history', label: 'View Change History' },
    ],
    onClick: ({ key }) => (key === 'history' ? setHistoryOpen(true) : setDialog(key as StatusAction)),
  })

  const overlays = current && (
    <>
      <StatusDialog action={dialog} name={current.licensePlate}
        onCancel={() => setDialog(null)} onConfirm={runAction} />
      <HistoryDrawer open={historyOpen} name={current.licensePlate} entries={current.history} onClose={() => setHistoryOpen(false)} />
    </>
  )

  if (page.type === 'create' || page.type === 'edit') {
    const editing = page.type === 'edit' ? byId(page.id) : undefined
    return (
      <AppLayout activeKey={module} breadcrumbItems={['Fleet', editing ? 'Edit Fleet' : 'Create Fleet']} topBarRight={<ReturnButton onClick={toList} />} onNavigate={onNavigate}>
        <VehicleForm
          vehicle={editing}
          onCancel={() => (editing ? go({ type: 'details', id: editing.id }) : toList())}
          onSubmit={(values, send) => {
            const approval: ApprovalStatus = send ? 'Pending Approval' : editing?.approval ?? 'Pending Information'
            if (editing) {
              update(editing.id, { ...values, approval, lastUpdated: dayjs(FLEET_NOW).toISOString(), history: [{ on: FLEET_NOW, by: 'Roy Daniel', title: 'Updated Fleet', color: 'orange' }, ...editing.history] })
              toast.success(send ? `${values.licensePlate} has been sent for approval` : `${values.licensePlate} has been updated`)
              go({ type: 'details', id: editing.id })
            } else {
              const v: Vehicle = {
                ...values, id: `scf-new-${Date.now()}`, status: 'Active', approval, lastUpdated: dayjs(FLEET_NOW).toISOString(),
                createdOn: dayjs(FLEET_NOW).toISOString(), createdBy: 'Roy Daniel', updatedBy: 'Roy Daniel',
                history: [{ on: FLEET_NOW, by: 'Roy Daniel', title: 'Create Fleet', color: 'green' }],
              }
              setVehicles((list) => [v, ...list])
              toast.success(send ? 'Sub-contractor Vehicle sent for approval' : 'Sub-contractor Vehicle created successfully')
              toList()
            }
          }}
        />
      </AppLayout>
    )
  }

  if (page.type === 'details') {
    const v = byId(page.id)
    return (
      <AppLayout activeKey={module} breadcrumbItems={['Fleet', 'Fleet Details']} topBarRight={<ReturnButton onClick={toList} />} onNavigate={onNavigate}>
        {v && (
          <div className="fp">
            <FormHead
              title={v.licensePlate}
              actions={<>
                <Dropdown trigger={['click']} menu={actionsMenu(v)}><Button>Actions <DownOutlined /></Button></Dropdown>
                {v.status !== 'Deactivated' && <Button type="primary" onClick={() => go({ type: 'edit', id: v.id })}>Edit</Button>}
              </>}
            />
            <VehicleDetails vehicle={v} />
          </div>
        )}
        {overlays}
      </AppLayout>
    )
  }

  return (
    <AppLayout activeKey={module} breadcrumbLabel="Fleet" pageTitle="Fleet" onNavigate={onNavigate}>
      <FleetListing
        vehicles={vehicles}
        onOpen={(v) => setDrawerId(v.id)}
        onCreate={(kind) => (kind === 'own' ? onNavigate({ type: 'fleet-create', ownership: 'own' }) : go({ type: 'create' }))}
      />
      <DetailDrawer
        titleSize={22}
        open={!!drawerId}
        onClose={() => setDrawerId(null)}
        onFull={() => dv && go({ type: 'details', id: dv.id })}
        title={dv?.licensePlate}
        status={themed && dv && <><StatusTag status={dv.status} />{' '}<StatusTag status={dv.approval} /></>} said={['Vehicle Status', 'Approval Status']}
        facts={dv && [{ label: 'Driver', value: dv.driver }, { label: 'Passenger Capacity', value: dv.passengerCapacity }]} also="Images & Documents"
        actions={dv && dv.status !== 'Deactivated' ? actionsMenu(dv) : undefined}
        onEdit={dv && dv.status !== 'Deactivated' ? () => go({ type: 'edit', id: dv.id }) : undefined}
      >
        {dv && sections(dv).map((x) => <DetailSection key={x.key} title={x.title}><DetailGrid items={x.items!} /></DetailSection>)}
      </DetailDrawer>
      {overlays}
    </AppLayout>
  )
}

/* ------------------------------------------------------------- fields */

type Items = NonNullable<Facts['items']>
const yesNo = (b?: boolean) => (b === undefined ? '-' : b ? 'Yes' : 'No')

function basicFields(v: Vehicle): Items {
  return [
    { label: 'Vehicle Status', value: <StatusTag status={v.status} /> },
    { label: 'Approval Status', value: <StatusTag status={v.approval} /> },
    { label: 'Fleet Owner', value: v.owners.join(', ') || '-' },
    { label: 'Chassis Number', value: v.chassisNumber },
    { label: 'Vehicle Type', value: v.vehicleType },
    { label: 'Diesel Tag Number', value: v.dieselTagNumber },
    { label: 'Diesel Tag Pin', value: v.dieselTagPin },
    { label: 'Driver', value: v.driver },
    { label: 'Passenger Capacity', value: v.passengerCapacity },
    { label: 'Bus Check', value: v.busCheck ? 'Conducted' : 'Pending' },
    { label: 'Registration Date', value: <DateAgo iso={v.registrationDate} now={FLEET_NOW} /> },
    { label: 'Purchase Date', value: v.purchaseDate && dayjs(v.purchaseDate).format('MMM YYYY') },
    { label: 'Road Tax Expiry Date', value: v.roadTaxExpiry && fmtDate(v.roadTaxExpiry) },
    { label: 'Assigned Carpark Operator', value: v.carparkOperator },
    { label: 'Assigned Carpark Number', value: v.carparkNumber },
    { label: 'Assigned Carpark Address', value: v.carparkAddress },
    { label: 'Country of Registration', value: <span style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}><Flag country={v.country} />{v.country}</span> },
    { label: 'Remarks', value: v.remarks },
  ]
}
const equipmentFields = (v: Vehicle): Items => [
  { label: 'Fire Extinguisher Expiry Date', value: v.fireExpiry ? fmtDate(v.fireExpiry) : 'Pending Information' },
  { label: 'CCTV Cameras', value: yesNo(v.cctv) },
  { label: 'GPS', value: yesNo(v.gps) },
]
const additionalFields = (v: Vehicle): Items => [
  { label: 'Created On', value: <DateAgo iso={v.createdOn} now={FLEET_NOW} /> },
  { label: 'Created By', value: v.createdBy },
  { label: 'Last Updated On', value: <DateAgo iso={v.lastUpdated} now={FLEET_NOW} /> },
  { label: 'Last Updated By', value: v.updatedBy },
]

const sections = (v: Vehicle): Facts[] => [
  { key: 'basic', title: 'Basic Information', items: basicFields(v) },
  { key: 'equipment', title: 'In-Vehicle Equipment', items: equipmentFields(v) },
  { key: 'additional', title: 'Additional Information', items: additionalFields(v) },
]

function VehicleDetails({ vehicle: v }: { vehicle: Vehicle }) {
  const [tab, setTab] = useState('info')
  return (
    <>
      <PillTabs items={[{ key: 'info', title: 'Vehicle Information' }, { key: 'docs', title: 'Images & Documents' }]} active={tab} onSelect={setTab} />
      <div style={{ marginTop: 24 }}>
        <DetailBody key={tab} sections={tab === 'info' ? sections(v) : [{
          key: 'docs', title: 'Images & Documents', items: [
            { label: 'Vehicle Images', value: 'No images available' },
            { label: 'Log Card', value: '-' },
            { label: 'Inspection Certificate', value: '-' },
            { label: 'Road Tax', value: '-' },
          ],
        }]} />
      </div>
    </>
  )
}

/* ------------------------------------------------------------ listing */

interface Filters { owners: string[]; drivers: string[]; statuses: VehicleStatus[]; approvals: ApprovalStatus[]; min: number | null; max: number | null }
const NO_FILTERS: Filters = { owners: [], drivers: [], statuses: [], approvals: [], min: null, max: null }

function FleetListing({ vehicles, onOpen, onCreate }: { vehicles: Vehicle[]; onOpen: (v: Vehicle) => void; onCreate: (kind: 'own' | 'subcon') => void }) {
  const [highlight, setHighlight] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [range, setRange] = useState<DateRange>(null)
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    const h = FLEET_HIGHLIGHTS.find((x) => x.key === highlight)
    return vehicles
      .filter((v) => !h || h.match(v))
      .filter((v) => !q || [v.licensePlate, ...v.owners, v.driver ?? ''].some((s) => s.toLowerCase().includes(q)))
      .filter((v) => inRange(v.lastUpdated, range))
      .filter((v) => !filters.owners.length || v.owners.some((o) => filters.owners.includes(o)))
      .filter((v) => !filters.drivers.length || (!!v.driver && filters.drivers.includes(v.driver)))
      .filter((v) => !filters.statuses.length || filters.statuses.includes(v.status))
      .filter((v) => !filters.approvals.length || filters.approvals.includes(v.approval))
      .filter((v) => filters.min === null || v.passengerCapacity >= filters.min)
      .filter((v) => filters.max === null || v.passengerCapacity <= filters.max)
      .sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated))
  }, [vehicles, highlight, search, range, filters])

  const patch = (p: Partial<Filters>) => setFilters((f) => ({ ...f, ...p }))
  const columns: ColumnsType<Vehicle> = [
    { title: 'License Plate', width: 150, fixed: 'left', sorter: (a, b) => a.licensePlate.localeCompare(b.licensePlate), dataIndex: 'licensePlate' },
    { title: 'Fleet Owners', width: 200, render: (_, v) => <TwoLine main={v.owners.join(', ')} sub={v.owners.length === 1 ? ownerPhone(v.owners[0]) : undefined} /> },
    { title: 'Passenger Capacity', width: 172, sorter: (a, b) => a.passengerCapacity - b.passengerCapacity, dataIndex: 'passengerCapacity' },
    { title: 'Driver', width: 200, render: (_, v) => v.driver ?? '-' },
    { title: 'Remarks', width: 150, sorter: (a, b) => (a.remarks ?? '').localeCompare(b.remarks ?? ''), render: (_, v) => v.remarks || '-' },
    { title: 'Vehicle Status', width: 150, sorter: (a, b) => a.status.localeCompare(b.status), render: (_, v) => <StatusTag status={v.status} /> },
    { title: 'Approval Status', width: 156, sorter: (a, b) => a.approval.localeCompare(b.approval), render: (_, v) => <StatusTag status={v.approval} /> },
    { title: 'Last Updated', width: 150, sorter: (a, b) => a.lastUpdated.localeCompare(b.lastUpdated), render: (_, v) => <TwoLine main={fmtDate(v.lastUpdated)} sub={ago(v.lastUpdated, FLEET_NOW)} /> },
  ]

  return (
    <ListPage>
      <StatCards total={vehicles.length} items={FLEET_HIGHLIGHTS.map((h) => ({
        label: h.label, value: vehicles.filter(h.match).length, active: highlight === h.key,
        onClick: () => { setHighlight(highlight === h.key ? null : h.key); setSearch(''); setRange(null); setFilters(NO_FILTERS) },
      }))} />
      <ListToolbar date={range} onDate={setRange} search={search} onSearch={setSearch} searchPlaceholder="Search Fleet">
        <FilterButton bare gap={16} count={(Object.keys(NO_FILTERS) as (keyof Filters)[]).filter((k) => JSON.stringify(filters[k]) !== JSON.stringify(NO_FILTERS[k])).length} onClear={() => setFilters(NO_FILTERS)}>
          <MultiFilter label="Fleet Owner" value={filters.owners} options={vehicles.flatMap((v) => v.owners)} onChange={(owners) => patch({ owners })} />
          <MultiFilter label="Driver" value={filters.drivers} options={vehicles.flatMap((v) => (v.driver ? [v.driver] : []))} onChange={(drivers) => patch({ drivers })} />
          <MultiFilter label="Vehicle Status" value={filters.statuses} options={DRIVER_STATUSES} onChange={(statuses) => patch({ statuses })} />
          <MultiFilter label="Approval Status" value={filters.approvals} options={APPROVAL_STATUSES} onChange={(approvals) => patch({ approvals })} />
          <FilterField label="Passenger Capacity" on={filters.min != null || filters.max != null} clear={() => patch({ min: null, max: null })}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <InputNumber aria-label="Minimum capacity" min={0} precision={0} style={{ flex: 1 }} value={filters.min} onChange={(min) => patch({ min })} />
              –
              <InputNumber aria-label="Maximum capacity" min={0} precision={0} style={{ flex: 1 }} value={filters.max} onChange={(max) => patch({ max })} />
            </div>
          </FilterField>
        </FilterButton>
        <Dropdown
          trigger={['click']} placement="bottomRight"
          menu={{ items: [{ key: 'own', label: 'Create Own Vehicle' }, { key: 'subcon', label: 'Create Sub-contractor Vehicle' }], onClick: ({ key }) => onCreate(key as 'own' | 'subcon') }}
        >
          <Button type="primary" icon={<PlusOutlined />}>Create Vehicle</Button>
        </Dropdown>
      </ListToolbar>
      <ListTable<Vehicle> noun="vehicles" rowKey="id" columns={columns} dataSource={rows} onRowClick={onOpen} />
    </ListPage>
  )
}

/* --------------------------------------------------------------- form */

interface VehicleFormValues {
  licensePlate: string
  passengerCapacity: number
  owners: string[]
  driver?: string
  vehicleType: string
  country: 'Singapore' | 'Malaysia'
  chassisNumber?: string
  purchaseDate?: Dayjs
  registrationDate?: Dayjs
  roadTaxInfo?: 'available' | 'pending'
  roadTaxExpiry?: Dayjs
  busCheck?: boolean
  remarks?: string
  fireInfo?: 'available' | 'pending'
  fireExpiry?: Dayjs
  cctv?: 'yes' | 'no'
  gps?: 'yes' | 'no'
}

type VehicleValues = Omit<Vehicle, 'id' | 'status' | 'approval' | 'lastUpdated' | 'createdOn' | 'createdBy' | 'updatedBy' | 'history'>

const ALL_DRIVERS = seedDrivers()

function OwnerOption({ name }: { name: string }) {
  return <span className="sc-owner-opt"><Tag color="success">Active</Tag>{name}</span>
}

const help = (t: string) => <Tooltip title={t}><QuestionCircleOutlined style={{ color: 'rgba(0,0,0,0.45)', marginLeft: 4 }} /></Tooltip>

function VehicleForm({ vehicle, onCancel, onSubmit }: {
  vehicle?: Vehicle; onCancel: () => void; onSubmit: (v: VehicleValues, send: boolean) => void
}) {
  const toast = useToast()
  const [form] = Form.useForm<VehicleFormValues>()
  const [tab, setTab] = useState('basic')
  const owners = Form.useWatch('owners', form) as string[] | undefined
  const roadTaxInfo = Form.useWatch('roadTaxInfo', form)
  const fireInfo = Form.useWatch('fireInfo', form)

  const [start] = useState<Partial<VehicleFormValues>>(() => (vehicle
      ? {
          licensePlate: vehicle.licensePlate, passengerCapacity: vehicle.passengerCapacity, owners: vehicle.owners, driver: vehicle.driver,
          vehicleType: vehicle.vehicleType, country: vehicle.country, chassisNumber: vehicle.chassisNumber,
          purchaseDate: vehicle.purchaseDate ? dayjs(vehicle.purchaseDate) : undefined, registrationDate: vehicle.registrationDate ? dayjs(vehicle.registrationDate) : undefined,
          roadTaxInfo: vehicle.roadTaxExpiry ? 'available' : 'pending', roadTaxExpiry: vehicle.roadTaxExpiry ? dayjs(vehicle.roadTaxExpiry) : undefined,
          busCheck: vehicle.busCheck, remarks: vehicle.remarks,
          fireInfo: vehicle.fireExpiry ? 'available' : 'pending', fireExpiry: vehicle.fireExpiry ? dayjs(vehicle.fireExpiry) : undefined,
          cctv: vehicle.cctv === undefined ? undefined : vehicle.cctv ? 'yes' : 'no', gps: vehicle.gps === undefined ? undefined : vehicle.gps ? 'yes' : 'no',
        }
      : { vehicleType: 'Bus', country: 'Singapore', owners: [] }))

  const driverOptions = ALL_DRIVERS
    .filter((d) => d.status === 'Active' && (!owners?.length || d.owners.some((o) => owners.includes(o))))
    .map((d) => ({ value: driverName(d), label: driverName(d) }))

  const submit = async (send: boolean) => {
    try {
      const v = await form.validateFields()
      onSubmit({
        licensePlate: v.licensePlate.trim().toUpperCase(), passengerCapacity: v.passengerCapacity, owners: v.owners, driver: v.driver,
        vehicleType: v.vehicleType, country: v.country, chassisNumber: v.chassisNumber?.trim() || undefined,
        purchaseDate: v.purchaseDate?.format('YYYY-MM-DD'), registrationDate: v.registrationDate?.format('YYYY-MM-DD'),
        roadTaxExpiry: v.roadTaxInfo === 'available' ? v.roadTaxExpiry?.format('YYYY-MM-DD') : undefined,
        busCheck: !!v.busCheck, remarks: v.remarks?.trim() || undefined,
        fireExpiry: v.fireInfo === 'available' ? v.fireExpiry?.format('YYYY-MM-DD') : undefined,
        cctv: v.cctv === undefined ? undefined : v.cctv === 'yes', gps: v.gps === undefined ? undefined : v.gps === 'yes',
      }, send)
    } catch {
      toast.error(MISSING)
    }
  }

  const jump = (k: string) => {
    setTab(k)
    document.getElementById(`scf-${k}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  const req = (msg: string) => [{ required: true, message: msg }]
  const card = (key: string, title: string, body: ReactNode) => (
    <FormCard id={`scf-${key}`} title={title}>
      <div className="fp-grid" style={{ gridTemplateColumns: 'repeat(6, minmax(0, 1fr))' }}>{body}</div>
    </FormCard>
  )
  const span = (n: number, node: ReactNode) => <div style={{ gridColumn: `span ${n}`, minWidth: 0 }}>{node}</div>
  const infoRadio = <Radio.Group options={[{ value: 'available', label: 'Information Available' }, { value: 'pending', label: 'Pending Information' }]} />
  const yesNoRadio = <Radio.Group options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]} />

  return (
    <div className="fp">
      <FormHead
        title={vehicle ? `Edit ${vehicle.licensePlate}` : 'Create Sub-contractor Vehicle'}
        actions={<>
          <Button onClick={onCancel}>Cancel</Button>
          <Button type="primary" onClick={() => submit(false)}>{vehicle ? 'Save' : 'Create'}</Button>
          <Button type="primary" onClick={() => submit(true)}>Send for Approval</Button>
        </>}
      />
      <PillTabs items={[{ key: 'basic', title: 'Basic Information' }, { key: 'equipment', title: 'In-Vehicle Equipment' }, { key: 'documents', title: 'Documents' }]} active={tab} onSelect={jump} />
      <Form form={form} layout="vertical" className="fp-form" initialValues={start} style={{ marginTop: 16 }}>
        {card('basic', 'Basic Information', <>
          {span(1, <Form.Item name="licensePlate" label="Vehicle License Plate" rules={[{ required: true, whitespace: true, message: 'Please enter a vehicle license plate' }]}><Input /></Form.Item>)}
          {span(1, <Form.Item name="passengerCapacity" label="Passenger Capacity" rules={req('Please enter a passenger capacity')}><InputNumber min={1} precision={0} controls={false} style={{ width: '100%' }} /></Form.Item>)}
          {span(2, (
            <Form.Item name="owners" label="Fleet Owner" rules={req('Please select a fleet owner from the list')}>
              <Select mode="multiple" showSearch aria-label="Fleet Owner" options={OWNERS.map((o) => ({ value: o.name, label: o.name }))}
                optionRender={(o) => <OwnerOption name={String(o.value)} />} />
            </Form.Item>
          ))}
          {span(2, (
            <Form.Item name="driver" label="Driver">
              <Select showSearch allowClear aria-label="Driver" options={driverOptions} />
            </Form.Item>
          ))}
          {span(2, <Form.Item name="vehicleType" label="Vehicle Type" rules={req('Please select a vehicle type')}><Select options={VEHICLE_TYPES.map((t) => ({ value: t, label: t }))} /></Form.Item>)}
          {span(2, (
            <Form.Item name="country" label="Country of Registration" rules={req('Please select a country of registration')}>
              <Select options={(['Singapore', 'Malaysia'] as const).map((c) => ({ value: c, label: <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}><Flag country={c} />{c}</span> }))} />
            </Form.Item>
          ))}
          {span(2, <Form.Item name="chassisNumber" label="Chassis Number"><Input /></Form.Item>)}
          {span(2, <Form.Item name="purchaseDate" label="Purchase Date"><DatePicker picker="month" placeholder="Select month" format="MMM YYYY" style={{ width: '100%' }} /></Form.Item>)}
          {span(2, <Form.Item name="registrationDate" label="Registration Date" rules={req('Please select a registration date')}><DatePicker format="DD MMM YYYY" style={{ width: '100%' }} /></Form.Item>)}
          {span(2, <>
            <Form.Item name="roadTaxInfo" label="Road Tax Expiry Date" rules={req('Please select road tax information')} style={roadTaxInfo === 'available' ? { marginBottom: 8 } : undefined}>{infoRadio}</Form.Item>
            {roadTaxInfo === 'available' && <Form.Item name="roadTaxExpiry" rules={req('Please select the road tax expiry date')}><DatePicker format="DD MMM YYYY" style={{ width: '100%' }} /></Form.Item>}
          </>)}
          {span(2, (
            <Form.Item name="busCheck" valuePropName="checked" label=" " colon={false}>
              <Checkbox>Has a bus check been conducted?{help('Required before sending for approval')}</Checkbox>
            </Form.Item>
          ))}
          {span(2, <Form.Item label="Vehicle Images"><UploadBlock types="image/png, image/jpeg, image/jpg" /></Form.Item>)}
          {span(2, <Form.Item name="remarks" label="Remarks"><Input maxLength={100} /></Form.Item>)}
        </>)}
        {card('equipment', 'In-Vehicle Equipment', <>
          {span(2, <>
            <Form.Item name="fireInfo" label="Fire Extinguisher Expiry Date" rules={req('Please select fire extinguisher information')} style={fireInfo === 'available' ? { marginBottom: 8 } : undefined}>{infoRadio}</Form.Item>
            {fireInfo === 'available' && <Form.Item name="fireExpiry" rules={req('Please select the fire extinguisher expiry date')}><DatePicker format="DD MMM YYYY" style={{ width: '100%' }} /></Form.Item>}
          </>)}
          {span(2, <Form.Item name="cctv" label={<>Does the vehicle have CCTV cameras ?{help('Required before sending for approval')}</>}>{yesNoRadio}</Form.Item>)}
          {span(2, <Form.Item name="gps" label={<>Does the vehicle have a GPS ?{help('Required before sending for approval')}</>}>{yesNoRadio}</Form.Item>)}
        </>)}
        {card('documents', 'Documents', <>
          {span(2, <Form.Item label="Log Card"><UploadBlock types="image/png, image/jpeg, application/pdf" /></Form.Item>)}
          {span(2, <Form.Item label="Inspection Certificate"><UploadBlock types="image/png, image/jpeg, application/pdf" /></Form.Item>)}
          {span(2, <Form.Item label="Road Tax"><UploadBlock types="image/png, image/jpeg, application/pdf" /></Form.Item>)}
        </>)}
      </Form>
    </div>
  )
}
