import { Fragment, useLayoutEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react'
import { Button, ConfigProvider, Input, Layout, Menu, Typography } from 'antd'
import { HomeOutlined, RollbackOutlined, SearchOutlined } from '@ant-design/icons'
import type { AppPage } from '@/App'
import { appTheme } from '@/theme'
import { PAGE_BG, uatTheme } from '@/uatTheme'
import AppTopBar, { TOP_BAR_HEIGHT } from './AppTopBar'
import { THEME } from '../detailmix/theme'
import { NavInHead, PageNav } from './PageNav'
import { AllTables } from '../trips/tables/TableSwitch'
import { LEAVES, MENU, groupOf, isGroup } from './menu'
import './shell.css'

const { Sider, Content } = Layout

/** Sidebar state outlives a page change: most pages mount their own AppLayout. */
let sidebar = { collapsed: false, open: [] as string[], scroll: 0 }
const listeners = new Set<() => void>()
const setSidebar = (patch: Partial<typeof sidebar>) => { sidebar = { ...sidebar, ...patch }; listeners.forEach((l) => l()) }
const subscribe = (l: () => void) => { listeners.add(l); return () => { listeners.delete(l) } }

interface AppLayoutProps {
  children: React.ReactNode
  activeKey?: string
  breadcrumbLabel?: string
  breadcrumbItems?: string[]
  /**
   * The large heading under the breadcrumb. Leave it unset on pages with their own detail
   * header (a record's name beside a status tag or actions); they render the title themselves.
   */
  pageTitle?: React.ReactNode
  topBarRight?: React.ReactNode
  /** The way back of a details page that follows the theme: its part `nav` decides where this and the breadcrumb stand.
   *  `inHead`: the page draws the theme's header, so they can stand there too. */
  back?: { label: string; onClick: () => void; inHead?: boolean }
  onNavigate?: (page: AppPage) => void
}

export default function AppLayout({
  children,
  activeKey = 'live-tracking-testing-2',
  breadcrumbLabel = 'Live Tracking',
  breadcrumbItems,
  pageTitle,
  topBarRight: right,
  back,
  onNavigate,
}: AppLayoutProps) {
  const { collapsed, open } = useSyncExternalStore(subscribe, () => sidebar)
  const [query, setQuery] = useState('')
  const menuBox = useRef<HTMLDivElement>(null)
  const activeGroup = groupOf(activeKey)

  useLayoutEffect(() => {
    if (activeGroup && !sidebar.open.includes(activeGroup)) setSidebar({ open: [...sidebar.open, activeGroup] })
  }, [activeGroup])
  useLayoutEffect(() => { if (menuBox.current) menuBox.current.scrollTop = sidebar.scroll }, [])

  // "Search menu" filters the menu in place: a matching group keeps all its pages.
  const q = collapsed ? '' : query.trim().toLowerCase()
  const entries = useMemo(() => {
    const hit = (s: string) => s.toLowerCase().includes(q)
    if (!q) return MENU
    return MENU.flatMap((e) => {
      if (!isGroup(e) || hit(e.label)) return hit(e.label) ? [e] : []
      const children = e.children.filter((c) => hit(c.label))
      return children.length ? [{ ...e, children }] : []
    })
  }, [q])
  const items = entries.map((e) => (isGroup(e)
    ? { key: e.key, icon: e.icon, label: e.label, children: e.children.map((c) => ({ key: c.key, label: c.label })) }
    : { key: e.key, icon: e.icon, label: e.label }))

  // Trips keeps its own theme and background while its design is still being explored.
  const isTrips = activeKey === 'trips'
  const bg = isTrips ? '#f5f5f5' : PAGE_BG
  const crumbs = breadcrumbItems ?? [breadcrumbLabel]
  const home = LEAVES.find((l) => l.key === activeKey)
  const theme = THEME.use()
  const at = !back || !theme.on ? 'row' : back.inHead || theme.mix.nav === 'row' ? theme.mix.nav : 'bar'
  const nav = back && { back, crumbs, onFirst: crumbs.length > 1 && home && onNavigate ? () => onNavigate(home.page) : undefined }
  const topBarRight = back ? <Button icon={<RollbackOutlined />} onClick={back.onClick}>{back.label}</Button> : right
  const headH = at !== 'row' ? 0 : topBarRight ? 52 : 42

  return (
    <ConfigProvider theme={uatTheme}>
      <Layout style={{ minHeight: '100vh', background: bg }}>
        <Sider className="shell-sider" theme="light" width={250} collapsedWidth={80} collapsed={collapsed} trigger={null}>
          <div className="shell-logo">{!collapsed && 'ATOMS'}</div>
          {!collapsed && (
            <div className="shell-search">
              <Input prefix={<SearchOutlined />} placeholder="Search menu" allowClear value={query} onChange={(e) => setQuery(e.target.value)} />
            </div>
          )}
          <div className="shell-menu" ref={menuBox} onScroll={(e) => { sidebar.scroll = e.currentTarget.scrollTop }}>
            <Menu
              mode="inline"
              selectedKeys={[activeKey]}
              {...(collapsed ? {} : {
                openKeys: q ? entries.filter(isGroup).map((g) => g.key) : open,
                onOpenChange: (keys: string[]) => { if (!q) setSidebar({ open: keys }) },
              })}
              items={items}
              onClick={({ key }) => { const l = LEAVES.find((x) => x.key === key); if (l) onNavigate?.(l.page) }}
            />
          </div>
        </Sider>

        <Layout style={{ marginLeft: collapsed ? 80 : 250, transition: 'margin-left 0.2s', background: bg }}>
          <AppTopBar collapsed={collapsed} onToggle={() => setSidebar({ collapsed: !collapsed })} onNavigate={onNavigate} nav={at === 'bar' && nav && <PageNav {...nav} />} />
          {at === 'row' && <div className={topBarRight ? 'shell-crumbs has-action' : 'shell-crumbs'} style={{ background: bg }}>
            <nav aria-label="Breadcrumb">
              <HomeOutlined />
              {crumbs.map((c, i) => (
                <Fragment key={i}>
                  <i>/</i>
                  {i === 0 && crumbs.length > 1 && home && onNavigate
                    ? <button type="button" onClick={() => onNavigate(home.page)}>{c}</button>
                    : <span>{c}</span>}
                </Fragment>
              ))}
            </nav>
            {topBarRight}
          </div>}
          {pageTitle && <Typography.Title level={2} className="shell-title">{pageTitle}</Typography.Title>}
          <Content style={{ background: bg, paddingTop: at === 'row' ? undefined : 16, ['--shell-top' as string]: `${TOP_BAR_HEIGHT + headH}px` }}>
            <NavInHead.Provider value={nav && (at === 'head' || at === 'arrow') ? { at, nav } : null}>
            {isTrips
              ? <ConfigProvider theme={{ ...appTheme, inherit: false }}>{children}</ConfigProvider>
              : <div className="uat-page">{children}</div>}
            </NavInHead.Provider>
            <AllTables />
          </Content>
        </Layout>
      </Layout>
    </ConfigProvider>
  )
}
