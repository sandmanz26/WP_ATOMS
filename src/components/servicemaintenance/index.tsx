// Entry of the Service & Maintenance and Incidents modules (Operations), rebuilt from the
// production screenshots SM-* and INC-*. One root serves both module keys; each keeps its
// own page state (listing, details, create, edit) and mock data in useState.

import { useState } from 'react'
import { useUrlPage } from '@/url'
import { App, message as antMessage } from 'antd'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import { ReturnToListing } from './ui'
import { CURRENT_USER, fmtDate, fmtTime, newSno, smSeed, stamp, type HistoryItem, type SmRecord } from './smData'
import { incSeed, newIncidentNo, type Incident, type TaxiClaim } from './incData'
import SmListPage, { type SmListInitial } from './SmListPage'
import SmDetailPage, { type SmDetailInitial } from './SmDetailPage'
import SmFormPage, { type SmFormInitial, type SmFormValues, type SmSubmit } from './SmFormPage'
import IncListPage, { type IncListInitial } from './IncListPage'
import IncDetailPage, { type IncDetailInitial } from './IncDetailPage'
import IncFormPage, { type IncFormInitial, type IncFormValues } from './IncFormPage'
import type { IncAction } from './IncActions'

type PageKind = 'list' | 'detail' | 'create' | 'edit'

/** Where a story (or a deep link) opens the module, and in which state. */
export interface ModuleInitial {
  page?: PageKind
  /** S/No or Incident No. of the record on the details / edit page. */
  id?: string
  smRecords?: SmRecord[]
  incidents?: Incident[]
  smList?: SmListInitial
  smDetail?: SmDetailInitial
  smForm?: SmFormInitial
  incList?: IncListInitial
  incDetail?: IncDetailInitial
  incForm?: IncFormInitial
}

export default function ModuleRoot({ module, onNavigate, initial }: { module: ModuleKey; onNavigate: (page: AppPage) => void; initial?: ModuleInitial }) {
  return module === 'incident'
    ? <IncidentsRoot onNavigate={onNavigate} initial={initial} />
    : <ServiceRoot onNavigate={onNavigate} initial={initial} />
}

