// The buttons of a drawer or details page header (user, 24 Dec 2026: a long name leaves no room for up to three of them).
// The theme says where they stand (`actsAt`, placed by `Head` and `Shell` in blocks.tsx) and how they look (`actsAs`).
import type { ReactNode } from 'react'
import { Button, Dropdown, Space, Tooltip, type MenuProps } from 'antd'
import { CheckOutlined, DownOutlined, EditOutlined, EllipsisOutlined } from '@ant-design/icons'
import { THEME } from './theme'

export interface ActSet {
  /** A button of its own. Its action has to be in `menu` too: most looks show only Edit and the menu. */
  extra?: { label: string; onClick: () => void }
  menu: MenuProps
  /** Edit opens a page, or a menu when there is more than one thing to edit. */
  edit: { onClick?: () => void; menu?: MenuProps; disabled?: boolean }
  open?: boolean; onOpenChange?: (o: boolean) => void
}
type Items = NonNullable<MenuProps['items']>
const EDIT = 'edit:'
/** Edit on top of the other actions, in one menu. */
function merged({ menu, edit }: ActSet): MenuProps {
  const own: Items = edit.menu
    ? [{ type: 'group', label: 'Edit', children: (edit.menu.items ?? []).map((x) => (x && 'key' in x ? { ...x, key: EDIT + String(x.key) } : x)) as Items }]
    : [{ key: EDIT, label: 'Edit', disabled: edit.disabled, onClick: edit.onClick }]
  return {
    items: [...own, { type: 'divider' }, ...(menu.items ?? [])],
    onClick: (e) => { if (!e.key.startsWith(EDIT)) menu.onClick?.(e); else edit.menu?.onClick?.({ ...e, key: e.key.slice(EDIT.length) }) },
  }
}

export function HeadActs(set: ActSet) {
  const { actsAs: look } = THEME.use().mix
  const { extra, menu, edit, open, onOpenChange } = set
  const size = look === 'small' ? 'small' as const : undefined
  const drop = (m: MenuProps, button: ReactNode, mine = true) => <Dropdown menu={m} trigger={['click']} placement="bottomRight" {...(mine && { open, onOpenChange })}>{button}</Dropdown>
  const more = (tip: ReactNode, props = {}) => drop(menu, <Button icon={<EllipsisOutlined />} aria-label="Actions" title={tip ? undefined : 'Actions'} {...props} />)
  const editing = (text: boolean) => {
    const b = <Button type="primary" size={size} disabled={edit.disabled} onClick={edit.onClick} icon={text ? undefined : <EditOutlined />} aria-label={text ? undefined : 'Edit'} title={text ? undefined : 'Edit'}>{text && <>Edit{edit.menu && <> <DownOutlined /></>}</>}</Button>
    return edit.menu ? drop(edit.menu, b, false) : b
  }
  if (look === 'one') return <div className="dm-acts">{drop(merged(set), <Button type="primary">Actions <DownOutlined /></Button>)}</div>
  if (look === 'join') return <div className="dm-acts"><Space.Compact>{editing(true)}{more(null, { type: 'primary' })}</Space.Compact></div>
  if (look === 'menu') return <div className="dm-acts">{more(null)}{editing(true)}</div>
  if (look === 'icons') return <div className="dm-acts">{extra && <Tooltip title={extra.label}><Button icon={<CheckOutlined />} aria-label={extra.label} onClick={extra.onClick} /></Tooltip>}{more(null)}{editing(false)}</div>
  return (
    <div className="dm-acts">
      {extra && <Button size={size} onClick={extra.onClick}>{extra.label}</Button>}
      {drop(menu, <Button size={size} className="dx-menu">Actions <DownOutlined /></Button>)}
      {editing(true)}
    </div>
  )
}
