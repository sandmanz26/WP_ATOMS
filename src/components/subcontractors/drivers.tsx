// Sub-contractor Drivers: listing, drawer, details, create / edit, status actions and change
// history. Built from production screenshots SCD-01 … SCD-22 (docs/screens).

import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { useUrlPage, useUrlParam } from '@/url'
import { Button, DatePicker, Divider, Dropdown, Form, Input, Select, Space, Tag, type MenuProps } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { DownOutlined, PlusOutlined } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import { DetailBody, FormCard, FormHead, useLast, type Facts } from '../fleet/formPage'
import { Flag } from '../fleet/VehicleFields'
import { THEME } from '../detailmix/theme'
import { DetailDrawer, DetailGrid, DetailSection, FilterButton, ListPage, ListTable, ListToolbar, StatCards, TwoLine, type DateRange } from '../uat'
import FilterPanel from '../employees/FilterPanel'
import {
  APPROVAL_STATUSES, DRIVER_HIGHLIGHTS, DRIVER_NOW, DRIVER_STATUSES, LICENCE_CLASSES, OWNERS, PERMIT_TYPES, VOCATIONAL_TYPES,
  ago, driverName, fmtDate, ownerPhone, qaDriver, seedDrivers,
  type ApprovalStatus, type Driver, type DriverStatus, type Licence,
} from './data'
import { DateAgo, HistoryDrawer, MultiFilter, ReturnButton, StatusDialog, StatusTag, UploadBlock, inRange, useToast, type StatusAction } from './ui'

const MISSING = 'Some required fields are missing. Please check the form and try again.'

type Page = { type: 'list' } | { type: 'create' } | { type: 'edit'; id: string } | { type: 'details'; id: string }

/** App-level copy so changes survive leaving and re-entering the page. */
let appDrivers: Driver[] | null = null

