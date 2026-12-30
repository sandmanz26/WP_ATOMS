// Actions of a row of a listing, see ./listMix `actions` and `confirm`. The original table has none.
import { Fragment, useRef, useState, type ReactNode } from 'react'
import { Button, Dropdown, Modal, Popconfirm, Tooltip, type ButtonProps, type MenuProps, type TableProps } from 'antd'
import { DeleteOutlined, ExclamationCircleFilled, MoreOutlined } from '@ant-design/icons'
import { ConfirmDelete } from '../trips/TripParts'
import type { ListMix } from './listMix'
import type { RowActs } from './types'
import './rowactions.css'

type Look = NonNullable<ListMix['actions']>

/** What goes when the record is deleted. */
const Facts = ({ facts }: { facts: [string, ReactNode][] }) => <dl className="tl-facts">{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>

function RowActions({ look, confirm, acts: { name, items, more = [], remove: del } }: { look: Look; confirm: ListMix['confirm']; acts: RowActs }) {
  const [confirming, setConfirming] = useState(false)
  const cancelRef = useRef<HTMLButtonElement>(null)
  const [first, ...rest] = items
  const question = `Are you sure you want to delete ${name}?`
  const ask = () => setConfirming(true)
  const cancel = () => setConfirming(false)
  const remove = () => { setConfirming(false); del?.run() }
  const gone = del?.gone ?? ''
  const text = <><p style={{ marginTop: 0 }}>{gone} To proceed, please select Delete.</p><p>Are you sure you want to continue?</p></>
  const dialog = { open: confirming, onCancel: cancel, onOk: remove, title: question }

  /** Around the button that leads to Delete: the small question opens there. */
  const anchor = (button: ReactNode) => (confirm !== 'small' || !del ? button : (
    <Popconfirm
      open={confirming} onOpenChange={(o) => { if (!o) cancel() }} placement={look === 'front' ? 'bottomLeft' : 'bottomRight'} overlayClassName="tl-ask"
      title={question} description={gone} okText="Delete" okButtonProps={{ danger: true }} cancelText="Cancel" cancelButtonProps={{ ref: cancelRef } as ButtonProps} onConfirm={remove}
      afterOpenChange={(o) => { if (o) cancelRef.current?.focus({ preventScroll: true }) }}
    ><span className="tl-anchor">{button}</span></Popconfirm>
  ))
  const icon = (label: string, glyph: ReactNode, onClick: () => void, className?: string) => (
    <Tooltip title={label}><Button type="text" className={className} icon={glyph} aria-label={`${label}, ${name}`} onClick={onClick} /></Tooltip>
  )
  const shown = look === 'both' || look === 'button'
  const menu: MenuProps = {
    items: [
      ...(shown ? rest : items).map(({ icon: _, ...a }) => a), ...more,
      ...(del ? [{ type: 'divider' as const }, { key: 'delete', label: 'Delete', danger: true, onClick: ask }] : []),
    ],
  }
  const link = <Button type="link" className="tl-act-edit" aria-label={`${first.label}, ${name}`} onClick={first.onClick}>{first.label}</Button>
  return (
    <div className="tl-acts" onKeyDown={(e) => { if (e.key === 'Escape' && confirm === 'small') cancel() }}>
      {look === 'icons' || look === 'hover' || look === 'float' ? <>
        {items.map((a) => <Fragment key={a.key}>{icon(a.label, a.icon, a.onClick)}</Fragment>)}
        {del && anchor(icon('Delete', <DeleteOutlined />, ask, 'tl-act-del'))}
      </> : look === 'text' ? <>
        {link}
        {del && anchor(<Button type="text" className="tl-act-del tl-act-word" aria-label={`Delete, ${name}`} onClick={ask}>Delete</Button>)}
      </> : <>
        {look === 'both' && link}
        {look === 'button' && <Button size="small" className="tl-act-btn" aria-label={`${first.label}, ${name}`} onClick={first.onClick}>{first.label}</Button>}
        {menu.items!.length > 0 && anchor(
          <Dropdown trigger={['click']} placement={look === 'front' ? 'bottomLeft' : 'bottomRight'} menu={menu}>
            <Button type="text" icon={<MoreOutlined />} aria-label={`More actions, ${name}`} aria-haspopup="menu" />
          </Dropdown>,
        )}
      </>}
      {!del ? null : confirm === 'center' ? (
        <Modal
          {...dialog} width={416} centered closable={false} className="tl-center" okText="Delete" okButtonProps={{ danger: true }}
          title={<><ExclamationCircleFilled />{question}</>}
        >{text}</Modal>
      ) : confirm !== 'small' && <ConfirmDelete {...dialog}>{confirm === 'facts' && del.facts && <Facts facts={del.facts} />}{text}</ConfirmDelete>}
    </div>
  )
}

const WIDTH: Record<Look, number> = { icons: 112, hover: 112, menu: 84, both: 96, text: 116, button: 100, front: 48, float: 1 }

/** The Actions column for `look`, or none. `sample`: one row's actions, for the width. */
export function actionsColumn<T>(look: ListMix['actions'], confirm: ListMix['confirm'], acts: (row: T) => RowActs, sample?: RowActs): NonNullable<TableProps<T>['columns']> {
  if (!look) return []
  // "See details" is longer than "Edit".
  const long = ['both', 'text', 'button'].includes(look) && (sample?.items[0]?.label.length ?? 0) > 4 ? 48 : 0
  return [{
    title: look === 'front' || look === 'float' ? <span className="tl-sr">Actions</span> : 'Actions',
    key: 'actions', width: look === 'float' && matchMedia('(hover: none)').matches ? 112 : WIDTH[look] + long, fixed: look === 'front' ? 'left' : 'right', className: `tl-actions is-${look}`,
    // On the whole cell: a near miss must not open the drawer, and clicks in the menu and dialog bubble up to here.
    onCell: () => ({ onClick: (e) => e.stopPropagation() }),
    render: (_, row) => <RowActions look={look} confirm={confirm} acts={acts(row)} />,
  }]
}
