// Quotation module (Sales), rebuilt from the production screenshots QUO-01…38.
// Keeps its own page state (listing, details, create, edit) and data, and
// renders AppLayout itself, so App.tsx only hands over the module key.

import { useState } from 'react'
import { useUrlPage } from '@/url'
import { Button, message } from 'antd'
import { RollbackOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import QuotationListPage from './QuotationListPage'
import QuotationFormPage, { type FormInitial, type FormResult } from './QuotationFormPage'
import QuotationDetailPage, { type DetailInitial } from './QuotationDetailPage'
import {
  CURRENT_USER, createEntry, nextId, seedQuotations, tripEntry, updateEntry,
  type Quotation, type QuotationKind, type Seed,
  kindOf,
} from './quotationData'

export type QuoView =
  | { page: 'list' }
  | { page: 'details'; id: string }
  | { page: 'create'; kind: QuotationKind }
  | { page: 'edit'; id: string }

export interface QuoInitial {
  view?: QuoView
  seed?: Seed
  form?: FormInitial
  details?: DetailInitial
}

const stamp = () => dayjs().format('YYYY-MM-DDTHH:mm:ss')

export default function ModuleRoot({ module, onNavigate, initial }: {
  module: ModuleKey
  onNavigate: (page: AppPage) => void
  /** Story only: open a page in a given state. */
  initial?: QuoInitial
}) {
  const [quotations, setQuotations] = useState<Quotation[]>(() => seedQuotations(initial?.seed))
  const [view, setView] = useUrlPage<QuoView>(initial?.view ?? { page: 'list' }, (v) => !('id' in v) || quotations.some((q) => q.id === v.id))
  // Story states apply to the first page shown only.
  const [first, setFirst] = useState(true)
  const go = (v: QuoView) => { setFirst(false); setView(v) }
  const find = (id: string) => quotations.find((q) => q.id === id)

  const update = (id: string, fn: (q: Quotation) => Quotation) => setQuotations((list) => list.map((q) => (q.id === id ? fn(q) : q)))

  const create = (r: FormResult) => {
    const on = stamp()
    const q: Quotation = { ...r, id: nextId(quotations), status: 'Draft', createdBy: CURRENT_USER, createdOn: on, updatedBy: CURRENT_USER, updatedOn: on, history: [] }
    q.history = [createEntry(q), ...q.trips.map((t) => tripEntry(t, on, CURRENT_USER))]
    setQuotations((list) => [q, ...list])
    message.success('Quotation has been created.')
    go({ page: 'list' })
  }
  const save = (id: string, r: FormResult) => {
    const on = stamp()
    update(id, (before) => {
      const after: Quotation = { ...before, ...r, updatedBy: CURRENT_USER, updatedOn: on }
      const entry = updateEntry(before, after, on, CURRENT_USER)
      return { ...after, history: entry ? [...before.history, entry] : before.history }
    })
    message.success('Quotation changes have been saved.')
    go({ page: 'list' })
  }
  const confirm = (id: string) => {
    const on = stamp()
    update(id, (q) => ({
      ...q, status: 'Confirmed', confirmedOn: on, confirmedBy: CURRENT_USER, updatedOn: on, updatedBy: CURRENT_USER,
      history: [...q.history, { on, by: CURRENT_USER, title: 'Confirmed Quotation', kind: 'update', from: ['Status: Draft'], to: ['Status: Confirmed'] }],
    }))
    message.success('Quotation confirmed successfully')
  }
  const duplicate = (id: string) => {
    const src = find(id)
    if (!src) return
    const on = stamp()
    const copy: Quotation = {
      ...src, id: nextId(quotations), status: 'Draft', createdBy: CURRENT_USER, createdOn: on, updatedBy: CURRENT_USER, updatedOn: on,
      confirmedBy: undefined, confirmedOn: undefined, history: [],
      trips: src.trips.map((t, i) => ({ ...t, id: `${t.id}-c${i}-${Date.now()}` })),
    }
    copy.history = [createEntry(copy)]
    setQuotations((list) => [copy, ...list])
    message.success('Quotation duplicated successfully')
    go({ page: 'list' })
  }
  const remove = (id: string) => {
    setQuotations((list) => list.filter((q) => q.id !== id))
    message.success('Quotation deleted successfully')
    go({ page: 'list' })
  }
  const download = (id: string) => message.success(`${id}.pdf has been downloaded.`)

  const back = <Button icon={<RollbackOutlined />} onClick={() => go({ page: 'list' })}>Return to Listing</Button>
  const layout = (crumbs: string[], children: React.ReactNode, listing = false) => (
    <AppLayout activeKey="quotation" breadcrumbItems={crumbs} pageTitle={listing ? 'Quotation' : undefined} topBarRight={listing ? undefined : back} onNavigate={onNavigate}>
      {children}
    </AppLayout>
  )

  if (view.page === 'create' || view.page === 'edit') {
    const editing = view.page === 'edit' ? find(view.id) : undefined
    const kind = view.page === 'create' ? view.kind : kindOf(editing?.bookingType ?? null)
    return layout(['Quotation', view.page === 'create' ? 'Create Quotation' : 'Edit Quotation'], (
      <QuotationFormPage
        key={view.page === 'edit' ? view.id : view.kind}
        kind={kind}
        editing={editing}
        initial={first ? initial?.form : undefined}
        onCancel={() => go({ page: 'list' })}
        onSubmit={(r) => (editing ? save(editing.id, r) : create(r))}
      />
    ))
  }

  if (view.page === 'details') {
    const q = find(view.id)
    if (!q) return layout(['Quotation', 'Quotation Details'], <div style={{ padding: 16 }}>Requested data could not be found.</div>)
    return layout(['Quotation', 'Quotation Details'], (
      <QuotationDetailPage
        key={q.id}
        quotation={q}
        initial={first ? initial?.details : undefined}
        onEdit={() => go({ page: 'edit', id: q.id })}
        onConfirm={() => confirm(q.id)}
        onDuplicate={() => duplicate(q.id)}
        onDelete={() => remove(q.id)}
        onDownload={() => download(q.id)}
      />
    ))
  }

  return layout(['Quotation'], (
    <QuotationListPage
      quotations={quotations}
      onCreate={(kind) => go({ page: 'create', kind })}
      onDetails={(id) => go({ page: 'details', id })}
      onEdit={(id) => go({ page: 'edit', id })}
      onConfirm={confirm}
      onDuplicate={duplicate}
      onDelete={remove}
      onDownload={download}
    />
  ), true)
}
