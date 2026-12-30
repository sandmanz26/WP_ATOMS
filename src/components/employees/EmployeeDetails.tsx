// Employee quick view (drawer, 600) and full details page. UAT_SPEC.md gives the drawer's size and its
// "See full details", Actions and Edit; the field list and the Actions entry are assumptions.

import { Button, Dropdown, Modal, Tag, Tooltip } from 'antd'
import type { MenuProps } from 'antd'
import { DownOutlined } from '@ant-design/icons'
import { DetailDrawer, DetailGrid, DetailSection, TwoLine } from '../uat'
import { fmtDate, fromNow, fullName, type Employee, type EmploymentStatus } from './employeesData'
import './employees.css'

export const EmployeeStatusTag = ({ status }: { status: EmploymentStatus }) => <Tag color={status === 'Draft' ? 'processing' : 'success'}>{status}</Tag>

const dated = (iso?: string) => (iso ? <TwoLine main={fmtDate(iso)} sub={fromNow(iso)} /> : '-')
const date = (iso?: string) => (iso ? fmtDate(iso) : '-')

function sections(e: Employee) {
  return [
    {
      title: 'Basic Information',
      items: [
        { label: 'Full Name', value: fullName(e) },
        { label: 'Employment Eligibility', value: e.eligibility },
        { label: 'Mobile Number', value: e.mobile ? `+65 ${e.mobile}` : '-' },
        { label: 'Email', value: e.email || '-' },
        { label: 'Driver Profile Required', value: e.driverProfileRequired ? 'Yes' : 'No' },
        { label: 'Vocational Licence Expiry', value: date(e.vocationalLicenceExpiry) },
      ],
    },
    {
      title: 'Employment',
      items: [
        { label: 'Hiring Company', value: e.hiringCompany || '-' },
        { label: 'Department', value: e.department || '-' },
        { label: 'Job Title', value: e.jobTitle || '-' },
        { label: 'Access Role', value: e.accessRole || '-' },
        { label: 'Probation End Date', value: date(e.probationEnd) },
      ],
    },
    {
      title: 'Additional Information',
      items: [{ label: 'Last Login', value: dated(e.lastLogin) }, { label: 'Last Updated On', value: dated(e.updatedOn) }],
    },
  ]
}

/** The Actions menu, shared by the drawer and the page. Only a draft can be deleted. */
export function useEmployeeActions(onDelete: (e: Employee) => void) {
  const [modal, holder] = Modal.useModal()
  const menu = (e: Employee): MenuProps => {
    const draft = e.status === 'Draft'
    return {
      items: [{
        key: 'delete', danger: draft, disabled: !draft,
        label: draft ? 'Delete Employee' : <Tooltip title="Only draft employees can be deleted" placement="left"><span>Delete Employee</span></Tooltip>,
      }],
      onClick: () => modal.confirm({
        title: `Delete ${fullName(e)}?`, content: 'This draft employee will be removed. This cannot be undone.',
        okText: 'Delete', okButtonProps: { danger: true }, onOk: () => onDelete(e),
      }),
    }
  }
  return [menu, holder] as const
}

interface Props { menu: (e: Employee) => MenuProps; onEdit: (e: Employee) => void }

export function EmployeeDrawer({ employee: e, open, onClose, onFull, menu, onEdit }: Props & { employee?: Employee; open: boolean; onClose: () => void; onFull: () => void }) {
  return (
    <DetailDrawer
      titleSize={22}
      facts={e && [{ label: 'Job Title', value: e.jobTitle }, { label: 'Department', value: e.department }, { label: 'Mobile Number', value: e.mobile && `+65 ${e.mobile}` }]}
      open={open} onClose={onClose} onFull={onFull} title={e && fullName(e)} status={e && <EmployeeStatusTag status={e.status} />}
      actions={e && menu(e)} onEdit={() => e && onEdit(e)}
    >
      {e && sections(e).map((s) => <DetailSection key={s.title} title={s.title}><DetailGrid items={s.items} /></DetailSection>)}
    </DetailDrawer>
  )
}

export function EmployeeDetailPage({ employee: e, menu, onEdit }: Props & { employee: Employee }) {
  return (
    <div className="u-page">
      <div className="emp-head">
        <h1>{fullName(e)}</h1>
        <EmployeeStatusTag status={e.status} />
        <div>
          <Dropdown menu={menu(e)} trigger={['click']} placement="bottomRight"><Button>Actions <DownOutlined /></Button></Dropdown>
          <Button type="primary" onClick={() => onEdit(e)}>Edit</Button>
        </div>
      </div>
      {sections(e).map((s) => <div key={s.title} className="emp-card"><DetailSection title={s.title}><DetailGrid items={s.items} /></DetailSection></div>)}
    </div>
  )
}
