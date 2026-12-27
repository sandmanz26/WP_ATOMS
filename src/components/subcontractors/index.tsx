// Entry of the Sub-contractor Drivers and Sub-contractor Fleet modules. One root serves both
// module keys; each renders its own AppLayout and keeps its own page state (listing, details,
// create, edit), so App.tsx needs no change when screens are added.

import { App } from 'antd'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import DriversModule from './drivers'
import FleetModule from './fleet'

export default function ModuleRoot({ module, onNavigate }: {
  module: ModuleKey
  onNavigate: (page: AppPage) => void
}) {
  return (
    <App component={false}>
      {module === 'subcon-fleet'
        ? <FleetModule module={module} onNavigate={onNavigate} />
        : <DriversModule module={module} onNavigate={onNavigate} />}
    </App>
  )
}
