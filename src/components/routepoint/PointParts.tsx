// Pieces shared by the drawer and the details page: the Actions menu with its
// delete dialogs (MOVE-745), the Linked Routes dialog and the point's fields.

import { useEffect, useState, type ReactNode } from 'react'
import { App, Button, Dropdown, Modal, Typography, type MenuProps } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import { DownOutlined } from '@ant-design/icons'
import { HeadActs, type ActSet } from '../detailmix/acts'
import { agoLabel, deletePoint, fmtDateTime, nameLabel, type LinkedRoute, type RoutePoint } from './routePointData'

const { Paragraph } = Typography

function LinkedRoutesTable({ routes }: { routes: LinkedRoute[] }) {
  return (
    <Table<LinkedRoute>
      rowKey="routeCode" pagination={false} dataSource={routes} locale={{ emptyText: 'No linked routes' }}
      columns={[
        { title: 'Client Code', dataIndex: 'clientCode', width: '30%' },
        { title: 'Route Code', dataIndex: 'routeCode', width: '24%' },
        { title: 'Bus Label', dataIndex: 'busLabel', width: '21%' },
        { title: 'Route Status', dataIndex: 'status' },
      ]}
    />
  )
}

/** Opened from the Linked Routes count in the listing (MOVE-737 asks for an accordion or a modal). */
export function LinkedRoutesModal({ point, onClose }: { point: RoutePoint | null; onClose: () => void }) {
  return (
    <Modal open={!!point} title="Linked Routes" width={800} centered onCancel={onClose} footer={null} destroyOnHidden className="rp-linked">
      {point && <><h4>{point.description}</h4><LinkedRoutesTable routes={point.routes} /></>}
    </Modal>
  )
}

export function PointActions({ point, open, onDeleted, onHistory, edit }: { /** With it, Edit and the menu stand together as the theme has them. */ edit?: ActSet['edit']; point: RoutePoint; open?: boolean; onDeleted: () => void; onHistory: () => void }) {
  const { message } = App.useApp()
  const [dialog, setDialog] = useState(false)
  // Stories open the menu after the drawer has slid in, so it is placed under the button.
  const [shown, setShown] = useState(false)
  useEffect(() => { if (open) { const t = window.setTimeout(() => setShown(true), 320); return () => clearTimeout(t) } }, [open])
  const inUse = point.routes.length > 0
  const close = () => setDialog(false)
  const menu: MenuProps = {
    items: [{ key: 'delete', label: 'Delete', danger: true }, { type: 'divider' }, { key: 'history', label: 'View Change History' }],
    onClick: ({ key }) => (key === 'delete' ? setDialog(true) : onHistory()),
  }
  const remove = () => {
    deletePoint(point.id)
    message.success('Route point deleted successfully')
    close()
    onDeleted()
  }
  return (
    <>
      {edit ? <HeadActs menu={menu} edit={edit} open={open ? shown : undefined} /> : <Dropdown trigger={['click']} open={open ? shown : undefined} placement="bottomLeft" menu={menu}>
        <Button style={open ? { borderColor: '#4096ff', color: '#4096ff' } : undefined}>Actions <DownOutlined /></Button>
      </Dropdown>}
      <Modal
        open={dialog} onCancel={close} destroyOnHidden
        title={inUse ? 'Unable to delete point' : 'Delete point'}
        footer={inUse
          ? <Button onClick={close}>Cancel</Button>
          : [<Button key="c" onClick={close}>Cancel</Button>, <Button key="d" type="primary" danger onClick={remove}>Delete</Button>]}
      >
        {inUse ? (
          <>
            <Paragraph>{point.description} is currently in use by existing routes. Only points not in use by any routes can be deleted.</Paragraph>
            <Paragraph style={{ marginBottom: 0 }}>Linked routes: {point.routes.map((r, i) => <span key={r.routeCode}>{i > 0 && ', '}<a onClick={() => message.info('Routes is a separate module')}>{r.routeCode}</a></span>)}</Paragraph>
          </>
        ) : (
          <>
            <Paragraph>There are currently no routes using {point.description}. Once deleted, this point will no longer be available for use in any route.</Paragraph>
            <Paragraph style={{ marginBottom: 0 }}>To proceed, please select Delete.</Paragraph>
          </>
        )}
      </Modal>
    </>
  )
}

type FieldItem = [string, ReactNode]

function Fields({ items }: { items: FieldItem[] }) {
  return <dl className="rp-fields">{items.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value || '-'}</dd></div>)}</dl>
}

/** Address, town and landmark. Coordinates are not listed (as in UAT): the map shows the place and Edit has them. */
export function pointItems(point: RoutePoint): FieldItem[] {
  const t = point.landmarkType
  const items: FieldItem[] = [['Address', point.address], ['Town', point.town], ['Landmark Type', t]]
  if (t === 'Other') items.push(['Other Details', point.name])
  else if (t === 'Roadside') items.push(['Roadside Details', [point.roadsidePrefix, point.roadsideSuffix].filter(Boolean).join(' ')])
  else items.push([nameLabel(t), point.name])
  if (t === 'Building') items.push(['Additional Details', point.buildingDetail])
  if (point.image) items.push(['Point Image', <img src={point.image} alt="Point" style={{ maxWidth: 160, borderRadius: 6 }} />])
  return items
}
export const PointFields = ({ point }: { point: RoutePoint }) => <Fields items={pointItems(point)} />

export function auditItems(point: RoutePoint): FieldItem[] {
  const on = (iso: string) => <>{fmtDateTime(iso)}<small>{agoLabel(iso)}</small></>
  return [['Last Updated On', on(point.updated.on)], ['Last Updated By', point.updated.by], ['Created On', on(point.created.on)], ['Created By', point.created.by]]
}
export const PointAudit = ({ point }: { point: RoutePoint }) => <div className="rp-audit"><Fields items={auditItems(point)} /></div>
