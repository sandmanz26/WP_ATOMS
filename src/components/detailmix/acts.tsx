// The buttons of a drawer or details page header (user, 24 Dec 2026: a long name leaves no room for up to three of them).
// The theme says where they stand (`actsAt`, placed by `Head` and `Shell` in blocks.tsx) and how they look (`actsAs`).
import { useContext, type ReactNode } from 'react'
import { Button, Dropdown, Space, Tooltip, type MenuProps } from 'antd'
import { CheckOutlined, DownOutlined, EditOutlined, EllipsisOutlined } from '@ant-design/icons'
import { THEME } from './theme'
import { Joined, JoinedWays, useFullItem } from './ways'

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
  const full = useFullItem()
  const ways = useContext(Joined)
  // One group with "See full details" and close, when the theme puts them together.
  const group = (buttons: ReactNode) => (ways ? <div className="dm-acts" data-ways="joined"><Space.Compact>{buttons}<JoinedWays ways={ways} /></Space.Compact></div> : <div className="dm-acts">{buttons}</div>)
  const { extra, edit, open, onOpenChange } = set
  // The module's own handler does not know this line.
  const menu: MenuProps = full ? { ...set.menu, items: [full, { type: 'divider' }, ...(set.menu.items ?? [])], onClick: (e) => { if (e.key !== full.key) set.menu.onClick?.(e) } } : set.menu
  const size = look === 'small' ? 'small' as const : undefined
  const drop = (m: MenuProps, button: ReactNode, mine = true) => <Dropdown menu={m} trigger={['click']} placement="bottomRight" {...(mine && { open, onOpenChange })}>{button}</Dropdown>
  const more = (tip: ReactNode, props = {}) => drop(menu, <Button icon={<EllipsisOutlined className="dm-dots" />} aria-label="Actions" title={tip ? undefined : 'Actions'} {...props} />)
  const editing = (text: boolean) => {
    const b = <Button type="primary" size={size} disabled={edit.disabled} onClick={edit.onClick} icon={text ? undefined : <EditOutlined />} aria-label={text ? undefined : 'Edit'} title={text ? undefined : 'Edit'}>{text && <>Edit{edit.menu && <> <DownOutlined /></>}</>}</Button>
    return edit.menu ? drop(edit.menu, b, false) : b
  }
  if (look === 'one') return group(drop(merged({ ...set, menu }), <Button type="primary">Actions <DownOutlined /></Button>))
  if (look === 'join') return ways ? group(<>{editing(true)}{more(null, { type: 'primary' })}</>) : <div className="dm-acts"><Space.Compact>{editing(true)}{more(null, { type: 'primary' })}</Space.Compact></div>
  if (look === 'menu') return group(<>{more(null)}{editing(true)}</>)
  if (look === 'icons') return group(<>{extra && <Tooltip title={extra.label}><Button icon={<CheckOutlined />} aria-label={extra.label} onClick={extra.onClick} /></Tooltip>}{more(null)}{editing(false)}</>)
  return group(
    <>
      {extra && <Button size={size} onClick={extra.onClick}>{extra.label}</Button>}
      {drop(menu, <Button size={size} className="dx-menu">Actions <DownOutlined /></Button>)}
      {editing(true)}
    </>,
  )
}
