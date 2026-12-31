// Route point drawer, opened from a listing row (RPM-08, RPM-09).

import { useHeadRow } from '../detailmix/Quick'
import { THEME, useNoSub } from '../detailmix/theme'
import { DetailDrawer, DetailGrid, DetailSection } from '../uat'
import type { ReactNode } from 'react'
import RouteMap from './RouteMap'
import { PointActions, PointAudit, PointFields, auditItems, pointItems } from './PointParts'
import type { RoutePoint } from './routePointData'

export default function PointDrawer({ point, open, onClose, onDetails, onEdit, onHistory, onDeleted, actionsOpen, offlineMap }: {
  point: RoutePoint | null
  open: boolean
  onClose: () => void
  onDetails: () => void
  onEdit: () => void
  onHistory: () => void
  onDeleted: () => void
  /** Stories: show the Actions menu open (RPM-09). */
  actionsOpen?: boolean
  offlineMap?: boolean
}) {
  const { on } = THEME.use()
  const row = useHeadRow()
  const noSub = useNoSub()
  const grid = (l: [string, ReactNode][]) => <DetailGrid items={l.map(([label, value]) => ({ label, value }))} />
  return (
    <DetailDrawer
      facts={point ? [{ label: 'Linked Routes', value: String(point.routes.length) }, { label: 'Town', value: point.town }, { label: 'Landmark Type', value: point.landmarkType }] : undefined}
      acts={point && <PointActions point={point} open={actionsOpen} onDeleted={onDeleted} onHistory={onHistory} edit={{ onClick: onEdit }} />}
      open={open} onClose={onClose} onFull={onDetails} onEdit={onEdit} title={point?.description}
      subtitle={!row && point && `${point.routes.length} Linked Routes`}
      extra={point && <PointActions point={point} open={actionsOpen} onDeleted={onDeleted} onHistory={onHistory} />}
    >
      {point && on && (
        <>
          <DetailSection title="Basic Information"><div className="rp-quickmap"><RouteMap pin={point.pos} height={320} offline={offlineMap} /></div>{grid([...pointItems(point), ...(noSub && !row ? [['Linked Routes', String(point.routes.length)]] as [string, ReactNode][] : [])])}</DetailSection>
          <DetailSection title="Additional Information">{grid(auditItems(point))}</DetailSection>
        </>
      )}
      {point && !on && (
        <div className="rp-view drawer">
          <h4>Basic Information</h4>
          <div className="rp-mapbox"><span>Map</span><RouteMap pin={point.pos} height={717} offline={offlineMap} /></div>
          <PointFields point={point} />
          <h4>Additional Information</h4>
          <PointAudit point={point} />
        </div>
      )}
    </DetailDrawer>
  )
}
