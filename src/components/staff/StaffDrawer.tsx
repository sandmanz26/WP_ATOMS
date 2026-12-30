// Staff quick view (UAT_SPEC.md /staff: 500 wide, "Suspend Staff" and "Reset Password").
// The field list is an assumption: the row's own columns plus the username.

import { Button } from 'antd'
import dayjs from 'dayjs'
import { THEME } from '../detailmix/theme'
import { DetailDrawer, DetailGrid, DetailSection, TwoLine } from '../uat'
import { formatDate, fullName, type Staff } from './staffData'
import { StaffStatusTag } from './StaffListPage'

const dated = (iso?: string) => (iso ? <TwoLine main={formatDate(iso)} sub={dayjs(iso).fromNow()} /> : '-')

export default function StaffDrawer({ staff: s, open, onClose, onSuspend, onResetPassword }: {
  staff?: Staff
  open: boolean
  onClose: () => void
  onSuspend: (s: Staff) => void
  onResetPassword: (s: Staff) => void
}) {
  const { on } = THEME.use()
  return (
    <DetailDrawer
      facts={s && [{ label: 'Job Title', value: s.jobTitle }, { label: 'Contact Number', value: `+65 ${s.phone}` }]}
      actions={on && s ? { items: [{ key: 'suspend', label: s.status === 'Suspended' ? 'Unsuspend Staff' : 'Suspend Staff' }, { key: 'reset', label: 'Reset Password' }], onClick: ({ key }) => (key === 'reset' ? onResetPassword(s) : onSuspend(s)) } : undefined}
      titleSize={24} open={open} onClose={onClose} title={s && fullName(s)} status={s && <StaffStatusTag status={s.status} />}>
      {s && (
        <>
          {!on && <div style={{ display: 'flex', gap: 8, marginBottom: 24 }}>
            <Button onClick={() => onSuspend(s)}>{s.status === 'Suspended' ? 'Unsuspend Staff' : 'Suspend Staff'}</Button>
            <Button onClick={() => onResetPassword(s)}>Reset Password</Button>
          </div>}
          <DetailSection title="Basic Information">
            <DetailGrid items={[
              { label: 'Username', value: s.username },
              { label: 'Contact Number', value: `+65 ${s.phone}` },
              { label: 'Work Email Address', value: s.email, span: 2 },
              { label: 'Departments', value: s.departments.join(', ') || '-' },
              { label: 'Job Title', value: s.jobTitle || '-' },
              { label: 'Employment Date', value: s.employmentDate ? formatDate(s.employmentDate) : '-' },
              { label: 'Access Roles', value: s.roles.join(', ') || '-' },
            ]} />
          </DetailSection>
          <DetailSection title="Additional Information">
            <DetailGrid items={[
              { label: 'Last Login', value: dated(s.lastLogin) },
              { label: 'Last Update', value: dated(s.updatedOn) },
            ]} />
          </DetailSection>
        </>
      )}
    </DetailDrawer>
  )
}
