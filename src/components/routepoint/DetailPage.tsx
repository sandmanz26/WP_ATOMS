// Full details page (MOVE-738), opened from "See full details" in the drawer. Laid out as on UAT:
// fields on the left, map on the right, "Drawer view" back to the listing's drawer.

import { Button, Result } from 'antd'
import { ShrinkOutlined } from '@ant-design/icons'
import RouteMap from './RouteMap'
import { PointActions, PointAudit, PointFields } from './PointParts'
import type { RoutePoint } from './routePointData'

export default function DetailPage({ point, onEdit, onHistory, onDeleted, onDrawer, offlineMap }: {
  point?: RoutePoint
  onEdit: () => void
  onHistory: () => void
  onDeleted: () => void
  onDrawer: () => void
  offlineMap?: boolean
}) {
  if (!point) return <Result status="404" title="Route point not found" />
  return (
    <div className="rp-page">
      <div className="rp-top">
        <h1>{point.description}</h1>
        <div>
          <PointActions point={point} onDeleted={onDeleted} onHistory={onHistory} />
          <Button type="primary" onClick={onEdit}>Edit</Button>
        </div>
        <Button type="link" icon={<ShrinkOutlined />} onClick={onDrawer}>Drawer view</Button>
      </div>
      <div className="rp-two">
        <div className="rp-view page">
          <h4>Route Point Detail</h4>
          <PointFields point={point} />
          <h4>Additional Information</h4>
          <PointAudit point={point} />
        </div>
        <RouteMap pin={point.pos} height={717} offline={offlineMap} />
      </div>
    </div>
  )
}
