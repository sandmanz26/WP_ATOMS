// Modules rebuilt from the production screenshots (Figma "Screen Compare"). Each folder's
// index.tsx owns its screens and routing; App.tsx only hands over the module key.

import type { AppPage } from '@/App'
import Customer from '@/components/customer'
import Quotation from '@/components/quotation'
import ServiceMaintenance from '@/components/servicemaintenance'
import Subcontractors from '@/components/subcontractors'
import RoutePoint from '@/components/routepoint'
import OpsCalendar from '@/components/opscalendar'
import DailySchedule from '@/components/dailyschedule'
import Staff from '@/components/staff'
import Employees from '@/components/employees'
import Role from '@/components/role'
import GpsReports from '@/components/gpsreports'
import Inspection from '@/components/inspection'
import SubconCompanies from '@/components/subconcompanies'
import SubconContracts from '@/components/subconcontracts'
import SubconPayments from '@/components/subconpayments'
import Announcements from '@/components/announcements'
import PassengerApp from '@/components/passengerapp'
import DriverAppAccounts from '@/components/driverappaccounts'
import Routes from '@/components/routes'
import AccountManagement from '@/components/accountmanagement'

export type ModuleKey = 'customer' | 'quotation' | 'service-maintenance' | 'incident' | 'subcon-drivers' | 'subcon-fleet' | 'route-point'
  | 'operations-calendar' | 'daily-schedule' | 'staff' | 'employees' | 'role'
  | 'gps-trip-reports' | 'inspection' | 'subcontractors' | 'subcon-contracts' | 'subcon-payments'
  | 'passenger-announcements' | 'driver-announcements' | 'passenger-user-account' | 'driver-app-accounts'
  | 'routes' | 'account-management'

const ROOTS = {
  customer: Customer,
  quotation: Quotation,
  'service-maintenance': ServiceMaintenance,
  incident: ServiceMaintenance,
  'subcon-drivers': Subcontractors,
  'subcon-fleet': Subcontractors,
  'route-point': RoutePoint,
  'operations-calendar': OpsCalendar,
  'daily-schedule': DailySchedule,
  staff: Staff,
  employees: Employees,
  role: Role,
  'gps-trip-reports': GpsReports,
  inspection: Inspection,
  subcontractors: SubconCompanies,
  'subcon-contracts': SubconContracts,
  'subcon-payments': SubconPayments,
  'passenger-announcements': Announcements,
  'driver-announcements': Announcements,
  'passenger-user-account': PassengerApp,
  'driver-app-accounts': DriverAppAccounts,
  // Round 4 (22 Dec, from UAT): Operations > Routes, top-level Account Management.
  routes: Routes,
  'account-management': AccountManagement,
} as const

export const isModule = (key: string): key is ModuleKey => Object.prototype.hasOwnProperty.call(ROOTS, key)

export function ModulePage({ module, onNavigate }: { module: ModuleKey; onNavigate: (page: AppPage) => void }) {
  const Root = ROOTS[module]
  return <Root key={module} module={module} onNavigate={onNavigate} />
}