export default function DriversModule({ module, onNavigate }: { module: ModuleKey; onNavigate: (p: AppPage) => void }) {
  const toast = useToast()
  const [drivers, setDrivers] = useState<Driver[]>(() => (appDrivers ??= seedDrivers()))
  useEffect(() => { appDrivers = drivers }, [drivers])
  const [page, setPage] = useUrlPage<Page>({ type: 'list' }, (p) => !('id' in p) || drivers.some((r) => r.id === p.id))
  const themed = THEME.use().on
  const [drawerId, setDrawerId] = useUrlParam('open')
  const [historyOpen, setHistoryOpen] = useState(false)
  const [dialog, setDialog] = useState<StatusAction | null>(null)

  const byId = (id: string | null) => drivers.find((d) => d.id === id)
  const current = page.type === 'details' || page.type === 'edit' ? byId(page.id) : byId(drawerId)

  const drawerDriver = useLast(byId(drawerId))

  const go = (p: Page) => { setPage(p); setDrawerId(null); setHistoryOpen(false); window.scrollTo?.(0, 0) }
  const update = (id: string, patch: Partial<Driver>) => setDrivers((list) => list.map((d) => (d.id === id ? { ...d, ...patch } : d)))

  const runAction = (reason?: string) => {
    if (!current || !dialog) return
    const status: DriverStatus = dialog === 'suspend' ? 'Suspended' : dialog === 'deactivate' ? 'Deactivated' : 'Active'
    const verb = dialog === 'suspend' ? 'suspended' : dialog === 'deactivate' ? 'deactivated' : 'unsuspended'
    update(current.id, {
      status,
      lastUpdated: dayjs(DRIVER_NOW).toISOString(),
      history: [...current.history, {
        on: DRIVER_NOW, by: 'Daniel Roy', title: 'Updated Driver Status', from: current.status, to: reason ? `${status} (${reason})` : status,
        color: dialog === 'suspend' ? 'orange' : dialog === 'deactivate' ? 'red' : 'green',
      }],
    })
    setDialog(null)
    toast.success(`${driverName(current)} is now ${verb}.`)
  }

  const actionsMenu = (d: Driver): MenuProps | undefined => (d.status === 'Deactivated' ? undefined : {
    items: [
      d.status === 'Suspended' ? { key: 'unsuspend', label: 'Unsuspend' } : { key: 'suspend', label: 'Suspend' },
      { key: 'deactivate', label: 'Deactivate' },
      { type: 'divider' },
      { key: 'history', label: 'View Change History' },
    ],
    onClick: ({ key }) => (key === 'history' ? setHistoryOpen(true) : setDialog(key as StatusAction)),
  })

  const overlays = current && (
    <>
      <StatusDialog
        action={dialog}
        name={driverName(current)}
        onCancel={() => setDialog(null)}
        onConfirm={runAction}
      />
      <HistoryDrawer
        open={historyOpen}
        name={driverName(current)}
        entries={current.history}
        onClose={() => setHistoryOpen(false)}
        onEdit={current.status !== 'Deactivated' ? () => go({ type: 'edit', id: current.id }) : undefined}
      />
    </>
  )

  const toList = () => go({ type: 'list' })

  if (page.type === 'create' || page.type === 'edit') {
    const editing = page.type === 'edit' ? byId(page.id) : undefined
    return (
      <AppLayout
        activeKey={module}
        breadcrumbItems={['Sub-contractor Drivers', editing ? 'Edit Sub-contractor Drivers' : 'Create Sub-contractor Drivers']}
        topBarRight={<ReturnButton onClick={toList} />}
        onNavigate={onNavigate}
      >
        <DriverForm
          driver={editing}
          onCancel={() => (editing ? go({ type: 'details', id: editing.id }) : toList())}
          onSubmit={(values, send) => {
            if (editing) {
              update(editing.id, { ...values, approval: send ? 'Pending Approval' : editing.approval, lastUpdated: dayjs(DRIVER_NOW).toISOString() })
              toast.success(send ? `${driverName(values)} has been sent for approval` : `${driverName(values)} has been updated`)
              go({ type: 'details', id: editing.id })
            } else {
              const d: Driver = {
                ...qaDriver(), ...values, id: `scd-new-${Date.now()}`, status: 'Active',
                approval: send ? 'Pending Approval' : 'Pending Information', vehicles: [], lastUpdated: dayjs(DRIVER_NOW).toISOString(),
                history: [{ on: DRIVER_NOW, by: 'Daniel Roy', title: 'Create Driver Record', from: '-', to: driverName(values), color: 'green' }],
              }
              setDrivers((list) => [d, ...list])
              toast.success(send ? 'Sub-contractor Driver sent for approval' : 'Sub-contractor Driver created successfully')
              toList()
            }
          }}
        />
      </AppLayout>
    )
  }

  if (page.type === 'details') {
    const d = byId(page.id)
    return (
      <AppLayout
        activeKey={module}
        breadcrumbItems={['Sub-contractor Drivers', 'Sub-contractor Drivers Details']}
        topBarRight={<ReturnButton onClick={toList} />}
        onNavigate={onNavigate}
      >
        {d && (
          <div className="fp">
            <FormHead
              title={driverName(d)}
              actions={d.status !== 'Deactivated' && <>
                <Dropdown trigger={['click']} menu={actionsMenu(d)}><Button>Actions <DownOutlined /></Button></Dropdown>
                <Button type="primary" onClick={() => go({ type: 'edit', id: d.id })}>Edit</Button>
              </>}
            />
            <DetailBody sections={[
              { key: 'basic', title: 'Basic Information', items: basicFields(d, true) },
              { key: 'additional', title: 'Additional Information', items: additionalFields(d) },
            ]} />
          </div>
        )}
        {overlays}
      </AppLayout>
    )
  }

  return (
    <AppLayout activeKey={module} breadcrumbLabel="Sub-contractor Drivers" pageTitle="Sub-contractor Drivers" onNavigate={onNavigate}>
      <DriverListing drivers={drivers} onOpen={(d) => setDrawerId(d.id)} onCreate={() => go({ type: 'create' })} />
      <DetailDrawer
        titleSize={22}
        titleGap={8}
        status={themed && drawerDriver && <><StatusTag status={drawerDriver.status} />{' '}<StatusTag status={drawerDriver.approval} /></>} said={['Driver Status', 'Approval Status']}
        facts={drawerDriver && [{ label: 'Assigned Vehicles', value: drawerDriver.vehicles.join(', ') }, { label: 'Phone Details', value: drawerDriver.phoneDetails }]}
        open={!!drawerId}
        onClose={() => setDrawerId(null)}
        onFull={() => drawerDriver && go({ type: 'details', id: drawerDriver.id })}
        title={drawerDriver && driverName(drawerDriver)}
        actions={drawerDriver && actionsMenu(drawerDriver)}
        onEdit={drawerDriver && drawerDriver.status !== 'Deactivated' ? () => go({ type: 'edit', id: drawerDriver.id }) : undefined}
      >
        {drawerDriver && (
          <>
            <DetailSection title="Basic Information"><DetailGrid items={basicFields(drawerDriver)} /></DetailSection>
            <DetailSection title="Additional Information"><DetailGrid items={additionalFields(drawerDriver)} /></DetailSection>
          </>
        )}
      </DetailDrawer>
      {overlays}
    </AppLayout>
  )
}

