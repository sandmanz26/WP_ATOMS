// Shared pieces of the Routes pages: status tag, info grid, route summary, points table,
// Linked Trips / Download / confirm / reject modals and the Change History drawer.

import { useMemo, useState, type ReactNode } from 'react'
import { Button, DatePicker, Drawer, Input, Modal, Popover, Radio, Select, Tag, TimePicker } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import { CheckCircleOutlined, CloseOutlined, ExclamationCircleFilled, EnvironmentOutlined, ExportOutlined, FilterOutlined, SearchOutlined } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import { ago, findPointDef, fmtDateTime, fmtDateTimeUpper, totals, type LinkedTrip, type Route, type RoutePointRow, type RouteStatus } from './routesData'
import { DrawerTable, useHeadRow, useQuick } from '../detailmix/Quick'
import { THEME } from '../detailmix/theme'
import { DetailSection } from '../uat'
import RoutesMap from './RoutesMap'
import './routes.css'

const TAG: Record<RouteStatus | 'Active', { color?: string }> = {
  Draft: {},
  'Ready for Proposal': { color: 'warning' },
  'Pending Approval': { color: 'processing' },
  Approved: { color: 'success' },
  Rejected: { color: 'error' },
  Active: { color: 'success' },
}
export function StatusTag({ status, style }: { status: RouteStatus | 'Active'; style?: React.CSSProperties }) {
  return <Tag color={TAG[status].color} style={style}>{status}</Tag>
}

export interface InfoItem { label: string; value: ReactNode }
/** Label-over-value rows split by a thin line, for the details page (the drawer uses the kit's DetailGrid). */
export function InfoRows({ rows, cols }: { rows: InfoItem[][]; cols: number }) {
  return (
    <div className="rtx-info">
      {rows.map((row, i) => (
        <div key={i} className="rtx-info-row" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {row.map((f) => (
            <div key={f.label} style={{ minWidth: 0 }}>
              <div className="rtx-label">{f.label}</div>
              <div className="rtx-value">{f.value}</div>
            </div>
          ))}
        </div>
      ))}
    </div>
  )
}

export const nextFutureEdit = (r: Route) => {
  const next = r.futureEdits.filter((f) => f.status === 'Approved' && dayjs(f.effective).isAfter(dayjs(), 'day')).sort((a, b) => a.effective.localeCompare(b.effective))[0]
  return next ? (
    <div><div>{dayjs(next.effective).format('DD MMM YYYY')}</div><div className="rtx-ago">{ago(next.on)}</div></div>
  ) : '-'
}

export function TripsLink({ route, onOpen }: { route: Route; onOpen: () => void }) {
  const n = route.trips.length
  if (!n) return <>-</>
  return <a className="rtx-trips-link" onClick={onOpen}>{n} {n === 1 ? 'Trip' : 'Trips'}</a>
}

export function basicItems(r: Route, onTrips: () => void): InfoItem[] {
  return [
    { label: 'Customer Code', value: r.customer },
    { label: 'Bus Label', value: r.busLabel },
    { label: 'Route Type', value: r.routeType },
    { label: 'Route Overview', value: r.overview || '-' },
    { label: 'Linked Trips', value: <TripsLink route={r} onOpen={onTrips} /> },
    { label: 'Next Future Edit', value: nextFutureEdit(r) },
  ]
}

export function Summary({ points }: { points: RoutePointRow[] }) {
  const t = totals(points)
  return (
    <div className="rtx-summary">
      <div className="rtx-summary-title">Route summary</div>
      <div>{t.points} Points</div>
      <div>{t.pax} Pax</div>
      <div>{t.minutes} Minutes</div>
    </div>
  )
}

/** Read-only points table (drawer and details page). */
export function PointsTable({ points, scrollX }: { points: RoutePointRow[]; scrollX?: number }) {
  const quick = useQuick()
  return (
    <DrawerTable<RoutePointRow>
      noun="points" max={5}
      className="rtx-points" rowKey="key" size="small" pagination={false} dataSource={points} scroll={scrollX && !quick ? { x: scrollX } : undefined}
      columns={[
        { title: '#', key: 'n', width: 40, render: (_, __, i) => i + 1 },
        {
          title: 'Point Description', key: 'd', render: (_, p) => (
            <div>
              <div>{findPointDef(p.pointId ?? '')?.description ?? '-'}</div>
              {p.wait > 0 && <div className="rtx-wait">Wait time: {p.wait} min</div>}
            </div>
          ),
        },
        { title: 'Pax', dataIndex: 'pax', width: 54 },
        { title: 'Duration to Next Point', key: 'dur', width: 170, render: (_, p) => `${p.duration} min` },
      ]}
    />
  )
}

