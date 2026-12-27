// One row of options in the mix-and-match panels (table and drawer). Real radios, so arrows and Tab work.
import type { ReactNode } from 'react'
import './mixui.css'

export function MixRow<K extends string>({ label, name, value, options, onChange, off, mark, barred }: {
  label: string; name: string; value?: K; options: Record<string, string>; onChange: (v?: K) => void
  /** Text of the "leave as it is" choice; without it one option is always on. */
  off?: string
  /** Small picture before an option. */
  mark?: (k: string) => ReactNode
  /** Options that do not go with the rest of the mix. */
  barred?: (k: string) => boolean
}) {
  const all: [string | undefined, string][] = [...(off ? [[undefined, off] as [undefined, string]] : []), ...Object.entries(options)]
  return (
    <fieldset className="tt-row">
      <legend>{label}</legend>
      <div>
        {all.map(([k, text]) => { const out = k !== undefined && k !== value && !!barred?.(k); return (
          <label key={text} className={`tt-opt${k === undefined ? ' off' : ''}${out ? ' barred' : ''}`} title={out ? 'Does not go with the other choices' : undefined}>
            <input type="radio" name={name} checked={value === k} disabled={out} onChange={() => onChange(k as K | undefined)} />
            <span>{k !== undefined && mark?.(k)}{text}</span>
          </label>
        ) })}
      </div>
    </fieldset>
  )
}
