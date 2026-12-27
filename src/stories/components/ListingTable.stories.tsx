import type { Meta, StoryObj } from '@storybook/react'
import { Table, Typography } from 'antd'
import {
  EMPLOYEES, EMPLOYEE_COLUMNS, FLEET_CSS_COLS, FleetTable, ListingPagination, ListingTableTheme, Root, VEHICLES, VariantGrid, refDoc,
} from './parts/c-listing'
import type { Employee } from './parts/c-listing'

const { Text } = Typography

// Merged from Component Compare/04 Listing: 13-table-pagination-nosticky-fleet, 13-table-pagination-with-count-employees,
// 21-table-status-tags-and-link-cell-fleet, 13-table-empty-state-prompt-route-point-manager. Render code moved unchanged.

const meta: Meta = {
  title: 'Components/Listing table',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Listing table of a module list page: grey header with sortable columns, status tags, and pagination with a ' +
          '"You are now viewing …" count below. The variants show how each module draws it (column widths, row and header ' +
          'height, header colour, text size), plus the empty prompt Route Point Manager shows before a filter is chosen.',
      },
    },
  },
}
export default meta
type Story = StoryObj

const fleet = () => (
  <Root>
    <FleetTable s={0.875} css={FLEET_CSS_COLS} rows={VEHICLES} rowH={81} headPad={14} />
  </Root>
)

const employees = () => (
  <Root>
    {/* Kept as real Employees differences: 13 px body and header text, fixed 75 px rows,
        bold (700) header labels, borderless 13.6 px status tags. Pagination is AntD default. */}
    <div style={{ width: EMPLOYEE_COLUMNS.reduce((a, c) => a + Number(c.width), 0) }}>
      <ListingTableTheme headerBg="#f2f2f2" textColor="rgba(0,0,0,0.75)">
        <Table<Employee>
          tableLayout="fixed"
          rowKey="name"
          dataSource={EMPLOYEES}
          pagination={false}
          onRow={() => ({ style: { height: 75, fontSize: 13 } })}
          columns={EMPLOYEE_COLUMNS.map((c) => ({ ...c, onHeaderCell: () => ({ style: { paddingTop: 14, paddingBottom: 18, fontWeight: 700, fontSize: 13 } }) }))}
        />
      </ListingTableTheme>
      <ListingPagination noun="Employee" total={EMPLOYEES.length} />
    </div>
  </Root>
)

const fleetStatusTags = () => (
  <Root>
    <FleetTable s={0.834} css={FLEET_CSS_COLS.map((c) => c * 0.953)} rows={VEHICLES} rowH={80} headPad={14} headerBg="#f2f2f2" />
  </Root>
)

const routePointEmpty = () => (
  <Root>
    <div
      style={{
        width: 1104, height: 654, background: '#fff', borderRadius: 8, display: 'flex',
        alignItems: 'center', justifyContent: 'center', paddingBottom: 6, boxSizing: 'border-box',
      }}
    >
      <Text style={{ fontSize: 15.3, fontWeight: 500, color: 'rgba(0,0,0,0.75)' }}>Please select or filter to view route points</Text>
    </div>
  </Root>
)

export const Fleet: Story = { name: 'Fleet (pagination not sticky)', parameters: refDoc('13-table-pagination-nosticky-fleet@2x.png', 88), render: fleet }
export const Employees: Story = { name: 'Employees (pagination with count)', parameters: refDoc('13-table-pagination-with-count-employees@2x.png', 89), render: employees }
export const FleetStatusTags: Story = { name: 'Fleet (status tags and link cell)', parameters: refDoc('21-table-status-tags-and-link-cell-fleet@2x.png', 83), render: fleetStatusTags }
export const RoutePointManagerEmpty: Story = { name: 'Route Point Manager (empty, select or filter prompt)', parameters: refDoc('13-table-empty-state-prompt-route-point-manager@2x.png'), render: routePointEmpty }

export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <VariantGrid column items={[
      ['Fleet (pagination not sticky)', fleet()],
      ['Employees (pagination with count)', employees()],
      ['Fleet (status tags and link cell)', fleetStatusTags()],
      ['Route Point Manager (empty, select or filter prompt)', routePointEmpty()],
    ]} />
  ),
}
