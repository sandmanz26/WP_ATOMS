// Incident full details (INC-DTL-01..04): fixed title and tabs, scrolling cards.

import { HeadActs } from '../detailmix/acts'
import { useState, type ReactNode } from 'react'
import { Button } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import { LinkOutlined } from '@ant-design/icons'
import { ActionsMenu, BarCard, InfoGrid, PageTitle, PillTabs, StatusTag } from './ui'
import { subHeading, useSections } from './SmParts'
import { useIncActions, type IncAction, type IncActionState } from './IncActions'
import { UNRESOLVED, type Incident, type TaxiClaim } from './incData'
import { IncMixPage, PagePanel } from './incmix/IncMix'
import { INC_SAMPLES } from './samples'
import { drawerMix } from './incmix/mix'
import { ago, fmtDate, fmtStamp, fmtTime } from './smData'

export type IncSection = 'basic' | 'details' | 'penalties' | 'claims'
export interface IncDetailInitial { section?: IncSection; actionsOpen?: boolean; actions?: IncActionState }

const TABS = [
  { key: 'basic', label: 'Basic Information' },
  { key: 'details', label: 'Incident Details' },
  { key: 'penalties', label: 'Penalties' },
  { key: 'claims', label: 'Taxi Claims' },
]

const plain = (text: ReactNode) => <div style={{ fontSize: 14, lineHeight: '22px' }}>{text}</div>

