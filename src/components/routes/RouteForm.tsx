// Create Route (RT-CRT-01..19) and Edit Route (RT-EDT-01..10) pages.
// Edit adds the tabs Current Route / Future Route / All Future Edits.

import { useMemo, useState } from 'react'
import { Button, DatePicker, Dropdown, Input, InputNumber, Modal, Select, Tabs, Upload } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import { DeleteOutlined, DownOutlined, HolderOutlined, PlusOutlined, ReloadOutlined, UploadOutlined } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import {
  CURRENT_USER, CUSTOMERS, LANDMARK_TYPES, POINT_LIBRARY, ROUTE_TYPES, TOWNS, findPointDef, fmtDate, nowIso, overviewOf,
  type FutureEdit, type Route, type RoutePointRow, type RouteStatus,
} from './routesData'
import RoutesMap from './RoutesMap'
import { ConfirmModal, StatusTag, Summary } from './ui'
import { FutureEditsTable, tabLabel } from './RouteDetail'

export interface FormValues { effective: Dayjs; customer?: string; code: string; busLabel: string; routeType?: string; points: RoutePointRow[] }
type Errors = Partial<Record<'customer' | 'code' | 'overview' | 'busLabel' | 'routeType', string>> & { rows?: Record<string, string> }
export type SubmitKind = 'Draft' | 'Ready for Proposal' | 'Pending Approval'

let rowSeq = 1000
const newRow = (): RoutePointRow => ({ key: `new-${++rowSeq}`, wait: 0, pax: 0, duration: 0 })
const fromRoute = (r?: Route, effective?: Dayjs): FormValues => ({
  effective: effective ?? (r ? dayjs(r.effective) : dayjs()),
  customer: r?.customer, code: r?.code ?? '', busLabel: r?.busLabel ?? '', routeType: r?.routeType,
  points: r ? r.points.map((p) => ({ ...p })) : [],
})

function validate(v: FormValues, withRows: boolean): Errors {
  const e: Errors = {}
  if (!v.customer) e.customer = 'Please select a customer code'
  if (!v.code.trim()) e.code = 'Please enter a route code'
  if (!overviewOf(v.points)) e.overview = 'Please enter Route Overview'
  if (!v.busLabel.trim()) e.busLabel = 'Please enter a bus label'
  if (!v.routeType) e.routeType = 'Please select a route type'
  if (withRows) {
    const rows: Record<string, string> = {}
    v.points.forEach((p) => { if (!p.pointId) rows[p.key] = 'Point Description is required.' })
    if (Object.keys(rows).length) e.rows = rows
  }
  return e
}

const km = (a: [number, number], b: [number, number]) => Math.hypot((a[0] - b[0]) * 111, (a[1] - b[1]) * 111)

