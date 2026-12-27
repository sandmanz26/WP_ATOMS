// Incident drawer from a listing row (INC-DRW-01, INC-ACT-01, INC-RES-01).

import { HeadActs } from '../detailmix/acts'
import { Button, Table } from 'antd'
import { DetailDrawer, DetailGrid, DetailSection } from '../uat'
import { ActionsMenu, StatusTag } from './ui'
import { UNRESOLVED, type Incident } from './incData'
import { ago, fmtDate, fmtStamp, fmtTime } from './smData'
import { drawerPenalties, turned } from './incmix/view'
import { DrawerPanel, IncMixDrawer } from './incmix/IncMix'
import { INC_SAMPLES } from './samples'
import { drawerMix } from './incmix/mix'
import type { MenuProps } from 'antd'

export const claimsText = (i: Incident) => (i.taxiClaims.length ? `$${i.taxiClaims.reduce((s, c) => s + c.amount, 0).toFixed(2)}` : '-')

export default function IncDrawer({ incident, open, onClose, onFull, onEdit, items, actionsOpen, onActionsOpen }: {
  incident: Incident | null; open: boolean; onClose: () => void; onFull: () => void; onEdit: () => void
  items: MenuProps['items']; actionsOpen?: boolean; onActionsOpen?: (o: boolean) => void
}) {
  const i = INC_SAMPLES.useShown(incident)
  const s = i?.schedule
  const t = i && turned(i)
  const stamp = (at?: string) => (at ? <>{fmtStamp(at)}<div className="smx-ago">{ago(at)}</div></> : '-')
  const { on } = drawerMix.use()
  const extra = i && (
    <>
      <ActionsMenu items={items} open={actionsOpen} onOpenChange={onActionsOpen} />
      <Button type="primary" disabled={!UNRESOLVED.includes(i.status)} onClick={onEdit}>Edit</Button>
    </>
  )
  return (
    <DetailDrawer
      titleGap={0}
      open={open} onClose={onClose} onFull={onFull} title={i?.no} status={i && <StatusTag status={i.status} />}
      extra={extra}
      dock={i ? <DrawerPanel i={i} /> : null}
      body={on && i ? (bar) => <IncMixDrawer i={i} items={items} actions={<HeadActs menu={{ items }} edit={{ onClick: onEdit, disabled: !UNRESOLVED.includes(i.status) }} open={actionsOpen} onOpenChange={onActionsOpen} />} onEdit={onEdit} bar={bar} onFull={onFull} /> : undefined}
    >
      {i && (
        <>
          <DetailSection title="Basic Information">
            <DetailGrid items={[
              { label: 'Reported Date', value: fmtDate(i.reportedDate) }, { label: 'Incident Date', value: fmtDate(i.incidentDate) },
              { label: 'Liable Party', value: i.liableParty }, { label: 'Other Parties Involved', value: i.otherParties.join(', ') || '-' },
              { label: 'Taxi Claims', value: claimsText(i) }, { label: 'Reason Provided To Customer', value: i.reason || '-' },
              { label: 'Remarks', value: i.remarks || '-', span: 2 },
            ]} />
          </DetailSection>
          <DetailSection title="Category and Offence Details">
            <Table
              className="smx-inner" bordered size="small" pagination={false} rowKey={(c) => c.category + c.offence} dataSource={i.categories}
              columns={[{ title: 'Incident Category', dataIndex: 'category' }, { title: 'Offence Type', dataIndex: 'offence' }]}
            />
          </DetailSection>
          <DetailSection title="Related Schedule">
            {s ? (
              <DetailGrid items={[
                { label: 'Start Time', value: fmtTime(s.startTime) }, { label: 'Customer', value: s.customer }, { label: 'Route', value: s.routeCode },
                { label: 'Fleet Owner', value: s.fleetOwner }, { label: 'Vehicle', value: s.vehicle }, { label: 'Driver', value: s.driver },
              ]} />
            ) : 'No Related Schedule'}
          </DetailSection>
          <DetailSection title="Penalties">
            <DetailGrid items={drawerPenalties(i).map(([label, v]) => ({ label, value: v || '-' }))} />
          </DetailSection>
          <DetailSection title="Additional Information">
            <DetailGrid items={[
              { label: 'Last Updated On', value: stamp(i.updated.on) }, { label: 'Last Updated By', value: i.updated.by },
              { label: 'Created On', value: stamp(i.created.on) }, { label: 'Created By', value: i.created.by },
              ...(t ? [{ label: t.labels[0], value: stamp(t.on) }, { label: t.labels[1], value: t.by }, { label: t.labels[2], value: t.reason || '-', span: 2 as const }] : []),
            ]} />
          </DetailSection>
        </>
      )}
    </DetailDrawer>
  )
}
