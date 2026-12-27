import type { Meta, StoryObj } from '@storybook/react'
import { Form, Input } from 'antd'
import { CompareRoot, at100, refDoc } from './parts/a-inputs'
import { VariantGrid } from './parts/a-all'

const meta: Meta = {
  title: 'Components/Textarea with count',
  parameters: {
    docs: {
      description: {
        component:
          'Textarea with count: several lines of free text with a character count under the box (max 120). ' +
          'One component; the variants show how each module draws it (Employees suspend modal, Trips create).',
      },
    },
  },
}
export default meta
type S = StoryObj

const SCALE = 0.935
const c = at100(SCALE)

const employeesSuspend = () => (
  <CompareRoot>
    <Form layout="vertical" component={false}>
      {/* bottom margin leaves room for the "0 / 120" count under the box */}
      <Form.Item style={{ marginBottom: 20, width: c(529) }} label="Reason for Suspension" required>
        <Input.TextArea rows={3} showCount maxLength={120} placeholder="Enter reason for suspension" />
      </Form.Item>
    </Form>
  </CompareRoot>
)

const trips = () => (
  <CompareRoot bg="#f6f7f9">
    <div style={{ background: '#fff', borderRadius: 8, padding: `${c(20)}px ${c(22.5)}px` }}>
      <Form layout="vertical" component={false}>
        <Form.Item style={{ marginBottom: 20, width: c(287) }} label="Instructions to Driver">
          <Input.TextArea rows={4} showCount maxLength={120} />
        </Form.Item>
      </Form>
    </div>
  </CompareRoot>
)

/** Employees › Suspend modal — Reason for Suspension (required, placeholder, 0 / 120). */
export const EmployeesSuspendModal: S = { name: 'Employees (suspend modal)', parameters: refDoc('06-textarea-with-count-employees-suspend-modal@2x.png', SCALE), render: employeesSuspend }

/** Trips › Create — Instructions to Driver (optional, empty, 0 / 120) inside the white form card on the grey page. */
export const Trips: S = { name: 'Trips (create)', parameters: refDoc('06-textarea-with-count-trips-create@2x.png', SCALE), render: trips }

export const AllVariants: S = {
  name: 'All variants',
  parameters: { docs: { description: { story: 'Every variant side by side, each at 100% and the same as its own story.' } } },
  render: () => <VariantGrid items={[{ caption: 'Employees (suspend modal)', node: employeesSuspend() }, { caption: 'Trips (create)', node: trips() }]} />,
}
