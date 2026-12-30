// MOVE-606 — vehicle details page. The title and tabs stay put while the
// sections scroll beside a scroll-following index (production screenshots,
// 21 Dec 2026).

import { useMemo, useState } from 'react'
import { Result, Typography } from 'antd'
import { PaperClipOutlined } from '@ant-design/icons'
import type { AppPage } from '@/App'
import { FLEET, type Vehicle } from './fleetData'
import { VehicleSectionBlock, vehicleSections } from './VehicleFields'
import VehicleActions from './VehicleActions'
import { FormHead } from './formPage'
import { PillTabs, useSectionScroll } from './sectionNav'
import { FleetMixPage, PagePanel } from './fleetmix/FleetMix'
import { drawerMix } from './fleetmix/mix'
import { FLEET_SAMPLES } from './samples'
import { DESIGN_OPTIONS, DesignSwitcher, useDesignOption } from './redesign'

const { Text, Title } = Typography

type Tab = 'Vehicle Information' | 'Images & Documents'

function SideIndex({ items, active, onSelect }: { items: { key: string; title: string }[]; active: string; onSelect?: (key: string) => void }) {
  return (
    <nav style={{ width: 192, flexShrink: 0, alignSelf: 'flex-start', borderLeft: '1px solid rgba(5,5,5,0.06)', marginTop: 4 }}>
      {items.map((s) => (
        <button
          key={s.key}
          type="button"
          aria-current={active === s.key}
          onClick={() => onSelect?.(s.key)}
          style={{
            display: 'block', border: 'none', background: 'none', font: 'inherit', fontSize: 14, textAlign: 'left',
            padding: '4px 16px', marginLeft: -1, cursor: 'pointer',
            borderLeft: `2px solid ${active === s.key ? '#1677ff' : 'transparent'}`,
            color: active === s.key ? '#1677ff' : 'inherit',
          }}
        >
          {s.title}
        </button>
      ))}
    </nav>
  )
}

export default function FleetDetailPage({ vehicleId, onNavigate }: { vehicleId: string; onNavigate: (page: AppPage) => void }) {
  const [option, setOption] = useDesignOption()
  const [version, refresh] = useState(0)
  const mixed = drawerMix.use().on
  const real = FLEET.find((v) => v.id === vehicleId)
  // An action changes the record itself, so the copy is taken again.
  const vehicle = FLEET_SAMPLES.useShown(useMemo(() => real && { ...real }, [real, version]))
  if (!vehicle) return <Result status="404" title="Vehicle not found" />

  const changed = () => refresh((n) => n + 1)
  if (mixed) return <><FleetMixPage key={vehicleId} v={vehicle} onNavigate={onNavigate} onChanged={changed} /><PagePanel v={vehicle} /></>

  // UAT in the panel: the page of production, with the earlier options in the bar next to it.
  const Option = DESIGN_OPTIONS.find((o) => o.key === option)?.Component ?? CurrentDesign
  return (
    <>
      <Option key={`${vehicleId}-${version}`} vehicle={vehicle} onNavigate={onNavigate} onChanged={changed} />
      <div className="fx-earlier"><DesignSwitcher option={option} onOption={setOption} vehicle={vehicle} onNavigate={onNavigate} /></div>
      <PagePanel v={vehicle} />
    </>
  )
}

/** The page as it is in production. */
function CurrentDesign({ vehicle, onNavigate, onChanged }: { vehicle: Vehicle; onNavigate: (page: AppPage) => void; onChanged: () => void }) {
  const [tab, setTab] = useState<Tab>('Vehicle Information')
  const { scroller, active, setActive, follow, jumpTo } = useSectionScroll('basic-information')

  const sections = vehicleSections(vehicle)

  const files = [
    ...(vehicle.documents ?? []),
    ...(vehicle.images ?? []).map((f) => ({ ...f, type: 'Vehicle Image' })),
  ]

  return (
    <div className="fp full">
      <FormHead title={vehicle.licensePlate} actions={<VehicleActions vehicle={vehicle} onNavigate={onNavigate} onChanged={onChanged} />} />

      <PillTabs
        items={[{ key: 'Vehicle Information', title: 'Vehicle Information' }, { key: 'Images & Documents', title: 'Images & Documents' }]}
        active={tab}
        onSelect={(t) => { setTab(t as Tab); setActive(sections[0].key) }}
      />

      <div style={{ display: 'flex', flex: 1, minHeight: 0, paddingTop: 16 }}>
        {tab === 'Vehicle Information' ? (
          <>
            <SideIndex items={sections} active={active} onSelect={jumpTo} />
            <div ref={scroller} onScroll={follow} style={{ flex: 1, overflowY: 'auto', position: 'relative' }}>
              {sections.map((s, i) => (
                // The last section fills the viewport so its index entry can become active too.
                <div key={s.key} data-section={s.key} style={i === sections.length - 1 ? { minHeight: '100%' } : { paddingBottom: 32 }}>
                  <div className="fp-card"><VehicleSectionBlock section={s} columns={3} /></div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <>
            <SideIndex items={[{ key: 'documents', title: 'Images and Documents' }]} active="documents" />
            <div className="fp-card" style={{ flex: 1, overflowY: 'auto', marginBottom: 16 }}>
              <Title level={4} style={{ margin: '0 0 16px', fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>Documents</Title>
              {files.map((f, i) => (
                <div key={i} style={{ marginBottom: 16 }}>
                  <Text style={{ fontSize: 12, color: 'rgba(37,42,49,0.45)', display: 'block', marginBottom: 4 }}>{f.type}</Text>
                  <a href={f.url} target="_blank" rel="noreferrer"><PaperClipOutlined /> {f.name}</a>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}