export function RouteDetailsBlock({ route, layout }: { route: Route; layout: 'drawer' | 'page' }) {
  const { on } = THEME.use()
  const row = useHeadRow()
  const coords = route.points.map((p) => findPointDef(p.pointId ?? '')?.pos).filter(Boolean) as [number, number][]
  const gmap = (
      <Button icon={<EnvironmentOutlined />} onClick={() => window.open(`https://www.google.com/maps/dir/${coords.map((c) => c.join(',')).join('/')}`, '_blank', 'noopener')}>View In Google Map</Button>
  )
  if (layout === 'drawer') {
    return (
      <DetailSection title="Route Details" extra={gmap}>
        {!row && <Summary points={route.points} />}
        <div style={{ marginTop: row ? 0 : 16 }}><PointsTable points={route.points} scrollX={600} /></div>
        <div style={{ marginTop: 16 }}><RoutesMap points={coords} height={on ? 240 : 460} /></div>
      </DetailSection>
    )
  }
  return (
    <section className="rtx-card">
      <div className="rtx-section-head"><h2 className="rtx-h2">Route Details</h2>{gmap}</div>
      <div className="rtx-page-route">
        <div style={{ minWidth: 0 }}><PointsTable points={route.points} scrollX={620} /></div>
        <div>
          <Summary points={route.points} />
          <div style={{ marginTop: 16 }}><RoutesMap points={coords} height={420} /></div>
        </div>
      </div>
    </section>
  )
}

// ---------- modals ----------
export function LinkedTripsModal({ trips, open, onClose, onOpenTrip }: { trips: LinkedTrip[]; open: boolean; onClose: () => void; onOpenTrip: () => void }) {
  return (
    <Modal open={open} onCancel={onClose} footer={null} width={1200} title="Linked Trips" className="rtx-modal" destroyOnHidden style={{ top: 100 }}>
      <Table<LinkedTrip>
        className="rtx-inner" rowKey="id" pagination={false} dataSource={trips} scroll={{ y: 520 }}
        columns={[
          { title: 'Customer Code', dataIndex: 'customer', width: 160 },
          { title: 'Start Time', dataIndex: 'start', width: 120 },
          { title: 'Capacity', dataIndex: 'capacity', width: 95, align: 'center' },
          { title: 'Fleet Owner', dataIndex: 'fleetOwner', width: 213 },
          { title: 'Vehicle', dataIndex: 'vehicle', width: 160 },
          { title: 'Driver', dataIndex: 'driver', width: 213 },
          { title: 'Trip Status', key: 's', width: 120, render: (_, t) => <StatusTag status={t.status === 'Active' ? 'Active' : 'Draft'} /> },
          { title: '', key: 'go', width: 50, render: () => <Button type="link" size="small" aria-label="Open trip" icon={<ExportOutlined />} onClick={onOpenTrip} /> },
        ]}
      />
    </Modal>
  )
}