/** Basic Information + route section (shared by create, edit current and edit future). */
function RouteFields({ v, set, errors, setErrors, effectiveEditable, toastError }: {
  v: FormValues; set: (f: (x: FormValues) => FormValues) => void; errors: Errors; setErrors: (e: Errors) => void; effectiveEditable: boolean; toastError: (t: string) => void
}) {
  const [newPointFor, setNewPointFor] = useState<string | null>(null)
  const overview = overviewOf(v.points)
  const clear = (k: keyof Errors) => errors[k] && setErrors({ ...errors, [k]: undefined })
  const field = (label: string, k: keyof Errors | 'effective', control: React.ReactNode) => (
    <div className="rtx-field">
      <div className="rtx-field-label"><span className="req">*</span>{label}</div>
      {control}
      {k !== 'effective' && errors[k as keyof Errors] && <div className="rtx-err">{errors[k as keyof Errors] as string}</div>}
    </div>
  )
  const setRow = (key: string, patch: Partial<RoutePointRow>) => set((x) => ({ ...x, points: x.points.map((p) => (p.key === key ? { ...p, ...patch } : p)) }))
  const coords = v.points.map((p) => findPointDef(p.pointId ?? '')?.pos).filter(Boolean) as [number, number][]
  const calc = () => set((x) => {
    const pts = x.points.map((p, i) => {
      const a = findPointDef(p.pointId ?? '')?.pos
      const b = findPointDef(x.points[i + 1]?.pointId ?? '')?.pos
      return { ...p, duration: a && b ? Math.max(1, Math.round(km(a, b) * 2)) : 0 }
    })
    return { ...x, points: pts }
  })
  const pointOptions = [
    { value: '__new', label: <span><PlusOutlined style={{ marginRight: 6 }} />Create New Point</span> },
    ...POINT_LIBRARY.map((p) => ({ value: p.id, label: p.description })),
  ]
  return (
    <>
      <section className="rtx-card">
      <h2 className="rtx-h2">Basic Information</h2>
      <div className="rtx-fields">
        {field('Effective Date', 'effective', <DatePicker value={v.effective} disabled={!effectiveEditable} format="DD MMM YYYY" allowClear={false} style={{ width: '100%' }} aria-label="Effective Date"
          disabledDate={(d) => d.isBefore(dayjs(), 'day')} onChange={(d) => d && set((x) => ({ ...x, effective: d }))} />)}
        {field('Customer Code', 'customer', <Select showSearch aria-label="Customer Code" value={v.customer} status={errors.customer ? 'error' : undefined} style={{ width: '100%' }}
          options={CUSTOMERS.map((c) => ({ value: c, label: c }))} notFoundContent="No data" onChange={(c) => { set((x) => ({ ...x, customer: c })); clear('customer') }} />)}
        {field('Route Code', 'code', <Input aria-label="Route Code" allowClear value={v.code} status={errors.code ? 'error' : undefined} maxLength={50}
          onChange={(e) => { const t = e.target.value; set((x) => ({ ...x, code: t })); clear('code') }} />)}
        {field('Route Overview', 'overview', <Input aria-label="Route Overview" disabled value={overview || (v.points.length ? '-' : '')} status={errors.overview ? 'error' : undefined} />)}
        {field('Bus Label', 'busLabel', <Input aria-label="Bus Label" allowClear value={v.busLabel} status={errors.busLabel ? 'error' : undefined} maxLength={50}
          onChange={(e) => { const t = e.target.value; set((x) => ({ ...x, busLabel: t })); clear('busLabel') }} />)}
        {field('Route Type', 'routeType', <Select aria-label="Route Type" value={v.routeType} status={errors.routeType ? 'error' : undefined} style={{ width: '100%' }}
          options={ROUTE_TYPES.map((c) => ({ value: c, label: c }))} onChange={(c) => { set((x) => ({ ...x, routeType: c })); clear('routeType') }} />)}
      </div>
      </section>
      <section className="rtx-card">
      <h2 className="rtx-h2">Route Details</h2>
      <div className="rtx-route-card">
        <div className="rtx-route-left">
          <Summary points={v.points} />
          <div style={{ display: 'flex', justifyContent: 'flex-end', margin: '16px 0' }}>
            <Button icon={<ReloadOutlined />} onClick={calc}>Calculate Duration</Button>
          </div>
          <Table<RoutePointRow>
            className="rtx-points rtx-points-edit" rowKey="key" pagination={false} dataSource={v.points} scroll={{ x: 700 }}
            locale={{ emptyText: <div className="rtx-empty"><svg width="64" height="41" viewBox="0 0 64 41"><g fill="none" fillRule="evenodd" transform="translate(0 1)"><ellipse cx="32" cy="33" fill="#f5f5f5" rx="32" ry="7" /><g fillRule="nonzero" stroke="#d9d9d9"><path d="M55 12.8L44.9 1.3C44.4.5 43.7 0 43 0H21c-.7 0-1.4.5-1.9 1.3L9 12.8V22h46v-9.2z" /><path d="M41.6 15.9c0-1.6 1-2.9 2.2-2.9H55v18.1c0 2.1-1.3 3.9-3 3.9H12c-1.7 0-3-1.8-3-3.9V13h11.2c1.2 0 2.2 1.3 2.2 2.9s1 2.9 2.2 2.9h14.8c1.2 0 2.2-1.3 2.2-2.9z" fill="#fafafa" /></g></g></svg><div>No data</div></div> }}
            columns={[
              { title: '', key: 'h', width: 52, render: () => <HolderOutlined style={{ color: '#8c8c8c' }} /> },
              {
                title: 'Point Description', key: 'd', width: 300, render: (_, p, i) => {
                  const err = errors.rows?.[p.key]
                  if (p.pointId && !err) {
                    return (
                      <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
                        <span className="rtx-num">{i + 1}</span>
                        <Select variant="borderless" className="rtx-pick" value={p.pointId} popupMatchSelectWidth={260} options={pointOptions} aria-label={`Point ${i + 1}`}
                          labelRender={() => findPointDef(p.pointId!)?.description} suffixIcon={null}
                          onChange={(id) => (id === '__new' ? setNewPointFor(p.key) : setRow(p.key, { pointId: id }))} />
                      </div>
                    )
                  }
                  return (
                    <div>
                      <Select showSearch placeholder="Select route point" aria-label={`Point ${i + 1}`} style={{ width: 252 }} status={err ? 'error' : undefined}
                        popupMatchSelectWidth={260} options={pointOptions} value={p.pointId} optionFilterProp="label"
                        filterOption={(q, o) => o?.value === '__new' || String(POINT_LIBRARY.find((x) => x.id === o?.value)?.description ?? '').toLowerCase().includes(q.toLowerCase())}
                        onChange={(id) => {
                          if (id === '__new') return setNewPointFor(p.key)
                          setRow(p.key, { pointId: id })
                          if (errors.rows) { const rows = { ...errors.rows }; delete rows[p.key]; setErrors({ ...errors, rows, overview: undefined }) }
                          else if (errors.overview) setErrors({ ...errors, overview: undefined })
                        }} />
                      {err && <div className="rtx-err">{err}</div>}
                    </div>
                  )
                },
              },
              { title: 'Wait Time', key: 'w', width: 80, render: (_, p) => <InputNumber variant="borderless" min={0} value={p.wait} aria-label="Wait Time" style={{ width: 56 }} onChange={(n) => setRow(p.key, { wait: Number(n) || 0 })} /> },
              { title: 'Pax', key: 'p', width: 80, render: (_, p) => <InputNumber variant="borderless" min={0} value={p.pax} aria-label="Pax" style={{ width: 56 }} onChange={(n) => setRow(p.key, { pax: Number(n) || 0 })} /> },
              { title: 'Duration to Next Point', key: 'u', width: 120, render: (_, p) => <InputNumber variant="borderless" min={0} value={p.duration} aria-label="Duration to Next Point" style={{ width: 56 }} onChange={(n) => setRow(p.key, { duration: Number(n) || 0 })} /> },
              { title: '', key: 'x', width: 60, render: (_, p) => <DeleteOutlined aria-label="Remove point" style={{ color: '#ff4d4f', cursor: 'pointer' }} onClick={() => set((x) => ({ ...x, points: x.points.filter((y) => y.key !== p.key) }))} /> },
            ]}
          />
          <Button block style={{ marginTop: 14 }} onClick={() => set((x) => ({ ...x, points: [...x.points, newRow()] }))}>Add Point</Button>
        </div>
        <div className="rtx-route-map"><RoutesMap points={coords} height="100%" /></div>
      </div>
      </section>
      <NewPointModal
        open={!!newPointFor} onCancel={() => setNewPointFor(null)} toastError={toastError}
        onSave={(id) => { const k = newPointFor!; setRow(k, { pointId: id }); setNewPointFor(null) }}
      />
    </>
  )
}

