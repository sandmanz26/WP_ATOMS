import { useEffect, useState, type ReactNode } from 'react'
import { Avatar, Button, Dropdown, Select, type MenuProps } from 'antd'
import { BellFilled, DownOutlined, MenuFoldOutlined, MenuUnfoldOutlined, QuestionCircleFilled, SearchOutlined } from '@ant-design/icons'
import type { AppPage } from '@/App'
import CommandPalette from './CommandPalette'

import { GLOBAL } from './globalMix'

/** Global top bar, copied from UAT (UAT_SPEC.md, Shell); ./globalMix changes it. Help and the bell open nothing in UAT either. */

const USER = { initials: 'HE', name: 'HR Executive', email: 'hr.executive@example.com' }

const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))

export default function AppTopBar({ collapsed, onToggle, onNavigate, nav, title }: { /** The breadcrumb, when it stands here. */ nav?: ReactNode; /** The page's title, when it stands here. */ title?: ReactNode; collapsed: boolean; onToggle: () => void; onNavigate?: (p: AppPage) => void }) {
  const [searching, setSearching] = useState(false)
  const { surface, items } = GLOBAL.use()

  useEffect(() => {
    const on = (e: KeyboardEvent) => {
      const k = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k'
      if (!k && !(e.key === '/' && !typing(e.target))) return
      e.preventDefault()
      setSearching(true)
    }
    window.addEventListener('keydown', on)
    return () => window.removeEventListener('keydown', on)
  }, [])

  const find = <Button className="shell-find" icon={<SearchOutlined />} aria-label="Search" onClick={() => setSearching(true)}>{items === 'icons' ? null : 'Search…'}</Button>
  const less = items === 'less'
  const menu: MenuProps['items'] = [
    { key: 'profile', label: 'Profile' },
    ...(less ? [{ key: 'language', label: 'Language', children: [{ key: 'en', label: 'English' }, { key: 'zh', label: 'Chinese' }] }, { key: 'help', label: 'Help' }] : []),
    { key: 'logout', label: 'Log out' },
  ]
  return (
    <header className="shell-top" data-surface={surface} data-items={items}>
      <Button className="shell-toggle" type="text" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />} onClick={onToggle} />
      {title && <h1 className="shell-top-title">{title}</h1>}
      {nav}
      {(items === 'center' || items === 'wide') && find}
      <div>
        {items !== 'center' && items !== 'wide' && find}
        {!less && <Select aria-label="Language" defaultValue="en" style={{ width: 87.4 }} popupMatchSelectWidth options={[{ value: 'en', label: 'English' }, { value: 'zh', label: 'Chinese' }]} />}
        {!less && <QuestionCircleFilled />}
        <BellFilled />
        <hr />
        <Dropdown
          trigger={['click']}
          placement="bottomRight"
          menu={{ items: menu }}
          popupRender={(menu) => (
            <div className="shell-user-menu">
              <header>
                <Avatar style={{ background: 'rgba(37, 42, 49, 0.25)' }}>{USER.initials}</Avatar>
                <div><b>{USER.name}</b><small>{USER.email}</small></div>
              </header>
              {menu}
            </div>
          )}
        >
          <button type="button" className="shell-user" aria-label="Account menu">
            <Avatar style={{ background: 'rgba(37, 42, 49, 0.25)', fontSize: 14 }}>{USER.initials}</Avatar>
            {items === 'name' && <span>{USER.name}</span>}
            <DownOutlined />
          </button>
        </Dropdown>
      </div>
      <CommandPalette open={searching} onClose={() => setSearching(false)} onNavigate={onNavigate} />
    </header>
  )
}
