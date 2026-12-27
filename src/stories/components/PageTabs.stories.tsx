import type { Meta, StoryObj } from '@storybook/react'
import { Badge } from 'antd'
import { VariantsSideBySide, PAGE_BG, PillTabs, Root, ref } from './parts/b-shared'

/** Capture scales of the reference screenshots (only quoted in the Docs note). */
const BADGES = 0.92
const FLEET_TABS = 0.965
const EMP_TABS = 0.955

const meta: Meta = {
  title: 'Components/Page tabs',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Full-width pill tab bar (segmented control) that switches between the sections of a create/edit page. The variants show how each module draws it (Fleet create, Employees edit) and the error state, where each tab carries a count of fields with errors.',
      },
    },
  },
}
export default meta
type Story = StoryObj

/** Count badge inside a pill tab: red, or translucent white on the selected (blue) tab. */
const TabBadge = ({ count, onBlue }: { count: number; onBlue?: boolean }) => (
  <Badge
    size="small"
    count={count}
    style={{ marginLeft: 4, boxShadow: 'none', fontWeight: 600, ...(onBlue ? { background: 'rgba(255,255,255,0.4)', color: '#fff' } : {}) }}
  />
)

const FleetCreate = () => (
  <Root bg={PAGE_BG}>
    <div style={{ width: 1198 }}>
      <PillTabs
        active="basic"
        controlHeight={36}
        items={['Basic Information', 'In-Vehicle Equipment', 'Certificates & Permits', 'Specifications', 'Financial Data', 'Documents'].map((t, i) => ({ key: i ? t : 'basic', label: t }))}
      />
    </div>
  </Root>
)

const EmployeesEdit = () => (
  <Root bg={PAGE_BG}>
    <div style={{ width: 1155 }}>
      <PillTabs
        active="personal"
        controlHeight={35}
        items={['Personal Information', 'Work Pass', 'Driver Profile', 'Payroll', 'Organisation & Access'].map((t, i) => ({ key: i ? t : 'personal', label: t }))}
      />
    </div>
  </Root>
)

const FleetErrors = () => (
  <Root bg={PAGE_BG}>
    <div style={{ width: 1198 }}>
      {/* Pill item 30px tall (bar 36): taller than today's PillTabs default, kept from the capture. */}
      <PillTabs
        active="basic"
        controlHeight={36}
        items={[
          { key: 'basic', label: <>Basic Information<TabBadge count={6} onBlue /></> },
          { key: 'equipment', label: <>In-Vehicle Equipment<TabBadge count={1} /></> },
          { key: 'certs', label: <>Certificates &amp; Permits<TabBadge count={7} /></> },
          { key: 'specs', label: 'Specifications' },
          { key: 'financial', label: <>Financial Data<TabBadge count={7} /></> },
          { key: 'documents', label: <>Documents<TabBadge count={2} /></> },
        ]}
      />
    </div>
  </Root>
)

export const Fleet: Story = {
  name: 'Fleet (create)',
  parameters: ref('23-tabs-whole-page-fleet-create@2x.png', FLEET_TABS),
  render: () => <FleetCreate />,
}

export const Employees: Story = {
  name: 'Employees (edit)',
  parameters: ref('23-tabs-whole-page-segmented-employees-edit@2x.png', EMP_TABS),
  render: () => <EmployeesEdit />,
}

export const FleetWithErrorBadges: Story = {
  name: 'Fleet (create, error badges)',
  parameters: ref('10-error-tab-badges-fleet-create@2x.png', BADGES),
  render: () => <FleetErrors />,
}

export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <VariantsSideBySide
      column
      items={[
        { caption: 'Fleet (create)', node: <FleetCreate /> },
        { caption: 'Employees (edit)', node: <EmployeesEdit /> },
        { caption: 'Fleet (create, error badges)', node: <FleetErrors /> },
      ]}
    />
  ),
}
