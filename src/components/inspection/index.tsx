// Inspection module (Operations > Inspection), rebuilt from production screenshots INS-01..15
// (Figma Screen Compare EVqdri0sSnM2610T4reZYM, pages 144:77 and 164:2). See knowledge/modules/INSPECTION_CODE.md.

import { useState } from 'react'
import { useUrlPage } from '@/url'
import { message } from 'antd'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import { CURRENT_USER, inspectionSeed, nowIso, type Checklist, type Inspection } from './inspectionData'
import InspectionList from './InspectionList'
import InspectionCreate, { type CreateValues } from './InspectionCreate'
import InspectionDetail from './InspectionDetail'
import { ChecklistDetail, ChecklistEdit } from './Checklist'
import { ReturnToListing } from './ui'

type Page =
  | { kind: 'list' }
  | { kind: 'create' }
  | { kind: 'detail'; id: string }
  | { kind: 'checklist'; id: string; sid: string }
  | { kind: 'edit'; id: string; sid: string }

export default function ModuleRoot({ module, onNavigate }: { module: ModuleKey; onNavigate: (page: AppPage) => void }) {
  const [items, setItems] = useState<Inspection[]>(inspectionSeed)
  const [page, setPage] = useUrlPage<Page>({ kind: 'list' }, (p) => {
    const it = 'id' in p ? items.find((i) => i.id === p.id) : undefined
    return !('id' in p) || (!!it && (!('sid' in p) || it.schedules.some((s) => s.id === p.sid)))
  })
  const [msg, holder] = message.useMessage()
  const go = (p: Page) => { setPage(p); window.scrollTo(0, 0) }

  const record = 'id' in page ? items.find((i) => i.id === page.id) : undefined
  const sched = record && 'sid' in page ? record.schedules.find((s) => s.id === page.sid) : undefined
  const stamp = () => ({ on: nowIso(), by: CURRENT_USER })
  const patch = (id: string, f: (r: Inspection) => Inspection) => setItems((list) => list.map((r) => (r.id === id ? { ...f(r), updated: stamp() } : r)))

  const create = (v: CreateValues) => {
    const at = stamp()
    const n = Math.max(...items.map((i) => Number(i.id.slice(4)))) + 1
    setItems((list) => [{
      id: `INS-${String(n).padStart(4, '0')}`, date: v.date, time: v.time, customer: v.customer, inspector: v.inspector, remarks: v.remarks,
      status: 'Scheduled', schedules: v.schedules.map((s) => ({ ...s, progress: 'Not Started', checklist: {} })), created: at, updated: at,
    }, ...list])
    msg.success('Inspection has been created successfully.')
    go({ kind: 'list' })
  }

  const saveChecklist = (c: Checklist) => {
    const { id, sid } = page as { id: string; sid: string }
    patch(id, (r) => {
      const schedules = r.schedules.map((s) => (s.id === sid ? { ...s, checklist: c, progress: 'Completed' as const } : s))
      const done = schedules.every((s) => s.progress === 'Completed')
      return { ...r, schedules, status: r.status === 'Reviewed' ? r.status : done ? 'Pending Review' : 'Ongoing' }
    })
    msg.success('Inspection checklist has been saved successfully.')
    go({ kind: 'checklist', id, sid })
  }

  let body: React.ReactNode
  let crumbs: string[] = []
  if (page.kind === 'create') {
    crumbs = ['Create Inspection']
    body = <InspectionCreate onCancel={() => go({ kind: 'list' })} onCreate={create} toastError={(t) => msg.error(t)} />
  } else if (page.kind === 'detail' && record) {
    crumbs = ['Inspection Details']
    body = (
      <InspectionDetail
        record={record}
        onView={(sid) => go({ kind: 'checklist', id: record.id, sid })}
        onEdit={(sid) => go({ kind: 'edit', id: record.id, sid })}
        onReview={() => { patch(record.id, (r) => ({ ...r, status: 'Reviewed' })); msg.success('Inspection has been marked as reviewed.') }}
      />
    )
  } else if (page.kind === 'checklist' && record && sched) {
    crumbs = ['Inspection Details']
    body = <ChecklistDetail record={record} s={sched} onEdit={() => go({ kind: 'edit', id: record.id, sid: sched.id })} />
  } else if (page.kind === 'edit' && record && sched) {
    crumbs = ['Edit Inspection']
    body = <ChecklistEdit key={sched.id} record={record} s={sched} onSave={saveChecklist} toastError={(t) => msg.error(t)} />
  } else {
    body = <InspectionList items={items} onOpen={(id) => go({ kind: 'detail', id })} onCreate={() => go({ kind: 'create' })} />
  }

  return (
    <AppLayout
      activeKey={module} breadcrumbItems={['Inspection', ...crumbs]} onNavigate={onNavigate}
      pageTitle={page.kind === 'list' ? 'Inspection' : undefined}
      topBarRight={page.kind !== 'list' && <ReturnToListing onClick={() => go({ kind: 'list' })} />}
    >
      {holder}
      {body}
    </AppLayout>
  )
}