function ServiceRoot({ onNavigate, initial }: { onNavigate: (page: AppPage) => void; initial?: ModuleInitial }) {
  const [records, setRecords] = useState<SmRecord[]>(() => initial?.smRecords ?? smSeed())
  const [page, setPage] = useUrlPage<{ kind: PageKind; id?: string }>({ kind: initial?.page ?? 'list', id: initial?.id })
  const [fresh, setFresh] = useState(true)
  const [message, holder] = antMessage.useMessage()
  const go = (kind: PageKind, id?: string) => { setFresh(false); setPage({ kind, id }) }
  const record = records.find((r) => r.sno === page.id)
  const first = fresh ? initial : undefined

  const update = (sno: string, patch: Partial<SmRecord>, history: HistoryItem[]) =>
    setRecords((list) => list.map((r) => (r.sno === sno ? { ...r, ...patch, updated: { on: stamp(), by: CURRENT_USER }, history: [...history, ...r.history] } : r)))

  const save = (v: SmFormValues, kind: SmSubmit) => {
    const status = kind === 'review' ? 'Pending Review' as const : 'Draft' as const
    const values = {
      vehicle: v.vehicle!, driver: v.driver!, jobType: v.jobType!, startDate: v.startDate, startTime: v.startTime, endDate: v.endDate, endTime: v.endTime,
      location: v.location, remarks: v.remarks, attachment: v.attachment, checklist: v.checklist,
    }
    if (record && page.kind === 'edit') {
      const at = stamp()
      const changes: HistoryItem[] = []
      const fields: [keyof typeof values, string, (x: unknown) => string][] = [
        ['vehicle', 'Vehicle', String], ['driver', 'Driver', String], ['jobType', 'Job Type', String], ['location', 'Location', String],
        ['endDate', 'End Date', (x) => fmtDate(x as string | undefined)], ['endTime', 'End Time', (x) => fmtTime(x as string | undefined)], ['remarks', 'Remarks', (x) => (x as string) || '-'],
      ]
      fields.forEach(([k, label, f]) => { if (values[k] !== record[k]) changes.push({ at, by: CURRENT_USER, title: `Updated ${label}`, from: f(record[k]), to: f(values[k]), kind: 'update' }) })
      if (status !== record.status) changes.push({ at, by: CURRENT_USER, title: 'Updated Service Status', from: record.status, to: status, kind: 'update' })
      update(record.sno, { ...values, status }, changes)
    } else {
      const at = stamp()
      setRecords((list) => [{
        sno: newSno(list), ...values, status, created: { on: at, by: CURRENT_USER }, updated: { on: at, by: CURRENT_USER },
        history: [{ at, by: CURRENT_USER, title: 'Create Service & maintenance status', from: '-', to: status, kind: 'create' }],
      }, ...list])
    }
    message.success(kind === 'draft' ? 'Service & maintenance record has been sent for draft.' : 'Service & maintenance record has been sent for review.')
    go('list')
  }

  const setStatus = (sno: string, s: 'Reviewed' | 'Draft') => {
    const at = stamp()
    update(sno, { status: s, ...(s === 'Reviewed' ? { reviewed: { on: at, by: CURRENT_USER } } : {}) },
      [{ at, by: CURRENT_USER, title: 'Updated Service Status', from: records.find((r) => r.sno === sno)!.status, to: s, kind: 'update' }])
    message.success(s === 'Reviewed' ? 'Service & maintenance record has been marked as reviewed.' : 'Service & maintenance record has been reverted to draft.')
  }

  const remove = (sno: string) => {
    setRecords((list) => list.filter((r) => r.sno !== sno))
    message.success('Service & maintenance record has been deleted.')
  }

  const crumbs = { list: [], detail: ['Service & Maintenance Details'], create: ['Create Service & Maintenance'], edit: ['Edit Service & Maintenance'] }[page.kind]
  let body: React.ReactNode
  if ((page.kind === 'detail' || page.kind === 'edit') && !record) body = <p style={{ padding: 16 }}>Record not found.</p>
  else if (page.kind === 'detail') {
    body = (
      <SmDetailPage
        key={record!.sno} record={record!} initial={first?.smDetail} onEdit={() => go('edit', record!.sno)}
        onStatus={(s) => setStatus(record!.sno, s)}
        onDelete={() => { remove(record!.sno); go('list') }}
      />
    )
  } else if (page.kind === 'create' || page.kind === 'edit') {
    body = (
      <SmFormPage
        key={page.kind + (page.id ?? '')} record={page.kind === 'edit' ? record : undefined} initial={first?.smForm}
        onCancel={() => (page.kind === 'edit' ? go('detail', page.id) : go('list'))} onSubmit={save}
      />
    )
  } else {
    body = <SmListPage records={records} initial={first?.smList} onOpen={(sno) => go('detail', sno)} onCreate={() => go('create')} onEdit={(sno) => go('edit', sno)} onDelete={remove} onStatus={setStatus} />
  }

  return (
    <AppLayout
      activeKey="service-maintenance" breadcrumbItems={['Service & Maintenance', ...crumbs]} onNavigate={onNavigate}
      pageTitle={page.kind === 'list' ? 'Service & Maintenance' : undefined}
      back={page.kind === 'detail' && record ? { label: 'Return to Listing', onClick: () => go('list'), inHead: true } : undefined}
      topBarRight={page.kind !== 'list' && <ReturnToListing onClick={() => go('list')} />}
    >
      {holder}
      <App component={false}>{body}</App>
    </AppLayout>
  )
}