/* ------------------------------------------------------------- fields */

const vocationalText = (list: Licence[]) =>
  list.length ? list.map((v) => (v.expiry ? `${v.type} (expires ${fmtDate(v.expiry)})` : v.type)).join(', ') : '-'
const permitsText = (list: Licence[]) =>
  list.filter((p) => p.type).length ? list.filter((p) => p.type).map((p) => (p.expiry ? `${p.type} (expires ${fmtDate(p.expiry)})` : p.type)).join(', ') : '-'

type Items = NonNullable<Facts['items']>

/** `page`: the three-column details page; otherwise the drawer. */
function basicFields(d: Driver, page?: boolean): Items {
  return [
    { label: 'Driver Status', value: <StatusTag status={d.status} /> },
    { label: 'Approval Status', value: <StatusTag status={d.approval} /> },
    { label: 'Fleet Owner', value: d.owners.join(', ') },
    { label: 'Assigned Vehicles', value: d.vehicles.join(', ') || '-' },
    { label: 'Driver License Class', value: d.licenceClass.join(', ') || '-' },
    { label: 'Driver License Number', value: d.licenceNumber },
    { label: 'Phone Details', value: d.phoneDetails },
    { label: 'Date of Birth', value: d.dob && fmtDate(d.dob) },
    { label: 'Remarks', value: d.remarks, span: page ? 1 : 2 },
    // Production leaves the first two cells of this row empty on the page (SCD-18).
    ...(page ? [{ label: '', value: '' }, { label: '', value: '' }] : []),
    { label: 'Traffic Offence Record', value: d.trafficOffence, span: page ? 1 : 2 },
    { label: 'Vocational License', value: vocationalText(d.vocational), span: 2 },
    { label: 'Vehicle Permits', value: permitsText(d.permits), span: 2 },
    { label: 'Driver Images', value: 'No images available', span: 2 },
  ]
}

function additionalFields(d: Driver): Items {
  return [
    { label: 'Created On', value: <DateAgo iso={d.createdOn} now={DRIVER_NOW} /> },
    { label: 'Created By', value: d.createdBy },
    { label: 'Last Updated On', value: <DateAgo iso={d.lastUpdated} now={DRIVER_NOW} /> },
    { label: 'Last Updated By', value: d.updatedBy },
  ]
}

/* ------------------------------------------------------------ listing */

interface Filters { names: string[]; owners: string[]; statuses: DriverStatus[]; approvals: ApprovalStatus[] }
const NO_FILTERS: Filters = { names: [], owners: [], statuses: [], approvals: [] }

