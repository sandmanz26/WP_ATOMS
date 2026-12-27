import type { Meta, StoryObj } from '@storybook/react'
import { Button, Form, Input, Space, Tooltip } from 'antd'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { CompareRoot, at100, refDoc } from './parts/a-inputs'
import { CountryAddon, flagCss } from './parts/a-country'
import { VariantGrid } from './parts/a-all'

const meta: Meta = {
  title: 'Components/Text input',
  parameters: {
    docs: {
      description: {
        component:
          'Text input: one line of free text in a form field, optionally with an addon (country code) or a joined button (Search). ' +
          'One component; the variants show how each module draws it (Fleet, Customer, Route Point Manager).',
      },
    },
  },
}
export default meta
type S = StoryObj

const Help = () => (
  <Tooltip title="">
    <QuestionCircleOutlined style={{ marginInlineStart: 4, color: 'rgba(0,0,0,0.45)' }} />
  </Tooltip>
)

const SCALE = 0.935
const c = at100(SCALE)

const fleet = () => (
  <CompareRoot>
    <Form layout="vertical" component={false}>
      {/* Fleet forms use an 11px label gap (measured at 100%) */}
      <Form.Item style={{ marginBottom: 0, width: 174 }} labelCol={{ style: { paddingBottom: 11 } }} label="Vehicle License Plate" required>
        <Input />
      </Form.Item>
    </Form>
  </CompareRoot>
)

const customerPhone = () => (
  <CompareRoot>
    <Form layout="vertical" component={false}>
      <div style={{ display: 'flex', gap: c(11) }}>
        <Form.Item style={{ marginBottom: 0, width: c(224) }} label="Contact Number" required>
          <Input defaultValue="+65" addonBefore={<CountryAddon />} />
        </Form.Item>
        <Form.Item style={{ marginBottom: 0, width: c(110) }} label="Extension"><Input /></Form.Item>
      </div>
    </Form>
    <style>{flagCss}</style>
  </CompareRoot>
)

const customerPostal = () => (
  <CompareRoot>
    <Form layout="vertical" component={false}>
      <Form.Item style={{ marginBottom: 0, width: c(172.5) }} label={<span>Postal Code<Help /></span>}>
        <Space.Compact style={{ width: '100%' }}>
          <Input />
          <Button type="primary">Search</Button>
        </Space.Compact>
      </Form.Item>
    </Form>
  </CompareRoot>
)

/*
 * Route Point Manager — Address: Google Places autocomplete on a plain <input>, not an AntD Input.
 * The input keeps the browser's own font (13.33px) and placeholder colour; the panel is grey.
 */
const routePointAddress = () => (
  <CompareRoot bg="#f6f7f9">
    <Form layout="vertical" component={false}>
      <Form.Item style={{ marginBottom: 0, width: c(537) }} label="Address" required>
        <input
          type="text"
          placeholder="Enter a location"
          autoComplete="off"
          style={{
            display: 'block', width: '100%', height: 33, boxSizing: 'border-box', margin: 0, padding: '0 16px',
            color: 'rgba(0,0,0,0.88)', background: '#fff', outline: 'none',
            border: 'none', borderTop: '1px solid #b1b1b1', borderLeft: '1px solid #d2d3d5', borderRadius: '4px 4px 0 4px',
          }}
        />
      </Form.Item>
    </Form>
  </CompareRoot>
)

/** Fleet › Create — Vehicle License Plate (empty, no placeholder). Captured at 100%. */
export const Fleet: S = { name: 'Fleet', parameters: refDoc('05-text-input-fleet-create@2x.png'), render: fleet }

/** Customer › Create — Contact Number: country Select (flag + code) joined to the number Input, next to Extension. */
export const CustomerPhone: S = { name: 'Customer (phone with country code)', parameters: refDoc('05-text-input-phone-country-customer-create@2x.png', SCALE), render: customerPhone }

/** Customer › Create — Postal Code: Input joined to a primary "Search" button. */
export const CustomerPostalCode: S = { name: 'Customer (postal code with Search)', parameters: refDoc('05-text-input-with-button-customer-create-postal@2x.png', SCALE), render: customerPostal }

/** Route Point Manager — Address with Google Places autocomplete (plain browser input). */
export const RoutePointAddress: S = { name: 'Route Point (address autocomplete)', parameters: refDoc('05-text-input-address-autocomplete-route-point@2x.png', SCALE), render: routePointAddress }

export const AllVariants: S = {
  name: 'All variants',
  parameters: { docs: { description: { story: 'Every variant side by side, each at 100% and the same as its own story.' } } },
  render: () => (
    <VariantGrid
      items={[
        { caption: 'Fleet', node: fleet() },
        { caption: 'Customer (phone with country code)', node: customerPhone() },
        { caption: 'Customer (postal code with Search)', node: customerPostal() },
        { caption: 'Route Point (address autocomplete)', node: routePointAddress() },
      ]}
    />
  ),
}
