// Create Driver App Account drawer (DAA-06, DAA-07 validation). Edit (from the detail drawer's
// Edit button, DAA-05) reuses it; production's edit form is not in the screenshots.

import { useEffect } from 'react'
import { Button, Drawer, Form, Input, Select, Tooltip } from 'antd'
import { InfoCircleOutlined } from '@ant-design/icons'
import { PageTitle } from '../customer/pageParts'
import { fmtPhone, generatePassword, OWN_DRIVERS, OWN_FLEET_OWNER, type DriverAppAccount } from './driverAppAccountsData'

export interface DaaFormValues { driver: string; password: string }

export default function DaaFormDrawer({ open, account, takenDrivers, onClose, onSubmit, toastError }: {
  open: boolean
  /** Set when editing. */
  account?: DriverAppAccount | null
  takenDrivers: string[]
  onClose: () => void
  onSubmit: (v: DaaFormValues) => void
  toastError: (text: string) => void
}) {
  const [form] = Form.useForm<DaaFormValues>()
  const edit = !!account
  const title = edit ? 'Edit Driver App Account' : 'Create Driver App Account'

  useEffect(() => {
    if (!open) return
    form.resetFields()
    form.setFieldsValue(account
      ? { driver: account.driver, password: '' }
      : { driver: undefined, password: generatePassword() })
  }, [open, account, form])

  const driver = Form.useWatch('driver', form)
  const phone = account ? fmtPhone(account.phone)
    : driver ? fmtPhone(OWN_DRIVERS.find((d) => d.name === driver)?.phone ?? '') : ''
  const drivers = OWN_DRIVERS.filter((d) => !takenDrivers.includes(d.name))

  const submit = async () => {
    try {
      onSubmit(await form.validateFields())
    } catch {
      toastError('Some required fields are missing. Please check the form and try again.')
    }
  }

  return (
    <Drawer
      open={open} onClose={onClose} width={720} forceRender title={title} className="daa-drawer"
    >
      <PageTitle title={title} actions={<><Button onClick={onClose}>Cancel</Button><Button type="primary" onClick={submit}>{edit ? 'Save' : 'Create'}</Button></>} />
      <Form form={form} layout="vertical" className="pg-form" requiredMark>
        <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', columnGap: 24 }}>
          <Form.Item label="Account Type">
            <Select disabled value={account?.accountType ?? 'Own'} options={[{ value: 'Own', label: 'Own' }, { value: 'Sub-contractor', label: 'Sub-contractor' }]} />
          </Form.Item>
          <Form.Item label="Fleet Owner">
            <Input disabled value={account ? account.fleetOwners.join(', ') : OWN_FLEET_OWNER} />
          </Form.Item>
          <Form.Item name="driver" label="Driver" rules={[{ required: true, message: 'Please select a driver' }]}>
            <Select
              placeholder="Select driver" disabled={edit} showSearch
              options={drivers.map((d) => ({ value: d.name, label: d.name }))}
            />
          </Form.Item>
          <Form.Item label="Phone Number">
            <Input disabled value={phone} />
          </Form.Item>
          <Form.Item
            name="password"
            label={<>Password<Tooltip title="Minimum 8 characters. A password is generated for you; share it with the driver."><InfoCircleOutlined style={{ marginInlineStart: 4 }} /></Tooltip></>}
            rules={edit ? [] : [{ required: true, message: 'Please enter a password' }]}
            required={!edit}
          >
            <Input.Password allowClear placeholder={edit ? 'Leave blank to keep the current password' : undefined} />
          </Form.Item>
        </div>
      </Form>
    </Drawer>
  )
}
