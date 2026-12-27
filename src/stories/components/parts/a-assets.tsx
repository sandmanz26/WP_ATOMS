// Employees › Assets repeater (one empty row + disabled "Add Asset"), used by the Repeatable rows
// component stories. Laid out at 100% (the screenshot was taken at ~93.5%).
import { Button, Form, Input, Select, Upload } from 'antd'
import { DeleteOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons'

/** Disabled "Add Asset": stays disabled until the row above is valid. */
export const AddAssetButton = () => <Button disabled icon={<PlusOutlined />}>Add Asset</Button>

/** The Assets section of the employee form: title, one repeater row with delete, and "Add Asset". */
export function AssetsRepeater() {
  return (
    <div style={{ width: 1128 }}>
      <div style={{ color: 'rgba(0,0,0,0.88)', lineHeight: '22px', marginBottom: 10 }}>Assets</div>
      <Form layout="vertical" component={false}>
        <div style={{ display: 'grid', gridTemplateColumns: '339px 339px 340px 1fr', columnGap: 24, alignItems: 'end' }}>
          <Form.Item style={{ marginBottom: 0 }} label="Asset Type" required>
            <Select placeholder="Select asset type" options={[]} />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0 }} label="Asset Number" required>
            <Input placeholder="e.g. MCK-0123" />
          </Form.Item>
          <Form.Item style={{ marginBottom: 0 }} label="Asset Handover Documents">
            <Upload showUploadList={false} beforeUpload={() => false} className="cc02-block-upload">
              <Button block icon={<UploadOutlined />}>Upload</Button>
            </Upload>
          </Form.Item>
          <Button type="text" danger icon={<DeleteOutlined />} />
        </div>
      </Form>
      <div style={{ marginTop: 10 }}><AddAssetButton /></div>
      <style>{`.cc02-block-upload .ant-upload{display:block}`}</style>
    </div>
  )
}
