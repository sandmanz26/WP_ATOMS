// Passenger App Settings Details (PUA-02 … PUA-08): title + Actions/Edit, Basic Information,
// Linked Trips, Passenger App Accounts, Additional Information. Modals in PassengerAppModals.

import { useState } from 'react'
import { Button, Dropdown } from 'antd'
import { DownOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { ListTable, TwoLine } from '../uat'
import { Card, InfoGrid, PageTitle } from '../customer/pageParts'
import { ago, fmtDate, fmtStamp, type PassengerAccount, type PassengerAppSetting } from './passengerAppData'
import { ChangeHistoryDrawer, CreateAccountModal, LinkedTripsModal, StatusTag, type AccountValues } from './PassengerAppModals'

const accountColumns: ColumnsType<PassengerAccount> = [
  { title: 'Account Type', dataIndex: 'type', width: 165, sorter: (a, b) => a.type.localeCompare(b.type) },
  { title: 'Name', dataIndex: 'name', width: 135 },
  { title: 'Phone Number', dataIndex: 'phone', width: 165, render: (v?: string) => v || '-' },
  { title: 'Email', dataIndex: 'email', width: 275 },
  { title: 'Account Status', dataIndex: 'status', width: 190, sorter: (a, b) => a.status.localeCompare(b.status), render: (s: PassengerAccount['status']) => <StatusTag status={s} /> },
  { title: 'Last Online On', dataIndex: 'lastOnline', width: 170, render: (v: string) => <TwoLine main={fmtDate(v)} sub={ago(v)} /> },
]

const stamp = (iso: string) => <TwoLine main={fmtStamp(iso)} sub={ago(iso)} />

export default function PassengerAppDetailPage({ setting: s, onEdit, onCreateAccount }: {
  setting: PassengerAppSetting; onEdit: () => void; onCreateAccount: (v: AccountValues) => void
}) {
  const [dialog, setDialog] = useState<'trips' | 'account' | 'history'>()
  const close = () => setDialog(undefined)

  return (
    <>
      <PageTitle title={s.companyDisplayName} actions={(
        <>
          <Dropdown trigger={['click']} placement="bottomRight" menu={{ items: [{ key: 'history', label: 'View Change History', onClick: () => setDialog('history') }] }}>
            <Button>Actions <DownOutlined /></Button>
          </Dropdown>
          <Button type="primary" onClick={onEdit}>Edit</Button>
        </>
      )} />
      <div className="pg">
        <Card title="Basic Information">
          <InfoGrid items={[
            { label: 'Customer Code', value: s.customerCode }, { label: 'Registration Code', value: s.registrationCode }, { label: 'Subscription', value: s.subscription },
            { label: 'Start Date', value: fmtDate(s.startDate) }, { label: 'End Date', value: fmtDate(s.endDate) }, { label: 'No. of Accounts', value: s.accounts.length },
            { label: 'Trip Settings', value: s.tripSettings }, { label: 'Remarks', value: s.remarks },
          ]} />
        </Card>
        <Card title="Linked Trips">
          <p style={{ margin: '0 0 16px' }}>{s.linkedTrips} Trips linked to this setting</p>
          <Button type="primary" onClick={() => setDialog('trips')}>Show Linked Trips</Button>
        </Card>
        <section className="pg-card">
          <h3 className="pg-h">Passenger App Accounts<Button type="primary" onClick={() => setDialog('account')}>Create Passenger Account</Button></h3>
          <ListTable<PassengerAccount> noun="records" rowKey="id" columns={accountColumns} dataSource={s.accounts} />
        </section>
        <Card title="Additional Information">
          <InfoGrid cols={2} items={[
            { label: 'Last Updated On', value: stamp(s.updated.on) }, { label: 'Last Updated By', value: s.updated.by },
            { label: 'Created On', value: stamp(s.created.on) }, { label: 'Created By', value: s.created.by },
          ]} />
        </Card>
      </div>

      <LinkedTripsModal open={dialog === 'trips'} tripIds={s.tripIds} onClose={close} />
      <CreateAccountModal open={dialog === 'account'} tripIds={s.tripIds} onClose={close} onCreate={(v) => { close(); onCreateAccount(v) }} />
      <ChangeHistoryDrawer open={dialog === 'history'} title={`${s.companyDisplayName}'s Change History`} items={s.history} onClose={close} />
    </>
  )
}
