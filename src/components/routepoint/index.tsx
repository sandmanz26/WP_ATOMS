// Route Point Manager (Operations, MOVE-131). Owns its pages: listing + drawer,
// details, create, edit and change history. Built from production screenshots
// RPM-01..09 (docs/screens); see knowledge/modules/ROUTE_POINT_MANAGER_CODE.md.

import { useRef, useState, type CSSProperties } from 'react'
import { useUrlPage } from '@/url'
import { App, Button } from 'antd'
import { CheckCircleFilled, CloseCircleFilled, EditOutlined, HistoryOutlined, RollbackOutlined } from '@ant-design/icons'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import ListingPage, { type ListFilters, type ListMemory } from './ListingPage'
import PointDrawer from './PointDrawer'
import PointFormPage, { type FormStoryState } from './PointFormPage'
import DetailPage from './DetailPage'
import HistoryPage from './HistoryPage'
import { findPoint } from './routePointData'
import './routepoint.css'

export type RouteView =
  | { page: 'list'; only?: string[]; drawer?: string }
  | { page: 'create' }
  | { page: 'edit'; id: string; from: 'list' | 'detail' }
  | { page: 'detail'; id: string }
  | { page: 'history'; id: string }

/** Initial state for stories: open menus, filled forms, a static toast. */
export interface RouteStory {
  search?: string
  filters?: ListFilters
  actionsOpen?: boolean
  form?: FormStoryState
  toast?: { type: 'success' | 'error'; text: string }
  offlineMap?: boolean
}

const MODULE = 'Route Point Manager'

/** A still copy of an AntD message, for stories (RPM-03, RPM-07). */
export function StaticToast({ type, text, style }: { type: 'success' | 'error'; text: string; style?: CSSProperties }) {
  return (
    <div style={{ position: 'fixed', top: 16, left: 0, right: 0, display: 'flex', justifyContent: 'center', zIndex: 2100, pointerEvents: 'none', ...style }}>
      <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#fff', borderRadius: 8, padding: '9px 12px', fontSize: 14, lineHeight: '22px', boxShadow: '0 6px 16px 0 rgba(0,0,0,0.08), 0 3px 6px -4px rgba(0,0,0,0.12), 0 9px 28px 8px rgba(0,0,0,0.05)' }}>
        {type === 'success' ? <CheckCircleFilled style={{ color: '#52c41a', fontSize: 16 }} /> : <CloseCircleFilled style={{ color: '#ff4d4f', fontSize: 16 }} />}
        {text}
      </div>
    </div>
  )
}

export default function ModuleRoot({ module, onNavigate, initialView = { page: 'list' }, story }: {
  module: ModuleKey
  onNavigate: (page: AppPage) => void
  initialView?: RouteView
  story?: RouteStory
}) {
  const [view, setView] = useUrlPage<RouteView>(initialView, (v) => !('id' in v) || !!findPoint(v.id))
  const [version, setVersion] = useState(0)
  const listMemory = useRef<ListMemory>()
  const bump = () => setVersion((n) => n + 1)
  const go = (v: RouteView) => setView(v)
  const toList = () => go({ page: 'list' })
  const offlineMap = story?.offlineMap

  const back = <Button icon={<RollbackOutlined />} onClick={toList}>Return to Listing</Button>
  const layout = (crumbs: string[] | null, body: React.ReactNode) => (
    <AppLayout
      activeKey={module} onNavigate={onNavigate} breadcrumbLabel={MODULE}
      breadcrumbItems={crumbs ?? undefined} pageTitle={crumbs ? undefined : MODULE} topBarRight={crumbs ? back : undefined}
    >
      <App component={false}>{body}</App>
      {story?.toast && <StaticToast {...story.toast} />}
    </AppLayout>
  )

  if (view.page === 'create' || view.page === 'edit') {
    const point = view.page === 'edit' ? findPoint(view.id) : undefined
    return layout([MODULE, view.page === 'create' ? 'Create Route Point Manager' : 'Edit Route Point'], (
      <PointFormPage
        key={view.page === 'edit' ? view.id : 'create'} point={point} story={story?.form} offlineMap={offlineMap}
        onCancel={() => (view.page === 'edit' && view.from === 'detail' ? go({ page: 'detail', id: view.id }) : view.page === 'edit' ? go({ page: 'list', drawer: view.id }) : toList())}
        onCreated={(p) => { bump(); go({ page: 'list', only: [p.id] }) }}
        onSaved={(p) => { bump(); go({ page: 'detail', id: p.id }) }}
        onOpenPoint={(p) => go({ page: 'detail', id: p.id })}
      />
    ))
  }
  if (view.page === 'detail') {
    return layout([MODULE, 'Route Point Details'], (
      <DetailPage
        point={findPoint(view.id)} offlineMap={offlineMap}
        onEdit={() => go({ page: 'edit', id: view.id, from: 'detail' })}
        onHistory={() => go({ page: 'history', id: view.id })}
        onDeleted={() => { bump(); toList() }}
        onDrawer={() => go({ page: 'list', drawer: view.id })}
      />
    ))
  }
  if (view.page === 'history') {
    return layout([MODULE, 'Route Point Details', 'Change History'], <HistoryPage point={findPoint(view.id)} />)
  }

  const drawerPoint = findPoint(view.drawer) ?? null
  const setDrawer = (id?: string) => setView({ ...view, drawer: id })
  return layout(null, (
    <>
      <ListingPage
        version={version} only={view.only} memory={listMemory}
        initialSearch={story?.search} initialFilters={story?.filters}
        rowActs={(p) => ({
          name: p.description,
          items: [
            { key: 'edit', label: 'Edit', icon: <EditOutlined />, onClick: () => go({ page: 'edit', id: p.id, from: 'list' }) },
            { key: 'history', label: 'View Change History', icon: <HistoryOutlined />, onClick: () => go({ page: 'history', id: p.id }) },
          ],
        })}
        onRow={(p) => setDrawer(p.id)} onCreate={() => go({ page: 'create' })}
      />
      <PointDrawer
        point={drawerPoint} open={!!drawerPoint} onClose={() => setDrawer(undefined)} actionsOpen={story?.actionsOpen} offlineMap={offlineMap}
        onDetails={() => drawerPoint && go({ page: 'detail', id: drawerPoint.id })}
        onEdit={() => drawerPoint && go({ page: 'edit', id: drawerPoint.id, from: 'list' })}
        onHistory={() => drawerPoint && go({ page: 'history', id: drawerPoint.id })}
        onDeleted={() => { bump(); setDrawer(undefined) }}
      />
    </>
  ))
}
