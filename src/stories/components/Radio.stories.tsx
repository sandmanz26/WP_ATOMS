import type { Meta, StoryObj } from '@storybook/react'
import { Form, Radio, Tooltip } from 'antd'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { CompareRoot, refDoc } from './parts/a-inputs'
import { VariantGrid } from './parts/a-all'

const meta: Meta = {
  title: 'Components/Radio group',
  parameters: {
    docs: {
      description: {
        component:
          'Radio group: one choice out of a few options shown inline in a form field. ' +
          'One component; the variants show how each module draws it (Fleet, Customer).',
      },
    },
  },
}
export default meta
type S = StoryObj

const fleet = () => (
  <CompareRoot>
    <Form layout="vertical" component={false}>
      <Form.Item style={{ marginBottom: 0 }} label="Road Tax Expiry Date" required>
        <Radio.Group>
          <Radio value="available">Information Available</Radio>
          <Radio value="pending">Pending Information</Radio>
        </Radio.Group>
      </Form.Item>
    </Form>
  </CompareRoot>
)

const customerGst = () => (
  <CompareRoot>
    <Form layout="vertical" component={false}>
      <Form.Item
        style={{ marginBottom: 0 }}
        label={<span>GST Registration Status<Tooltip title=""><QuestionCircleOutlined style={{ marginInlineStart: 4, color: 'rgba(0,0,0,0.45)' }} /></Tooltip></span>}
      >
        <Radio.Group>
          <Radio value="registered">Registered</Radio>
          <Radio value="not-registered">Not Registered</Radio>
        </Radio.Group>
      </Form.Item>
    </Form>
  </CompareRoot>
)

/** Fleet › Create — Road Tax Expiry Date (required, nothing selected). Captured at 100%. */
export const Fleet: S = { name: 'Fleet', parameters: refDoc('04-radio-fleet-create@2x.png'), render: fleet }

/** Customer › Create — GST Registration Status (label tooltip, nothing selected). */
export const CustomerGst: S = { name: 'Customer (GST, label hint)', parameters: refDoc('04-radio-customer-create-gst@2x.png', 0.935), render: customerGst }

export const AllVariants: S = {
  name: 'All variants',
  parameters: { docs: { description: { story: 'Every variant side by side, each at 100% and the same as its own story.' } } },
  render: () => <VariantGrid items={[{ caption: 'Fleet', node: fleet() }, { caption: 'Customer (GST, label hint)', node: customerGst() }]} />,
}
