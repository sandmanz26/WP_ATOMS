// The details page's Actions menu. Conditions and modal copy come from
// MOVE-602 / 603 / 604 / 670; the tickets' [vehicle code] reads as the licence
// plate, since MOVE-797 dropped the vehicle code from the UI.

import { useState } from 'react'
import { Button, Dropdown, Form, Input, Modal, Typography, message } from 'antd'
import { DownOutlined } from '@ant-design/icons'
import type { AppPage } from '@/App'
import { applyVehicleAction, availableActions, canEdit, expiredFields, type Vehicle, type VehicleAction } from './fleetData'

const { Paragraph } = Typography

const LABEL: Record<VehicleAction, string> = {
  approve: 'Approve', reject: 'Reject', suspend: 'Suspend', unsuspend: 'Unsuspend', deactivate: 'Deactivate',
}
const DONE: Record<VehicleAction, string> = {
  approve: 'approved', reject: 'rejected', suspend: 'suspended', unsuspend: 'unsuspended', deactivate: 'deactivated',
}
const REASON_LABEL: Partial<Record<VehicleAction, string>> = {
  reject: 'Reason for Rejection', suspend: 'Reason for Suspension', deactivate: 'Reason for Deactivation',
}

function bodyLines(v: Vehicle, action: VehicleAction): string[] {
  const plate = v.licensePlate
  const owner = v.owners.map((o) => o.name).join(', ')
  const expired = expiredFields(v).join(' and ')
  switch (action) {
    case 'approve':
      return [
        `Once approved, you will be able to continue processing payments to ${owner}.`,
        ...(expired
          ? [`However, as ${plate} has an expired ${expired}, vehicle will remain as suspended after approving. You will not be able to assign trips to ${plate} until it has a valid ${expired}.`]
          : []),
        'To proceed, please select Approve.',
      ]
    case 'reject':
      return [`Payments for ${owner} will not be processed until ${plate} is approved.`, 'To proceed, please provide the reason for rejection below.']
    case 'suspend':
      return [
        `There are currently no active trips assigned to ${plate}.`,
        `Once suspended, you will no longer be able to assign trips to ${plate}, until the vehicle is unsuspended.`,
        'To proceed, please provide the reason for suspension below.',
      ]
    case 'unsuspend':
      return [`Once unsuspended, you will be able to assign trips to ${plate} again.`, 'To proceed, please select Unsuspend.']
    case 'deactivate':
      return [
        `There are currently no active trips assigned to ${plate}.`,
        `Once deactivated, you will no longer be able to assign trips to ${plate}. You will not be able to reactivate ${plate}.`,
        'To proceed, please provide the reason for deactivation below.',
      ]
  }
}

interface Props {
  vehicle: Vehicle
  onChanged: () => void
  onNavigate: (page: AppPage) => void
}

/** The actions this vehicle has, and the dialog behind them; the header of the mix has buttons of its own. */
export function useVehicleActions({ vehicle, onChanged, onNavigate }: Props) {
  const [action, setAction] = useState<VehicleAction | null>(null)
  const [form] = Form.useForm<{ reason: string }>()
  // Both open the form: sending needs the approve-flow fields, which only the form can check (MOVE-601).
  const formItems = canEdit(vehicle)
    ? [
        { key: 'edit', label: 'Edit' },
        ...(vehicle.approvalStatus !== 'Approved' ? [{ key: 'send', label: 'Send for Approval' }] : []),
      ]
    : []
  const items = [
    ...formItems,
    ...availableActions(vehicle).map((a) => ({ key: a, label: LABEL[a], danger: a === 'deactivate' || a === 'reject' })),
  ]
  const plate = vehicle.licensePlate

  const blocked = (action === 'suspend' || action === 'deactivate') && !!vehicle.activeTrips
  const reasonLabel = action && REASON_LABEL[action]
  const close = () => setAction(null)

  const confirm = async () => {
    if (!action) return
    let reason: string | undefined
    if (reasonLabel) {
      try {
        reason = (await form.validateFields()).reason.trim()
      } catch {
        message.error('Please fill in all required fields')
        return
      }
    }
    applyVehicleAction(vehicle.id, action, reason)
    message.success(`${plate} has been ${DONE[action]}`)
    close()
    onChanged()
  }

  const run = (key: VehicleAction | 'edit' | 'send') => {
    if (key === 'edit' || key === 'send') onNavigate({ type: 'fleet-edit', vehicleId: vehicle.id, send: key === 'send' })
    else setAction(key)
  }

  const modal = (
      <Modal
        open={!!action}
        title={action && (blocked ? `Unable to ${LABEL[action]} ${plate}` : `${LABEL[action]} ${plate}`)}
        onCancel={close}
        destroyOnHidden
        afterClose={() => form.resetFields()}
        footer={blocked
          ? <Button type="primary" onClick={close}>Close</Button>
          : [
              <Button key="cancel" onClick={close}>Cancel</Button>,
              <Button key="ok" type="primary" danger={action === 'deactivate' || action === 'reject'} onClick={confirm}>
                {action && LABEL[action]}
              </Button>,
            ]}
      >
        {blocked && action ? (
          <Paragraph>
            {plate} is currently assigned to {vehicle.activeTrips} active trips. To {action} vehicle, please reassign the trips first.
          </Paragraph>
        ) : (
          action && bodyLines(vehicle, action).map((line) => <Paragraph key={line}>{line}</Paragraph>)
        )}
        {!blocked && reasonLabel && (
          <Form form={form} layout="vertical">
            <Form.Item name="reason" label={reasonLabel} rules={[{ required: true, whitespace: true, message: `${reasonLabel} is required` }]}>
              <Input.TextArea rows={3} />
            </Form.Item>
          </Form>
        )}
      </Modal>
  )

  return { items, run: (key: string) => run(key as VehicleAction | 'edit' | 'send'), modal }
}

export const NO_ACTIONS = [{ key: 'none', label: 'No actions available', disabled: true }]

export default function VehicleActions(props: Props) {
  const { items, run, modal } = useVehicleActions(props)
  return (
    <>
      <Dropdown trigger={['click']} placement="bottomRight" menu={{ items: items.length ? items : NO_ACTIONS, onClick: ({ key }) => run(key) }}>
        <Button>Actions <DownOutlined style={{ fontSize: 10 }} /></Button>
      </Dropdown>
      {modal}
    </>
  )
}
