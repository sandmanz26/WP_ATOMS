// Which address belongs to which page. Kept apart from url.ts, which knows nothing about the app.
import type { AppPage } from '@/App'
import { isModule } from '@/components/modules'
import { goTo } from './url'

/** Fixed words come before `:id`, so "trips/create" is not read as a trip. */
const PATHS: Partial<Record<AppPage['type'], string>> = {
  listing: 'customer-contract', detail: 'customer-contract/:contractId',
  'edit-basic': 'customer-contract/:contractId/edit-basic', 'edit-price': 'customer-contract/:contractId/edit-price', 'edit-group': 'customer-contract/:contractId/edit-group',
  'live-tracking-testing-2': 'live-tracking', 'live-tracking': 'live-tracking-1', 'live-tracking-legacy': 'live-tracking-legacy', 'live-tracking-testing': 'live-tracking-testing',
  'tracking-2': 'tracking-2', testing: 'testing',
  invoice: 'invoice', 'invoice-detail': 'invoice/:invoiceId', 'invoice-testing-2': 'invoice-2', 'invoice-detail-testing-2': 'invoice-2/:invoiceId',
  notification: 'notifications', 'customer-notification': 'customer-notification', 'customer-notification-detail': 'customer-notification/:notificationId',
  'roster-4': 'roster', roster: 'roster-1', 'roster-3': 'roster-3',
  leave: 'leave', 'leave-types': 'leave/types', 'leave-profile': 'leave/:employeeId', 'personal-dashboard': 'personal-dashboard', claims: 'claims',
  trips: 'trips', 'trips-blackout': 'trips/blackout', 'trip-create': 'trips/create', 'trip-detail': 'trips/:tripId', 'trip-edit': 'trips/:tripId/edit', 'trip-history': 'trips/:tripId/history',
  fleet: 'fleet', 'fleet-create': 'fleet/create/:ownership', 'fleet-detail': 'fleet/:vehicleId', 'fleet-edit': 'fleet/:vehicleId/edit',
}
const LIST = Object.entries(PATHS) as [AppPage['type'], string][]

export const HOME = 'live-tracking'

export function toPath(page: AppPage): string {
  if (page.type === 'module') return page.module
  return PATHS[page.type]!.replace(/:(\w+)/g, (_, k) => encodeURIComponent((page as unknown as Record<string, string>)[k]))
}
export function fromPath(path: string): AppPage {
  if (isModule(path)) return { type: 'module', module: path }
  const parts = path.split('/')
  for (const [type, pattern] of LIST) {
    const want = pattern.split('/')
    if (want.length !== parts.length) continue
    const ids: Record<string, string> = {}
    if (want.every((w, i) => (w[0] === ':' ? parts[i] && (ids[w.slice(1)] = safe(parts[i])) : w === parts[i]))) return { type, ...ids } as unknown as AppPage
  }
  return { type: 'live-tracking-testing-2' }
}
const safe = (s: string) => { try { return decodeURIComponent(s) } catch { return s } }

// Some pages carry more than their address can (trips changed in one batch): kept for as long as the path is the same.
let last: { path: string; page: AppPage } | null = null
export const pageAt = (path: string): AppPage => {
  if (last?.path !== path) last = { path, page: fromPath(path) }
  return last.page
}
export function navigate(page: AppPage) {
  const path = toPath(page)
  last = { path, page }
  const open = page.type === 'trips' ? page.openTripId : page.type === 'fleet' ? page.openVehicleId : undefined
  goTo(path, open ? { open } : {})
}
