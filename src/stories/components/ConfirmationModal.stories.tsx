import type { Meta, StoryObj } from '@storybook/react'
import { SuspendModal } from './parts/c-suspend-modal'

// Moved from Component Compare/05 Drawers and modals: 18 Confirmation modal with input (Employees suspend). Render code unchanged.

const meta: Meta = {
  title: 'Components/Confirmation modal',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Confirmation modal for a consequential action: warning icon and title, explanation text, optional inputs the ' +
          'action needs, Cancel and Confirm. The variants show how each module draws it (only Employees suspend is captured so far).',
      },
    },
  },
}
export default meta
type Story = StoryObj

export const EmployeesSuspend: Story = {
  name: 'Employees suspend (with inputs)',
  render: () => <SuspendModal />,
  parameters: { docs: { description: { story: 'Shown at 100%; the reference was captured at about 95%. The story shows the whole modal, while the screenshot is a crop (its edge shows the dark mask).\n\n![reference](/compare/18-confirmation-modal-with-input-employees-suspend%402x.png)' } } },
}
