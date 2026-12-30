
// Customer details drawer (CUS-14 top, CUS-15 bottom): code + status tag + Edit, then
// Basic Information, Person In Charge table, Billing Information, Additional Information.


import { DrawerTable } from '../detailmix/Quick'
import { THEME } from '../detailmix/theme'
import { DetailDrawer, DetailGrid, DetailSection, TwoLine } from '../uat'
import { agoLabel, fmtStamp, joinAddress, type Customer, type Pic } from './customerData'
import { CustomerStatusTag } from './CustomerListPage'

const stamp = (on: string) => <TwoLine main={fmtStamp(on)} sub={agoLabel(on)} />

export default function CustomerDrawer({ customer: c, open, onClose, onEdit }: {
  customer?: Customer
  open: boolean
  onClose: () => void
  onEdit: (c: Customer) => void
}) {
  const { on } = THEME.use()
  return (
    <DetailDrawer titleGap={0} subtitle={on && c && c.companyName !== c.code && c.companyName} said={['Company Name']}
      facts={c && [{ label: 'Office Contact Number', value: c.officePhone && `+65 ${c.officePhone}${c.officeExt ? ` ext. ${c.officeExt}` : ''}` }, { label: 'UEN', value: c.uen }]}
      open={open} onClose={onClose} title={c?.code} status={c && <CustomerStatusTag status={c.status} />} onEdit={() => c && onEdit(c)}>
      {c && (
        <>
          <DetailSection title="Basic Information">
            <DetailGrid items={[
              { label: 'Company Name', value: c.companyName },
              { label: 'Country of Operation', value: <>{c.country === 'Singapore' && <span className="cus-flag-sg" />}{c.country}</> },
              { label: 'Office Contact Number', value: c.officePhone && `+65 ${c.officePhone}${c.officeExt ? ` ext. ${c.officeExt}` : ''}` },
              { label: 'Fax Number', value: c.fax },
              { label: 'UEN', value: c.uen },
              { label: 'GST Registration Number', value: c.gst === 'Registered' ? c.gstNumber : undefined },
              { label: 'Company Address', value: joinAddress(c.address) || '-' },
              { label: 'Company Logo', value: c.logo },
              { label: 'Remarks', value: c.remarks, span: 2 },
            ]} />
          </DetailSection>
          <DetailSection title="Person In Charge">
            <DrawerTable<Pic> noun="people"
              bordered size="small" pagination={false} rowKey={(p) => `${p.name}-${p.phone}`} dataSource={c.pics}
              columns={[
                { title: 'Role', width: 112, dataIndex: 'role' },
                { title: 'Name', width: 144, dataIndex: 'name' },
                { title: 'Email', width: 142, render: (_, p) => p.email || '-' },
                { title: 'Contact Number', render: (_, p) => `+65 ${p.phone}${p.ext ? ` ext. ${p.ext}` : ''}` },
              ]}
            />
          </DetailSection>
          <DetailSection title="Billing Information">
            <DetailGrid items={[
              { label: 'Attention', value: c.billing.attention },
              { label: 'Billing Address', value: joinAddress(c.billing.address) || '-' },
              { label: 'Email', value: c.billing.email },
              { label: 'Email Cc', value: c.billing.emailCc.join(', ') || '-' },
              { label: 'Billing Company', value: c.billing.billingCompany },
              { label: 'Account Payable', value: c.billing.accountPayable },
              { label: 'PayNow Account', value: c.billing.payNow || 'Not applicable', span: 2 },
            ]} />
          </DetailSection>
          <DetailSection title="Additional Information">
            <DetailGrid items={[
              { label: 'Last Updated On', value: stamp(c.updated.on) },
              { label: 'Last Updated By', value: c.updated.by },
              { label: 'Created On', value: stamp(c.created.on) },
              { label: 'Created By', value: c.created.by },
            ]} />
          </DetailSection>
        </>
      )}
    </DetailDrawer>
  )
}
