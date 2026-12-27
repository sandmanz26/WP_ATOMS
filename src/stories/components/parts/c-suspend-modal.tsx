// Confirmation modal variant (moved from 05-drawers-modals): old 18-confirmation-modal-with-input-employees-suspend story.
import { Button, ConfigProvider, DatePicker, Form, Input, Modal } from 'antd'
import { ExclamationCircleFilled } from '@ant-design/icons'
import { REF_FONT } from './c-drawer'

// Reference: docs/component-compare/18-confirmation-modal-with-input-employees-suspend@2x.png (1150x976 px = 575x488 CSS).
// Captured at about 95% (32px buttons measure 30, 14px body text 13.35). Shown at 100%.
// The story shows the whole modal panel (603 wide, with its own shadow) on a light canvas instead of the mask edge
// the screenshot crop includes.
// Suspend-employee confirmation modal with date range and reason inputs. The capture is cropped to the modal
// with ~1px of the dark mask around its rounded edge.


// AntD's static modal panel (what Modal renders inside its portal) so the modal sits inline at its real size.
const ModalPanel = Modal._InternalPanelDoNotUseOrYouWillBeFired

const para = { margin: 0, fontSize: 14, lineHeight: '24.75px', color: 'rgba(0,0,0,0.85)' }

export function SuspendModal() {
  return (
    <div data-compare-root style={{ display: 'inline-block', padding: 24, background: '#f0f2f5', fontFamily: REF_FONT }}>
      <ConfigProvider
        theme={{
          token: { fontFamily: REF_FONT, fontSize: 14, controlHeight: 32 },
          components: { Form: { verticalLabelPadding: '0 0 10px', itemMarginBottom: 16, labelFontSize: 14 } },
        }}
      >
        <ModalPanel
          width={603}
          styles={{ content: { padding: '15px 23px 20px', borderRadius: 8 } }}
          title={
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 12.5, fontSize: 16, fontWeight: 600, lineHeight: '28px', fontFamily: REF_FONT, color: 'rgba(0,0,0,0.85)' }}>
              <ExclamationCircleFilled style={{ color: '#faad14', fontSize: 20, marginLeft: -0.5 }} />
              Suspend QATEST Ch09Driver
            </span>
          }
          footer={
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 9, marginTop: 8 }}>
              <Button style={{ width: 70.5, padding: 0 }}>Cancel</Button>
              <Button type="primary" style={{ width: 77, padding: 0 }}>Confirm</Button>
            </div>
          }
        >
          <div style={{ marginTop: 6 }}>
            <p style={para}>From the suspension start date, until suspension end date, employee will not be able to access ATOMS.</p>
            <p style={{ ...para, marginTop: 22 }}>Employee’s salary will need to be manually adjusted in payroll, if affected. Employee (if driver) should also not be assigned any trips during the suspension period.</p>
            <p style={{ ...para, marginTop: 22 }}>Please confirm if you would like to suspend this employee.</p>
          </div>
          <Form layout="vertical" style={{ marginTop: 16.5 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', columnGap: 16 }}>
              <Form.Item label="Suspension Start Date" required>
                <DatePicker placeholder="Select date" style={{ width: '100%' }} />
              </Form.Item>
              <Form.Item label="Suspension End Date">
                <DatePicker placeholder="Select date" style={{ width: '100%' }} />
              </Form.Item>
            </div>
            <Form.Item label="Reason for Suspension" required style={{ marginBottom: 9.5 }}>
              <Input.TextArea placeholder="Enter reason for suspension" maxLength={120} showCount style={{ height: 75, resize: 'vertical' }} />
            </Form.Item>
          </Form>
        </ModalPanel>
      </ConfigProvider>
    </div>
  )
}
