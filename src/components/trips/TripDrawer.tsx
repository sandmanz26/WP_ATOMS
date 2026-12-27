// The trip drawer, opened from a row of the listing. It shows the same body as
// the details page and shares its choice of design (./designs).

import { Button, Drawer } from 'antd'
import { ArrowsAltOutlined, CloseOutlined } from '@ant-design/icons'
import type { AppPage } from '@/App'
import { DRAWER_WIDTH } from '../uat'
import { DrawerSwitch } from './drawermix/DrawerSwitch'
import { DESIGNS, useDesign } from './designs'
import { TRIP_SAMPLES } from './samples'
import type { Trip } from './tripsData'
import { TripActions } from './TripParts'

interface DrawerProps { trip: Trip | null; open: boolean; onClose: () => void; onNavigate: (page: AppPage) => void; onChanged: () => void; onDeleted: () => void }

export default function TripDrawer({ trip: real, open, onClose, onNavigate, onChanged, onDeleted }: DrawerProps) {
  const trip = TRIP_SAMPLES.useShown(real)
  const data = TRIP_SAMPLES.use().join()
  const design = useDesign()
  const Body = DESIGNS[design].Drawer
  const details = () => trip && onNavigate({ type: 'trip-detail', tripId: trip.id })
  const bar = (
    <div className="dr-bar">
      <Button type="link" size="small" icon={<ArrowsAltOutlined />} style={{ padding: 0 }} onClick={details}>See full details</Button>
      <Button type="text" size="small" aria-label="Close" icon={<CloseOutlined />} onClick={onClose} />
    </div>
  )
  const actions = trip && <TripActions trip={trip} onNavigate={onNavigate} onChanged={onChanged} onDeleted={onDeleted} />
  return (
    <Drawer
      open={open} onClose={onClose} width={DRAWER_WIDTH} closable={false} styles={{ body: { padding: 0 } }}
      // Inside the drawer's own layer, beside the panel: it covers nothing and a click on it is not a click outside.
      drawerRender={(panel) => (
        <>
          {panel}
          {trip && <DrawerSwitch trip={trip} />}
        </>
      )}
    >
      {trip && <Body key={trip.id + design + data} trip={trip} bar={bar} actions={actions} onDetails={details} onNavigate={onNavigate} onChanged={onChanged} onDeleted={onDeleted} />}
    </Drawer>
  )
}
