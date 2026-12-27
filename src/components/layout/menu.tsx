import {
  AccountBookOutlined, AppstoreOutlined, CalendarOutlined, MobileOutlined, SafetyOutlined, ShoppingOutlined, TeamOutlined, UserOutlined,
} from '@ant-design/icons'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'

export interface MenuLeaf { key: string; label: string; path: string; page: AppPage; create?: { path: string; page: AppPage }[] }
export interface MenuGroup { key: string; label: string; icon: React.ReactNode; children: MenuLeaf[] }
export type MenuEntry = MenuGroup | (MenuLeaf & { icon: React.ReactNode })

const mod = (module: ModuleKey): AppPage => ({ type: 'module', module })

/**
 * The UAT sidebar, entry for entry and in UAT's order (UAT_SITE_MAP.md). Screens UAT does not
 * have sit in the last group, so everything above it can be compared one to one.
 */
export const MENU: MenuEntry[] = [
  { key: 'staff', label: 'Staff', icon: <TeamOutlined />, path: '/staff', page: mod('staff') },
  { key: 'account-management', label: 'Account Management', icon: <TeamOutlined />, path: '/account-management', page: mod('account-management') },
  {
    key: 'g-hr', label: 'Human Resources', icon: <UserOutlined />, children: [
      { key: 'employees', label: 'Employees', path: '/employees', page: mod('employees') },
      { key: 'leave', label: 'Leave', path: '/leave', page: { type: 'leave' } },
      { key: 'claims', label: 'Claims', path: '/claims', page: { type: 'claims' } },
    ],
  },
  { key: 'role', label: 'Role', icon: <SafetyOutlined />, path: '/roles-management', page: mod('role') },
  {
    key: 'g-operations', label: 'Operations', icon: <CalendarOutlined />, children: [
      { key: 'operations-calendar', label: 'Operations Calendar', path: '/operations-calendar', page: mod('operations-calendar') },
      { key: 'roster-4', label: 'Roster', path: '/roster', page: { type: 'roster-4' } },
      { key: 'daily-schedule', label: 'Daily Schedule', path: '/schedule-timeline', page: mod('daily-schedule') },
      { key: 'trips', label: 'Trips', path: '/trips', page: { type: 'trips' }, create: [{ path: '/trips/create', page: { type: 'trip-create' } }] },
      { key: 'routes', label: 'Routes', path: '/routes', page: mod('routes') },
      { key: 'route-point', label: 'Route Point Manager', path: '/route-point-manager', page: mod('route-point') },
      { key: 'live-tracking-testing-2', label: 'Live Tracking', path: '/live-tracking', page: { type: 'live-tracking-testing-2' } },
      { key: 'gps-trip-reports', label: 'GPS Trip Reports', path: '/gps-report', page: mod('gps-trip-reports') },
      { key: 'inspection', label: 'Inspection', path: '/inspection', page: mod('inspection') },
      { key: 'incident', label: 'Incidents', path: '/incidents', page: mod('incident') },
      { key: 'subcontractors', label: 'Sub-contractors', path: '/sub-contractors', page: mod('subcontractors') },
      { key: 'subcon-contracts', label: 'Sub-contractor Contracts', path: '/subcon-contracts', page: mod('subcon-contracts') },
      { key: 'subcon-drivers', label: 'Sub-contractor Drivers', path: '/subcontractor-driver', page: mod('subcon-drivers') },
      {
        key: 'fleet', label: 'Fleet', path: '/fleet', page: { type: 'fleet' }, create: [
          { path: '/fleet/create/own-vehicle', page: { type: 'fleet-create', ownership: 'own' } },
          { path: '/fleet/create/subcontractor-vehicle', page: { type: 'fleet-create', ownership: 'subcon' } },
        ],
      },
      { key: 'service-maintenance', label: 'Service & Maintenance', path: '/service-maintenance', page: mod('service-maintenance') },
      { key: 'customer-notification', label: 'Customer Notification', path: '/customer-notifications', page: { type: 'customer-notification' } },
    ],
  },
  {
    key: 'g-sales', label: 'Sales', icon: <ShoppingOutlined />, children: [
      { key: 'customer', label: 'Customer', path: '/customers', page: mod('customer') },
      { key: 'quotation', label: 'Quotation', path: '/quotation', page: mod('quotation') },
      { key: 'customer-contracts', label: 'Customer Contract', path: '/customer-contracts', page: { type: 'listing' } },
    ],
  },
  {
    key: 'g-accounts', label: 'Accounts', icon: <AccountBookOutlined />, children: [
      { key: 'subcon-payments', label: 'Subcontractor Payments', path: '/subcontractor-payments', page: mod('subcon-payments') },
    ],
  },
  {
    key: 'g-app', label: 'App Management', icon: <MobileOutlined />, children: [
      { key: 'passenger-announcements', label: 'Passenger Announcements', path: '/passenger-announcements', page: mod('passenger-announcements') },
      { key: 'driver-announcements', label: 'Driver Announcements', path: '/driver-announcements', page: mod('driver-announcements') },
      { key: 'passenger-user-account', label: 'Passenger User Account', path: '/passenger-app-settings', page: mod('passenger-user-account') },
      { key: 'driver-app-accounts', label: 'Driver App Accounts', path: '/driver-app-account', page: mod('driver-app-accounts') },
    ],
  },
  {
    key: 'g-prototype', label: 'Prototype', icon: <AppstoreOutlined />, children: [
      { key: 'personal-dashboard', label: 'Personal Dashboard', path: '/personal-dashboard', page: { type: 'personal-dashboard' } },
      { key: 'roster', label: 'Roster Calendar', path: '/roster-calendar', page: { type: 'roster' } },
      { key: 'subcon-fleet', label: 'Sub-contractor Fleet', path: '/subcontractor-fleet', page: mod('subcon-fleet') },
      { key: 'invoice', label: 'Invoice', path: '/invoice', page: { type: 'invoice' } },
      { key: 'invoice-testing-2', label: 'Invoice 2.0', path: '/invoice-2', page: { type: 'invoice-testing-2' } },
    ],
  },
]

export const isGroup = (e: MenuEntry): e is MenuGroup => 'children' in e
export const LEAVES: MenuLeaf[] = MENU.flatMap((e) => (isGroup(e) ? e.children : [e]))
export const groupOf = (key: string) => MENU.filter(isGroup).find((g) => g.children.some((c) => c.key === key))?.key
