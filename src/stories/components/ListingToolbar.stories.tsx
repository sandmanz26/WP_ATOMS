import type { Meta, StoryObj } from '@storybook/react'
import { Button, DatePicker, Input, Typography } from 'antd'
import { DownloadOutlined, FilterOutlined, PlusOutlined } from '@ant-design/icons'
import { LABEL, Root, ToolbarRow, VariantGrid, refDoc } from './parts/c-listing'

const { RangePicker } = DatePicker
const { Text } = Typography

// Merged from Component Compare/04 Listing: 14-filter-search-download-toolbar-trips, 14-filter-search-toolbar-fleet,
// 15-search-bar-customers. Render code moved unchanged.

const meta: Meta = {
  title: 'Components/Listing toolbar',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Toolbar above a listing table: "Last Updated On" date range, search box, filter and download buttons, and the ' +
          'create button. The variants show how each module draws it: Trips has every control, Fleet has no download, ' +
          'Customers has the search box only.',
      },
    },
  },
}
export default meta
type Story = StoryObj

const trips = () => (
  <Root>
    <ToolbarRow s={0.94} fontSize={13.2} items={[
      [20, 0, () => <Text style={{ ...LABEL, fontSize: 14 }}>Last Updated On :</Text>],
      [136, 236, (w) => <RangePicker style={{ width: w }} />],
      [385, 182, (w) => <Input placeholder="Search Trips" style={{ width: w }} />],
      [579, 31, (w) => <Button icon={<FilterOutlined />} style={{ width: w }} />],
      [617, 31, (w) => <Button icon={<DownloadOutlined />} style={{ width: w }} />],
      [655, 136, (w) => <Button style={{ width: w }}>Add Blackout Days</Button>],
      [798, 110, (w) => <Button type="primary" icon={<PlusOutlined />} style={{ width: w }}>Create Trip</Button>],
    ]} />
  </Root>
)

const fleet = () => (
  <Root>
    <ToolbarRow s={0.95} fontSize={13.3} items={[
      [37, 0, () => <Text style={{ ...LABEL, fontSize: 14.5 }}>Last Updated On :</Text>],
      [158, 249, (w) => <RangePicker style={{ width: w }} />],
      [420, 191, (w) => <Input placeholder="Search Fleet" style={{ width: w }} />],
      [624, 31, (w) => <Button icon={<FilterOutlined />} style={{ width: w }} />],
      [664, 135, (w) => <Button type="primary" icon={<PlusOutlined />} style={{ width: w }}>Create Vehicle</Button>],
    ]} />
  </Root>
)

const customers = () => (
  <Root>
    <Input placeholder="Search Customers" style={{ width: 182, paddingTop: 2, paddingBottom: 6, fontSize: 13.3 }} />
  </Root>
)

export const Trips: Story = { name: 'Trips (filter, search, download)', parameters: refDoc('14-filter-search-download-toolbar-trips@2x.png', 94), render: trips }
export const Fleet: Story = { name: 'Fleet (filter, search)', parameters: refDoc('14-filter-search-toolbar-fleet@2x.png', 95), render: fleet }
export const Customers: Story = { name: 'Customers (search bar only)', parameters: refDoc('15-search-bar-customers@2x.png'), render: customers }

export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <VariantGrid column items={[
      ['Trips (filter, search, download)', trips()],
      ['Fleet (filter, search)', fleet()],
      ['Customers (search bar only)', customers()],
    ]} />
  ),
}