function NewPointModal({ open, onCancel, onSave, toastError }: { open: boolean; onCancel: () => void; onSave: (id: string) => void; toastError: (t: string) => void }) {
  const [type, setType] = useState<string>()
  const [town, setTown] = useState<string>()
  const [tried, setTried] = useState(false)
  const desc = type && town ? `(${type}) ${town} pick-up point` : '-'
  const close = () => { setType(undefined); setTown(undefined); setTried(false); onCancel() }
  const save = () => {
    setTried(true)
    if (!type || !town) return // RT-CRT-14: inline errors only
    const id = `PN${POINT_LIBRARY.length + 1}`
    const near = POINT_LIBRARY.find((p) => p.town === town)?.pos ?? [1.3, 103.82]
    POINT_LIBRARY.push({ id, description: desc, town, pos: [near[0] + 0.004, near[1] + 0.004] })
    setType(undefined); setTown(undefined); setTried(false)
    onSave(id)
  }
  return (
    <Modal open={open} onCancel={close} width={828} title="Create New Point" className="rtx-modal" destroyOnHidden style={{ top: 40 }}
      footer={[<Button key="c" onClick={close}>Cancel</Button>, <Button key="s" type="primary" onClick={save}>Save</Button>]}>
      <RoutesMap points={[[1.2653, 103.8274]]} height={360} />
      {[['Landmark Type', type, setType, LANDMARK_TYPES, 'Please select landmark type'], ['Town', town, setTown, TOWNS, 'Please select town']].map(([l, val, setV, opts, err]) => (
        <div className="rtx-field" key={l as string} style={{ marginTop: 18 }}>
          <div className="rtx-field-label"><span className="req">*</span>{l as string}</div>
          <Select aria-label={l as string} style={{ width: '100%' }} value={val as string | undefined} onChange={setV as (x: string) => void}
            status={tried && !val ? 'error' : undefined} options={(opts as string[]).map((o) => ({ value: o, label: o }))} />
          {tried && !val && <div className="rtx-err">{err as string}</div>}
        </div>
      ))}
      <div className="rtx-field" style={{ marginTop: 18 }}>
        <div className="rtx-field-label"><span className="req">*</span>Point Description</div>
        <Input value={desc} disabled aria-label="Point Description" />
      </div>
      <div className="rtx-field" style={{ marginTop: 18 }}>
        <div className="rtx-field-label">Point Image</div>
        <Upload accept="image/png,image/jpg,image/jpeg" beforeUpload={() => false} maxCount={1}><Button icon={<UploadOutlined />}>Upload</Button></Upload>
        <div className="rtx-hint">Maximum image file size: 2MB<br />Accepted file types: image/png, image/jpg, image/jpeg</div>
      </div>
    </Modal>
  )
}

