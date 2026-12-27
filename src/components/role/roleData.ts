// Roles and Permissions: seed data. Roles and their permission counts come from production
// screenshot ROL-01 (Figma Screen Compare 162:124). The catalogue (206 permissions in 32 modules)
// is a realistic mock: only the first five module names and "Role: 2 of 4" are visible (ROL-05).
// See knowledge/modules/ROLE_CODE.md.

import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'

dayjs.extend(relativeTime)

/** Reference "now" for relative dates, chosen so the seed reads like ROL-02 ("5 months ago" for 24 Jun 2026). */
export const NOW = '2026-11-25'

export const ROLE_GROUPS = ['Management', 'Human Resource', 'Finance', 'Operations', 'Sales'] as const
export type RoleGroup = (typeof ROLE_GROUPS)[number]

export interface Permission { id: string; moduleId: string; name: string; destructive: boolean }
export interface PermModule { id: string; name: string; permissions: Permission[] }

const crud = (noun: string, extra: string[] = [], opts: { noDelete?: boolean } = {}) => [
  `View ${noun}`, `Create ${noun}`, `Edit ${noun}`, ...(opts.noDelete ? [] : [`Delete ${noun}`]), ...extra,
]

const RAW: [string, string[]][] = [
  ['Administrator', ['View users', 'Create users', 'Edit users', 'Deactivate users', 'Reset user passwords', 'View audit log', 'Manage system settings', 'Delete users']],
  ['Management', ['View management dashboard', 'View company KPIs', 'Export management reports', 'Manage approval flows', 'Edit company profile', 'Delete company records']],
  ['Role', ['View roles', 'Edit role permissions', 'Create roles', 'Delete roles']],
  ['Tenant Management', ['View tenants', 'Create tenants', 'Edit tenants', 'Suspend tenants', 'Manage tenant subscriptions', 'Delete tenants']],
  ['Operations - Sub-Constractors', ['View sub-contractors', 'Create sub-contractors', 'Edit sub-contractors', 'Delete sub-contractors', 'View sub-contractor contracts', 'Create sub-contractor contracts', 'Edit sub-contractor contracts', 'Terminate sub-contractor contracts']],
  ['Staff', crud('staff', ['Import staff', 'Deactivate staff', 'Export staff'])],
  ['Employees', crud('employees', ['Import employees', 'Terminate employment', 'View salary details', 'Export employees'])],
  ['Leave', crud('leave applications', ['Approve leave', 'Reject leave', 'Manage leave entitlements', 'Export leave'])],
  ['Claims', crud('claims', ['Approve claims', 'Reject claims', 'Mark claims as paid', 'Export claims'])],
  ['Operations Calendar', crud('calendar events', ['Publish calendar', 'Export calendar'])],
  ['Roster', crud('rosters', ['Publish roster', 'Swap shifts', 'Export roster'])],
  ['Daily Schedule', crud('daily schedules', ['Assign drivers', 'Dispatch schedule', 'Export schedule'])],
  ['Trips', crud('trips', ['Assign vehicles', 'Cancel trips', 'Duplicate trips', 'Export trips'])],
  ['Routes', crud('routes', ['Optimise routes', 'Duplicate routes', 'Export routes'])],
  ['Route Point Manager', crud('route points', ['Import route points', 'Export route points'])],
  ['Live Tracking', ['View live map', 'View vehicle details', 'Share tracking link', 'Play back trip history', 'Export live tracking']],
  ['GPS Trip Reports', ['View GPS trip reports', 'Export GPS trip reports', 'Schedule GPS trip reports', 'Delete GPS trip reports']],
  ['Inspection', crud('inspections', ['Approve inspections', 'Export inspections'])],
  ['Incidents', crud('incidents', ['Close incidents', 'Export incidents'])],
  ['Service & Maintenance', crud('service records', ['Approve service requests', 'Export service records'])],
  ['Fleet', crud('vehicles', ['Deactivate vehicles', 'Import vehicles', 'Export vehicles'])],
  ['Sub-contractor Drivers', crud('sub-contractor drivers', ['Import sub-contractor drivers', 'Deactivate sub-contractor drivers', 'Export sub-contractor drivers'])],
  ['Customer', crud('customers', ['Import customers', 'Deactivate customers', 'Export customers'])],
  ['Quotation', crud('quotations', ['Send quotations', 'Approve quotations', 'Export quotations'])],
  ['Customer Contract', crud('customer contracts', ['Void customer contracts', 'Export customer contracts'])],
  ['Invoice', crud('invoices', ['Log payments', 'Void invoices', 'Send invoices', 'Export invoices'])],
  ['Customer Notification', crud('customer notifications', ['Send customer notifications', 'Export customer notifications'])],
  ['Passenger Announcements', crud('passenger announcements', ['Publish passenger announcements', 'Export passenger announcements'])],
  ['Driver Announcements', crud('driver announcements', ['Publish driver announcements', 'Export driver announcements'])],
  ['Passenger User Account', crud('passenger accounts', ['Deactivate passenger accounts'])],
  ['Driver App Accounts', crud('driver app accounts', ['Reset driver app passwords', 'Deactivate driver app accounts'])],
  ['Personal Dashboard', ['View personal dashboard', 'View team dashboard', 'Edit dashboard widgets', 'Export dashboard']],
]