function DriverListing({ drivers, onOpen, onCreate }: { drivers: Driver[]; onOpen: (d: Driver) => void; onCreate: () => void }) {
  const [highlight, setHighlight] = useState<string | null>(null)
  const [search, setSearch] = useState('')
  const [range, setRange] = useState<DateRange>(null)
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    const h = DRIVER_HIGHLIGHTS.find((x) => x.key === highlight)
    return drivers
      .filter((d) => !h || h.match(d))
      .filter((d) => !q || [driverName(d), `+65 ${d.mobile}`, ...d.owners, ...d.vehicles].some((s) => s.toLowerCase().includes(q)))
      .filter((d) => inRange(d.lastUpdated, range))
      .filter((d) => !filters.names.length || filters.names.includes(driverName(d)))
      .filter((d) => !filters.owners.length || d.owners.some((o) => filters.owners.includes(o)))
      .filter((d) => !filters.statuses.length || filters.statuses.includes(d.status))
      .filter((d) => !filters.approvals.length || filters.approvals.includes(d.approval))
      .sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated))
  }, [drivers, highlight, search, range, filters])

  const patch = (p: Partial<Filters>) => setFilters((f) => ({ ...f, ...p }))
  const columns: ColumnsType<Driver> = [
    { title: 'Full Name', width: 150, fixed: 'left', sorter: (a, b) => driverName(a).localeCompare(driverName(b)), render: (_, d) => <TwoLine main={driverName(d)} sub={`+65 ${d.mobile}`} /> },
    { title: 'Fleet Owner', width: 350, sorter: (a, b) => a.owners.join().localeCompare(b.owners.join()), render: (_, d) => <TwoLine main={d.owners.join(', ')} sub={ownerPhone(d.owners[0]) ?? '-'} /> },
    { title: 'Assigned Vehicle', width: 150, sorter: (a, b) => a.vehicles.join().localeCompare(b.vehicles.join()), render: (_, d) => (d.vehicles.length ? d.vehicles.map((v, i) => <div key={v}>{v}{i < d.vehicles.length - 1 ? ',' : ''}</div>) : '-') },
    { title: 'Remarks', width: 150, sorter: (a, b) => (a.remarks ?? '').localeCompare(b.remarks ?? ''), render: (_, d) => d.remarks || '-' },
    { title: 'Driver Status', width: 150, sorter: (a, b) => a.status.localeCompare(b.status), render: (_, d) => <StatusTag status={d.status} /> },
    { title: 'Approval Status', width: 156, sorter: (a, b) => a.approval.localeCompare(b.approval), render: (_, d) => <StatusTag status={d.approval} /> },
    { title: 'Last Updated', width: 150, sorter: (a, b) => a.lastUpdated.localeCompare(b.lastUpdated), render: (_, d) => <TwoLine main={fmtDate(d.lastUpdated)} sub={ago(d.lastUpdated, DRIVER_NOW)} /> },
  ]

  return (
    <ListPage top={2}>
      <StatCards total={drivers.length} items={DRIVER_HIGHLIGHTS.map((h) => ({
        label: h.label, value: drivers.filter(h.match).length, active: highlight === h.key,
        onClick: () => { setHighlight(highlight === h.key ? null : h.key); setSearch(''); setRange(null); setFilters(NO_FILTERS) },
      }))} />
      <ListToolbar date={range} onDate={setRange} search={search} onSearch={setSearch} searchPlaceholder="Search Sub-contractor Driver">
        <FilterButton width={656} count={Object.values(filters).filter((v) => v.length).length}>
          <FilterPanel heading="Filter" pad={8} rowGap={8} clearGap={38} onClear={() => setFilters(NO_FILTERS)}>
          <MultiFilter label="Full Name" value={filters.names} options={drivers.map(driverName)} onChange={(names) => patch({ names })} />
          <MultiFilter label="Fleet Owner" value={filters.owners} options={drivers.flatMap((d) => d.owners)} onChange={(owners) => patch({ owners })} />
          <MultiFilter label="Sub-contractor Driver Status" value={filters.statuses} options={DRIVER_STATUSES} onChange={(statuses) => patch({ statuses })} />
          <MultiFilter label="Approval Status" value={filters.approvals} options={APPROVAL_STATUSES} onChange={(approvals) => patch({ approvals })} />
          </FilterPanel>
        </FilterButton>
        <Button type="primary" icon={<PlusOutlined />} onClick={onCreate}>Create Sub-contractor Driver</Button>
      </ListToolbar>
      <ListTable<Driver> noun="Sub-contractor Drivers" rowKey="id" columns={columns} dataSource={rows} onRowClick={onOpen} />
    </ListPage>
  )
}

/* --------------------------------------------------------------- form */

export interface DriverFormValues {
  owners: string[]
  givenName: string
  familyName: string
  country: 'SG' | 'MY'
  mobile: string
  dob?: Dayjs
  licenceClass: string[]
  licenceNumber?: string
  vocational: { type?: string; expiry?: Dayjs }[]
  permits: { type?: string; expiry?: Dayjs }[]
  phoneDetails?: string
  trafficOffence?: string
  remarks?: string
}

const ownerOptions = OWNERS.map((o) => ({ value: o.name, label: o.name }))

