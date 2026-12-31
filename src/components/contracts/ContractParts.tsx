// Pieces shared by the contract listing, drawer, details and edit pages.
import { cloneElement, isValidElement, useState } from 'react'
import { Drawer, Modal, Tag, Tooltip, message } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import type { MenuProps } from 'antd'
import type { AppPage } from '@/App'
import type { ContractStatus } from '@/types/contract'
import EditPaymentDetailsModal from './EditPaymentDetailsModal'
import VoidContractModal from './VoidContractModal'
import JoinGroupModal from './JoinGroupModal'
import { ME, NOW, money, updateContracts, type ContractRecord, type PriceEdit } from './contractStore'

const STATUS_COLOR: Record<ContractStatus, string | undefined> = {
  Active: 'success', Upcoming: 'processing', Ending: 'warning', Ended: undefined, Voided: 'error',
}
export function ContractStatusTag({ status }: { status: ContractStatus }) {
  return <Tag color={STATUS_COLOR[status]} style={{ margin: 0 }}>{status}</Tag>
}

const mockPriceHistory: PriceEdit[] = [
  { id: '1', effectiveDate: '14 Jan 2026', editType: 'Trips', editMade: '[$ 1,200.00] Cross-border customs route A', reason: 'Annual price review', addedBy: 'Aldan Kwok' },
  { id: '2', effectiveDate: '14 Jan 2026', editType: 'Trips', editMade: '[$ 950.00] Cross-border customs route B', reason: 'Annual price review', addedBy: 'Monica Leo' },
  { id: '3', effectiveDate: '14 Jan 2026', editType: 'Surcharge', editMade: '$ 200.00', why: 'Fuel surcharge', reason: 'Fuel cost increase', addedBy: 'Richard Jen' },
  { id: '4', effectiveDate: '17 Jan 2026', editType: 'Discount', editMade: '$ 500.00', why: 'Renewal discount', reason: 'Customer loyalty discount', addedBy: 'Richie Ken' },
  { id: '5', effectiveDate: '15 Jan 2026', editType: 'Other Charges', editMade: '[$ 160.00] Parking Fee', reason: 'Service fee update', addedBy: 'Nicholas Maung' },
  { id: '6', effectiveDate: '20 Feb 2026', editType: 'Trips', editMade: '[$ 1,050.00] Shuttle route central', reason: 'Q1 2026 price revision', addedBy: 'Jasmine Tan' },
  { id: '7', effectiveDate: '5 Mar 2026', editType: 'Surcharge', editMade: '$ 0.00', reason: 'Fuel cost stabilised', addedBy: 'Aldan Kwok' },
]

const mockChangeHistory = [
  { id: '1', changedOn: '15 Mar 2026, 2:03pm', changedBy: 'Jasmine Tan', field: 'Contract End Date', oldValue: '31 Dec 2026', newValue: '31 Jul 2027' },
  { id: '2', changedOn: '10 Feb 2026, 11:20am', changedBy: 'Heng Yi Ting', field: 'PIC Name', oldValue: 'John Smith', newValue: 'Jasmine Tan' },
  { id: '3', changedOn: '27 Jan 2026, 9:45am', changedBy: 'Aldan Kwok', field: 'Contract Remarks', oldValue: '-', newValue: 'Cross-border customs remark added' },
  { id: '4', changedOn: '5 Jan 2026, 3:10pm', changedBy: 'Heng Yi Ting', field: 'Contract Group', oldValue: '-', newValue: 'APL Group A' },
]

const byDate = (a: string, b: string) => new Date(a).getTime() - new Date(b).getTime()

/** `newest`: sorted by date from the start (UX audit); UAT keeps the order of the list. */
export function PriceHistoryTable({ contract, newest }: { contract: ContractRecord; newest?: boolean }) {
  return (
    <Table<PriceEdit>
      rowKey="id" size="small" dataSource={[...(contract.priceEdits ?? []), ...mockPriceHistory]}
      pagination={{ pageSize: 5, size: 'small', showSizeChanger: false, itemRender: (n, type, el) => (type === 'page' ? <a role="button" tabIndex={-1}>{n}</a> : isValidElement<{ 'aria-label'?: string }>(el) ? cloneElement(el, { 'aria-label': type === 'prev' ? 'Previous Page' : 'Next Page' }) : el) }}
      scroll={{ x: 880 }} showSorterTooltip={false}
      columns={[
        { title: 'Edit Effective Date', dataIndex: 'effectiveDate', width: 160, defaultSortOrder: newest ? 'descend' : undefined, sorter: (a, b) => byDate(a.effectiveDate, b.effectiveDate) },
        { title: 'Edit Type', dataIndex: 'editType', width: 130, sorter: (a, b) => a.editType.localeCompare(b.editType) },
        { title: 'Edit Made', dataIndex: 'editMade', width: 270, sorter: (a, b) => a.editMade.localeCompare(b.editMade) },
        { title: 'Reason for Price Change', dataIndex: 'reason', width: 190 },
        { title: 'Added By', dataIndex: 'addedBy', width: 130, sorter: (a, b) => a.addedBy.localeCompare(b.addedBy) },
      ]}
    />
  )
}