export default function IncDetailPage({ incident, onEdit, onAct, initial }: {
  incident: Incident; onEdit: () => void; onAct: (action: IncAction, claims?: TaxiClaim[]) => void; initial?: IncDetailInitial
}) {
  const i = INC_SAMPLES.useShown(incident)
  const { active, scroller, jump, follow, release } = useSections(TABS.map((t) => t.key), initial?.section)
  const [actionsOpen, setActionsOpen] = useState(!!initial?.actionsOpen)
  const { items, modals } = useIncActions(i, onAct, initial?.actions)
  const total = i.taxiClaims.reduce((s, c) => s + c.amount, 0)
  const s = i.schedule
  const mixed = drawerMix.use().on
  const actions = (
    <>
      <ActionsMenu items={items} open={actionsOpen} onOpenChange={setActionsOpen} />
      <Button type="primary" disabled={!UNRESOLVED.includes(i.status)} onClick={onEdit}>Edit</Button>
    </>
  )

  if (mixed) return <><IncMixPage i={i} items={items} actions={<HeadActs menu={{ items }} edit={{ onClick: onEdit, disabled: !UNRESOLVED.includes(i.status) }} open={actionsOpen} onOpenChange={setActionsOpen} />} onEdit={onEdit} /><PagePanel i={i} />{modals}</>
  return (
    <div className="smx-page">
      <header>
        <PageTitle tag={<StatusTag status={i.status} />}>{i.no}</PageTitle>
        <div>{actions}</div>
      </header>
      <PillTabs items={TABS} active={active} onSelect={(k) => jump(k)} />

      <div className="smx-scroll" ref={scroller} onScroll={follow} onWheel={release}>
        <BarCard section="basic" title="Basic Information">
          <InfoGrid cols={3} rows={[
            [{ label: 'Reported Date', value: fmtDate(i.reportedDate) }, { label: 'Reported Time', value: fmtTime(i.reportedTime) }, { label: 'Reported By', value: i.reportedBy }],
            [{ label: 'Incident Date', value: fmtDate(i.incidentDate) }, { label: 'Liable Party', value: i.liableParty }, { label: 'Other Parties Involved', value: i.otherParties.join(', ') || '-' }],
            [{ label: 'Remarks', value: i.remarks || '-' }],
          ]} />
          {subHeading('Category and Offence Details')}
          <Table className="smx-inner" bordered size="small" pagination={false} rowKey={(c) => c.category + c.offence} dataSource={i.categories}
            columns={[{ title: 'Category', dataIndex: 'category' }, { title: 'Offence', dataIndex: 'offence' }]} />
          {subHeading('Related Schedule')}
          <Table
            className="smx-inner" bordered size="small" pagination={false} rowKey="id" scroll={{ x: 1190 }} dataSource={s ? [s] : []}
            columns={[
              { title: 'Incident History of Liable Party', width: 198, render: () => i.liableParty },
              { title: 'Start Time', width: 82, render: () => (s ? fmtTime(s.startTime) : '-') },
              { title: 'Customer Code', width: 136, dataIndex: 'customerCode' },
              { title: 'Route Type', width: 86, dataIndex: 'routeType' },
              { title: 'Route Code', width: 86, dataIndex: 'routeCode' },
              { title: 'Bus Label', width: 78, dataIndex: 'busLabel' },
              { title: 'Fleet Owner', width: 206, dataIndex: 'fleetOwner' },
              { title: 'Vehicle', width: 90, dataIndex: 'vehicle' },
              { title: 'Driver', width: 70, dataIndex: 'driver' },
              { title: 'Link', width: 50, render: () => <a aria-label="Open schedule"><LinkOutlined /></a> },
            ]}
          />
        </BarCard>

        <BarCard section="details" title="Incident Details">
          {subHeading('Environmental Conditions')}
          <InfoGrid cols={3} rows={[[
            { label: 'Weather', value: i.weather ?? '-' }, { label: 'Road Condition', value: i.road ?? '-' }, { label: 'Visibility', value: i.visibility ?? '-' },
          ]]} />
          {subHeading('Incident Timeline')}
          <Table
            className="smx-inner" bordered size="small" pagination={false} rowKey={(t) => t.date + t.time + t.description} dataSource={i.timeline}
            columns={[
              { title: 'Date', width: 299, render: (_, t) => fmtDate(t.date) },
              { title: 'Time', width: 215, render: (_, t) => fmtTime(t.time) },
              { title: 'Description', width: 291, dataIndex: 'description' },
              { title: 'Attachment', dataIndex: 'attachment' },
            ]}
          />
          {subHeading('Response and Follow Up')}
          {plain(i.response || 'No response provided')}
          {subHeading('Attachments')}
          {plain(i.attachments.length ? i.attachments.map((a) => `${a.label} (${a.file})`).join(', ') : 'No attachment provided')}
        </BarCard>

        <BarCard section="penalties" title="Penalties" extra={<a className="smx-link-u">View Incident History of Liable Party</a>}>
          <InfoGrid cols={3} rows={[
            [
              { label: 'Penalty Amount', value: i.penaltyAmount ? `$${i.penaltyAmount.toFixed(2)}` : '-' },
              { label: 'Performance Adjustment', value: i.performance ?? '-' },
              { label: 'Action(s) Taken', value: i.finalActions.join(', ') || '-' },
            ],
            [{ label: 'Penalty Remarks', value: i.penaltyRemarks || '-' }],
          ]} />
        </BarCard>

        <BarCard section="claims" title="Taxi Claims" right={<span style={{ fontWeight: 700 }}>Total Claims: ${total.toFixed(2)}</span>}>
          <Table<TaxiClaim>
            pagination={false} scroll={{ x: 1100 }} rowKey={(c) => c.receipt} dataSource={i.taxiClaims}
            columns={[
              { title: 'Claim Date', width: 120, render: (_, c) => fmtDate(c.claimDate) },
              { title: 'Receipt Date & Time', width: 120, render: (_, c) => `${fmtDate(c.receipt)} ${fmtTime(c.receipt.slice(11, 16))}` },
              { title: 'Amount', width: 120, render: (_, c) => `$${c.amount.toFixed(2)}` },
              { title: 'Attachment', width: 160, dataIndex: 'attachment' },
              { title: 'Remarks', width: 280, dataIndex: 'remarks' },
              { title: 'Payment Voucher No.', width: 180, dataIndex: 'voucher' },
              { title: 'Status', render: (_, c) => c.status },
            ]}
          />
        </BarCard>

        <BarCard title="Additional Information">
          <InfoGrid cols={4} rows={[[
            { label: 'Last Updated On', value: <>{fmtStamp(i.updated.on)}<div className="smx-ago">{ago(i.updated.on)}</div></> },
            { label: 'Last Updated By', value: i.updated.by },
            { label: 'Created On', value: <>{fmtStamp(i.created.on)}<div className="smx-ago">{ago(i.created.on)}</div></> },
            { label: 'Created By', value: i.created.by },
          ]]} />
        </BarCard>
        <div style={{ height: 56 }} />
      </div>
      {modals}
      <PagePanel i={i} />
    </div>
  )
}
