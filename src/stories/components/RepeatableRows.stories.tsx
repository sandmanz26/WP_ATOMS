import type { Meta, StoryObj } from '@storybook/react'
import { Button, Form, Input, Select, Tooltip } from 'antd'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { CompareRoot, at100, refDoc } from './parts/a-inputs'
import { AddAssetButton, AssetsRepeater } from './parts/a-assets'
import { CountryAddon, flagCss } from './parts/a-country'
import { VariantGrid } from './parts/a-all'

const meta: Meta = {
  title: 'Components/Repeatable rows',
  parameters: {
    docs: {
      description: {
        component:
          'Repeatable rows ("Add more"): a row of fields the user can repeat with an add button (and remove with delete); the add button stays disabled until the last row is valid. ' +
          'One component; the variants show how each module draws it (Employees assets, Customer persons-in-charge).',
      },
    },
  },
}
export default meta
type S = StoryObj

const SCALE = 0.935
const c = at100(SCALE)
const item = { style: { marginBottom: 0 } }

const employeesAssets = () => (
  <CompareRoot>
    <AssetsRepeater />
  </CompareRoot>
)

const customerPic = () => (
  <CompareRoot>
    <div style={{ width: c(1058) }}>
      <div style={{ fontSize: 20, fontWeight: 700, lineHeight: '28px', color: 'rgba(0,0,0,0.88)', marginBottom: c(25) }}>Person-in-Charge</div>
      <Form layout="vertical" component={false}>
        <div style={{ display: 'grid', gridTemplateColumns: `${c(115.5)}px ${c(220)}px ${c(224)}px ${c(110.5)}px 1fr`, columnGap: c(10.5) }}>
          <Form.Item {...item} label="Role" required>
            <Select value="main" options={[{ value: 'main', label: 'Main' }]} />
          </Form.Item>
          <Form.Item {...item} label="Full Name" required><Input /></Form.Item>
          <Form.Item {...item} label="Contact Number" required>
            <Input defaultValue="+65" addonBefore={<CountryAddon />} />
          </Form.Item>
          <Form.Item {...item} label="Extension"><Input /></Form.Item>
          <Form.Item {...item} label={<span>Email<Tooltip title=""><QuestionCircleOutlined style={{ marginInlineStart: 4, color: 'rgba(0,0,0,0.45)' }} /></Tooltip></span>}><Input /></Form.Item>
        </div>
      </Form>
      <div style={{ textAlign: 'center', marginTop: c(15) }}><Button>Add PIC</Button></div>
    </div>
    <style>{flagCss}</style>
  </CompareRoot>
)

const employeesAddDisabled = () => (
  <CompareRoot>
    <AddAssetButton />
  </CompareRoot>
)

/** Employees › Assets — repeater row (Asset Type, Asset Number, handover Upload, delete) + "Add Asset". */
export const EmployeesAssets: S = { name: 'Employees (assets rows)', parameters: refDoc('07-table-add-rows-repeater-employees-assets@2x.png', SCALE), render: employeesAssets }

/** Customer › Create — Person-in-Charge row with a centred "Add PIC" button. */
export const CustomerAddPic: S = { name: 'Customer (add PIC)', parameters: refDoc('08-add-more-button-customer-create-pic@2x.png', SCALE), render: customerPic }

/** Employees › Assets — "Add Asset" stays disabled until the row above is valid. */
export const EmployeesAddDisabled: S = { name: 'Employees (Add Asset disabled until row valid)', parameters: refDoc('08-add-more-disabled-until-row-valid-employees-assets@2x.png', SCALE), render: employeesAddDisabled }

export const AllVariants: S = {
  name: 'All variants',
  parameters: { docs: { description: { story: 'Every variant side by side, each at 100% and the same as its own story.' } } },
  render: () => (
    <VariantGrid
      items={[
        { caption: 'Employees (assets rows)', node: employeesAssets() },
        { caption: 'Customer (add PIC)', node: customerPic() },
        { caption: 'Employees (Add Asset disabled until row valid)', node: employeesAddDisabled() },
      ]}
    />
  ),
}
