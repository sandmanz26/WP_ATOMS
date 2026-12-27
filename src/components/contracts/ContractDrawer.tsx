import { Tooltip } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import { QuestionCircleOutlined } from '@ant-design/icons'
import type { AppPage } from '@/App'
import type { OtherCharge, Trip } from '@/types/contract'
import { DetailDrawer, DetailGrid, DetailSection, TwoLine } from '../uat'
import { ContractStatusTag, useContractActions } from './ContractParts'
import { DesignPanel } from '../detailmix/MixPanel'
import { CONTRACT_SAMPLES } from './samples'
import DrawerMix from './conmix/DrawerMix'
import { drawerAudit } from './conmix/audit'
import { HeadRows } from './conmix/HeadRows'
import { DRAWER } from './conmix/mix'
import { PRICE_HINT, ago, fmtStamp, money, period, type ContractRecord } from './contractStore'

const small = { pageSize: 5, size: 'small', showSizeChanger: false } as const

export default function ContractDrawer({ contract, open, onClose, onNavigate }: {
  contract: ContractRecord
  open: boolean
  onClose: () => void
  onNavigate: (page: AppPage) => void
}) {
  const c = CONTRACT_SAMPLES.useShown(contract)
  const { actions, editItems, modals } = useContractActions(c, onNavigate)
  // Opt-in styles; off shows the UAT drawer below.
  const { on, mix } = DRAWER.use()
  return (
    <>
      <DetailDrawer titleSize={22}
        open={open} onClose={onClose} onFull={() => onNavigate({ type: 'detail', contractId: c.id })}
        title={c.contractNo} status={<ContractStatusTag status={c.status} />} actions={actions} editItems={editItems}
        dock={<DesignPanel def={DRAWER} audit={drawerAudit(mix)} store="contracts.drawer.panel" always={mix.order === 'customer' ? ['who'] : []} samples={CONTRACT_SAMPLES} top={<HeadRows c={c} mix={mix} />} />}
        body={on ? (bar) => <DrawerMix c={c} mix={mix} bar={bar} actions={actions} editItems={editItems} /> : undefined}
      >
        <DetailSection title="Basic Information">
          <DetailGrid items={[{ label: 'Contract Title', value: c.contractTitle, span: 2 }]} />
          <div style={{ height: 24 }} />
          <DetailGrid items={[
            { label: 'Customer Code', value: c.customerCode },
            { label: 'Booking Type', value: c.bookingType },
            { label: <>Price <Tooltip title={PRICE_HINT}><QuestionCircleOutlined /></Tooltip></>, value: money(c.price) },
            { label: 'Contract Period', value: period(c) },
            { label: 'Contract Group', value: c.contractGroup || '-' },
            { label: 'Contract Remarks', value: c.contractRemark || '-' },
          ]} />
        </DetailSection>

        <DetailSection title="Trips">
          <Table<Trip>
            size="small" rowKey="id" dataSource={c.trips} pagination={small}
            columns={[
              { title: 'Trip Type', dataIndex: 'tripType', width: 100 },
              { title: 'Start Time', dataIndex: 'startTime', width: 110 },
              { title: 'Capacity', dataIndex: 'capacity', width: 90 },
              { title: 'Trip Description', dataIndex: 'tripDescription', render: (v?: string) => v || '-' },
            ]}
          />
        </DetailSection>

        <DetailSection title="Other Charges">
          <Table<OtherCharge>
            size="small" rowKey="id" dataSource={c.otherCharges} pagination={small}
            columns={[{ title: 'Item Description', dataIndex: 'description' }, { title: 'Quantity', dataIndex: 'quantity', width: 100 }]}
          />
        </DetailSection>

        <DetailSection title="Additional Information">
          <DetailGrid items={[
            { label: 'Last Updated On', value: <TwoLine main={fmtStamp(c.lastUpdatedOn)} sub={ago(c.lastUpdatedOn)} /> },
            { label: 'Last Updated By', value: c.lastUpdatedBy },
            { label: 'Created On', value: <TwoLine main={fmtStamp(c.createdOn)} sub={ago(c.createdOn)} /> },
            { label: 'Created By', value: c.createdBy },
            ...(c.voided ? [
              { label: 'Voided On', value: <TwoLine main={fmtStamp(c.voided.on)} sub={ago(c.voided.on)} /> },
              { label: 'Voided By', value: c.voided.by },
              { label: 'Reason for Voiding', value: c.voided.reason, span: 2 as const },
            ] : []),
          ]} />
        </DetailSection>
      </DetailDrawer>
      {modals}
    </>
  )
}