export function DownloadModal({ route, open, onClose, onDone }: { route?: Route; open: boolean; onClose: () => void; onDone: (text: string) => void }) {
  const [detail, setDetail] = useState<'summary' | 'full'>('summary')
  const [mode, setMode] = useState<'linked' | 'other'>('linked')
  const [linked, setLinked] = useState<string>()
  const [other, setOther] = useState<Dayjs | null>(null)
  const [error, setError] = useState('')
  const starts = useMemo(() => [...new Set((route?.trips ?? []).map((t) => t.start))], [route])
  const reset = () => { setDetail('summary'); setMode('linked'); setLinked(undefined); setOther(null); setError('') }
  const submit = () => {
    if (mode === 'linked' && !linked) return setError('Please select a start time from linked trips')
    if (mode === 'other' && !other) return setError('Please select a start time')
    onDone(`${route?.code} route ${detail === 'summary' ? 'summary' : 'full details'} downloaded`)
    reset(); onClose()
  }
  return (
    <Modal
      open={open} onCancel={() => { reset(); onClose() }} width={500} title="Download Route" className="rtx-modal rtx-dl" style={{ top: 100 }} destroyOnHidden
      footer={[<Button key="c" onClick={() => { reset(); onClose() }}>Cancel</Button>, <Button key="d" type="primary" onClick={submit}>Download</Button>]}
    >
      <div className="rtx-dl-label">Route Details</div>
      <Radio.Group value={detail} onChange={(e) => setDetail(e.target.value)} options={[{ value: 'summary', label: 'Summary' }, { value: 'full', label: 'Full Details' }]} />
      <div className="rtx-dl-label" style={{ marginTop: 28 }}>Start Time</div>
      <Radio checked={mode === 'linked'} onChange={() => { setMode('linked'); setError('') }}>Select from linked trips</Radio>
      <div style={{ margin: '12px 0 16px 24px' }}>
        <Select
          placeholder="Select start time" style={{ width: 193 }} disabled={mode !== 'linked'} value={linked} status={error && mode === 'linked' ? 'error' : undefined}
          onChange={(v) => { setLinked(v); setError('') }} options={starts.map((s) => ({ value: s, label: s }))} notFoundContent="No linked trips"
        />
        {error && mode === 'linked' && <div className="rtx-err">{error}</div>}
      </div>
      <Radio checked={mode === 'other'} onChange={() => { setMode('other'); setError('') }}>Select other start time</Radio>
      <div style={{ margin: '12px 0 4px 24px' }}>
        <TimePicker
          use12Hours format="hh:mm A" placeholder="Select start time" style={{ width: 120 }} disabled={mode !== 'other'} value={other}
          status={error && mode === 'other' ? 'error' : undefined} onChange={(v) => { setOther(v); setError('') }} showNow
        />
        {error && mode === 'other' && <div className="rtx-err">{error}</div>}
      </div>
    </Modal>
  )
}

/** Small confirm dialog (Approve / Delete / Delete Future Edit / Revert to Draft). */
export function ConfirmModal({ open, title, body, okText, danger, warn, onOk, onCancel }: {
  open: boolean; title: string; body: ReactNode; okText: string; danger?: boolean; warn?: boolean; onOk: () => void; onCancel: () => void
}) {
  return (
    <Modal
      open={open} onCancel={onCancel} width={500} className="rtx-modal" style={{ top: 100 }} destroyOnHidden closable={!warn}
      title={warn ? <span><ExclamationCircleFilled style={{ color: '#faad14', marginRight: 12 }} />{title}</span> : title}
      footer={[<Button key="c" onClick={onCancel}>Cancel</Button>, <Button key="o" type="primary" danger={danger} onClick={onOk}>{okText}</Button>]}
    >
      <div className="rtx-confirm-body" style={warn ? { paddingLeft: 34 } : undefined}>{body}</div>
    </Modal>
  )
}

export function RejectModal({ code, open, onCancel, onReject }: { code: string; open: boolean; onCancel: () => void; onReject: (reason: string) => void }) {
  const [reason, setReason] = useState('')
  const close = () => { setReason(''); onCancel() }
  return (
    <Modal
      open={open} onCancel={close} width={500} className="rtx-modal" style={{ top: 100 }} title={`Reject ${code}`} destroyOnHidden
      footer={[<Button key="c" onClick={close}>Cancel</Button>, <Button key="r" type="primary" danger disabled={!reason.trim()} onClick={() => { onReject(reason.trim()); setReason('') }}>Reject</Button>]}
    >
      <div className="rtx-confirm-body" style={{ marginBottom: 18 }}>Please provide the reason for rejecting route.</div>
      <div className="rtx-dl-label" style={{ fontSize: 14 }}>Reason <span style={{ color: '#ff4d4f' }}>*</span></div>
      <Input.TextArea value={reason} onChange={(e) => setReason(e.target.value)} maxLength={500} showCount rows={3} aria-label="Reason" />
    </Modal>
  )
}