function toValues(d?: Driver): Partial<DriverFormValues> {
  if (!d) return { country: 'SG', owners: [], licenceClass: [], vocational: [{}], permits: [{}] }
  return {
    owners: d.owners, givenName: d.givenName, familyName: d.familyName, country: 'SG', mobile: d.mobile,
    dob: d.dob ? dayjs(d.dob) : undefined, licenceClass: d.licenceClass, licenceNumber: d.licenceNumber,
    vocational: d.vocational.length ? d.vocational.map((v) => ({ type: v.type, expiry: v.expiry ? dayjs(v.expiry) : undefined })) : [{}],
    permits: d.permits.length ? d.permits.map((p) => ({ type: p.type, expiry: p.expiry ? dayjs(p.expiry) : undefined })) : [{}],
    phoneDetails: d.phoneDetails, trafficOffence: d.trafficOffence, remarks: d.remarks,
  }
}

function fromValues(v: DriverFormValues): Pick<Driver, 'owners' | 'givenName' | 'familyName' | 'mobile' | 'dob' | 'licenceClass' | 'licenceNumber' | 'vocational' | 'permits' | 'phoneDetails' | 'trafficOffence' | 'remarks'> {
  return {
    owners: v.owners, givenName: v.givenName.trim(), familyName: v.familyName.trim(), mobile: v.mobile.trim(),
    dob: v.dob?.format('YYYY-MM-DD'), licenceClass: v.licenceClass, licenceNumber: v.licenceNumber?.trim() || undefined,
    vocational: v.vocational.filter((x) => x.type).map((x) => ({ type: x.type!, expiry: x.expiry?.format('YYYY-MM-DD') })),
    permits: v.permits.filter((x) => x.type).map((x) => ({ type: x.type!, expiry: x.expiry?.format('YYYY-MM-DD') })),
    phoneDetails: v.phoneDetails, trafficOffence: v.trafficOffence?.trim() || undefined, remarks: v.remarks?.trim() || undefined,
  }
}

