import type { Meta, StoryObj } from '@storybook/react'
import { Button } from 'antd'
import { PAGE_BG, Root, ref } from './parts/b-shared'

/** Capture scale of the reference screenshot (only quoted in the Docs note). */
const FORM = 0.94

const meta: Meta = {
  title: 'Components/Disabled field with hint',
  parameters: {
    layout: 'fullscreen',
    docs: {
      description: {
        component:
          'A form section that stays disabled (faded, buttons off) until an earlier step is complete, with a hint line saying what to do first. Only Trips create draws it today; the variant shows that module.',
      },
    },
  },
}
export default meta
type Story = StoryObj

export const TripsCreate: Story = {
  name: 'Trips (create, schedule section)',
  parameters: ref('11-disabled-field-hint-trips-create@2x.png', FORM),
  render: () => (
    <Root bg={PAGE_BG}>
      {/* The whole section is faded (50%) until basic information is complete. */}
      <div style={{ width: 738, background: '#fff', borderRadius: 8, padding: '24px 23px 26px', opacity: 0.5, boxSizing: 'border-box' }}>
        <div style={{ fontSize: 18, fontWeight: 600, lineHeight: '24px', letterSpacing: 0.8 }}>Schedule</div>
        <div style={{ display: 'flex', gap: 16, marginTop: 29 }}>
          {/* 13px button text: measured after scale correction, kept as captured. */}
          <Button disabled style={{ fontSize: 13 }}>Add Active Days</Button>
          <Button disabled style={{ fontSize: 13 }}>Add Blackout Days</Button>
        </div>
        <div style={{ marginTop: 22, lineHeight: '22px' }}>Complete basic information to enable active days</div>
        <div style={{ fontWeight: 600, marginTop: 14, lineHeight: '22px' }}>Active Days</div>
        <div style={{ marginTop: 14, lineHeight: '22px' }}>No active schedules found.</div>
        <div style={{ fontWeight: 600, marginTop: 14, lineHeight: '22px' }}>Blackout Days</div>
        <div style={{ marginTop: 14, lineHeight: '22px' }}>No blackout days found.</div>
      </div>
    </Root>
  ),
}
