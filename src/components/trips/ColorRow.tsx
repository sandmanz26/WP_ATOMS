// A row of the mix-and-match panels that picks one of Ant Design's colours from a list. Prototype UI.
import { useState } from 'react'
import { Button, Popover } from 'antd'
import { DownOutlined } from '@ant-design/icons'
import { ANT_COLORS, ANT_GROUPS, ANT_LIGHT, onWhite } from '@/antPalette'
import { useHit } from './mixui'

export function ColorRow({ label, name, value, onChange, off, fill, disabled, barred }: { label: string; name: string; value?: string; onChange: (v?: string) => void; /** Text of the "leave as it is" choice; without it a colour is always chosen. */ off?: string; /** A colour behind text: only the light steps. */ fill?: boolean; disabled?: boolean; /** One colour that is taken, and why. */ barred?: { name?: string; why: string } }) {
  const hit = useHit()
  const [over, setOver] = useState<string>()
  if (!hit(label) && !Object.keys(ANT_COLORS).some((n) => hit(label, n))) return null
  const seen = over ?? value
  const none = off ?? 'Not used now'
  return (
    <div className="tt-row tt-color" role="group" aria-label={label}>
      <span className="tt-legend">{label}</span>
      <div>
        {/* It stays open after a choice, so colours can be compared in the table. */}
        <Popover
          trigger="click" zIndex={1200} placement="top" arrow={false} onOpenChange={() => setOver(undefined)}
          content={(
            <div className="tt-pal" onPointerLeave={() => setOver(undefined)}>
              {(fill ? ANT_LIGHT : ANT_GROUPS).map((g) => (
                <div key={g.label} className="hue">
                  <span>{g.label}</span>
                  {g.names.map((n) => (
                    <label key={n} style={{ background: ANT_COLORS[n] }} onPointerEnter={() => setOver(n)}>
                      <input type="radio" name={name} aria-label={n} checked={value === n} disabled={barred?.name === n} onChange={() => { setOver(undefined); onChange(n) }} />
                    </label>
                  ))}
                </div>
              ))}
              <p>
                {seen ? <>{fill ? <i className="tt-dot" style={{ background: ANT_COLORS[seen] }} aria-hidden /> : <b style={{ color: ANT_COLORS[seen] }}>Aa</b>} {seen}{barred?.name === seen ? <span>{barred.why}</span> : !fill && onWhite(seen) < 4.5 && <span>Low contrast on white</span>}</> : none}
              </p>
            </div>
          )}
        >
          <Button size="small" disabled={disabled} aria-label={`${label}: ${value ?? none}`}>
            {value && <i className="tt-dot" style={{ background: ANT_COLORS[value] }} aria-hidden />}{value ?? none}<DownOutlined aria-hidden />
          </Button>
        </Popover>
        {off && value && <Button size="small" type="link" onClick={() => onChange(undefined)}>{off}</Button>}
      </div>
    </div>
  )
}
