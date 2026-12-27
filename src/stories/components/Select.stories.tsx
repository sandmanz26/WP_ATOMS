import type { Meta, StoryObj } from '@storybook/react'
import { Select } from 'antd'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { Field, Root, reference } from './parts/a-pickers'
import { VariantGrid } from './parts/a-all'

const meta: Meta = {
  title: 'Components/Select',
  parameters: {
    docs: {
      description: {
        component:
          'Select (dropdown): picks one or more values from a list in a form field; it can be searchable, accept typed input, or be disabled until another field is set. ' +
          'One component; the variants show how each module draws it (Fleet, Employees, Customer).',
      },
    },
  },
}
export default meta
type S = StoryObj

const fleet = () => (
  <Root w={360}>
    <Field label="Vehicle Type" required>
      <Select value="Bus" options={[{ value: 'Bus', label: 'Bus' }]} style={{ width: '100%' }} />
    </Field>
  </Root>
)

const employeesFilled = () => (
  <Root w={348}>
    <Field label="Gender" required>
      <Select value="Male" options={[{ value: 'Male', label: 'Male' }, { value: 'Female', label: 'Female' }]} style={{ width: '100%' }} />
    </Field>
  </Root>
)

const employeesMulti = () => (
  <Root w={348}>
    <Field label="Access Role" required>
      <Select mode="multiple" value={['ops']} options={[{ value: 'ops', label: 'Operations Executive' }]} style={{ width: '100%' }} />
    </Field>
  </Root>
)

const employeesSearchable = () => (
  <Root w={533}>
    <Field label="Leave Approver" required>
      <Select showSearch value="na" options={[{ value: 'na', label: 'Not applicable' }]} style={{ width: '100%' }} />
    </Field>
  </Root>
)

// The screenshot crops this field's label off; only the control is shown.
const customerSelectOrInput = () => (
  <Root w={357}>
    <Field>
      <Select showSearch placeholder="Select or input email" style={{ width: '100%' }} />
    </Field>
  </Root>
)

const customerDisabled = () => (
  <Root w={359}>
    <Field label={<>Account Payable<QuestionCircleOutlined style={{ marginInlineStart: 4, color: 'rgba(0,0,0,0.45)' }} /></>}>
      <Select disabled placeholder="Select billing company first" style={{ width: '100%' }} />
    </Field>
  </Root>
)

/** Fleet › Create — Vehicle Type, single value. */
export const Fleet: S = { name: 'Fleet', parameters: reference('03-dropdown-single-fleet-create@2x.png'), render: fleet }

/** Employees › Edit — Gender, single value filled. */
export const EmployeesFilled: S = { name: 'Employees (filled)', parameters: reference('03-dropdown-single-filled-employees-edit@2x.png', 0.965), render: employeesFilled }

/** Employees — Access Role, multiple select with tags. */
export const EmployeesMultiSelectTags: S = { name: 'Employees (multi select tags)', parameters: reference('03-dropdown-multi-select-tag-employees-access-role@2x.png', 0.965), render: employeesMulti }

/** Employees — Leave Approver, searchable, "others" option ("Not applicable"). */
export const EmployeesSearchable: S = { name: 'Employees (searchable, others)', parameters: reference('03-dropdown-others-searchable-by-approver-employees@2x.png', 0.965), render: employeesSearchable }

/** Customer › Billing — select an email or type one. */
export const CustomerSelectOrInput: S = { name: 'Customer (select or input)', parameters: reference('03-dropdown-select-or-input-customer-billing@2x.png', 0.965), render: customerSelectOrInput }

/** Customer › Billing — Account Payable, disabled until a billing company is chosen; label hint. */
export const CustomerDisabledWithHint: S = { name: 'Customer (disabled with hint)', parameters: reference('03-dropdown-disabled-with-hint-customer-billing@2x.png', 0.965), render: customerDisabled }

export const AllVariants: S = {
  name: 'All variants',
  parameters: { docs: { description: { story: 'Every variant side by side, each at 100% and the same as its own story.' } } },
  render: () => (
    <VariantGrid
      items={[
        { caption: 'Fleet', node: fleet() },
        { caption: 'Employees (filled)', node: employeesFilled() },
        { caption: 'Employees (multi select tags)', node: employeesMulti() },
        { caption: 'Employees (searchable, others)', node: employeesSearchable() },
        { caption: 'Customer (select or input)', node: customerSelectOrInput() },
        { caption: 'Customer (disabled with hint)', node: customerDisabled() },
      ]}
    />
  ),
}
