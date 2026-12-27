import type { Meta, StoryObj } from '@storybook/react'
import { Button } from 'antd'
import { DownOutlined, PlusOutlined } from '@ant-design/icons'
import { VariantsSideBySide, PAGE_BG, Root, ref } from './parts/b-shared'

/** Capture scale of the Employees reference screenshot (only quoted in the Docs note). */
const ACTIONS = 0.97

const meta: Meta = {
  title: 'Components/Page header buttons',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The button group at the right of a page or drawer header: secondary actions first, the primary action last. The variants show how each module draws it (Fleet create, Trips list, Employees drawer); text size and gap differ per module.',
      },
    },
  },
}
export default meta
type Story = StoryObj

const FleetCreate = () => (
  // Captured at 100%: 32px buttons with 13px text.
  <Root bg={PAGE_BG} fontSize={13}>
    <div style={{ display: 'flex', gap: 16 }}>
      <Button>Cancel</Button>
      <Button type="primary">Create</Button>
      <Button type="primary">Send for Approval</Button>
    </div>
  </Root>
)

const Trips = () => (
  // Captured at 100%: 32px buttons with 12px text.
  <Root bg={PAGE_BG} fontSize={12}>
    <div style={{ display: 'flex', gap: 8 }}>
      <Button>Add Blackout Days</Button>
      <Button type="primary" icon={<PlusOutlined />}>Create Trip</Button>
    </div>
  </Root>
)

const EmployeesDrawer = () => (
  // 12px button text in 32px buttons: at 14px the buttons would be ~105/58px wide, measured 93/53.
  <Root fontSize={12}>
    <div style={{ display: 'flex', gap: 8 }}>
      <Button>Actions <DownOutlined /></Button>
      <Button type="primary">Edit</Button>
    </div>
  </Root>
)

export const Fleet: Story = {
  name: 'Fleet (create)',
  parameters: ref('20-buttons-header-fleet-create@2x.png'),
  render: () => <FleetCreate />,
}

export const TripsList: Story = {
  name: 'Trips (secondary + primary)',
  parameters: ref('20-buttons-secondary-primary-trips@2x.png'),
  render: () => <Trips />,
}

export const Employees: Story = {
  name: 'Employees drawer (Actions dropdown + Edit)',
  parameters: ref('20-buttons-actions-dropdown-edit-employees-drawer@2x.png', ACTIONS),
  render: () => <EmployeesDrawer />,
}

export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <VariantsSideBySide
      items={[
        { caption: 'Fleet (create)', node: <FleetCreate /> },
        { caption: 'Trips (secondary + primary)', node: <Trips /> },
        { caption: 'Employees drawer (Actions dropdown + Edit)', node: <EmployeesDrawer /> },
      ]}
    />
  ),
}
