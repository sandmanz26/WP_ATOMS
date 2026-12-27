// Actions of a row of the Trips table, see ./listMix `actions` and `confirm`. The original table has none.
import { useRef, useState, type ReactNode } from 'react'
import { Button, Dropdown, Modal, Popconfirm, Tooltip, message, type ButtonProps, type MenuProps } from 'antd'
import { DeleteOutlined, EditOutlined, ExclamationCircleFilled, HistoryOutlined, MoreOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import type { AppPage } from '@/App'
import { setReviewed } from '../drawerux/parts'
import { ConfirmDelete } from '../TripParts'
import { deleteTrip, fmtRange, fmtTime, tripName, type Trip } from '../tripsData'
import type { ListMix } from './listMix'
import './rowactions.css'

export interface RowActionsProps { onNavigate: (page: AppPage) => void; onChanged: () => void; onDeleted: () => void; /** How Delete asks, see listMix `confirm`. */ confirm?: ListMix['confirm'] }
type Look = NonNullable<ListMix['actions']>

const GONE = 'This trip will be permanently deleted.'
const ASK = <><p style={{ marginTop: 0 }}>{GONE} To proceed, please select Delete.</p><p>Are you sure you want to continue?</p></>

/** What goes when the trip is deleted. */
function Facts({ trip }: { trip: Trip }) {
  const drivers = [...new Set(trip.schedules.flatMap((s) => s.drivers.map((d) => d.name)))]
  const facts: [string, ReactNode][] = [
    ['Customer Code', trip.customerCode ?? '-'], ['Route Code', trip.route?.code ?? '-'],
    ['Dates', fmtRange(trip)], ['Start Time', fmtTime(trip.startTime)],
    ['Schedules', trip.schedules.length], ['Driver', drivers.length > 2 ? `${drivers.slice(0, 2).join(', ')}, +${drivers.length - 2} more` : drivers.join(', ') || 'Unassigned'],
  ]
  return <dl className="tl-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
}

function RowActions({ look, trip, confirm, onNavigate, onChanged, onDeleted }: RowActionsProps & { look: Look; trip: Trip }) {
  const [confirming, setConfirming] = useState(false)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const name = tripName(trip)
  const question = `Are you sure you want to delete ${name}?`
  const edit = () => onNavigate({ type: 'trip-edit', tripId: trip.id })
  const history = () => onNavigate({ type: 'trip-history', tripId: trip.id })
  const ask = () => setConfirming(true)
  const cancel = () => setConfirming(false)
  const remove = () => {
    deleteTrip(trip.id)
    setConfirming(false)
    message.success(`${name} has been deleted`)
    onDeleted()
  }
  const dialog = { open: confirming, onCancel: cancel, onOk: remove, title: question }

  /** Around the button that leads to Delete: the small question opens there. */
  const anchor = (button: ReactNode) => (confirm !== 'small' ? button : (
    <Popconfirm
      open={confirming} onOpenChange={(o) => { if (!o) cancel() }} placement={look === 'front' ? 'bottomLeft' : 'bottomRight'} overlayClassName="tl-ask"
      title={question} description={GONE} okText="Delete" okButtonProps={{ danger: true }} cancelText="Cancel" cancelButtonProps={{ ref: cancelRef } as ButtonProps} onConfirm={remove}
      afterOpenChange={(o) => { if (o) cancelRef.current?.focus({ preventScroll: true }) }}
    ><span className="tl-anchor">{button}</span></Popconfirm>
  ))
  const icon = (label: string, glyph: ReactNode, onClick: () => void, className?: string) => (
    <Tooltip title={label}><Button type="text" className={className} icon={glyph} aria-label={`${label}, ${name}`} onClick={onClick} /></Tooltip>
  )
  const hasEdit = look === 'both' || look === 'button'
  const menu: MenuProps = {
    items: [
      ...(hasEdit ? [] : [{ key: 'edit', label: 'Edit', onClick: edit }]),
      { key: 'history', label: 'View Change History', onClick: history },
      ...(trip.needsReview ? [{ key: 'review', label: 'Set as Reviewed', onClick: () => setReviewed(trip, { trip, onChanged, onNavigate } as Parameters<typeof setReviewed>[1], () => {}) }] : []),
      { type: 'divider' },
      { key: 'delete', label: 'Delete', danger: true, onClick: ask },
    ],
  }
  const link = <Button type="link" className="tl-act-edit" aria-label={`Edit, ${name}`} onClick={edit}>Edit</Button>
  return (
    <div className="tl-acts" onKeyDown={(e) => { if (e.key === 'Escape' && confirm === 'small') cancel() }}>
      {look === 'icons' || look === 'hover' || look === 'float' ? <>
        {icon('Edit', <EditOutlined />, edit)}
        {icon('View Change History', <HistoryOutlined />, history)}
        {anchor(icon('Delete', <DeleteOutlined />, ask, 'tl-act-del'))}
      </> : look === 'text' ? <>
        {link}
        {anchor(<Button type="text" className="tl-act-del tl-act-word" aria-label={`Delete, ${name}`} onClick={ask}>Delete</Button>)}
      </> : <>
        {look === 'both' && link}
        {look === 'button' && <Button size="small" className="tl-act-btn" aria-label={`Edit, ${name}`} onClick={edit}>Edit</Button>}
        {anchor(
          <Dropdown trigger={['click']} placement={look === 'front' ? 'bottomLeft' : 'bottomRight'} menu={menu}>
            <Button type="text" icon={<MoreOutlined />} aria-label={`More actions, ${name}`} aria-haspopup="menu" />
          </Dropdown>,
        )}
      </>}
      {confirm === 'center' ? (
        <Modal
          {...dialog} width={416} centered closable={false} className="tl-center" okText="Delete" okButtonProps={{ danger: true }}
          title={<><ExclamationCircleFilled />{question}</>}
        >{ASK}</Modal>
      ) : confirm !== 'small' && <ConfirmDelete {...dialog}>{confirm === 'facts' && <Facts trip={trip} />}{ASK}</ConfirmDelete>}
    </div>
  )
}

const WIDTH: Record<Look, number> = { icons: 112, hover: 112, menu: 84, both: 96, text: 116, button: 100, front: 48, float: 1 }

/** The Actions column for `look`, or none. */
export function actionsColumn(look: ListMix['actions'], p: RowActionsProps): ColumnsType<Trip> {
  if (!look) return []
  return [{
    title: look === 'front' || look === 'float' ? <span className="tl-sr">Actions</span> : 'Actions',
    key: 'actions', width: look === 'float' && matchMedia('(hover: none)').matches ? 112 : WIDTH[look], fixed: look === 'front' ? 'left' : 'right', className: `tl-actions is-${look}`,
    // On the whole cell: a near miss must not open the drawer, and clicks in the menu and dialog bubble up to here.
    onCell: () => ({ onClick: (e) => e.stopPropagation() }),
    render: (_, t) => <RowActions look={look} trip={t} {...p} />,
  }]
}