// ---------- Change History drawer (RT-HIS-01..07) ----------
export function ChangeHistoryDrawer({ route, open, onClose }: { route?: Route; open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [range, setRange] = useState<[Dayjs, Dayjs] | null>(null)
  const [fOpen, setFOpen] = useState(false)
  const [actions, setActions] = useState<string[]>([])
  const [users, setUsers] = useState<string[]>([])
  const [fields, setFields] = useState<string[]>([])
  const list = route?.history ?? []
  const shown = list.filter((h) =>
    (!q || `${h.action} ${h.field} ${h.from} ${h.to} ${h.by}`.toLowerCase().includes(q.toLowerCase()))
    && (!range || (!dayjs(h.on).isBefore(range[0], 'day') && !dayjs(h.on).isAfter(range[1], 'day')))
    && (!actions.length || actions.includes(h.action)) && (!users.length || users.includes(h.by)) && (!fields.length || fields.includes(h.field)))
  const count = [actions, users, fields].filter((x) => x.length).length
  const uniq = (xs: string[]) => [...new Set(xs)].map((v) => ({ value: v, label: v }))
  const dot = (a: string) => (a === 'Reject' ? '#ff4d4f' : a.startsWith('Send') ? '#1677ff' : '#52c41a')
  const panel = (
    <div style={{ width: 400 }}>
      <div className="rtx-his-ftitle">Filter</div>
      {[['Actions', 'Filter by actions', actions, setActions, uniq(['Approve', 'Send for approval', 'Reject', 'Create', ...list.map((h) => h.action)])],
        ['Users', 'Filter by users', users, setUsers, uniq(list.map((h) => h.by))],
        ['Field edited', 'Filter by field edited', fields, setFields, uniq(list.map((h) => h.field))]].map(([l, ph, v, set, o]) => (
        <div key={l as string} style={{ marginBottom: 22 }}>
          <div style={{ fontSize: 14, marginBottom: 10 }}>{l as string}</div>
          <Select mode="multiple" allowClear placeholder={ph as string} style={{ width: '100%' }} value={v as string[]} onChange={set as (x: string[]) => void} options={o as { value: string; label: string }[]} aria-label={l as string} />
        </div>
      ))}
      <Button onClick={() => { setActions([]); setUsers([]); setFields([]) }}>Clear Filters</Button>
    </div>
  )
  return (
    <Drawer open={open} onClose={onClose} width={600} closable={false} className="rtx-drawer" destroyOnHidden
      title={null}
    >
      <div className="rtx-his-head">
        <h2 className="rtx-his-title">{route?.code}'s Change History</h2>
        <CloseOutlined className="rtx-close" onClick={onClose} aria-label="Close" />
      </div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <Input prefix={<SearchOutlined />} placeholder="Search for changes" style={{ width: 242 }} value={q} onChange={(e) => setQ(e.target.value)} allowClear />
        <DatePicker.RangePicker placeholder={['Start Date', 'End Date']} style={{ width: 264 }} value={range} onChange={(v) => setRange(v as [Dayjs, Dayjs] | null)} format="DD MMM YYYY" />
        <Popover content={panel} trigger="click" open={fOpen} onOpenChange={setFOpen} placement="bottomRight" arrow={false}>
          <span style={{ position: 'relative', display: 'inline-flex' }}>
            <Button aria-label="Filter changes" icon={<FilterOutlined />} style={fOpen || count ? { borderColor: '#1677ff', color: '#1677ff' } : undefined} />
            {count > 0 && <span className="rtx-badge">{count}</span>}
          </span>
        </Popover>
      </div>
      <div className="rtx-his">
        {shown.map((h, i) => (
          <div key={i} className="rtx-his-item">
            <div className="rtx-his-when"><div>{fmtDateTimeUpper(h.on)}</div><div className="rtx-his-by">{h.by}</div></div>
            <div className="rtx-his-rail"><span className="rtx-his-dot" style={{ borderColor: dot(h.action) }} /></div>
            <div>
              <div className="rtx-his-what">{h.action} {h.field}</div>
              <div className="rtx-his-ft"><span>From:</span> {h.from}</div>
              <div className="rtx-his-ft"><span>To:</span> {h.to}</div>
            </div>
          </div>
        ))}
        <div className="rtx-his-end"><CheckCircleOutlined /> All {shown.length} items loaded</div>
      </div>
    </Drawer>
  )
}

export { fmtDateTime }