const DESTRUCTIVE = /^(Delete|Terminate|Deactivate|Suspend|Cancel|Void)\b/

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

export const MODULES: PermModule[] = RAW.map(([name, perms]) => {
  const id = slug(name)
  return { id, name, permissions: perms.map((p) => ({ id: `${id}:${slug(p)}`, moduleId: id, name: p, destructive: DESTRUCTIVE.test(p) })) }
})
export const ALL_PERMISSIONS: Permission[] = MODULES.flatMap((m) => m.permissions)
export const PERMISSION_BY_ID = new Map(ALL_PERMISSIONS.map((p) => [p.id, p]))

export interface Role {
  id: string
  title: string
  group: RoleGroup
  /** Granted permission ids. */
  granted: string[]
  created: string
  updated: string
}

const byModules = (modules: string[], count: number) => {
  const order = [...modules.map(slug), ...MODULES.map((m) => m.id).filter((id) => !modules.map(slug).includes(id))]
  return order.flatMap((id) => MODULES.find((m) => m.id === id)!.permissions.map((p) => p.id)).slice(0, count)
}
const pick = (module: string, names: string[]) => names.map((n) => `${slug(module)}:${slug(n)}`)

const OPS = ['Operations Calendar', 'Roster', 'Daily Schedule', 'Trips', 'Routes', 'Route Point Manager', 'Live Tracking',
  'GPS Trip Reports', 'Inspection', 'Incidents', 'Service & Maintenance', 'Fleet', 'Operations - Sub-Constractors',
  'Sub-contractor Drivers', 'Driver Announcements', 'Driver App Accounts', 'Passenger Announcements', 'Passenger User Account',
  'Personal Dashboard', 'Leave', 'Claims']
const SALES = ['Customer', 'Quotation', 'Customer Contract', 'Invoice', 'Customer Notification', 'Personal Dashboard']

// Order = Role Table order in ROL-02 (production lists roles in creation order).
export const INITIAL_ROLES: Role[] = [
  { id: 'r1', title: 'Super Admin', group: 'Management', granted: byModules([], 133), created: '2025-04-10', updated: '2026-06-24' },
  { id: 'r2', title: 'Head of Operations', group: 'Operations', granted: byModules(OPS, 106), created: '2025-04-10', updated: '2026-01-29' },
  { id: 'r3', title: 'Head of Finance', group: 'Finance', granted: [], created: '2025-04-10', updated: '2025-04-10' },
  { id: 'r4', title: 'Head of Sales', group: 'Sales', granted: [], created: '2025-04-10', updated: '2025-04-10' },
  { id: 'r5', title: 'Head of Human Resources', group: 'Human Resource', granted: pick('Role', ['View roles', 'Edit role permissions']), created: '2025-04-10', updated: '2025-04-11' },
  { id: 'r6', title: 'Operations Manager', group: 'Operations', granted: byModules(OPS, 151), created: '2025-04-10', updated: '2026-10-30' },
  { id: 'r7', title: 'Finance Manager', group: 'Finance', granted: [], created: '2025-04-10', updated: '2025-04-11' },
  { id: 'r8', title: 'Human Resource Manager', group: 'Human Resource', granted: pick('Employees', ['View employees', 'Create employees', 'Edit employees', 'Delete employees']), created: '2025-04-10', updated: '2025-05-14' },
  { id: 'r9', title: 'Operations Executive', group: 'Operations', granted: byModules(OPS, 86), created: '2025-04-10', updated: '2026-09-02' },
  { id: 'r10', title: 'Inspector', group: 'Operations', granted: [], created: '2025-04-10', updated: '2025-04-10' },
  { id: 'r11', title: 'Sales Manager', group: 'Sales', granted: byModules(SALES, 34), created: '2025-04-10', updated: '2026-03-18' },
]

export const isDestructiveRole = (r: Role) => r.granted.some((id) => PERMISSION_BY_ID.get(id)?.destructive)
export const modulesTouched = (granted: string[]) => new Set(granted.map((id) => PERMISSION_BY_ID.get(id)?.moduleId)).size
export const fmtDate = (d: string) => dayjs(d).format('D MMM YYYY')
export const fromNow = (d: string) => dayjs(d).from(dayjs(NOW))
