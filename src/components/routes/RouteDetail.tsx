// Routes Details page (RT-DET-01..09): "See full details" from the drawer.
// Tabs Current Route / Future Route / All Future Edits.

import { useState } from 'react'
import { Badge, DatePicker, Tabs } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import dayjs, { type Dayjs } from 'dayjs'
import { fmtDate, fmtDateTimeUpper, type FutureEdit, type Route } from './routesData'
import { InfoRows, RouteDetailsBlock, StatusTag, basicItems } from './ui'
import RouteActions, { type RouteAction } from './RouteActions'
import { AdditionalInfo } from './RouteDrawer'

/** The route as it will be on a date: future edits effective on or before it applied. */
export function futureView(r: Route, on: Dayjs): Route {
  let out = { ...r }
  for (const f of [...r.futureEdits].sort((a, b) => a.effective.localeCompare(b.effective))) {
    if (dayjs(f.effective).isAfter(on, 'day')) continue
    if (f.type === 'Edit Bus Label') out = { ...out, busLabel: f.made }
    if (f.type === 'Edit Route Type') out = { ...out, routeType: f.made }
    if (f.type === 'Edit Customer Code') out = { ...out, customer: f.made }
    if (f.type === 'Edit Route Code') out = { ...out, code: f.made }
  }
  return out
}

export function FutureEditsTable({ edits, onDelete }: { edits: FutureEdit[]; onDelete?: (f: FutureEdit) => void }) {
  return (
    <Table<FutureEdit>
      className="rtx-inner rtx-fe" rowKey="id" pagination={false} dataSource={edits}
      columns={[
        { title: 'Edit Effective Date', key: 'eff', width: onDelete ? 270 : 323, render: (_, f) => <div><a className="rtx-ul">{fmtDate(f.effective)}</a><div style={{ marginTop: 4 }}><StatusTag status={f.status} /></div></div> },
        { title: 'Edit Type', dataIndex: 'type', width: onDelete ? 215 : 250 },
        { title: 'Edit Made', dataIndex: 'made', width: onDelete ? 195 : 225 },
        { title: 'Added By', key: 'by', render: (_, f) => <div><div>{f.by}</div><div className="rtx-sub">{fmtDateTimeUpper(f.on)}</div></div> },
        ...(onDelete ? [{
          title: 'Action', key: 'a', width: 135,
          render: (_: unknown, f: FutureEdit) => (f.status === 'Pending Approval' ? null : (
            <svg aria-label="Delete future edit" role="button" onClick={() => onDelete(f)} className="rtx-del" width="14" height="14" viewBox="0 0 1024 1024" fill="#ff4d4f"><path d="M360 184h-8c4.4 0 8-3.6 8-8v8h304v-8c0 4.4 3.6 8 8 8h-8v72h72v-80c0-35.3-28.7-64-64-64H352c-35.3 0-64 28.7-64 64v80h72v-72zm504 72H160c-17.7 0-32 14.3-32 32v32c0 4.4 3.6 8 8 8h60.4l24.7 523c1.6 34.1 29.8 61 63.9 61h454c34.2 0 62.3-26.8 63.9-61l24.7-523H888c4.4 0 8-3.6 8-8v-32c0-17.7-14.3-32-32-32zM731.3 840H292.7l-24.2-512h487l-24.2 512z" /></svg>
          )),
        }] : []),
      ]}
      locale={{ emptyText: <div className="rtx-empty">No data</div> }}
    />
  )
}

export function tabLabel(text: string, n: number) {
  return n ? <span>{text} <Badge count={n} size="small" color="#1677ff" style={{ marginLeft: 2 }} /></span> : text
}

export default function RouteDetail({ route, onAction, onEdit, onTrips }: { route: Route; onAction: (a: RouteAction) => void; onEdit: () => void; onTrips: () => void }) {
  const [tab, setTab] = useState('current')
  const [date, setDate] = useState<Dayjs>(dayjs().add(1, 'day'))
  const body = (r: Route) => (
    <>
      <section className="rtx-card">
        <h2 className="rtx-h2">Basic Information</h2>
        <InfoRows cols={3} rows={[basicItems(r, onTrips).slice(0, 3), basicItems(r, onTrips).slice(3)]} />
      </section>
      <RouteDetailsBlock route={r} layout="page" />
    </>
  )
  return (
    <div className="rtx-page">
      <div className="rtx-head">
        <h1>{route.code}</h1>
        <StatusTag status={route.status} />
        <RouteActions status={route.status} onAction={onAction} onEdit={onEdit} />
      </div>
      <Tabs
        className="rtx-tabs" activeKey={tab} onChange={setTab}
        items={[
          { key: 'current', label: 'Current Route', children: <>{body(route)}<AdditionalInfo route={route} /></> },
          {
            key: 'future', label: 'Future Route', children: (
              <>
                <DatePicker value={date} onChange={(v) => v && setDate(v)} format="YYYY-MM-DD" allowClear={false} style={{ width: 134, marginBottom: 16 }} aria-label="Future route date" />
                {body(futureView(route, date))}
              </>
            ),
          },
          { key: 'edits', label: tabLabel('All Future Edits', route.futureEdits.length), children: <section className="rtx-card"><FutureEditsTable edits={route.futureEdits} /></section> },
        ]}
      />
    </div>
  )
}
