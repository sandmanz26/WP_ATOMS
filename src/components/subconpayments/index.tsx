// Subcontractor Payments (Accounts), rebuilt from production screenshots ACC-01 and SPY-01 … SPY-10
// (docs/screens). Page state: listing (+ voucher drawer and its action modals), details or Log Payment.
// See knowledge/modules/SUBCON_PAYMENTS_CODE.md.

import { useState } from 'react'
import { useUrlParam } from '@/url'
import { message } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import {
  MSG_NOT_APPROVED, MSG_NO_BILLING, NOW, SEED_VOUCHERS, START_MONTH, UNAPPROVED_SUBCONS, amountOwed, type Voucher,
} from './paymentsData'
import PaymentListPage, { downloadCsv } from './PaymentListPage'
import { ReturnButton } from '../subcontractors/ui'
import PaymentDrawer, { PaymentDetailPage, type DrawerAction } from './PaymentDrawer'
import { BillingCompanyModal, InvoiceModal } from './ActionModals'
import AdjustmentModal from './AdjustmentModal'
import LogPaymentPage from './LogPaymentPage'

/** Kept across menu switches in the running app, like the other rebuilt modules. */
let appVouchers: Voucher[] | null = null

export default function ModuleRoot({ module, onNavigate }: { module: ModuleKey; onNavigate: (page: AppPage) => void }) {
  const [msg, holder] = message.useMessage()
  const [vouchers, setVouchersState] = useState<Voucher[]>(() => (appVouchers ??= SEED_VOUCHERS))
  const setVouchers = (f: (l: Voucher[]) => Voucher[]) => setVouchersState((l) => (appVouchers = f(l)))
  const [month, setMonth] = useState<Dayjs>(dayjs(START_MONTH))
  const [page, setPage] = useUrlParam<'list' | 'details' | 'log'>('page', 'list')
  const [selected, setSelected] = useState<string[]>([])
  const [drawerId, setDrawerId] = useUrlParam('open')
  const [modal, setModal] = useState<'adjust' | 'billing' | 'invoice' | null>(null)

  const drawerVoucher = vouchers.find((v) => v.id === drawerId)
  const error = (content: string) => { msg.destroy(); msg.open({ type: 'error', content }) }

  /** The two production checks before a payment can be logged (SPY-04, SPY-05). */
  const blocked = (list: Voucher[]) => {
    if (list.some((v) => !v.billingCompany)) return MSG_NO_BILLING
    if (list.some((v) => UNAPPROVED_SUBCONS.includes(v.subcon))) return MSG_NOT_APPROVED
    return null
  }

  const openLog = (m: Dayjs, pre: string[]) => {
    setMonth(m); setSelected(pre); setDrawerId(null); setPage('log'); window.scrollTo?.(0, 0)
  }

  const onAction = (a: DrawerAction, v: Voucher) => {
    if (a === 'log') {
      const why = blocked([v])
      if (why) error(why)
      else openLog(dayjs(v.createdOn).startOf('month'), [v.id])
    } else if (a === 'download') downloadCsv(`${v.contractId}.csv`, [v])
    else setModal(a)
  }

  const stamp = { updatedOn: dayjs(NOW).format('YYYY-MM-DDTHH:mm:ss'), updatedBy: 'Daniel Roy' }

  const change = (f: (v: Voucher) => Partial<Voucher>, done: string) => {
    setVouchers((l) => l.map((v) => (v.id === drawerId ? { ...v, ...f(v), ...stamp } : v)))
    setModal(null)
    msg.success(done)
  }
  const closeModal = () => setModal(null)
  const modals = (
    <>
      <AdjustmentModal open={modal === 'adjust'} onCancel={closeModal} onSave={(adj) => change((v) => ({ adjustments: [...v.adjustments, adj] }), 'Adjustment added')} />
      <BillingCompanyModal open={modal === 'billing'} value={drawerVoucher?.billingCompany} onCancel={closeModal} onSave={(billingCompany) => change(() => ({ billingCompany }), 'Billing company updated')} />
      <InvoiceModal open={modal === 'invoice'} onCancel={closeModal} onSave={(invoice) => change(() => ({ invoice }), 'Invoice attached')} />
    </>
  )
  const onTrip = () => onNavigate({ type: 'trips' })

  if (page === 'log') {
    const rows = vouchers.filter((v) => dayjs(v.createdOn).isSame(month, 'month') && v.status !== 'Paid')
    const proceed = () => {
      const picked = vouchers.filter((v) => selected.includes(v.id))
      const why = blocked(picked)
      if (why) { error(why); return }
      setVouchers((l) => l.map((v) => (selected.includes(v.id) ? { ...v, amountPaid: v.amountPaid + amountOwed(v), status: 'Paid', ...stamp } : v)))
      msg.success(`Payment logged for ${picked.length} voucher${picked.length > 1 ? 's' : ''}`)
      setSelected([]); setPage('list')
    }
    return (
      <AppLayout activeKey={module} breadcrumbLabel="Subcontractor Payments" pageTitle="Log Payment" onNavigate={onNavigate}>
        {holder}
        <LogPaymentPage
          month={month} rows={rows} selected={selected} onSelect={setSelected}
          onCancel={() => { setSelected([]); setPage('list') }} onProceed={proceed}
        />
      </AppLayout>
    )
  }

  if (page === 'details' && drawerVoucher) {
    return (
      <AppLayout
        activeKey={module} breadcrumbItems={['Subcontractor Payments', 'Payment Details']} onNavigate={onNavigate}
        topBarRight={<ReturnButton onClick={() => { setDrawerId(null); setPage('list') }} />}
      >
        {holder}
        <PaymentDetailPage voucher={drawerVoucher} onAction={onAction} onTrip={onTrip} />
        {modals}
      </AppLayout>
    )
  }

  return (
    <AppLayout activeKey={module} breadcrumbLabel="Subcontractor Payments" pageTitle="Subcontractor Payments" onNavigate={onNavigate}>
      {holder}
      <PaymentListPage
        vouchers={vouchers} month={month} onMonth={setMonth}
        onOpen={(v) => setDrawerId(v.id)}
        onLogPayment={() => openLog(month, [])}
      />
      <PaymentDrawer
        voucher={drawerVoucher} onClose={() => setDrawerId(null)} onFull={() => { setPage('details'); window.scrollTo?.(0, 0) }}
        onAction={onAction} onTrip={onTrip}
      />
      {modals}
    </AppLayout>
  )
}
