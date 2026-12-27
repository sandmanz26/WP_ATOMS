import type { Meta, StoryObj } from '@storybook/react'
import { Button, Form, Upload } from 'antd'
import { CloseOutlined, LinkOutlined, UploadOutlined } from '@ant-design/icons'
import { CompareRoot, at100, refDoc } from './parts/a-inputs'
import { VariantGrid } from './parts/a-all'

const meta: Meta = {
  title: 'Components/Upload',
  parameters: {
    docs: {
      description: {
        component:
          'Upload: attaches files (images or documents) to a form, with size and format hints; a slot shows the uploaded file name once filled. ' +
          'One component; the variants show how each module draws it (Fleet, Customer, Employees).',
      },
    },
  },
}
export default meta
type S = StoryObj

const noUpload = () => false
/** Bluish-grey helper text the Fleet and Customer upload fields use (not AntD's neutral extra colour). */
const HINT = '#6b7684'

const FLEET_SCALE = 0.97

const fleet = () => (
  <CompareRoot>
    <Form layout="vertical" component={false}>
      {/* Fleet forms use an 11px label gap (measured at 100%) */}
      <Form.Item style={{ marginBottom: 0 }} labelCol={{ style: { paddingBottom: 11 } }} label="Vehicle Images" extra={<span style={{ color: HINT, fontSize: 12 }}>Maximum image file size: 20MB</span>}>
        <Upload accept="image/*" multiple showUploadList={false} beforeUpload={noUpload}>
          <Button icon={<UploadOutlined />}>Upload</Button>
        </Upload>
      </Form.Item>
    </Form>
  </CompareRoot>
)

const CUST_SCALE = 0.935

const customer = () => (
  <CompareRoot>
    <Form layout="vertical" component={false}>
        <Form.Item
          style={{ marginBottom: 0 }}
          label="Company Logo"
          extra={
            <div style={{ color: HINT, fontSize: 12, lineHeight: '19px' }}>
              <div>Maximum file size: 2MB</div>
              <div>Accepted file formats: .png, .jpg, .jpeg (up to 5 images)</div>
            </div>
          }
        >
          <Upload accept=".png,.jpg,.jpeg" multiple maxCount={5} showUploadList={false} beforeUpload={noUpload}>
            <Button icon={<UploadOutlined />}>Upload</Button>
          </Upload>
        </Form.Item>
    </Form>
  </CompareRoot>
)

type Slot = { label: string; required?: boolean; file?: string }
const SLOTS: Slot[] = [
  { label: 'ID Front', required: true, file: 'employee_2132168173705756680_KECudN.png' },
  { label: 'ID Back', required: true, file: 'employee_2132168173705756680_qaQQaD.png' },
  { label: 'Passport', file: 'employee_2132168173705756680_vbAvpY.png' },
  { label: 'Profile Picture' },
]

const EMP_SCALE = 0.935
const e = at100(EMP_SCALE)

function SlotCard({ slot }: { slot: Slot }) {
  return (
    <div style={{ background: '#fff', borderRadius: 8, padding: '0 11px', height: e(68.5), display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
      <div style={{ marginTop: slot.file ? -3 : -6 }}>
        <div style={{ fontWeight: 600, lineHeight: '22px', color: 'rgba(0,0,0,0.88)' }}>
          {slot.required && <span style={{ color: '#ff4d4f', marginInlineEnd: 4, fontFamily: 'SimSun, sans-serif', fontWeight: 400 }}>*</span>}
          {slot.label}
        </div>
        {slot.file && (
          <div style={{ marginTop: 6, fontSize: 13, lineHeight: '22px', display: 'flex', alignItems: 'center', gap: 10 }}>
            <a style={{ color: '#1677ff' }}>{slot.file}</a>
            <CloseOutlined style={{ fontSize: 16, color: 'rgba(0,0,0,0.45)' }} />
          </div>
        )}
      </div>
      <Upload accept=".pdf,.png,.jpg,.jpeg" showUploadList={false} beforeUpload={noUpload} disabled={!!slot.file}>
        <Button icon={<UploadOutlined />} disabled={!!slot.file}>Upload</Button>
      </Upload>
    </div>
  )
}

const employeesSlots = () => (
  <CompareRoot>
    <div style={{ width: e(1050.5), boxSizing: 'border-box', background: '#f5f5f5', borderRadius: 12, padding: `${e(20)}px ${e(17)}px ${e(17)}px` }}>
      <div style={{ display: 'flex', gap: e(11), alignItems: 'flex-start', marginBottom: e(22) }}>
        <div style={{ width: e(32), height: e(32), flex: 'none', background: '#fff', borderRadius: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <LinkOutlined style={{ color: '#1677ff', fontSize: 20 }} />
        </div>
        <div style={{ marginTop: -7 }}>
          <div style={{ fontWeight: 500, lineHeight: '22px', color: 'rgba(0,0,0,0.88)' }}>Identification Documents</div>
          <div style={{ fontSize: 12, lineHeight: '24px', color: 'rgba(0,0,0,0.45)' }}>Maximum file size: 2MB | Accepted file types: .pdf, .png, .jpg, .jpeg</div>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 28, rowGap: e(14.5) }}>
        {SLOTS.map((s) => <SlotCard key={s.label} slot={s} />)}
      </div>
    </div>
  </CompareRoot>
)

/** Fleet › Create — Vehicle Images: Upload button + size hint. */
export const Fleet: S = { name: 'Fleet', parameters: refDoc('09-upload-button-fleet-create@2x.png', FLEET_SCALE), render: fleet }

/** Customer › Create — Company Logo: Upload button + two hint lines (up to 5 images). */
export const CustomerUpTo5: S = { name: 'Customer (up to 5 images)', parameters: refDoc('09-upload-multi-up-to-5-customer-create@2x.png', CUST_SCALE), render: customer }

/** Employees › Edit — Identification Documents: four upload slots, three already filled. */
export const EmployeesSlotsWithFiles: S = { name: 'Employees (slots with files)', parameters: refDoc('09-upload-multi-slots-with-files-employees-edit@2x.png', EMP_SCALE), render: employeesSlots }

export const AllVariants: S = {
  name: 'All variants',
  parameters: { docs: { description: { story: 'Every variant side by side, each at 100% and the same as its own story.' } } },
  render: () => (
    <VariantGrid
      items={[
        { caption: 'Fleet', node: fleet() },
        { caption: 'Customer (up to 5 images)', node: customer() },
        { caption: 'Employees (slots with files)', node: employeesSlots() },
      ]}
    />
  ),
}
