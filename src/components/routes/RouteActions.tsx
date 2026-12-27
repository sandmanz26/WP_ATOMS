// Actions menu + Edit button per route status (RT-DRW-02/05/07/09/11, RT-DET-04/09).

import { Button, Dropdown, type MenuProps } from 'antd'
import { DownOutlined } from '@ant-design/icons'
import type { RouteStatus } from './routesData'

export type RouteAction = 'send' | 'revert' | 'approve' | 'reject' | 'delete' | 'download' | 'history'

/** Production: Pending Approval and Ready for Proposal have no Edit button. */
export const canEdit = (s: RouteStatus) => s === 'Draft' || s === 'Approved' || s === 'Rejected'

export function actionItems(s: RouteStatus): MenuProps['items'] {
  const top: MenuProps['items'] =
    s === 'Draft' ? [{ key: 'send', label: 'Send for Approval' }, { key: 'delete', label: 'Delete', danger: true }]
      : s === 'Ready for Proposal' ? [{ key: 'send', label: 'Send for Approval' }, { key: 'revert', label: 'Revert to Draft' }, { key: 'delete', label: 'Delete', danger: true }]
        : s === 'Pending Approval' ? [{ key: 'approve', label: 'Approve' }, { key: 'reject', label: 'Reject' }]
          : [{ key: 'delete', label: 'Delete', danger: true }]
  return [...top, { type: 'divider' }, { key: 'download', label: 'Download' }, { key: 'history', label: 'View Change History' }]
}

export default function RouteActions({ status, onAction, onEdit }: { status: RouteStatus; onAction: (a: RouteAction) => void; onEdit: () => void }) {
  return (
    <div className="rtx-head-actions">
      <Dropdown trigger={['click']} placement="bottomRight" menu={{ items: actionItems(status), onClick: ({ key }) => onAction(key as RouteAction) }}>
        <Button>Actions <DownOutlined /></Button>
      </Dropdown>
      {canEdit(status) && <Button type="primary" onClick={onEdit}>Edit</Button>}
    </div>
  )
}
