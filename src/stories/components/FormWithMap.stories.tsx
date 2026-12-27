import type { Meta, StoryObj } from '@storybook/react'
import { RoutePointCreate } from './parts/c-route-point-create'

// Moved from Component Compare/05 Drawers and modals: 19 Form special with map (Route Point create page). Render code unchanged.

const meta: Meta = {
  title: 'Components/Form with map',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Form section with a map beside it: address (Google Places autocomplete) and the other fields on the left, the ' +
          'location on a Google map on the right. The variants show how each module draws it (only Route Point create is captured so far).',
      },
    },
  },
}
export default meta
type Story = StoryObj

export const RoutePointCreatePage: Story = {
  name: 'Route Point (create page)',
  render: () => <RoutePointCreate />,
  parameters: { docs: { description: { story: 'Shown at 100%; the reference was captured at about 95%. The story shows the whole Basic Information section (form and map) with the page padding around it; the screenshot is a crop of the same area (the mouse cursor in it is left out).\n\n![reference](/compare/19-form-special-with-map-route-point-create-page%402x.png)' } } },
}
