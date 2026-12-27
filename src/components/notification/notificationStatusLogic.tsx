import { Tag } from 'antd'
import type { ContractStatus, NotificationStatus, TripNotificationStatus, TripNotification } from './notificationData'

// Tag colours as on UAT; undefined is the grey tag.
const COLOR: Record<ContractStatus | NotificationStatus | TripNotificationStatus, string | undefined> = {
  Voided: undefined, Upcoming: 'processing', Active: 'success', Ending: 'warning', Ended: 'error',
  'Pending Assignment': undefined, 'Ready to Send': 'processing', 'Partially Sent': 'warning', Completed: 'success',
  'Ready to Sent': 'processing', 'Resend Required': 'error', Sent: 'success', 'Not Required': undefined,
}
function Badge({ status }: { status: keyof typeof COLOR }) {
  return <Tag color={COLOR[status]} style={{ margin: 0 }}>{status}</Tag>
}
export const ContractStatusBadge = (p: { status: ContractStatus }) => <Badge {...p} />
export const NotificationStatusBadge = (p: { status: NotificationStatus }) => <Badge {...p} />
export const TripStatusBadge = (p: { status: TripNotificationStatus }) => <Badge {...p} />

/* Contract-level status is always derived from its trips' statuses, per
   the aggregation rule (customernotificationvibecoding.md §2.2) — never
   stored/edited directly, so it can't drift out of sync as trips change. */
export function computeContractNotificationStatus(trips: { notificationStatus: TripNotificationStatus }[]): NotificationStatus {
  const total = trips.length
  if (total === 0) return 'Pending Assignment'

  const allPending = trips.every((t) => t.notificationStatus === 'Pending Assignment')
  if (allPending) return 'Pending Assignment'

  const progressCount = trips.filter((t) => t.notificationStatus === 'Sent' || t.notificationStatus === 'Not Required').length
  if (progressCount === total) return 'Completed'
  if (progressCount >= 1) return 'Partially Sent'

  // No trip sent or marked not required yet, but not all pending either
  // (i.e. at least one is ready to send / resend required).
  return 'Ready to Send'
}

// Demo-only pool used to keep driver/vehicle consistent with trip status —
// see syncTripAssignment below.
const DEMO_ASSIGNMENTS = [
  { driver: 'Ahmad Rizal', vehicle: 'SBS1234A' },
  { driver: 'Lim Wei Jie', vehicle: 'SBS5678B' },
  { driver: 'Muthu Krishnan', vehicle: 'SBS9012C' },
  { driver: 'Tan Wei Ming', vehicle: 'SBS3456D' },
  { driver: 'Farid Osman', vehicle: 'SBS7890E' },
]

// §2.1 — "pending assignment" means no driver AND/OR no vehicle assigned;
// every other trip status requires both to be assigned. Whenever the demo
// Status Switcher changes a trip's status directly, keep driver/vehicle in
// sync so the row never shows a status that contradicts its own assignment
// columns (e.g. "Ready to Sent" with driver/vehicle still "-").
export function syncTripAssignment(trip: TripNotification, seed: number): TripNotification {
  if (trip.notificationStatus === 'Pending Assignment') {
    return { ...trip, driver: '-', vehicle: '-' }
  }
  if (trip.driver === '-' || trip.vehicle === '-') {
    const a = DEMO_ASSIGNMENTS[seed % DEMO_ASSIGNMENTS.length]
    return { ...trip, driver: a.driver, vehicle: a.vehicle }
  }
  return trip
}

// Enable/disable rules from Appendix B
export function canMarkAsNotRequired(contractStatus: NotificationStatus) {
  return contractStatus !== 'Completed'
}

export function canSendNotification(contractStatus: NotificationStatus) {
  return contractStatus !== 'Pending Assignment'
}

export const markAsNotRequiredTooltip = (contractStatus: NotificationStatus): string | null =>
  canMarkAsNotRequired(contractStatus) ? null : 'All trips have already been sent or marked as not required'

export const sendNotificationTooltip = (contractStatus: NotificationStatus): string | null =>
  canSendNotification(contractStatus) ? null : 'Assign a driver and vehicle before sending notifications'
