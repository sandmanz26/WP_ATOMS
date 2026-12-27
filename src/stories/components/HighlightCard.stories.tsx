import type { Meta, StoryObj } from '@storybook/react'
import { HighlightCard, Root, VariantGrid, refDoc } from './parts/c-listing'

// Merged from Component Compare/04 Listing: 12-highlight-card-single-trips, 12-highlight-cards-3-employees,
// 12-highlight-cards-fleet, 22-hover-card-highlight-shadow-fleet. Render code moved unchanged.

const meta: Meta = {
  title: 'Components/Highlight card',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'Highlight (KPI) card at the top of a listing page: a big count over a short label, one card per quick filter. ' +
          'The variants show how each module draws it (card size, padding, number size, how many cards in the row, hover shadow).',
      },
    },
  },
}
export default meta
type Story = StoryObj

const FLEET_HIGHLIGHTS: [number, string][] = [
  [5, 'Pending information'],
  [2, 'Pending approval'],
  [1, 'Rejected'],
  [2, 'Unassigned'],
  [2, 'Road Tax Expiring ≤ 30 days'],
  [0, 'Certificate/Permit Expiring ≤ 30 days'],
  [5, 'Fire Extinguisher Expiring ≤ 30 days'],
]

const trips = () => (
  <Root>
    <HighlightCard count={27} label="Unassigned Trips" w={124} h={128} pad="12.5px 16px 0 17.5px" gap={12} numSize={35} />
  </Root>
)

const employees = () => (
  <Root>
    <div style={{ display: 'flex', gap: 16 }}>
      <HighlightCard count={3} label="Draft Employees" w={124} h={159} pad="13.5px 16px 0 17.5px" gap={11} numSize={35.5} />
      <HighlightCard count={0} label="Probation Overdue" w={124} h={159} pad="13.5px 16px 0 17.5px" gap={11} numSize={35.5} />
      <HighlightCard count={1} label="Vocational Licence Expiring in ≤ 30 Days" w={124} h={159} pad="13.5px 16px 0 17.5px" gap={11} numSize={35.5} />
    </div>
  </Root>
)

const fleet = () => (
  <Root>
    <div style={{ width: 1012, display: 'grid', gridTemplateColumns: 'repeat(7, minmax(0, 1fr))', gap: 16 }}>
      {FLEET_HIGHLIGHTS.map(([n, l]) => (
        <HighlightCard key={l} count={n} label={l} w="100%" h={167} pad="15.5px 20px 0 18.5px" gap={12.5} numSize={37.5} labelSize={12} />
      ))}
    </div>
  </Root>
)

const fleetHover = () => (
  <Root>
    {/* hovered state: deeper shadow than the resting cards */}
    <HighlightCard
      count={2} label="Pending approval" w={120} h={160} pad="14.5px 12px 0 17.5px" gap={10.5} numSize={36}
      shadow="0 4px 12px rgba(0,0,0,0.08)"
    />
  </Root>
)

export const Trips: Story = { name: 'Trips (single card)', parameters: refDoc('12-highlight-card-single-trips@2x.png'), render: trips }
export const Employees: Story = { name: 'Employees (3 cards)', parameters: refDoc('12-highlight-cards-3-employees@2x.png'), render: employees }
export const Fleet: Story = { name: 'Fleet (7 cards)', parameters: refDoc('12-highlight-cards-fleet@2x.png'), render: fleet }
export const FleetHover: Story = { name: 'Fleet (hovered)', parameters: refDoc('22-hover-card-highlight-shadow-fleet@2x.png'), render: fleetHover }

export const AllVariants: Story = {
  name: 'All variants',
  render: () => (
    <VariantGrid items={[
      ['Trips (single card)', trips()],
      ['Employees (3 cards)', employees()],
      ['Fleet (hovered)', fleetHover()],
      ['Fleet (7 cards)', fleet()],
    ]} />
  ),
}
