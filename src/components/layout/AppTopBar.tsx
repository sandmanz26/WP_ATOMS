import { useEffect, useState, type ReactNode } from 'react'
import { Avatar, Button, Dropdown, Select } from 'antd'
import { BellFilled, DownOutlined, MenuFoldOutlined, MenuUnfoldOutlined, QuestionCircleFilled, SearchOutlined } from '@ant-design/icons'
import type { AppPage } from '@/App'
import CommandPalette from './CommandPalette'

/** Global top bar, copied from UAT (UAT_SPEC.md, Shell). Help and the bell open nothing in UAT either. */
export const TOP_BAR_HEIGHT = 53

const USER = { initials: 'HE', name: 'HR Executive', email: 'hr.executive@example.com' }

const typing = (t: EventTarget | null) => t instanceof HTMLElement && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))

export default function AppTopBar({ collapsed, onToggle, onNavigate, nav }: { /** Breadcrumb of a themed details page. */ nav?: ReactNode; collapsed: boolean; onToggle: () => void; onNavigate?: (p: AppPage) => void }) {
  const [searching, setSearching] = useState(false)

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

  return (
    <header className="shell-top">
      <Button className="shell-toggle" type="text" aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'} icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />} onClick={onToggle} />
      {nav}
      <div>
        <Button className="shell-find" icon={<SearchOutlined />} onClick={() => setSearching(true)}>Search…</Button>
        <Select aria-label="Language" defaultValue="en" style={{ width: 87.4 }} popupMatchSelectWidth options={[{ value: 'en', label: 'English' }, { value: 'zh', label: 'Chinese' }]} />
        <QuestionCircleFilled />
        <BellFilled />
        <hr />
        <Dropdown
          trigger={['click']}
          placement="bottomRight"
          menu={{ items: [{ key: 'profile', label: 'Profile' }, { key: 'logout', label: 'Log out' }] }}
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
            <DownOutlined />
          </button>
        </Dropdown>
      </div>
      <CommandPalette open={searching} onClose={() => setSearching(false)} onNavigate={onNavigate} />
    </header>
  )
}