/** Discount and surcharge read as typed: "5%" stays a percentage. */
const adjust = (type: '$' | '%' | undefined, raw: number, amount: number) => (type === '%' ? `${raw}%` : money(amount))

export function PriceSummary({ term, price, discountType, discount, surchargeType, surcharge }: {
  term: boolean
  price: { subtotal: number; discount: number; surcharge: number; gst: number; total: number }
  discountType?: '$' | '%'; discount: number
  surchargeType?: '$' | '%'; surcharge: number
}) {
  return (
    <dl className="con-sum">
      <div><dt>Sub-total</dt><dd>{money(price.subtotal)}</dd></div>
      <div><dt>Discount</dt><dd>{adjust(discountType, discount, price.discount)}</dd></div>
      <div><dt>Surcharge</dt><dd>{adjust(surchargeType, surcharge, price.surcharge)}</dd></div>
      <div><dt>GST (9%)</dt><dd>{money(price.gst)}</dd></div>
      <div><dt>{term ? 'Actual Total for Full Month of Service' : 'Total Quotation Value'}</dt><dd>{money(price.total)}</dd></div>
    </dl>
  )
}

const off = (label: string, why: string | false) => ({ label: why ? <Tooltip title={why}><span>{label}</span></Tooltip> : label, disabled: !!why })

/** Actions and Edit menus with their rules, plus the modals they open. */
export function useContractActions(c: ContractRecord, onNavigate: (p: AppPage) => void, onPriceHistory?: () => void) {
  const [modal, setModal] = useState<'payment' | 'void' | 'join' | 'history' | 'price-history' | null>(null)
  const close = () => setModal(null)

  const closed = (c.status === 'Ended' || c.status === 'Voided') && 'Cannot edit an Ended or Voided contract'
  const hasGroup = !!c.contractGroup?.trim()

  // Per PRD: Edit is off for Ended/Voided; Group also needs a group.
  const editItems: MenuProps = {
    items: [
      { key: 'edit-basic', ...off('Basic Information', closed) },
      { key: 'edit-price', ...off('Price', closed) },
      { key: 'payment', ...off('Payment Details', closed) },
      { key: 'edit-group', ...off('Group', closed || (!hasGroup && 'Contract is not in a group')) },
    ],
    onClick: ({ key }) => (key === 'payment' ? setModal('payment') : onNavigate({ type: key as 'edit-basic' | 'edit-price' | 'edit-group', contractId: c.id })),
  }

  // Per PRD 1.1: Void only for Upcoming; Join is off when in a group or Voided.
  const actions: MenuProps = {
    items: [
      { key: 'join', ...off('Join Existing Group', hasGroup ? 'Already in a group' : c.status === 'Voided' && 'Voided contracts cannot join a group') },
      { key: 'download', label: 'Download' },
      { key: 'history', label: 'View Change History' },
      { key: 'price-history', label: 'View Price Change History' },
      { key: 'void', danger: true, ...off('Void', c.status !== 'Upcoming' && 'Only Upcoming contracts can be voided') },
    ],
    onClick: ({ key }) => {
      if (key === 'download') message.info('Download is not yet available')
      else if (key === 'price-history' && onPriceHistory) onPriceHistory()
      else setModal(key as 'join' | 'history' | 'price-history' | 'void')
    },
  }

  const modals = (
    <>
      {modal === 'payment' && <EditPaymentDetailsModal open onClose={close} contract={c} onSave={(p) => updateContracts([c.id], p)} />}
      <VoidContractModal
        open={modal === 'void'} onClose={close}
        onVoid={(reason) => { updateContracts([c.id], { status: 'Voided', voided: { on: NOW.format('D MMM YYYY HH:mm'), by: ME, reason } }); close() }}
      />
      <JoinGroupModal open={modal === 'join'} onClose={close} onJoin={(contractGroup) => updateContracts([c.id], { contractGroup })} />
      <Modal open={modal === 'price-history'} title="Price Change History" footer={null} onCancel={close} width={928}><PriceHistoryTable contract={c} /></Modal>
      <Drawer open={modal === 'history'} onClose={close} title="Change History" width={720}>
        <Table
          rowKey="id" size="small" dataSource={mockChangeHistory} pagination={{ pageSize: 10, size: 'small' }}
          columns={[
            { title: 'Changed On', dataIndex: 'changedOn', width: 160 },
            { title: 'Changed By', dataIndex: 'changedBy', width: 120 },
            { title: 'Field', dataIndex: 'field', width: 140 },
            { title: 'Old Value', dataIndex: 'oldValue' },
            { title: 'New Value', dataIndex: 'newValue' },
          ]}
        />
      </Drawer>
    </>
  )
  return { actions, editItems, modals }
}
