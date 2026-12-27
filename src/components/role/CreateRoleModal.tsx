// Create Role modal (ROL-03 empty, ROL-04 required errors).

import { Button, Form, Input, Modal, Select } from 'antd'
import { ROLE_GROUPS, type RoleGroup } from './roleData'

export interface CreateRoleValues { title: string; group: RoleGroup }

export default function CreateRoleModal({ open, onCancel, onCreate }: {
  open: boolean
  onCancel: () => void
  onCreate: (v: CreateRoleValues, setPermissions: boolean) => void
}) {
  const [form] = Form.useForm<CreateRoleValues>()
  const submit = (setPermissions: boolean) =>
    form.validateFields().then((v) => { onCreate({ title: v.title.trim(), group: v.group }, setPermissions); form.resetFields() }).catch(() => {})

  return (
    <Modal
      className="rol-modal" title="Create Role" open={open} width={520} destroyOnHidden forceRender
      onCancel={() => { form.resetFields(); onCancel() }}
      footer={[
        <Button key="create" onClick={() => submit(false)}>Create role</Button>,
        <Button key="set" type="primary" onClick={() => submit(true)}>Create &amp; set permissions</Button>,
      ]}
    >
      <Form form={form} name="createRole" layout="vertical" requiredMark>
        <Form.Item name="title" label="Role Title" rules={[{ required: true, whitespace: true, message: 'Role title is required' }]}>
          <Input placeholder="Role Title" showCount maxLength={50} />
        </Form.Item>
        <Form.Item name="group" label="Role Group" rules={[{ required: true, message: 'Role group is required' }]}>
          <Select placeholder="Select a role group" options={ROLE_GROUPS.map((g) => ({ value: g, label: g }))} />
        </Form.Item>
      </Form>
    </Modal>
  )
}
