// Driver App Account details drawer (DAA-04 deactivated, DAA-05 active): driver name + status tag
// (+ Edit for active accounts), Basic Information, Additional Information.

import { DetailDrawer, DetailGrid, DetailSection, TwoLine } from '../uat'
import { agoLabel, fmtPhone, fmtStamp, type DriverAppAccount } from './driverAppAccountsData'
import { DaaStatusTag } from './DaaListPage'

const stamp = (on: string) => <TwoLine main={fmtStamp(on)} sub={agoLabel(on)} />

export default function DaaDetailDrawer({ account: a, open, onClose, onEdit }: {
  account?: DriverAppAccount
  open: boolean
  onClose: () => void
  onEdit: (a: DriverAppAccount) => void
}) {
  return (
    <DetailDrawer
      facts={a && [{ label: 'Account Type', value: a.accountType }, { label: 'Phone Number', value: fmtPhone(a.phone) }]} said={['Driver Status']}
      open={open} onClose={onClose} title={a?.driver} status={a && <DaaStatusTag status={a.status} />} onEdit={a?.status === 'Active' ? () => onEdit(a) : undefined}>
      {a && (
        <>
          <DetailSection title="Basic Information">
            <DetailGrid items={[
              { label: 'Account Type', value: a.accountType },
              { label: 'Fleet Owners', value: a.fleetOwners.join(', ') },
              { label: 'Phone Number', value: fmtPhone(a.phone) },
              { label: 'Driver Status', value: a.status },
              { label: 'Last Online On', value: a.lastOnline && stamp(a.lastOnline), span: 2 },
            ]} />
          </DetailSection>
          <DetailSection title="Additional Information">
            <DetailGrid items={[
              { label: 'Last Updated On', value: stamp(a.updated.on) },
              { label: 'Last Updated By', value: a.updated.by },
              { label: 'Created On', value: stamp(a.created.on) },
              { label: 'Created By', value: a.created.by },
              ...(a.deactivated ? [
                { label: 'Deactivated On', value: stamp(a.deactivated.on) },
                { label: 'Deactivated By', value: a.deactivated.by },
                { label: 'Deactivate Reason', value: a.deactivated.reason, span: 2 as const },
              ] : []),
            ]} />
          </DetailSection>
        </>
      )}
    </DetailDrawer>
  )
}
