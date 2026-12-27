// "Below the header" in the design panel: how many items the row has, and which. Data: ./headdata.
import type { ReactNode } from 'react'
import { Button, Segmented, Select } from 'antd'
import type { HeadDef } from './headdata'
import { THEME } from './theme'

export function UnderRows<K extends string>({ def, keys, label = (k) => def.data[k], said, shown, row, inside, record, section = 'Basic Information', children }: {
  def: HeadDef<K>
  /** The items this screen can show. */
  keys: K[]; label?: (k: K) => string
  /** Already told by the headline. */
  said: string[]
  /** How many the row shows now. */
  shown: number
  /** There is a row below the header. */
  row: boolean
  /** What is left out goes to the details section, not to the header. */
  inside: boolean
  /** "this contract". */
  record: string
  /** The module's name for its details section. */
  section?: string
  children?: ReactNode
}) {
  const s = def.use()
  if (!THEME.use().on) return null
  return (
    <div className="dmx-fields dmx-head">
      <h4>Below the header</h4>
      {row ? (
        <>
          <p className="dmx-note">
            {inside ? `What is not here shows in ${section}.` : <>What is not here shows with the key facts in the header. <Button type="link" size="small" onClick={() => THEME.set({ facts: 'details' })}>Show it in {section}, all modules</Button></>}
          </p>
          <div className="line"><span>Number of items</span><Segmented size="small" value={s.n} onChange={(n) => def.set({ n })} options={Array.from({ length: def.max + 1 }, (_, i) => ({ value: i, label: String(i) }))} /></div>
          {s.slots.slice(0, s.n).map((k, i) => (
            <div key={i} className="line">
              <span>Item {i + 1}</span>
              <Select
                size="small" value={k && keys.includes(k) ? k : 'auto'} aria-label={`Item ${i + 1}`} onChange={(v) => def.put(i, v === 'auto' ? '' : v as K)}
                options={[{ value: 'auto', label: 'Automatic' }, ...keys.map((x) => ({ value: x as string, disabled: said.includes(x) || s.chips.includes(x), label: `${label(x)}${s.chips.includes(x) ? ' (chip)' : said.includes(x) ? ' (already in the header)' : ''}` }))]}
              />
            </div>
          ))}
          {shown < s.n && <p className="dmx-note">{shown} of {s.n} shown: the rest is already in the header, or {record} does not have it.</p>}
        </>
      ) : <p className="dmx-note">The theme has no row below the header. <Button type="link" size="small" onClick={() => THEME.set({ under: 'strip' })}>Turn it on, all modules</Button></p>}
      {children}
    </div>
  )
}
