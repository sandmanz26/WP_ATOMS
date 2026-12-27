import type { Meta, StoryObj } from '@storybook/react'
import { VariantsSideBySide, PAGE_BG, Root, StaticErrorToast, ref } from './parts/b-shared'

/** Capture scale of the reference screenshots (only quoted in the Docs note). */
const TOAST = 0.98

const meta: Meta = {
  title: 'Components/Error toast',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'The error toast (AntD message.error) shown at the top of the page when a save is blocked by missing or invalid fields. The component is the same in every module; the variants show the message each module uses (Fleet create, Employees drawer, Customer PIC).',
      },
    },
  },
}
export default meta
type Story = StoryObj

const FLEET = 'Some required fields are missing. Please check the form and try again.'
const EMPLOYEES = 'Some required fields are missing or invalid. Please check the employee and try again.'
const CUSTOMER = 'Please fill in all required PIC fields'

const Toast = ({ text }: { text: string }) => (
  <Root bg={PAGE_BG}>
    <StaticErrorToast text={text} />
  </Root>
)

export const Fleet: Story = {
  name: 'Fleet (create)',
  parameters: ref('10-error-toast-fleet-create@2x.png', TOAST),
  render: () => <Toast text={FLEET} />,
}

export const EmployeesDrawer: Story = {
  name: 'Employees (drawer)',
  parameters: ref('10-error-toast-drawer-employees@2x.png', TOAST),
  render: () => <Toast text={EMPLOYEES} />,
}

export const CustomerPic: Story = {
  name: 'Customer PIC (blocking)',
  parameters: ref('10-error-toast-blocking-customer-pic@2x.png', TOAST),
  render: () => <Toast text={CUSTOMER} />,
}

export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <VariantsSideBySide
      column
      items={[
        { caption: 'Fleet (create)', node: <Toast text={FLEET} /> },
        { caption: 'Employees (drawer)', node: <Toast text={EMPLOYEES} /> },
        { caption: 'Customer PIC (blocking)', node: <Toast text={CUSTOMER} /> },
      ]}
    />
  ),
}
