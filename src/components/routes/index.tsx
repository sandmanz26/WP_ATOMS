// Routes module (Operations > Routes). Listing and drawer sizes from UAT (UAT_SPEC.md); details,
// create/edit and dialogs from production screenshots RT-* (Figma Screen Compare EVqdri0sSnM2610T4reZYM,
// page 23:2). See knowledge/modules/ROUTES_CODE.md.

import { useState } from 'react'
import { useUrlPage, useUrlParam } from '@/url'
import { Button, message } from 'antd'
import { DownloadOutlined, EditOutlined, ExpandAltOutlined, RollbackOutlined } from '@ant-design/icons'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import { CURRENT_USER, ROUTES_SEED, nowIso, overviewOf, type HistoryEntry, type Route, type RouteStatus } from './routesData'
import RoutesList, { NO_FILTERS, type Filters } from './RoutesList'
import RouteDrawer from './RouteDrawer'
import RouteDetail from './RouteDetail'
import RouteForm, { type FormValues, type SubmitKind } from './RouteForm'
import { ChangeHistoryDrawer, ConfirmModal, DownloadModal, LinkedTripsModal, RejectModal } from './ui'
import { canEdit, type RouteAction } from './RouteActions'

type Page = { kind: 'list' } | { kind: 'create' } | { kind: 'detail'; id: string } | { kind: 'edit'; id: string; from: 'list' | 'detail' }
type Dialog = null | { kind: 'approve' | 'delete' | 'revert' | 'reject' | 'trips' | 'download' | 'history'; id: string }

const UPPER: Record<RouteStatus, string> = { Draft: 'DRAFT', 'Ready for Proposal': 'READY_FOR_PROPOSAL', 'Pending Approval': 'PENDING_APPROVAL', Approved: 'APPROVED', Rejected: 'REJECTED' }

