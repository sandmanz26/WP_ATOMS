// A payment voucher (SPY-02 … SPY-05): the drawer, and "See full details" as a page with the same
// sections: Basic Information, Trip Details table, Additional Information.

import { Button, Dropdown, type MenuProps } from 'antd'
import { DownOutlined, LinkOutlined } from '@ant-design/icons'
import { DetailBody, FormHead, useLast, type Facts } from '../fleet/formPage'
import { DrawerTable } from '../detailmix/Quick'
import { DetailDrawer, DetailGrid, DetailSection, TwoLine } from '../uat'
import { adjTotal, ago, amountOwed, fmtStamp, fmtTrip, money, type Voucher } from './paymentsData'
import { PaymentStatusTag } from './ui'

export type DrawerAction = 'log' | 'billing' | 'adjust' | 'download' | 'invoice'

const ACTIONS: { key: DrawerAction; label: string }[] = [
  { key: 'log', label: 'Log Payment' },
  { key: 'billing', label: 'Edit Billing Company' },
  { key: 'adjust', label: 'Add Adjustment' },
  { key: 'download', label: 'Download' },
  { key: 'invoice', label: 'Attach Invoice' },
]

interface Props {
  voucher?: Voucher
  onAction: (a: DrawerAction, v: Voucher) => void
  onTrip: () => void
}

const title = (v: Voucher) => `[${v.contractId}] ${v.subcon}`
const menu = (v: Voucher, onAction: Props['onAction']): MenuProps => ({ items: ACTIONS, onClick: ({ key }) => onAction(key as DrawerAction, v) })

const sections = (v: Voucher, onTrip: () => void): Facts[] => [
  { key: 'basic', title: 'Basic Information', items: [
    { label: 'Billing Company', value: v.billingCompany },
    { label: 'Contract Type', value: v.contractType },
    { label: 'Customer Code', value: v.customerCode },
    { label: 'Contract Price', value: `${money(v.contractPrice)} / Trip` },
    { label: 'Amount Due', value: money(v.amountDue) },
    { label: 'Adjustments', value: money(adjTotal(v), true) },
    { label: 'Amount Paid', value: money(v.amountPaid, true) },
    { label: 'Amount Owed', value: money(amountOwed(v), true) },
    ...(v.invoice ? [{ label: 'Invoice', value: v.invoice }] : []),
  ] },
  { key: 'trips', title: 'Trip Details', content: (
    <DrawerTable<string>
      noun="trips" className="u-table" pagination={false} rowKey={(t) => t} dataSource={v.trips} tableLayout="fixed"
      columns={[
        { title: 'Trip', render: (_, t: string) => fmtTrip(t) },
        { title: 'Details', width: 224, render: () => <Button type="link" size="small" aria-label="Open trip" icon={<LinkOutlined />} onClick={onTrip} /> },
      ]}
    />
  ) },
  { key: 'additional', title: 'Additional Information', items: [
    { label: 'Last Updated On', value: <TwoLine main={fmtStamp(v.updatedOn)} sub={ago(v.updatedOn)} /> },
    { label: 'Last Updated By', value: v.updatedBy },
  ] },
]

export default function PaymentDrawer({ voucher, onClose, onFull, onAction, onTrip }: Props & { onClose: () => void; onFull: () => void }) {
  const v = useLast(voucher)
  return (
    <DetailDrawer
      open={!!voucher} onClose={onClose} onFull={onFull}
      title={v && title(v)} status={v && <PaymentStatusTag status={v.status} />} actions={v && menu(v, onAction)}
      facts={v && [{ label: 'Amount Due', value: money(v.amountDue) }, { label: 'Amount Paid', value: money(v.amountPaid, true) }, { label: 'Amount Owed', value: money(amountOwed(v), true) }]}
    >
      {v && sections(v, onTrip).map((s) => <DetailSection key={s.key} title={s.title}>{s.items ? <DetailGrid items={s.items} /> : s.content}</DetailSection>)}
    </DetailDrawer>
  )
}

export function PaymentDetailPage({ voucher: v, onAction, onTrip }: Props & { voucher: Voucher }) {
  return (
    <div className="fp">
      <FormHead
        title={title(v)}
        status={<PaymentStatusTag status={v.status} />}
        actions={<Dropdown trigger={['click']} menu={menu(v, onAction)}><Button>Actions <DownOutlined /></Button></Dropdown>}
      />
      <DetailBody sections={sections(v, onTrip)} />
    </div>
  )
}
