// Create / edit employee drawer (EMP-02 blank, EMP-03 required errors + toast, EMP-04 eligibility dropdown).
// Header: close X + title on the left, Cancel / Create on the right. Two-column field grid
// (FIGMA_DESIGN_SYSTEM.md §3.4): Given Name | Family Name, Employment Eligibility (Select, 4 options) |
// Driver Profile Required (Yes / No radio), Mobile Number (+65 code + number) | Email.

import { Button, Drawer, Form, Input, Radio, Select, Space } from 'antd'
import { CloseOutlined } from '@ant-design/icons'
import { ELIGIBILITY_OPTIONS, fullName, type Eligibility, type Employee } from './employeesData'

export interface EmployeeFormValues {
  givenName?: string
  familyName?: string
  eligibility?: Eligibility
  driverProfileRequired?: 'Yes' | 'No'
  countryCode: string
  mobile?: string
  email?: string
}

export const MISSING_TOAST = 'Some required fields are missing or invalid. Please check the employee and try again.'
const required = (label: string) => `${label} is required to save employee`
// Not visible in the screenshots (assumption): format messages for the two optional fields.
const MOBILE_FORMAT = 'Mobile Number must be 8 digits'
const EMAIL_FORMAT = 'Email format is invalid'

export default function CreateEmployeeDrawer({ open, employee, onClose, onSave, toastError }: {
  open: boolean
  /** Set to edit this employee instead of creating one. */
  employee?: Employee
  onClose: () => void
  onSave: (v: EmployeeFormValues) => void
  toastError: (text: string) => void
}) {
  const [form] = Form.useForm<EmployeeFormValues>()

  const submit = async () => {
    try {
      const v = await form.validateFields()
      onSave({ ...form.getFieldsValue(true), ...v })
    } catch {
      toastError(MISSING_TOAST)
    }
  }

  return (
    <Drawer
      open={open} onClose={onClose} width={720} closable={false} destroyOnHidden
      className="emp-drawer"
      title={
        <span style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Button type="text" size="small" aria-label="Close" icon={<CloseOutlined />} onClick={onClose} className="emp-drawer-close" />
          <span>{employee ? `Edit ${fullName(employee)}` : 'Create Employee'}</span>
        </span>
      }
      extra={
        <Space size={8}>
          <Button onClick={onClose}>Cancel</Button>
          <Button type="primary" onClick={submit}>{employee ? 'Save' : 'Create'}</Button>
        </Space>
      }
    >
      <Form form={form} layout="vertical" requiredMark className="emp-form" initialValues={{ countryCode: '+65', ...(employee && { ...employee, driverProfileRequired: employee.driverProfileRequired ? 'Yes' : 'No' }) }}>
        <div className="emp-grid">
          <Form.Item name="givenName" label="Given Name" rules={[{ required: true, whitespace: true, message: required('Given Name') }]}>
            <Input placeholder="Enter given name" />
          </Form.Item>
          <Form.Item name="familyName" label="Family Name" rules={[{ required: true, whitespace: true, message: required('Family Name') }]}>
            <Input placeholder="Enter family name" />
          </Form.Item>
          <Form.Item name="eligibility" label="Employment Eligibility" rules={[{ required: true, message: required('Employment Eligibility') }]}>
            <Select
              placeholder="Select employment eligibility"
              options={ELIGIBILITY_OPTIONS.map((o) => ({ value: o, label: o }))}
            />
          </Form.Item>
          <Form.Item name="driverProfileRequired" label="Driver Profile Required" rules={[{ required: true, message: required('Driver Profile Required') }]}>
            <Radio.Group options={['Yes', 'No']} className="emp-radio" />
          </Form.Item>
          <Form.Item label="Mobile Number" required={false}>
            <Space.Compact block>
              <Form.Item name="countryCode" noStyle>
                <Select style={{ width: 75, flex: 'none' }} options={[{ value: '+65', label: '+65' }]} aria-label="Country code" />
              </Form.Item>
              <Form.Item name="mobile" noStyle rules={[{ pattern: /^\d{8}$/, message: MOBILE_FORMAT }]}>
                <Input placeholder="Enter mobile number" inputMode="numeric" maxLength={8} aria-label="Mobile Number" />
              </Form.Item>
            </Space.Compact>
          </Form.Item>
          <Form.Item name="email" label="Email" rules={[{ type: 'email', message: EMAIL_FORMAT }]}>
            <Input placeholder="Enter email" />
          </Form.Item>
        </div>
      </Form>
    </Drawer>
  )
}