function IncidentsRoot({ onNavigate, initial }: { onNavigate: (page: AppPage) => void; initial?: ModuleInitial }) {
  const [incidents, setIncidents] = useState<Incident[]>(() => initial?.incidents ?? incSeed())
  const [page, setPage] = useUrlPage<{ kind: PageKind; id?: string }>({ kind: initial?.page ?? 'list', id: initial?.id })
  const [fresh, setFresh] = useState(true)
  const [message, holder] = antMessage.useMessage()
  const go = (kind: PageKind, id?: string) => { setFresh(false); setPage({ kind, id }) }
  const incident = incidents.find((i) => i.no === page.id)
  const first = fresh ? initial : undefined

  const update = (no: string, patch: Partial<Incident>, history: HistoryItem[]) =>
    setIncidents((list) => list.map((i) => (i.no === no ? { ...i, ...patch, updated: { on: stamp(), by: CURRENT_USER }, history: [...history, ...i.history] } : i)))

  const act = (no: string, a: IncAction, claims?: TaxiClaim[]) => {
    const inc = incidents.find((i) => i.no === no)!
    const at = stamp()
    const to = { resolve: 'Closed', reopen: 'Reopen', cancel: 'Cancelled' } as const
    if (a === 'claims') {
      update(no, { taxiClaims: claims ?? [] }, [{ at, by: CURRENT_USER, title: 'Manage Taxi Claims', from: `${inc.taxiClaims.length} claim(s)`, to: `${claims?.length ?? 0} claim(s)`, kind: 'update' }])
      message.success('Taxi claims have been updated')
      return
    }
    update(no, { status: to[a], ...(a === 'resolve' ? { resolvedOn: at } : {}) }, [{ at, by: CURRENT_USER, title: 'Updated Incident Status', from: inc.status, to: to[a], kind: 'update' }])
    message.success({ resolve: 'Incident has been marked as resolved', reopen: 'Incident has been reopened', cancel: 'Incident has been cancelled' }[a])
  }

  const save = (v: IncFormValues) => {
    const at = stamp()
    const values: Partial<Incident> = {
      reportedDate: v.reportedDate!, reportedTime: v.reportedTime!, reportedBy: v.reportedBy, incidentDate: v.incidentDate!, liableParty: v.liableParty!,
      otherParties: v.otherParties, reason: v.reason, remarks: v.remarks, categories: v.categories.map((c) => ({ category: c.category!, offence: c.offence! })),
      schedule: v.schedule, weather: v.weather, road: v.road, visibility: v.visibility,
      timeline: v.timeline.map((t) => ({ date: t.date!, time: t.time!, description: t.description, attachment: t.attachment })),
      response: v.response, attachments: v.attachments.filter((x) => x.file).map((x) => ({ label: x.label, file: x.file! })),
      penaltyAmount: Number(v.penaltyAmount) || undefined, performance: Number(v.perfValue) ? `${v.perfType} ${v.perfUnit === '$' ? `$${Number(v.perfValue).toFixed(2)}` : `${v.perfValue}%`}` : undefined,
      finalActions: v.finalActions, penaltyRemarks: v.penaltyRemarks,
    }
    if (incident && page.kind === 'edit') {
      const changes: HistoryItem[] = []
      if (values.reportedDate !== incident.reportedDate) changes.push({ at, by: CURRENT_USER, title: 'Edit Reported Date', from: fmtDate(incident.reportedDate), to: fmtDate(values.reportedDate), kind: 'edit' })
      if (values.reportedTime !== incident.reportedTime) changes.push({ at, by: CURRENT_USER, title: 'Edit Reported Time', from: fmtTime(incident.reportedTime), to: fmtTime(values.reportedTime), kind: 'edit' })
      if (values.incidentDate !== incident.incidentDate) changes.push({ at, by: CURRENT_USER, title: 'Edit Incident Date', from: fmtDate(incident.incidentDate), to: fmtDate(values.incidentDate), kind: 'edit' })
      if (values.remarks !== incident.remarks) changes.push({ at, by: CURRENT_USER, title: 'Edit Remarks', from: incident.remarks || '-', to: values.remarks || '-', kind: 'edit' })
      update(incident.no, values, changes)
      message.success('Incident updated successfully')
      go('detail', incident.no)
      return
    }
    setIncidents((list) => [{
      ...(values as Incident), no: newIncidentNo(list), taxiClaims: [], status: 'Open',
      created: { on: at, by: CURRENT_USER }, updated: { on: at, by: CURRENT_USER },
      history: [{ at, by: CURRENT_USER, title: 'Create Incident Status', from: '-', to: 'Open', kind: 'create' }],
    }, ...list])
    message.success('Incident created successfully')
    go('list')
  }

  const crumbs = { list: [], detail: ['Incidents Details'], create: ['Create Incidents'], edit: ['Edit Incidents'] }[page.kind]
  let body: React.ReactNode
  if ((page.kind === 'detail' || page.kind === 'edit') && !incident) body = <p style={{ padding: 16 }}>Incident not found.</p>
  else if (page.kind === 'detail') {
    body = <IncDetailPage key={incident!.no + incident!.status} incident={incident!} initial={first?.incDetail} onEdit={() => go('edit', incident!.no)} onAct={(a, c) => act(incident!.no, a, c)} />
  } else if (page.kind === 'create' || page.kind === 'edit') {
    body = (
      <IncFormPage
        key={page.kind + (page.id ?? '')} incident={page.kind === 'edit' ? incident : undefined} initial={first?.incForm}
        onCancel={() => (page.kind === 'edit' ? go('detail', page.id) : go('list'))} onSubmit={save}
      />
    )
  } else {
    body = (
      <IncListPage
        incidents={incidents} initial={first?.incList} onFull={(no) => go('detail', no)} onCreate={() => go('create')}
        onEdit={(no) => go('edit', no)} onAct={act}
      />
    )
  }

  return (
    <AppLayout
      activeKey="incident" breadcrumbItems={['Incidents', ...crumbs]} onNavigate={onNavigate}
      pageTitle={page.kind === 'list' ? 'Incidents' : undefined}
      back={page.kind === 'detail' && incident ? { label: 'Return to Listing', onClick: () => go('list'), inHead: true } : undefined}
      topBarRight={page.kind !== 'list' && <ReturnToListing onClick={() => go('list')} />}
    >
      {holder}
      <App component={false}>{body}</App>
    </AppLayout>
  )
}
