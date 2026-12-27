// Drawer variant (moved from 05-drawers-modals): old 17-form-drawer-employees-create story.
import { Button, ConfigProvider, Drawer, Form, Input, Radio, Select, Space } from 'antd'
import { REF_FONT } from './c-drawer'

// Reference: docs/component-compare/17-form-drawer-employees-create@2x.png (1400x688 px = 700x344 CSS),
// captured at about 95% (32px controls measure ~30, 14px labels ~13.5). Shown at 100%.
// "Create Employee" form drawer as production shows it (Figma full shot "Shot Employees - Create - EMP-CRT-01", 243:4,
// 1440x922): a 720-wide drawer docked right at full viewport height over the masked page, header 64 high with a
// bottom border, the form at the top of the body, empty space below, no footer. The page behind is kept plain.


export function CreateEmployeeDrawer() {
  return (
    <div data-compare-root style={{ width: 1440, height: 921, position: 'relative', overflow: 'hidden', background: '#f5f5f5', fontFamily: REF_FONT }}>
      <ConfigProvider
        theme={{
          token: { fontFamily: REF_FONT, fontSize: 14, controlHeight: 32 },
          components: { Form: { verticalLabelPadding: '0 0 10px', itemMarginBottom: 16, labelFontSize: 14 } },
        }}
      >
        {/* Production viewport (1440x921): the drawer is docked right at full height over the masked page. */}
        <Drawer
          open
          getContainer={false}
          width={720}
          motion={{ motionName: '' }}
          maskMotion={{ motionName: '' }}
          title={<span style={{ fontSize: 16, position: 'relative', top: -0.5 }}>Create Employee</span>}
          extra={
            <Space size={8}>
              <Button style={{ width: 71.5, padding: 0, color: 'rgba(0,0,0,0.80)' }}>Cancel</Button>
              <Button type="primary" style={{ width: 70, padding: 0 }}>Create</Button>
            </Space>
          }
          styles={{
            header: { padding: '14px 24px 17px 23.5px' },
            body: { padding: '24px 24px 24px 24.5px' },
          }}
        >
          <Form layout="vertical" requiredMark>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 17 }}>
              <Form.Item label="Given Name" required>
                <Input placeholder="Enter given name" />
              </Form.Item>
              <Form.Item label="Family Name" required>
                <Input placeholder="Enter family name" />
              </Form.Item>
              <Form.Item label="Employment Eligibility" required>
                <Select placeholder="Select employment eligibility" options={[]} />
              </Form.Item>
              <Form.Item label="Driver Profile Required" required>
                <Radio.Group style={{ height: 32, display: 'flex', alignItems: 'center' }}>
                  <Radio value="yes">Yes</Radio>
                  <Radio value="no">No</Radio>
                </Radio.Group>
              </Form.Item>
              <Form.Item label="Mobile Number">
                <Space.Compact style={{ width: '100%' }}>
                  <Select defaultValue="+65" style={{ width: 74, flex: 'none' }} options={[{ value: '+65', label: '+65' }]} />
                  <Input placeholder="Enter mobile number" />
                </Space.Compact>
              </Form.Item>
              <Form.Item label="Email">
                <Input placeholder="Enter email" />
              </Form.Item>
            </div>
          </Form>
        </Drawer>
      </ConfigProvider>
    </div>
  )
}
