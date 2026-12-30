// Route drawer (RT-DRW-01..11): opened by a listing row click.

import { DetailDrawer, DetailGrid, DetailSection } from '../uat'
import { ago, fmtDateTime, totals, type Route } from './routesData'
import { InfoRows, RouteDetailsBlock, StatusTag, basicItems } from './ui'
import { actionItems, canEdit, type RouteAction } from './RouteActions'

const additionalItems = (route: Route) => {
  const when = (iso: string) => <><div>{fmtDateTime(iso)}</div><div className="rtx-ago">{ago(iso)}</div></>
  return [
    { label: 'Last Updated On', value: when(route.updated.on) },
    { label: 'Last Updated By', value: route.updated.by },
    { label: 'Created On', value: when(route.created.on) },
    { label: 'Created By', value: route.created.by },
  ]
}

export function AdditionalInfo({ route }: { route: Route }) {
  return (
    <section className="rtx-card">
      <h2 className="rtx-h2">Additional Information</h2>
      <InfoRows cols={4} rows={[additionalItems(route)]} />
    </section>
  )
}

export default function RouteDrawer({ route, open, onClose, onFull, onEdit, onAction, onTrips }: {
  route?: Route; open: boolean; onClose: () => void; onFull: () => void; onEdit: () => void; onAction: (a: RouteAction) => void; onTrips: () => void
}) {
  const sum = route && totals(route.points)
  return (
    <DetailDrawer
      facts={sum && [{ label: 'Points', value: sum.points }, { label: 'Pax', value: sum.pax }, { label: 'Minutes', value: sum.minutes }]}
      open={open} onClose={onClose} onFull={onFull}
      title={route?.code} status={route && <StatusTag status={route.status} />}
      actions={route && { items: actionItems(route.status), onClick: ({ key }) => onAction(key as RouteAction) }}
      onEdit={route && canEdit(route.status) ? onEdit : undefined}
    >
      {route && (
        <>
          <DetailSection title="Basic Information"><DetailGrid items={basicItems(route, onTrips)} /></DetailSection>
          <RouteDetailsBlock route={route} layout="drawer" />
          <DetailSection title="Additional Information"><DetailGrid items={additionalItems(route)} /></DetailSection>
        </>
      )}
    </DetailDrawer>
  )
}
