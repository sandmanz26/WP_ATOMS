// Page frame of the contract details and the three edit pages: UAT shell, title row, 16px sides.
import { Button } from 'antd'
import { RollbackOutlined } from '@ant-design/icons'
import type { AppPage } from '@/App'
import AppLayout from '../layout/AppLayout'
import { PageTitle } from '../customer/pageParts'
import './contracts.css'

export default function ContractPage({ crumb, title, status, actions, onBack, onNavigate, bare, children }: {
  /** The children bring their own title row and spacing (mix styles). */
  bare?: boolean
  crumb: string
  title: React.ReactNode
  status?: React.ReactNode
  actions: React.ReactNode
  onBack: () => void
  onNavigate: (page: AppPage) => void
  children: React.ReactNode
}) {
  return (
    <AppLayout
      activeKey="customer-contracts" breadcrumbItems={['Customer Contract', crumb]} onNavigate={onNavigate}
      back={bare ? { label: 'Return to Listing', onClick: onBack, inHead: true } : undefined}
      topBarRight={<Button icon={<RollbackOutlined />} onClick={onBack}>Return to Listing</Button>}
    >
      {bare ? children : <><PageTitle title={title} status={status} actions={actions} /><div className="pg pg-form">{children}</div></>}
    </AppLayout>
  )
}

export const TABS = [
  { key: 'basic', label: 'Basic Information' },
  { key: 'customer', label: 'Customer Details' },
  { key: 'trips', label: 'Trips' },
  { key: 'charges', label: 'Other Charges' },
  { key: 'payment', label: 'Payment Details' },
]
export const goTo = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

/** Day of the month ("15th of the month"), or the full date of a once-off invoice. */
export function invoiceDay(n?: string) {
  if (!n) return '-'
  if (!/^\d+$/.test(n)) return n
  const v = +n % 100
  return `${n}${v > 10 && v < 14 ? 'th' : ['th', 'st', 'nd', 'rd'][v % 10] ?? 'th'} of the month`
}
