import type { Meta, StoryObj } from '@storybook/react'
import { DetailsDrawer } from './parts/c-drawer'
import { CreateEmployeeDrawer } from './parts/c-drawer-create'

// Merged from Component Compare/05 Drawers and modals: 16 Details drawer (Employees), 17 Form drawer (Employees create).
// Render code moved unchanged. No "All variants" story: each variant is a full 1440x921 viewport.

const meta: Meta = {
  title: 'Components/Drawer',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Right-side drawer docked at full viewport height over the masked page. It either shows a record\'s details ' +
          '("See full details" link, header with status tag, Actions and Edit, read-only fields) or holds a create form ' +
          '(title, Cancel and Create in the header). The variants show how each module draws it.',
      },
    },
  },
}
export default meta
type Story = StoryObj

export const EmployeesDetails: Story = {
  name: 'Employees (details)',
  render: () => <DetailsDrawer />,
  parameters: { docs: { description: { story: 'Shown at 100%; the reference was captured at about 94%. The story shows the drawer at full height in a 1440x921 viewport (the body scrolls to Additional Information), while the screenshot is a crop.\n\n![reference](/compare/16-details-drawer-employees%402x.png)' } } },
}

export const EmployeesCreateForm: Story = {
  name: 'Employees (create form)',
  render: () => <CreateEmployeeDrawer />,
  parameters: { docs: { description: { story: 'Shown at 100%; the reference was captured at about 95%. The story shows the whole drawer at full height in a 1440x921 viewport, as in the Figma full shot 243:4, while the screenshot is a crop.\n\n![reference](/compare/17-form-drawer-employees-create%402x.png)' } } },
}
