import type { Meta, StoryObj } from '@storybook/react'
import { ConfigProvider, DatePicker, Input, Radio, Select, Space } from 'antd'
import { VariantsSideBySide, Root, ref } from './parts/b-shared'
import { ErrField, Grid, SgFlag } from './parts/b-form'

/** Capture scale of the reference screenshots (only quoted in the Docs note). */
const FORM = 0.94

const meta: Meta = {
  title: 'Components/Field error',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A required form field in its error state: red border on the control and a red message under it, shown after a failed save. The variants show how each module draws it (Fleet create, Customer PIC, Employees drawer); the label/control/message spacing is the same in all three.',
      },
    },
  },
}
export default meta
type Story = StoryObj

const FleetText = () => (
  <Root>
    <Grid columns="repeat(2, 177px)">
      <ErrField label="Vehicle License Plate" help="Please enter a vehicle license plate number.">
        <Input />
      </ErrField>
      <ErrField label="Passenger Capacity" help="Please enter passenger capacity">
        <Input />
      </ErrField>
    </Grid>
  </Root>
)

const FleetDate = () => (
  <Root>
    <Grid columns="repeat(2, 364px)">
      <ErrField label="Purchase Date" help="Please select the vehicle's purchase date">
        <DatePicker picker="month" placeholder="Select month" style={{ width: '100%' }} />
      </ErrField>
      <ErrField label="Registration Date" help="Please enter the vehicle's registration date">
        <DatePicker placeholder="Select date" style={{ width: '100%' }} />
      </ErrField>
    </Grid>
  </Root>
)

const CustomerPic = () => (
  <Root>
    <Grid columns="233px 238px">
      <ErrField label="Full Name" help="Full Name is required"><Input /></ErrField>
      <ErrField label="Contact Number" help="Contact Number is required">
        <Space.Compact block>
          <ConfigProvider theme={{ token: { colorBgContainer: '#fafafa' } }}>
            <Select
              status="error"
              value="SG"
              style={{ width: 102, flexShrink: 0 }}
              options={[{ value: 'SG', label: <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginLeft: 1 }}><SgFlag />SG</span> }]}
            />
          </ConfigProvider>
          <Input status="error" value="+65" style={{ color: '#ff4d4f' }} readOnly />
        </Space.Compact>
      </ErrField>
    </Grid>
  </Root>
)

const EmployeesDrawer = () => {
  const suffix = ' is required to save employee'
  return (
    <Root>
      <Grid columns="repeat(2, 331px)" columnGap={17} rowGap={19}>
        <ErrField label="Given Name" help={`Given Name${suffix}`}><Input placeholder="Enter given name" /></ErrField>
        <ErrField label="Family Name" help={`Family Name${suffix}`}><Input placeholder="Enter family name" /></ErrField>
        <ErrField label="Employment Eligibility" help={`Employment Eligibility${suffix}`}>
          <Select placeholder="Select employment eligibility" options={[]} />
        </ErrField>
        <ErrField label="Driver Profile Required" help={`Driver Profile Required${suffix}`}>
          <Radio.Group options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]} />
        </ErrField>
      </Grid>
    </Root>
  )
}

export const FleetTextField: Story = {
  name: 'Fleet (text field)',
  parameters: ref('10-error-field-text-fleet-create@2x.png', FORM),
  render: () => <FleetText />,
}

export const FleetDateField: Story = {
  name: 'Fleet (date field)',
  parameters: ref('10-error-date-field-fleet-create@2x.png', FORM),
  render: () => <FleetDate />,
}

export const CustomerPicContact: Story = {
  name: 'Customer PIC (inline, phone field)',
  parameters: ref('10-error-inline-and-blocking-toast-customer-pic@2x.png', FORM),
  render: () => <CustomerPic />,
}

export const EmployeesDrawerRequired: Story = {
  name: 'Employees drawer (required, select and radio)',
  parameters: ref('10-error-required-duplicate-style-employees-drawer@2x.png', FORM),
  render: () => <EmployeesDrawer />,
}

export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <VariantsSideBySide
      items={[
        { caption: 'Fleet (text field)', node: <FleetText /> },
        { caption: 'Fleet (date field)', node: <FleetDate /> },
        { caption: 'Customer PIC (inline, phone field)', node: <CustomerPic /> },
        { caption: 'Employees drawer (required, select and radio)', node: <EmployeesDrawer /> },
      ]}
    />
  ),
}
