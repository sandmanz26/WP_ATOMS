// Route point drawer, opened from a listing row (RPM-08, RPM-09).

import { DetailDrawer } from '../uat'
import RouteMap from './RouteMap'
import { PointActions, PointAudit, PointFields } from './PointParts'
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
  return (
    <DetailDrawer
      open={open} onClose={onClose} onFull={onDetails} onEdit={onEdit} title={point?.description}
      subtitle={point && `${point.routes.length} Linked Routes`}
      extra={point && <PointActions point={point} open={actionsOpen} onDeleted={onDeleted} onHistory={onHistory} />}
    >
      {point && (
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
