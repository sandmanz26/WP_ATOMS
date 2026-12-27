import type { Meta, StoryObj } from '@storybook/react'
import { Button, ConfigProvider, Dropdown } from 'antd'
import { DownOutlined } from '@ant-design/icons'
import { Root, refDoc } from './parts/c-listing'

// Moved from Component Compare/04 Listing: 21-actions-menu-dropdown-disabled-items-employees. Render code unchanged.

const meta: Meta = {
  title: 'Components/Actions menu',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Actions dropdown next to the Edit button on a record: lists the record actions, greys out the ones that do not ' +
          'apply in the current state, and keeps "View Change History" below a divider. The variants show how each module ' +
          'draws it (only Employees is captured so far).',
      },
    },
  },
}
export default meta
type Story = StoryObj

export const Employees: Story = {
  name: 'Employees (disabled items)',
  parameters: refDoc('21-actions-menu-dropdown-disabled-items-employees@2x.png', 94),
  render: () => (
    <Root bg="#fff">
      {/* Kept: menu sits 2 px closer to the button than AntD's default, items ~33 px tall, item text rgba(0,0,0,.75).
          The box is tall enough to hold the open menu below the buttons. */}
      <ConfigProvider theme={{ token: { colorText: 'rgba(0,0,0,0.75)' }, components: { Dropdown: { paddingBlock: 5.4 } } }}>
        <div style={{ display: 'flex', gap: 8, position: 'relative', height: 254, minWidth: 164, alignItems: 'flex-start' }}>
          <Dropdown
            open
            placement="bottomLeft"
            getPopupContainer={(n) => n.parentElement as HTMLElement}
            menu={{
              style: { width: 164, marginTop: -2 },
              items: [
                { key: 'contract', label: 'Create Contract' },
                { key: 'hire', label: 'Complete Hiring', disabled: true },
                { key: 'suspend', label: 'Suspend' },
                { key: 'unsuspend', label: 'Unsuspend', disabled: true },
                { key: 'delete', label: 'Delete', disabled: true },
                { type: 'divider' },
                { key: 'history', label: 'View Change History' },
              ],
            }}
          >
            <Button style={{ color: '#1677ff', borderColor: '#1677ff', width: 97 }}>
              Actions <DownOutlined />
            </Button>
          </Dropdown>
          <Button type="primary" style={{ width: 55 }}>Edit</Button>
        </div>
      </ConfigProvider>
    </Root>
  ),
}