/** Field-level differences between the current and the future version, as All Future Edits rows. */
function diffEdits(cur: FormValues, fut: FormValues): Omit<FutureEdit, 'id' | 'status'>[] {
  const eff = fut.effective.startOf('day').toISOString()
  const base = { effective: eff, by: CURRENT_USER, on: nowIso() }
  const out: Omit<FutureEdit, 'id' | 'status'>[] = []
  if (fut.busLabel !== cur.busLabel) out.push({ ...base, type: 'Edit Bus Label', made: fut.busLabel })
  if (fut.routeType !== cur.routeType) out.push({ ...base, type: 'Edit Route Type', made: fut.routeType ?? '-' })
  if (fut.customer !== cur.customer) out.push({ ...base, type: 'Edit Customer Code', made: fut.customer ?? '-' })
  if (fut.code !== cur.code) out.push({ ...base, type: 'Edit Route Code', made: fut.code })
  if (fut.points.map((p) => p.pointId).join() !== cur.points.map((p) => p.pointId).join()) out.push({ ...base, type: 'Edit Route Points', made: overviewOf(fut.points) || '-' })
  return out
}

export default function RouteForm({ route, onCancel, onSubmit, toastError, toastSuccess }: {
  route?: Route
  onCancel: () => void
  onSubmit: (kind: SubmitKind, v: FormValues, futureEdits: FutureEdit[]) => void
  toastError: (t: string) => void
  toastSuccess: (t: string) => void
}) {
  const editing = !!route
  const [cur, setCur] = useState<FormValues>(() => fromRoute(route))
  const [fut, setFut] = useState<FormValues>(() => fromRoute(route, dayjs().add(1, 'day')))
  const [edits, setEdits] = useState<FutureEdit[]>(() => route?.futureEdits.map((f) => ({ ...f })) ?? [])
  const [errors, setErrors] = useState<Errors>({})
  const [futErrors, setFutErrors] = useState<Errors>({})
  const [tab, setTab] = useState('current')
  const [pending, setPending] = useState<null | (() => void)>(null)
  const [delEdit, setDelEdit] = useState<FutureEdit | null>(null)
  const unadded = useMemo(() => (editing ? diffEdits(cur, fut) : []), [cur, fut, editing])

  /** Leaving the Future Route tab with edits not added asks first (RT-EDT-07). */
  const guard = (next: () => void) => {
    if (tab === 'future' && unadded.length) setPending(() => next)
    else next()
  }
  const addEdits = () => {
    const rows = unadded.map((e, i) => ({ ...e, id: `FE-${Date.now()}-${i}`, status: 'Draft' as const }))
    setEdits((list) => [...list.filter((f) => !rows.some((r) => r.type === f.type && r.effective === f.effective)), ...rows])
    toastSuccess(`Edits for ${fmtDate(fut.effective.toISOString())} added.`)
    setFut({ ...cur, points: cur.points.map((x) => ({ ...x })), effective: fut.effective })
  }

  const submit = (kind: SubmitKind) => guard(() => {
    const e = validate(cur, kind === 'Pending Approval')
    setErrors(e)
    const fieldErr = ['customer', 'code', 'overview', 'busLabel', 'routeType'].some((k) => e[k as keyof Errors])
    if (fieldErr) { setTab('current'); return } // RT-CRT-02: inline errors only, no toast
    if (e.rows) { setTab('current'); return toastError('The request contains invalid parameters. Please review and correct them.') } // RT-CRT-16
    if (kind === 'Pending Approval' && !cur.points.length) return toastError('The request contains invalid parameters. Please review and correct them.')
    onSubmit(kind, cur, edits)
  })

  const header = (
    <div className="rtx-head">
      <h1>{editing ? `Edit ${route!.code}` : 'Create Route'}</h1>
      {editing && <StatusTag status={route!.status} />}
      <div className="rtx-head-actions">
        <Button onClick={() => guard(onCancel)}>Cancel</Button>
        <Dropdown trigger={['click']} menu={{ items: [{ key: 'Draft', label: 'Draft' }, { key: 'Ready for Proposal', label: 'Proposal' }], onClick: ({ key }) => submit(key as SubmitKind) }}>
          <Button>Save as <DownOutlined /></Button>
        </Dropdown>
        <Button type="primary" onClick={() => submit('Pending Approval')}>Send for Approval</Button>
      </div>
    </div>
  )

  if (!editing) {
    return (
      <div className="rtx-page">
        {header}
        <RouteFields v={cur} set={setCur} errors={errors} setErrors={setErrors} effectiveEditable={false} toastError={toastError} />
      </div>
    )
  }

  return (
    <div className="rtx-page">
      {header}
      <Tabs
        className="rtx-tabs" activeKey={tab} onChange={(k) => guard(() => setTab(k))}
        items={[
          { key: 'current', label: 'Current Route', children: <RouteFields v={cur} set={setCur} errors={errors} setErrors={setErrors} effectiveEditable={false} toastError={toastError} /> },
          { key: 'future', label: 'Future Route', children: <RouteFields v={fut} set={setFut} errors={futErrors} setErrors={setFutErrors} effectiveEditable toastError={toastError} /> },
          { key: 'edits', label: tabLabel('All Future Edits', edits.length), children: <section className="rtx-card"><FutureEditsTable edits={edits} onDelete={setDelEdit} /></section> },
        ]}
      />
      <Modal
        open={!!pending} closable onCancel={() => setPending(null)} width={700} className="rtx-modal" style={{ top: 100 }}
        title={<span><span className="rtx-warn-ic">!</span>Edits effective {fmtDate(fut.effective.toISOString())} have not been added</span>}
        footer={(
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Button color="primary" variant="outlined" onClick={() => { const n = pending; setPending(null); setFut({ ...cur, points: cur.points.map((x) => ({ ...x })), effective: fut.effective }); n?.() }}>Proceed Without Adding</Button>
            <Button type="primary" onClick={() => { setPending(null); addEdits() }}>Add Edit</Button>
          </div>
        )}
      >
        <div className="rtx-confirm-body" style={{ paddingLeft: 34 }}>
          Please select "Add Edits" before proceeding, or the edits you just made effective {fmtDate(fut.effective.toISOString())} will be lost.
        </div>
      </Modal>
      <ConfirmModal
        open={!!delEdit} warn title="Delete Future Edit" okText="Delete" onCancel={() => setDelEdit(null)}
        onOk={() => { setEdits((l) => l.filter((f) => f.id !== delEdit!.id)); setDelEdit(null); toastSuccess('Future edit deleted.') }}
        body={<>
          <div>This action cannot be undone. Please confirm if you would like to delete the following future edit:</div>
          <div className="rtx-kv"><b>Edit Type:</b> {delEdit?.type}</div>
          <div className="rtx-kv" style={{ marginTop: 0 }}><b>Field Edited:</b> {delEdit?.made}</div>
        </>}
      />
    </div>
  )
}

export type { RouteStatus }