export default function ModuleRoot({ module, onNavigate }: { module: ModuleKey; onNavigate: (page: AppPage) => void }) {
  const [items, setItems] = useState<Route[]>(ROUTES_SEED)
  const [page, setPage] = useUrlPage<Page>({ kind: 'list' }, (p) => !('id' in p) || items.some((r) => r.id === p.id))
  const [drawerId, setDrawerId] = useUrlParam('open')
  const [dialog, setDialog] = useState<Dialog>(null)
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [msg, holder] = message.useMessage()
  const go = (p: Page) => { setPage(p); setDrawerId(null); window.scrollTo(0, 0) }
  const find = (id?: string | null) => items.find((r) => r.id === id)
  const dlgRoute = find(dialog?.id)

  const setStatus = (id: string, to: RouteStatus, action: string) => setItems((list) => list.map((r) => {
    if (r.id !== id) return r
    const h: HistoryEntry = { on: nowIso(), by: CURRENT_USER, action, field: 'Route Status', from: UPPER[r.status], to: UPPER[to] }
    const futureEdits = r.futureEdits.map((f) => ({
      ...f, status: to === 'Approved' && f.status === 'Pending Approval' ? 'Approved' as const : to === 'Pending Approval' && f.status === 'Draft' ? 'Pending Approval' as const : f.status,
    }))
    return { ...r, status: to, futureEdits, history: [h, ...r.history], updated: { on: nowIso(), by: CURRENT_USER } }
  }))

  const onAction = (id: string) => (a: RouteAction) => {
    const r = find(id)!
    if (a === 'send') { setStatus(id, 'Pending Approval', 'Send for approval'); msg.success(`${r.code} is now pending approval`) }
    else if (a === 'approve' || a === 'delete' || a === 'revert' || a === 'reject' || a === 'download' || a === 'history') setDialog({ kind: a, id })
  }

  const submit = (editing?: Route) => (kind: SubmitKind, v: FormValues, futureEdits: Route['futureEdits']) => {
    const at = { on: nowIso(), by: CURRENT_USER }
    const code = v.code.trim()
    const futures = futureEdits.map((f) => ({ ...f, status: kind === 'Pending Approval' && f.status === 'Draft' ? 'Pending Approval' as const : f.status }))
    const fields = { code, customer: v.customer!, busLabel: v.busLabel.trim(), routeType: v.routeType!, overview: overviewOf(v.points), points: v.points, status: kind as RouteStatus }
    if (editing) {
      const h: HistoryEntry[] = [
        ...(editing.status !== kind ? [{ ...at, action: kind === 'Pending Approval' ? 'Send for approval' : kind === 'Draft' ? 'Save as draft' : 'Save as proposal', field: 'Route Status', from: UPPER[editing.status], to: UPPER[kind] }] : []),
        ...(editing.busLabel !== fields.busLabel ? [{ ...at, action: 'Edit', field: 'Bus Label', from: editing.busLabel, to: fields.busLabel }] : []),
      ]
      setItems((list) => list.map((r) => (r.id === editing.id ? { ...r, ...fields, futureEdits: futures, history: [...h, ...r.history], updated: at } : r)))
    } else {
      const n = Math.max(...items.map((i) => Number(i.id.slice(3)))) + 1
      setItems((list) => [{
        id: `RT-${String(n).padStart(4, '0')}`, ...fields, effective: v.effective.startOf('day').toISOString(), trips: [], futureEdits: [],
        history: [
          ...(kind !== 'Draft' ? [{ ...at, action: kind === 'Pending Approval' ? 'Send for approval' : 'Save as proposal', field: 'Route Status', from: 'DRAFT', to: UPPER[kind] }] : []),
          { ...at, action: 'Create', field: 'Route Status', from: '-', to: 'Draft' },
        ],
        created: at, updated: at,
      }, ...list])
    }
    msg.success(kind === 'Pending Approval' ? `${code} is now pending approval` : kind === 'Draft' ? `${code} has been saved as draft` : `${code} has been saved as proposal`)
    go({ kind: 'list' })
  }

  let body: React.ReactNode
  let crumbs: string[] = []
  const detail = page.kind === 'detail' ? find(page.id) : undefined
  const editing = page.kind === 'edit' ? find(page.id) : undefined
  if (page.kind === 'create') {
    crumbs = ['Create Routes']
    body = <RouteForm onCancel={() => go({ kind: 'list' })} onSubmit={submit()} toastError={(t) => msg.error(t)} toastSuccess={(t) => msg.success(t)} />
  } else if (editing) {
    crumbs = ['Edit Routes']
    body = <RouteForm key={editing.id} route={editing} onCancel={() => go(page.kind === 'edit' && page.from === 'detail' ? { kind: 'detail', id: editing.id } : { kind: 'list' })} onSubmit={submit(editing)} toastError={(t) => msg.error(t)} toastSuccess={(t) => msg.success(t)} />
  } else if (detail) {
    crumbs = ['Routes Details']
    body = <RouteDetail key={detail.id} route={detail} onAction={onAction(detail.id)} onEdit={() => go({ kind: 'edit', id: detail.id, from: 'detail' })} onTrips={() => setDialog({ kind: 'trips', id: detail.id })} />
  } else {
    body = (
      <RoutesList
        items={items} filters={filters} setFilters={setFilters} onOpen={setDrawerId} onCreate={() => go({ kind: 'create' })}
        onTrips={(id) => setDialog({ kind: 'trips', id })} onDownload={(id) => setDialog({ kind: 'download', id })}
        rowActs={(r) => ({
          name: r.code,
          items: [
            canEdit(r.status) ? { key: 'edit', label: 'Edit', icon: <EditOutlined />, onClick: () => go({ kind: 'edit', id: r.id, from: 'list' }) } : { key: 'open', label: 'See details', icon: <ExpandAltOutlined />, onClick: () => go({ kind: 'detail', id: r.id }) },
            { key: 'download', label: 'Download', icon: <DownloadOutlined />, onClick: () => setDialog({ kind: 'download', id: r.id }) },
          ],
          more: [{ key: 'history', label: 'View Change History', onClick: () => setDialog({ kind: 'history', id: r.id }) }],
        })}
      />
    )
  }
  const drawerRoute = find(drawerId)

  return (
    <AppLayout
      activeKey={module} breadcrumbItems={['Routes', ...crumbs]} onNavigate={onNavigate}
      pageTitle={page.kind === 'list' ? 'Routes' : undefined}
      topBarRight={page.kind !== 'list' && <Button icon={<RollbackOutlined />} onClick={() => go({ kind: 'list' })}>Return to Listing</Button>}
    >
      {holder}
      {body}
      <RouteDrawer
        route={drawerRoute} open={!!drawerRoute} onClose={() => setDrawerId(null)}
        onFull={() => drawerRoute && go({ kind: 'detail', id: drawerRoute.id })}
        onEdit={() => drawerRoute && go({ kind: 'edit', id: drawerRoute.id, from: 'list' })}
        onAction={(a) => drawerRoute && onAction(drawerRoute.id)(a)}
        onTrips={() => drawerRoute && setDialog({ kind: 'trips', id: drawerRoute.id })}
      />
      <LinkedTripsModal trips={dlgRoute?.trips ?? []} open={dialog?.kind === 'trips'} onClose={() => setDialog(null)} onOpenTrip={() => onNavigate({ type: 'trips' })} />
      <DownloadModal route={dlgRoute} open={dialog?.kind === 'download'} onClose={() => setDialog(null)} onDone={(t) => msg.success(t)} />
      <ChangeHistoryDrawer route={dlgRoute} open={dialog?.kind === 'history'} onClose={() => setDialog(null)} />
      <ConfirmModal
        open={dialog?.kind === 'approve'} title={`Approve ${dlgRoute?.code}`} okText="Approve" onCancel={() => setDialog(null)}
        body={`Once approved, edits made will be applied on their respective effective dates. Please confirm if you would like to approve ${dlgRoute?.code}.`}
        onOk={() => { setStatus(dlgRoute!.id, 'Approved', 'Approve'); msg.success(`${dlgRoute!.code} approved successfully`); setDialog(null) }}
      />
      <ConfirmModal
        open={dialog?.kind === 'revert'} title={`Revert ${dlgRoute?.code} to draft`} okText="Revert to Draft" onCancel={() => setDialog(null)}
        body={`Please confirm if you would like to revert "${dlgRoute?.code}" to draft.`}
        onOk={() => { setStatus(dlgRoute!.id, 'Draft', 'Revert to draft'); msg.success(`${dlgRoute!.code} has been reverted to draft`); setDialog(null) }}
      />
      <ConfirmModal
        open={dialog?.kind === 'delete'} danger title={`Delete ${dlgRoute?.code}`} okText="Delete" onCancel={() => setDialog(null)}
        body={`This action cannot be undone. Please confirm if you would like to delete "${dlgRoute?.code}".`}
        onOk={() => { const r = dlgRoute!; setItems((l) => l.filter((x) => x.id !== r.id)); setDialog(null); msg.success(`${r.code} deleted successfully`); go({ kind: 'list' }) }}
      />
      <RejectModal
        code={dlgRoute?.code ?? ''} open={dialog?.kind === 'reject'} onCancel={() => setDialog(null)}
        onReject={() => { setStatus(dlgRoute!.id, 'Rejected', 'Reject'); msg.success(`${dlgRoute!.code} rejected successfully`); setDialog(null) }}
      />
    </AppLayout>
  )
}

