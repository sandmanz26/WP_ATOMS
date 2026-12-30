// Sub-contractors (companies), Operations > Sub-contractors. Built from production screenshots
// docs/screens/SUB-01 … SUB-09 (Figma Screen Compare). Listing → drawer → details page, Create / Edit
// page; a record whose details fail to load shows the two error toasts of SUB-09.

import { useEffect, useState } from 'react'
import { useUrlPage, useUrlParam } from '@/url'
import { Button, Dropdown, message, type MenuProps } from 'antd'
import { DownOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import { DetailBody, FormHead, useLast, type Facts } from '../fleet/formPage'
import { Flag } from '../fleet/VehicleFields'
import { ReturnButton, StatusDialog, type StatusAction } from '../subcontractors/ui'
import { THEME } from '../detailmix/theme'
import { DetailDrawer, DetailGrid, DetailSection, TwoLine } from '../uat'
import SubconListing, { StatusTag } from './SubconListing'
import SubconForm from './SubconForm'
import { SUBCON_FORM } from './formMix'
import type { SubconFormValues } from './useSubconForm'
import { NOW, ago, fmtDate, picName, seedCompanies, type SubconCompany } from './subconCompaniesData'
import './subconcompanies.css'

type Page = { type: 'list' } | { type: 'create' } | { type: 'edit'; id: string } | { type: 'details'; id: string }

/** App-level copy so created records survive leaving and re-entering the module. */
let appRows: SubconCompany[] | null = null

const fromValues = (v: SubconFormValues): Omit<SubconCompany, 'id' | 'status' | 'approval' | 'lastUpdated'> => ({
  name: v.name.trim(), phone: v.business?.number?.trim() || undefined, uen: v.uen?.trim() || undefined, website: v.website?.trim() || undefined,
  incorporation: v.incorporation, operation: v.operation, postalCode: v.postalCode, street: v.street, unitNo: v.unitNo, buildingName: v.buildingName,
  picGiven: v.picGiven.trim(), picFamily: v.picFamily.trim(), picPhone: v.picContact.number!.trim(), picEmail: v.picEmail?.trim() || undefined,
  remarks: v.remarks?.trim() || undefined, gst: v.gst,
  billUnit: v.billUnit, billBuilding: v.billBuilding, billPostal: v.billPostal, billStreet: v.billStreet, sameAsOffice: v.sameAsOffice,
})

const country = (c: string) => <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}><Flag country={c as 'Singapore'} />{c}</span>
const when = (iso: string) => <TwoLine main={fmtDate(iso)} sub={ago(iso)} />

/** Same facts in the drawer and on the details page. */
const facts = (c: SubconCompany): (Facts & { items: NonNullable<Facts['items']> })[] => [
  { key: 'basic', title: 'Basic Information', items: [
    { label: 'Sub-contractor Status', value: <StatusTag s={c.status} /> },
    { label: 'Approval Status', value: <StatusTag s={c.approval} /> },
    { label: 'UEN No.', value: c.uen },
    { label: 'Website', value: c.website },
    { label: 'Business Contact No.', value: c.phone && `+65 ${c.phone}` },
    { label: 'Country of Incorporation', value: country(c.incorporation) },
    { label: 'Country of Operation', value: country(c.operation) },
    { label: 'Office Address', value: [c.unitNo, c.buildingName, c.street, c.postalCode].filter(Boolean).join(', ') || undefined },
  ] },
  { key: 'pic', title: 'Person-in-Charge', items: [
    { label: 'Name', value: picName(c) },
    { label: 'Contact No.', value: `+65 ${c.picPhone}` },
    { label: 'Email address', value: c.picEmail },
    { label: 'Remarks', value: c.remarks },
  ] },
  { key: 'billing', title: 'Billing Information', items: [
    { label: 'GST Registered?', value: c.gst },
    { label: 'Billing Address', value: [c.billUnit, c.billBuilding, c.billStreet, c.billPostal].filter(Boolean).join(', ') || undefined },
  ] },
  { key: 'additional', title: 'Additional Information', items: [
    ...(c.approval === 'Rejected' && c.rejected ? [
      { label: 'Rejected On', value: when(c.rejected.on) },
      { label: 'Rejected By', value: c.rejected.by },
      { label: 'Reason for Rejection', value: c.rejected.reason },
    ] : []),
    { label: 'Last Updated On', value: when(c.lastUpdated) },
  ] },
]

