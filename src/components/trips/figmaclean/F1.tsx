// Figma-faithful version 1 (Refined): Figma's page and drawer kept as they are
// (same sections, labels, order and facts), refined: white cards with one padding,
// a strict label/value grid (4 columns on the page, 2 in the drawer) aligned across
// rows and sections, calmer headings, tidy tables, even 24px spacing.

import { useState, type ReactNode } from 'react'
import type { PageProps } from '../designs'
import { tripTitle, type Trip } from '../tripsData'
import { PreviewButton, RoutePointsModal, TripActions } from '../TripParts'
import { DrawerSchedule, DrawerTitle, FutureEdits, RouteDetails, ScheduleTabs, additional, drawerDetails, pageDetails } from './F1-parts'
import './F1.css'

const Card = ({ title, extra, children }: { title: string; extra?: ReactNode; children: ReactNode }) => (
  <section className="fc1-card"><div className="fc1-head"><h2 className="fc1-h">{title}</h2>{extra}</div>{children}</section>
)

export function Page({ trip, onNavigate, onChanged }: PageProps) {
  return (
    <div className="fc1">
      <div className="fc1-top">
        <h1 className="tr-title">{tripTitle(trip)}</h1>
        <TripActions trip={trip} onNavigate={onNavigate} onChanged={onChanged} onDeleted={() => onNavigate({ type: 'trips' })} />
      </div>
      <div className="fc1-stack">
        <Card title="Trip Details"><div className="fc1-grid lined">{pageDetails(trip)}</div></Card>
        <Card title="Schedule" extra={<PreviewButton plan={trip} range={trip} />}><ScheduleTabs trip={trip} labelClass="fc1-label" /></Card>
        <Card title="Route Details"><RouteDetails route={trip.route} startTime={trip.startTime} customer={trip.customerCode} /></Card>
        <Card title="Future Edits"><FutureEdits trip={trip} /></Card>
        <Card title="Additional Information"><div className="fc1-grid">{additional(trip)}</div></Card>
      </div>
    </div>
  )
}

export interface DrawerBodyProps {
  trip: Trip; bar: ReactNode; actions: ReactNode; onDetails: () => void
  /** Optional: the listing's navigation and refresh, for drawers that build their own actions (Drawer UX options). */
  onNavigate?: (page: import('@/App').AppPage) => void; onChanged?: () => void; onDeleted?: () => void
}
export function Drawer({ trip, bar, actions, onDetails }: DrawerBodyProps) {
  const [pointsOpen, setPointsOpen] = useState(false)
  return (
    <div className="fc1-drawer">
      <header>{bar}<DrawerTitle trip={trip} actions={actions} /></header>
      <div className="body">
        <Card title="Trip Details"><div className="fc1-grid lined">{drawerDetails(trip, () => setPointsOpen(true))}</div></Card>
        <Card title="Schedule"><DrawerSchedule trip={trip} onDetails={onDetails} /></Card>
        <Card title="Additional Information"><div className="fc1-grid lined">{additional(trip)}</div></Card>
      </div>
      <RoutePointsModal route={trip.route} startTime={trip.startTime} open={pointsOpen} onClose={() => setPointsOpen(false)} />
    </div>
  )
}