function DriverForm({ driver, onCancel, onSubmit }: {
  driver?: Driver
  onCancel: () => void
  onSubmit: (values: ReturnType<typeof fromValues>, send: boolean) => void
}) {
  const toast = useToast()
  const [form] = Form.useForm<DriverFormValues>()
  const licenceClass = Form.useWatch('licenceClass', form) as string[] | undefined
  const vocational = Form.useWatch('vocational', form) as DriverFormValues['vocational'] | undefined
  const permits = Form.useWatch('permits', form) as DriverFormValues['permits'] | undefined
  const numberNeeded = !!licenceClass?.some((c) => c !== 'Pending information')

  const [startValues] = useState(() => toValues(driver))

  const submit = async (send: boolean) => {
    try {
      const v = await form.validateFields()
      onSubmit(fromValues(v), send)
    } catch {
      toast.error(MISSING)
    }
  }

  return (
    <div className="fp">
      <FormHead
        title={driver ? `Edit ${driverName(driver)}` : 'Create Sub-contractor Driver'}
        status={driver && <Tag>{driver.approval}</Tag>}
        actions={<>
          <Button onClick={onCancel}>Cancel</Button>
          <Button type="primary" onClick={() => submit(false)}>{driver ? 'Save' : 'Create'}</Button>
          <Button type="primary" onClick={() => submit(true)}>Send for Approval</Button>
        </>}
      />
      <Form form={form} layout="vertical" className="fp-form" initialValues={startValues}>
        <FormCard title="Basic Information">
          <Form.Item name="owners" label="Fleet Owner" rules={[{ required: true, message: 'Please select a fleet owner from the list' }]}>
            <Select mode="multiple" options={ownerOptions} aria-label="Fleet Owner" />
          </Form.Item>
          <div className="fp-grid">
            <Form.Item name="givenName" label="Given Name" rules={[{ required: true, whitespace: true, message: 'Please enter a given name' }]}>
              <Input allowClear />
            </Form.Item>
            <Form.Item name="familyName" label="Family Name" rules={[{ required: true, whitespace: true, message: 'Please enter a family name' }]}>
              <Input allowClear />
            </Form.Item>
            <Form.Item label="Mobile Number" required>
              <Space.Compact style={{ width: '100%' }}>
                <Form.Item name="country" noStyle>
                  <Select style={{ width: 100 }} aria-label="Country code" options={[
                    { value: 'SG', label: <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Flag country="Singapore" />SG</span> },
                    { value: 'MY', label: <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Flag country="Malaysia" />MY</span> },
                  ]} />
                </Form.Item>
                <Form.Item name="mobile" noStyle rules={[{ required: true, whitespace: true, message: 'Please enter a mobile number' }]}>
                  <Input prefix={<span style={{ color: 'rgba(0,0,0,0.88)' }}>+65</span>} allowClear aria-label="Mobile Number" />
                </Form.Item>
              </Space.Compact>
            </Form.Item>
            <Form.Item name="dob" label="Date of Birth" tooltip="Date of birth of the driver">
              <DatePicker style={{ width: '100%' }} format="DD MMM YYYY" />
            </Form.Item>
            <Form.Item name="licenceClass" label="Driving License Class" rules={[{ required: true, message: 'Please select a license class' }]}>
              <Select mode="multiple" showSearch options={LICENCE_CLASSES.map((c) => ({ value: c, label: c }))} aria-label="Driving License Class" />
            </Form.Item>
            <Form.Item
              name="licenceNumber" label="Driving License Number" dependencies={['licenceClass']}
              rules={numberNeeded ? [
                { required: true, whitespace: true, message: 'Please enter driving license number' },
                { len: 9, message: 'Driving License Number must be exactly 9 characters.' },
              ] : []}
            >
              <Input allowClear disabled={!numberNeeded} />
            </Form.Item>
          </div>
          <Form.Item label="Upload Images" style={{ marginBottom: 0 }}>
            <UploadBlock types=".jpg, .jpeg, .png" />
          </Form.Item>
        </FormCard>

        <FormCard title="Additional Licence and Permits">
          <Form.List name="vocational">
            {(fields, { add }) => {
              const last = vocational?.[vocational.length - 1]
              return (
                <>
                  {fields.map((f, i) => {
                    const type = vocational?.[i]?.type
                    return (
                      <LicenceBox key={f.key} title={`Vocational Licence ${i + 1}`}>
                        <Form.Item name={[f.name, 'type']} label="Vocational License Type" rules={[{ required: true, message: 'Please select a vocational license type' }]}>
                          <Select options={VOCATIONAL_TYPES.map((t) => ({ value: t, label: t }))} aria-label="Vocational License Type" />
                        </Form.Item>
                        <Form.Item name={[f.name, 'expiry']} label="Vocational License Expiry Date">
                          <DatePicker style={{ width: '100%' }} format="DD MMM YYYY" disabled={type === 'Not applicable'} />
                        </Form.Item>
                      </LicenceBox>
                    )
                  })}
                  <Button icon={<PlusOutlined />} style={{ width: 300 }} disabled={!last?.type || last.type === 'Not applicable'} onClick={() => add({})}>
                    Add Vocational License
                  </Button>
                </>
              )
            }}
          </Form.List>
          <Divider style={{ margin: '24px 0' }} />
          <Form.List name="permits">
            {(fields, { add }) => {
              const last = permits?.[permits.length - 1]
              return (
                <>
                  {fields.map((f, i) => (
                    <LicenceBox key={f.key} title={`Driver Permit ${i + 1}`}>
                      <Form.Item name={[f.name, 'type']} label="Driver Permit Type">
                        <Select allowClear options={PERMIT_TYPES.map((t) => ({ value: t, label: t }))} aria-label="Driver Permit Type" />
                      </Form.Item>
                      <Form.Item name={[f.name, 'expiry']} label="Driver Permit Expiry Date">
                        <DatePicker style={{ width: '100%' }} format="DD MMM YYYY" />
                      </Form.Item>
                    </LicenceBox>
                  ))}
                  <Button icon={<PlusOutlined />} style={{ width: 300 }} disabled={!last?.type} onClick={() => add({})}>
                    Add Additional Permit
                  </Button>
                </>
              )
            }}
          </Form.List>
        </FormCard>

        <FormCard title="Other Information">
          <div className="fp-grid">
            <Form.Item name="phoneDetails" label="Phone Details">
              <Select allowClear options={['Android', 'iOS'].map((t) => ({ value: t, label: t }))} aria-label="Phone Details" />
            </Form.Item>
            <Form.Item name="trafficOffence" label="Traffic Offence Record">
              <Input allowClear placeholder="e.g. Speeding" />
            </Form.Item>
            <Form.Item name="remarks" label="Remarks">
              <Input allowClear maxLength={100} />
            </Form.Item>
          </div>
        </FormCard>
      </Form>
    </div>
  )
}

function LicenceBox({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <div style={{ fontWeight: 500, lineHeight: '24px', marginBottom: 8 }}>{title}</div>
      <div className="sc-licence fp-grid" style={{ gridTemplateColumns: '1fr 1fr' }}>{children}</div>
    </>
  )
}
