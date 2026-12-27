// Drawer variants (moved from 05-drawers-modals). DetailsDrawer: old 16-details-drawer-employees story.
import type { CSSProperties, ReactNode } from 'react'
import { Avatar, Button, Drawer, Space, Tag, Typography } from 'antd'
import { ArrowsAltOutlined, CloseOutlined, DownOutlined } from '@ant-design/icons'

/** The reference screenshots render in Helvetica Neue (macOS), not SF; matching it keeps text widths equal. */
export const REF_FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif"

// Reference: docs/component-compare/16-details-drawer-employees@2x.png (1172x1756 px = 586x878 CSS),
// captured at about 94% (32px buttons measure 30, the 48px avatar 45). Shown at 100%.
// The screenshot is a crop of the drawer open over the Employees list. Figma has no full-page shot of this drawer, so
// the story follows the sibling Create Employee drawer shot (243:4): docked right at full viewport height (1440x921)
// over the masked, plain page. Width 600 (the crop's 571 at the same ~95% capture scale). The body scrolls.


const label: CSSProperties = { fontSize: 12, lineHeight: '19px', color: 'rgba(0,0,0,0.36)' }
const value: CSSProperties = { fontSize: 13.5, lineHeight: '19px', fontWeight: 600, color: 'rgba(0,0,0,0.80)', marginTop: 6.5 }
const sub: CSSProperties = { fontSize: 12, lineHeight: '14px', color: 'rgba(0,0,0,0.45)' }

function Field({ name, children }: { name: string; children: ReactNode }) {
  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      <div style={label}>{name}</div>
      {children}
    </div>
  )
}

function Row({ children, divider = true, height = 69 }: { children: ReactNode; divider?: boolean; height?: number }) {
  return (
    <div style={{ display: 'flex', gap: 0, height, paddingTop: 0, borderBottom: divider ? '1px solid #f5f5f5' : undefined }}>
      {children}
    </div>
  )
}

const V = ({ children }: { children: ReactNode }) => <div style={value}>{children}</div>

export function DetailsDrawer() {
  return (
    <div data-compare-root style={{ width: 1440, height: 921, position: 'relative', overflow: 'hidden', background: '#f5f5f5', fontFamily: REF_FONT }}>
      {/* Production viewport (1440x921): drawer docked right at full height over the masked page; the body scrolls. */}
      <Drawer
        open
        getContainer={false}
        width={600}
        closable={false}
        title={null}
        motion={{ motionName: '' }}
        maskMotion={{ motionName: '' }}
        styles={{ body: { padding: '31px 24px 24px 24px', fontFamily: REF_FONT } }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 25.5 }}>
          <Typography.Link style={{ fontSize: 13.5, display: 'inline-flex', alignItems: 'center', gap: 9.5, fontFamily: REF_FONT }}>
            <ArrowsAltOutlined style={{ fontSize: 12 }} /> See full details
          </Typography.Link>
          <CloseOutlined style={{ fontSize: 16, color: 'rgba(0,0,0,0.45)', marginRight: 11.5 }} />
        </div>

        <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginTop: 22.5 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8.5 }}>
            <Avatar size={48} style={{ background: '#d1d1d1', color: '#fff', fontSize: 16, flex: 'none' }}>QC</Avatar>
            <span style={{ fontSize: 22, fontWeight: 600, lineHeight: '30px', color: 'rgba(0,0,0,0.85)', marginLeft: 0 }}>QATEST Ch09Driver</span>
            <Tag color="success" style={{ fontSize: 12, lineHeight: '18px', padding: '0 7px', marginLeft: -1, fontFamily: REF_FONT }}>Active</Tag>
          </div>
          <Space size={7.5} style={{ marginTop: 1 }}>
            <Button style={{ height: 32, width: 96, fontSize: 14, fontFamily: REF_FONT, color: 'rgba(0,0,0,0.75)' }}>
              Actions <DownOutlined style={{ fontSize: 11 }} />
            </Button>
            <Button type="primary" style={{ height: 32, width: 54, fontSize: 14, fontFamily: REF_FONT, padding: 0 }}>Edit</Button>
          </Space>
        </div>

        <div style={{ fontSize: 20, fontWeight: 600, lineHeight: '27.5px', color: 'rgba(0,0,0,0.80)', marginTop: 17 }}>Basic Information</div>

        <div style={{ marginTop: 16.5 }}>
          <Row>
            <Field name="Hiring Company"><V>Westpoint Transit</V></Field>
            <Field name="Employment Eligibility"><V>Citizen</V></Field>
          </Row>
          <div style={{ height: 23 }} />
          <Row height={75}>
            <Field name="Employment Type"><V>Full-Time</V></Field>
            <Field name="Probation Status">
              <Tag style={{ marginTop: 7.5, height: 22.5, lineHeight: '20.5px', fontSize: 13, fontWeight: 600, padding: '0 7.5px', color: 'rgba(0,0,0,0.78)', background: '#f5f5f5', borderColor: '#e8e8e8', fontFamily: REF_FONT }}>Not Applicable</Tag>
            </Field>
          </Row>
          <div style={{ height: 23 }} />
          <Row>
            <Field name="Job Title"><V>QATEST Bus Driver</V></Field>
            <Field name="Department"><V>Digital</V></Field>
          </Row>
          <div style={{ height: 23 }} />
          <Row>
            <Field name="Access Role"><V>Operations Executive</V></Field>
            <Field name="Last Login"><V>-</V></Field>
          </Row>
          <div style={{ height: 23 }} />
          <Row>
            <Field name="Mobile Number"><V>+65 90009001</V></Field>
            <Field name="Email"><V>qatest.ch09@example.com</V></Field>
          </Row>
          <div style={{ height: 23 }} />
          <Row divider={false} height={64}>
            <Field name="Emergency Contact">
              <V>+6591110000</V>
              <div style={sub}>QATEST Emergency (Spouse)</div>
            </Field>
          </Row>
        </div>

        <div style={{ fontSize: 20, fontWeight: 600, lineHeight: '27.5px', color: 'rgba(0,0,0,0.80)', marginTop: 57.5 }}>Additional Information</div>
        <div style={{ marginTop: 18 }}>
          <Row height={89.5}>
            <Field name="Last Updated On">
              <V>14 Dec 2026, 11:15 pm</V>
              <div style={{ ...value, fontSize: 14, lineHeight: '18px', marginTop: 0, color: 'rgba(0,0,0,0.40)' }}>7 days ago</div>
            </Field>
            <Field name="Last Updated By"><V>-</V></Field>
          </Row>
        </div>
      </Drawer>
    </div>
  )
}
