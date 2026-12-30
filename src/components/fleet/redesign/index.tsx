// The ten options for the vehicle details page and the bar that switches
// between them. A to E change the look and keep production's sections; F to J
// change how the facts are grouped. Prototype: pick one, then delete the rest.

import { useSyncExternalStore, type ComponentType } from 'react'
import { Select } from 'antd'
import type { AppPage } from '@/App'
import { readStore, styleChanged, styleParam, writeStore } from '@/url'
import Switcher, { type SwitchGroup } from '../../common/DesignSwitcher'
import { THEME } from '../../detailmix/theme'
import { FLEET, type Vehicle } from '../fleetData'
import { Cards, Clean, OneSheet, Profile, Summary, type OptionProps } from './options'
import { ByPriority, ByQuestion, ByTeam, ByTimeline, RenewalsFirst } from './structures'
import { ProductWireframe } from './product'

type OptionKey = 'k' | 'now' | 'a' | 'b' | 'c' | 'd' | 'e' | 'f' | 'g' | 'h' | 'i' | 'j'
interface Option { key: OptionKey; name: string; Component?: ComponentType<OptionProps> }

// K follows the product team's wireframe (22 Dec 2026).
const PRODUCT: Option[] = [{ key: 'k', name: 'K Product', Component: ProductWireframe }]
const LOOKS: Option[] = [
  { key: 'now', name: 'Now' },
  { key: 'a', name: 'A Clean list', Component: Clean },
  { key: 'b', name: 'B Cards', Component: Cards },
  { key: 'c', name: 'C Summary', Component: Summary },
  { key: 'd', name: 'D Profile', Component: Profile },
  { key: 'e', name: 'E One sheet', Component: OneSheet },
]
const STRUCTURES: Option[] = [
  { key: 'f', name: 'F Questions', Component: ByQuestion },
  { key: 'g', name: 'G Timeline', Component: ByTimeline },
  { key: 'h', name: 'H Teams', Component: ByTeam },
  { key: 'i', name: 'I Priority', Component: ByPriority },
  { key: 'j', name: 'J Renewals', Component: RenewalsFirst },
]
const GROUPS: SwitchGroup<OptionKey>[] = [{ label: 'Product', options: PRODUCT }, { label: 'Look', options: LOOKS }, { label: 'Structure', options: STRUCTURES }]
export const DESIGN_OPTIONS = [...PRODUCT, ...LOOKS, ...STRUCTURES]

/** One choice for every vehicle; part of the address on the details page (`design=b`). They show with "UAT" in the design
 *  panel, starting with the page of production; a link that names one turns the theme off. */
const STORE = 'fleet.design'
const known = (o: string | null): o is OptionKey => DESIGN_OPTIONS.some((x) => x.key === o)
let now: OptionKey = (() => { const o = readStore(STORE); return known(o) ? o : 'now' })()
const listeners = new Set<() => void>()
const setOption = (o: OptionKey) => { now = o; writeStore(STORE, o); listeners.forEach((l) => l()); styleChanged() }
styleParam({ name: 'design', on: /^fleet\/(?!create)[^/]+$/, get: () => (THEME.get().on ? null : now), set: (o) => { if (known(o)) { THEME.off(); setOption(o) } } })
export function useDesignOption() {
  return [useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l) }, () => now), setOption] as const
}

export function DesignSwitcher({ option, onOption, vehicle, onNavigate }: { option: OptionKey; onOption: (o: OptionKey) => void; vehicle: Vehicle; onNavigate: (page: AppPage) => void }) {
  return (
    <Switcher groups={GROUPS} value={option} onChange={onOption}>
      <Select
        aria-label="Vehicle" variant="borderless" value={vehicle.id} placement="topLeft" popupMatchSelectWidth={false} optionLabelProp="plate"
        onChange={(vehicleId) => onNavigate({ type: 'fleet-detail', vehicleId })}
        options={FLEET.map((v) => ({ value: v.id, label: `${v.licensePlate}, ${v.vehicleStatus}, ${v.approvalStatus}`, plate: v.licensePlate }))}
      />
    </Switcher>
  )
}
