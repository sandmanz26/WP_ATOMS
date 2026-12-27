// Prototype only: the bar at the bottom of a page that switches between design
// options. Used by Fleet and Trips; goes away once an option is picked.

import type { ReactNode } from 'react'
import { Segmented } from 'antd'
import './DesignSwitcher.css'

export interface SwitchGroup<K extends string> { label?: string; options: { key: K; name: string }[] }

export default function DesignSwitcher<K extends string>({ groups, value, onChange, children }: {
  /** Shown one under the other when there is more than one. */
  groups: SwitchGroup<K>[]
  value: K
  onChange: (key: K) => void
  /** Picker for the record on the page. */
  children?: ReactNode
}) {
  return (
    <div className="design-switch" role="region" aria-label="Design options">
      <div className="groups">
        {groups.map((g) => (
          <div key={g.label ?? 'all'}>
            {g.label && <span>{g.label}</span>}
            <Segmented<K> value={value} onChange={onChange} options={g.options.map((o) => ({ value: o.key, label: o.name }))} />
          </div>
        ))}
      </div>
      {children}
    </div>
  )
}
