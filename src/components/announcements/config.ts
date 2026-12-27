// Per-module wording: Passenger Announcements (APM-*) vs Driver Announcements (DAN-*).

import { CUSTOMER_CODES, DRIVERS, DRIVER_TEMPLATES, FLEET_OWNERS, PASSENGER_TEMPLATES, ROUTE_CODES, type AnnKind } from './announcementsData'

export interface KindConfig {
  kind: AnnKind
  /** "Passenger" / "Driver" */
  noun: string
  listTitle: string
  searchPlaceholder: string
  targetLabel: string
  subTargetLabel: string
  subTargetPlaceholder: string
  targetOptions: string[]
  subTargetOptions: (targets: string[]) => string[]
  templatesTitle: string
  templates: { category: string; message: string; attachment?: string; lastUpdated?: string }[]
  /** Driver templates carry Attachment and Last Updated On columns (DAN-04). */
  templateExtraColumns: boolean
}

export const CONFIG: Record<AnnKind, KindConfig> = {
  passenger: {
    kind: 'passenger',
    noun: 'Passenger',
    listTitle: 'Passenger Announcements',
    searchPlaceholder: 'Search for Announcements',
    targetLabel: 'Customer Code',
    subTargetLabel: 'Route Code',
    subTargetPlaceholder: 'Select route codes',
    targetOptions: CUSTOMER_CODES,
    subTargetOptions: (t) => t.flatMap((c) => ROUTE_CODES[c] ?? []),
    templatesTitle: 'Passenger Announcement Templates',
    templates: PASSENGER_TEMPLATES,
    templateExtraColumns: false,
  },
  driver: {
    kind: 'driver',
    noun: 'Driver',
    listTitle: 'Driver Announcements',
    searchPlaceholder: 'Search Driver Announcements',
    targetLabel: 'Fleet Owner',
    subTargetLabel: 'Driver',
    subTargetPlaceholder: 'Select drivers',
    targetOptions: FLEET_OWNERS,
    subTargetOptions: (t) => t.flatMap((o) => DRIVERS[o] ?? []),
    templatesTitle: 'Driver Announcement Templates',
    templates: DRIVER_TEMPLATES,
    templateExtraColumns: true,
  },
}
