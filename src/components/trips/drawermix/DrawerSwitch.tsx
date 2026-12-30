// The design panel of the Trip drawer and of its page: the shared mix panel.
import { Select } from 'antd'
import type { AppPage } from '@/App'
import { TRIPS, tripName, tripStatus, tripTitle, type Trip } from '../tripsData'
import { UnderRows } from '../../detailmix/UnderRows'
import { THEME } from '../../detailmix/theme'
import { HEAD_DATA, type HeadKey } from './headstore'
import { factsOf, underOf } from './sections'
import { DesignPanel } from '../../detailmix/MixPanel'
import { drawerAudit, pageAudit } from './audit'
import { TRIP_SAMPLES } from '../samples'
import { ALERTS, DRAWER, LINK, PAGE_ALERTS } from './mix'

/** Hidden for this module is the same as off in the theme, for the audit. */
function heard<M extends { problems: string }>(m: M, alerts = ALERTS): M { return alerts.get().length === Object.keys(alerts.kinds).length ? { ...m, problems: 'none' } : m }
const KEYS = Object.keys(HEAD_DATA.data) as HeadKey[]
/** What stands below the header of this trip. */
function HeadRows({ trip, headline, facts }: { trip: Trip; headline: Parameters<typeof underOf>[1]; facts: string }) {
  const t = THEME.use()
  HEAD_DATA.use()
  const told = factsOf(trip, 'name').map((f) => f.key).filter((k) => !factsOf(trip, headline).some((f) => f.key === k))
  return <UnderRows def={HEAD_DATA} keys={KEYS} said={told} shown={underOf(trip, headline).under.length} row={t.mix.under !== 'none'} inside={facts === 'details'} record="this trip" section="Trip Details" />
}
export function DrawerSwitch({ trip }: { trip: Trip }) {
  const { mix } = DRAWER.use()
  return <DesignPanel def={DRAWER} product top={<HeadRows trip={trip} headline={mix.headline} facts={mix.facts} />} audit={drawerAudit(heard(mix))} store="trips.drawer.panel" samples={TRIP_SAMPLES} />
}

/** On the page: the same theme and content, plus the page versions. */
export function PageSwitch({ trip, onNavigate }: { trip: Trip; onNavigate: (p: AppPage) => void }) {
  const { mix } = LINK.use()
  return (
    <DesignPanel
      def={DRAWER} link={LINK} product audit={pageAudit(heard(mix, PAGE_ALERTS))} store="trips.page.panel" samples={TRIP_SAMPLES}
      top={<>
        <div className="dmx-ready">
          <span>Trip</span>
          <Select
            aria-label="Trip" size="small" style={{ flex: 1 }} value={trip.id} onChange={(tripId) => onNavigate({ type: 'trip-detail', tripId })} getPopupContainer={(n) => n.closest('.dmx') as HTMLElement}
            options={TRIPS.map((t) => ({ value: t.id, title: tripName(t), label: `${tripTitle(t)}, ${tripStatus(t)}` }))}
          />
        </div>
        <HeadRows trip={trip} headline={mix.headline} facts={mix.facts} />
      </>}
    />
  )
}
