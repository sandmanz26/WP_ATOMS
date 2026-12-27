// "Create new staff" modal (STF-03, STF-04), also used to edit. Every field is required; "Create staff"
// stays disabled until the form is valid, "Save" shows what is missing. Access Roles is grouped by role group.

import { useEffect, useState } from 'react'
import { Button, DatePicker, Form, Input, Modal, Select } from 'antd'
import { DownOutlined, SearchOutlined } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import { DEPARTMENTS, ROLE_GROUPS, fullName, type Staff } from './staffData'
import './staff.css'

export interface CreateStaffValues {
  username: string
  givenName: string
  familyName: string
  email: string
  departments: string[]
  jobTitle: string
  country: string
  phone: string
  employmentDate: Dayjs
  roles: string[]
}

const SG_PHONE = /^[3689]\d{7}$/
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

export default function CreateStaffModal({ open, staff, others, onCancel, onSave }: {
  open: boolean
  /** Set to edit this person instead of creating one. */
  staff?: Staff
  others: Staff[]
  onCancel: () => void
  onSave: (v: CreateStaffValues) => void
}) {
  const [form] = Form.useForm<CreateStaffValues>()
  const [valid, setValid] = useState(false)
  const [rolesOpen, setRolesOpen] = useState(false)
  const [deptOpen, setDeptOpen] = useState(false)

  // Re-validate silently on every change; the latest run wins (async validators can resolve out of order).
  const values = Form.useWatch([], form)
  useEffect(() => {
    let alive = true
    form.validateFields({ validateOnly: true })
      .then(() => { if (alive) setValid(true) })
      .catch(() => { if (alive) setValid(false) })
    return () => { alive = false }
  }, [form, values])

  const req = (label: string) => ({ required: true, message: `Please enter ${label.toLowerCase()}` })

  return (
    <Modal
      className="stf-modal" title={staff ? `Edit ${fullName(staff)}` : 'Create new staff'} open={open} width={520} style={{ top: 138 }} destroyOnHidden maskClosable={false}
      onCancel={onCancel}
      footer={
        <Button type="primary" disabled={!staff && !valid} onClick={() => form.submit()}>{staff ? 'Save' : 'Create staff'}</Button>
      }
    >
      <Form
        form={form} layout="vertical" requiredMark style={{ marginTop: 16 }}
        initialValues={staff
          ? { ...staff, country: 'SG', employmentDate: staff.employmentDate ? dayjs(staff.employmentDate) : undefined }
          : { country: 'SG', departments: [], roles: [] }}
        onFinish={onSave}
      >
        <Form.Item
          name="username" label="Username"
          rules={[
            req('Username'),
            { validator: (_, v: string) => (v && others.some((s) => s.id !== staff?.id && s.username.toLowerCase() === v.trim().toLowerCase())
              ? Promise.reject(new Error('This username already exists')) : Promise.resolve()) },
          ]}
        >
          <Input placeholder="Username" maxLength={30} showCount />
        </Form.Item>
        <div className="stf-name-row">
          <Form.Item name="givenName" label="Given Name" rules={[req('Given Name')]}>
            <Input placeholder="Given Name" />
          </Form.Item>
          <Form.Item name="familyName" label="Family Name" rules={[req('Family Name')]}>
            <Input placeholder="Family Name" />
          </Form.Item>
        </div>
        <Form.Item
          name="email" label="Work Email Address"
          rules={[req('Work Email Address'), { pattern: EMAIL, message: 'The email format is incorrect.' }]}
        >
          <Input placeholder="Work Email Address" />
        </Form.Item>
        <Form.Item name="departments" label="Departments" rules={[{ required: true, type: 'array', min: 1, message: 'Please select a department' }]}>
          <Select
            mode="multiple" placeholder="Select Department" showSearch
            open={deptOpen} onOpenChange={setDeptOpen}
            suffixIcon={deptOpen ? <SearchOutlined /> : <DownOutlined />}
            options={DEPARTMENTS.map((d) => ({ value: d, label: d }))}
          />
        </Form.Item>
        <Form.Item name="jobTitle" label="Job Title" rules={[req('Job Title')]}>
          <Input placeholder="Job Title" />
        </Form.Item>
        <Form.Item label="Contact No." required>
          <div className="stf-phone">
            <Form.Item name="country" noStyle>
              <Select
                size="large" style={{ width: 104, flex: 'none' }} aria-label="Country"
                options={[{ value: 'SG', label: <span><span className="stf-flag-sg" />SG</span> }]}
              />
            </Form.Item>
            <Form.Item
              name="phone" noStyle
              rules={[{ required: true, message: 'Please enter contact no.' }, { pattern: SG_PHONE, message: 'Your phone number format is incorrect.' }]}
            >
              <Input size="large" prefix="+65" maxLength={8} aria-label="Contact No." />
            </Form.Item>
          </div>
        </Form.Item>
        <Form.Item name="employmentDate" label="Employment Start Date" rules={[{ required: true, message: 'Please select a date' }]}>
          <DatePicker placeholder="Select Date" format="DD MMM YYYY" style={{ width: 189 }} />
        </Form.Item>
        <Form.Item name="roles" label="Access Roles" rules={[{ required: true, type: 'array', min: 1, message: 'Please select a role' }]}>
          <Select
            mode="multiple" placeholder="Select Role(s)" showSearch aria-label="Access Roles"
            open={rolesOpen} onOpenChange={setRolesOpen}
            suffixIcon={rolesOpen ? <SearchOutlined /> : <DownOutlined />}
            listHeight={264} classNames={{ popup: { root: "stf-roles-dropdown" } }}
            options={ROLE_GROUPS.map((g) => ({ label: g.group, title: g.group, options: g.roles.map((r) => ({ value: r, label: r })) }))}
          />
        </Form.Item>
      </Form>
    </Modal>
  )
}
