// Body of a filter popover for the HR and account listings: goes inside the kit's FilterButton.
// UAT draws these popovers in two shapes (sizes in UAT_SPEC.md "Filter popover"):
// - `heading`: "Filter" title, wider rows, "Clear All Filters" on its own row (STF-05);
// - without it: fields 16px apart, "Clear All Filters" in the free cell after the last field.
import type { ReactNode } from 'react'
import { Button, Select } from 'antd'
import { FilterField } from '../uat'

export default function FilterPanel({ heading, pad = 0, headGap = 12, rowGap = 16, clearGap = 24, onClear, children }: {
  heading?: string
  /** Extra padding on top of the popover's own 12. */
  pad?: number
  headGap?: number
  rowGap?: number
  clearGap?: number
  onClear: () => void
  children: ReactNode
}) {
  const clear = <Button onClick={onClear}>Clear All Filters</Button>
  return (
    <div style={{ gridColumn: '1 / -1', padding: pad }}>
      {heading && <div style={{ marginBottom: headGap, fontSize: 18, lineHeight: '24px' }}>{heading}</div>}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: `${rowGap}px 16px` }}>
        {children}
        {!heading && <div style={{ display: 'flex', alignItems: 'flex-end' }}>{clear}</div>}
      </div>
      {heading && <div style={{ marginTop: clearGap }}>{clear}</div>}
    </div>
  )
}

/** Multi-select filter field. No placeholder: the label says it (FIGMA_DESIGN_SYSTEM.md §4.8). */
export function MultiFilter<T extends string>({ label, value, options, onChange }: {
  label: string
  value: T[]
  options: readonly T[] | { value: T; label: string }[]
  onChange: (v: T[]) => void
}) {
  return (
    <FilterField label={label}>
      <Select<T[]>
        mode="multiple" allowClear showSearch optionFilterProp="label" maxTagCount="responsive" aria-label={label}
        value={value} onChange={onChange}
        options={options.map((o) => (typeof o === 'string' ? { value: o, label: o } : o))}
      />
    </FilterField>
  )
}