export default function ModuleRoot({ module, onNavigate }: { module: ModuleKey; onNavigate: (page: AppPage) => void }) {
  const [msg, msgHolder] = message.useMessage({ top: 24 })
  const [rows, setRows] = useState<SubconCompany[]>(() => (appRows ??= seedCompanies()))
  useEffect(() => { appRows = rows }, [rows])
  const [page, setPage] = useUrlPage<Page>({ type: 'list' }, (p) => !('id' in p) || rows.some((r) => r.id === p.id))

  const go = (p: Page) => { setPage(p); setDrawerId(null); window.scrollTo?.(0, 0) }
  const toList = () => go({ type: 'list' })
  const styled = SUBCON_FORM.use().on
  const themed = THEME.use().on
  const [drawerId, setDrawerId] = useUrlParam('open')
  const [dialog, setDialog] = useState<StatusAction | null>(null)
  const shown = useLast(rows.find((r) => r.id === (page.type === 'details' ? page.id : drawerId)))

  const actions = (c: SubconCompany): MenuProps | undefined => (c.status === 'Deactivated' ? undefined : {
    items: [c.status === 'Suspended' ? { key: 'unsuspend', label: 'Unsuspend' } : { key: 'suspend', label: 'Suspend' }, { key: 'deactivate', label: 'Deactivate' }],
    onClick: ({ key }) => setDialog(key as StatusAction),
  })
  const statusDialog = shown && (
    <StatusDialog
      action={dialog} name={shown.name} onCancel={() => setDialog(null)}
      onConfirm={() => {
        const status = dialog === 'suspend' ? 'Suspended' : dialog === 'deactivate' ? 'Deactivated' : 'Active'
        setRows((list) => list.map((r) => (r.id === shown.id ? { ...r, status, lastUpdated: dayjs(NOW).toISOString() } : r)))
        setDialog(null)
        msg.success(`${shown.name} is now ${status === 'Active' ? 'unsuspended' : status.toLowerCase()}.`)
      }}
    />
  )

  if (page.type === 'create' || page.type === 'edit') {
    const editing = page.type === 'edit' ? rows.find((r) => r.id === page.id) : undefined
    const stamp = dayjs(NOW).toISOString()
    return (
      <AppLayout
        activeKey={module}
        breadcrumbItems={['Sub-contractors', editing ? 'Edit Sub-contractors' : 'Create Sub-contractors']}
        {...(styled ? { back: { label: 'Return to Listing', onClick: toList, inHead: true } } : { topBarRight: <ReturnButton onClick={toList} /> })}
        onNavigate={onNavigate}
      >
        {msgHolder}
        <SubconForm
          key={page.type === 'edit' ? page.id : 'create'}
          company={editing}
          msg={msg}
          onCancel={toList}
          onSubmit={(v, send) => {
            if (editing) {
              setRows((list) => list.map((r) => (r.id === editing.id
                ? { ...r, ...fromValues(v), approval: send ? 'Pending Approval' : r.approval, lastUpdated: stamp } : r)))
              msg.success(send ? `${v.name.trim()} has been sent for approval` : `${v.name.trim()} has been updated`)
            } else {
              const c: SubconCompany = { ...fromValues(v), id: `sco-new-${Date.now()}`, status: 'Active', approval: send ? 'Pending Approval' : 'Pending Information', lastUpdated: stamp }
              setRows((list) => [c, ...list])
              msg.success(send ? 'Sub-contractor sent for approval' : 'Sub-contractor created successfully')
            }
            toList()
          }}
        />
      </AppLayout>
    )
  }

  if (page.type === 'details' && shown) {
    const menu = actions(shown)
    return (
      <AppLayout activeKey={module} breadcrumbItems={['Sub-contractors', 'Sub-contractors Details']} topBarRight={<ReturnButton onClick={toList} />} onNavigate={onNavigate}>
        {msgHolder}
        <div className="fp">
          <FormHead
            title={shown.name}
            actions={<>
              {menu && <Dropdown trigger={['click']} menu={menu}><Button>Actions <DownOutlined /></Button></Dropdown>}
              {menu && <Button type="primary" onClick={() => go({ type: 'edit', id: shown.id })}>Edit</Button>}
            </>}
          />
          <DetailBody sections={facts(shown)} />
        </div>
        {statusDialog}
      </AppLayout>
    )
  }

  return (
    <AppLayout activeKey={module} breadcrumbLabel="Sub-contractors" pageTitle="Sub-contractors" onNavigate={onNavigate}>
      {msgHolder}
      <SubconListing
        rows={rows}
        onCreate={() => go({ type: 'create' })}
        onOpen={(c) => {
          if (c.detailsMissing) {
            msg.error('Requested data could not be found.')
            msg.error('Failed to fetch Sub-contractor details')
            return
          }
          setDrawerId(c.id)
        }}
      />
      <DetailDrawer
        titleSize={22}
        open={!!drawerId}
        onClose={() => setDrawerId(null)}
        onFull={() => shown && go({ type: 'details', id: shown.id })}
        title={shown?.name}
        status={themed && shown && <><StatusTag s={shown.status} />{' '}<StatusTag s={shown.approval} /></>} said={['Sub-contractor Status', 'Approval Status']}
        facts={shown && [{ label: 'Person-in-Charge', value: picName(shown), of: ['Name'] }, { label: 'Contact No.', value: `+65 ${shown.picPhone}` }]}
        actions={shown && actions(shown)}
        onEdit={shown && shown.status !== 'Deactivated' ? () => go({ type: 'edit', id: shown.id }) : undefined}
      >
        {shown && facts(shown).map((s) => <DetailSection key={s.key} title={s.title}><DetailGrid items={s.items} /></DetailSection>)}
      </DetailDrawer>
      {statusDialog}
    </AppLayout>
  )
}
