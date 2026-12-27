// Trip details page. Figma "🧩 Trips", frames 14183:196848 (current),
// 14349:233627 (upcoming), 14349:234888 (passed), 14349:235694 (no data).
// Default and mix both live in ./designs; the drawer shares the choice.

import { useState } from 'react'
import { Result } from 'antd'
import type { AppPage } from '@/App'
import { TRIP_SAMPLES } from './samples'
import { TRIPS } from './tripsData'
import { DESIGNS, useDesign } from './designs'
import { PageSwitch } from './drawermix/DrawerSwitch'

export default function TripDetailPage({ tripId, onNavigate }: { tripId: string; onNavigate: (page: AppPage) => void }) {
  const [, refresh] = useState(0)
  const design = useDesign()
  const trip = TRIP_SAMPLES.useShown(TRIPS.find((t) => t.id === tripId))
  const data = TRIP_SAMPLES.use().join()
  if (!trip) return <Result status="404" title="Trip not found" />

  const { Page } = DESIGNS[design]
  return (
    <>
      <Page key={trip.id + design + data} trip={trip} onNavigate={onNavigate} onChanged={() => refresh((n) => n + 1)} />
      <PageSwitch trip={trip} onNavigate={onNavigate} />
    </>
  )
}
