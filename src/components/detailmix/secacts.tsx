// The title row of a section, on every drawer and details page: its title, status chip, text or count, and buttons (user,
// 28 Dec 2026: "button ada di side by side dengan title, atau di bawah, menggunakan primary atau tidak, status atau text itu
// dipertimbangkan juga"). Theme parts `secAt`, `secAs`, `secIcon`, `secInfo` and `secHead`; `Sec` in blocks.tsx draws the row.
import { cloneElement, createContext, isValidElement, useContext, type ReactElement, type ReactNode } from 'react'
import { Button, Tooltip, type ButtonProps } from 'antd'
import type { OwnHead } from './ownheads'
import { THEME } from './theme'
import './sechead.css'

/** What the section around a button has instead of the theme; `Sec` sets it. */
export const OwnTitle = createContext<OwnHead | undefined>(undefined)
const useTitle = () => { const own = useContext(OwnTitle); return { ...THEME.use().mix, ...own } }

/** A button of a section. `now` is how it looks without a choice in the theme, `icon` is for the looks that need one. */
export function SecAct({ label, name, icon, iconed, onClick, disabled, now }: { label: string; /** Said by a screen reader where several buttons have the same label. */ name?: string; icon: ReactNode; /** It has its icon today, so it keeps it. */ iconed?: boolean; onClick?: () => void; disabled?: boolean; now: ReactNode }) {
  const { secAs, secAt: at, secIcon } = useTitle()
  // The look of today is a button, whose icon goes on or off, or a link, which has none.
  if (secAs === 'now' && isValidElement(now) && now.type === Button) return secIcon === 'now' ? now : cloneElement(now as ReactElement<ButtonProps>, { icon: secIcon === 'all' ? icon : undefined })
  if (secAs === 'now' && secIcon !== 'all') return <>{now}</>
  const look = secAs === 'now' ? 'text' : secAs
  const rest = { onClick, disabled, 'aria-label': name }
  // As wide as the section there is room for the words.
  if (look === 'icon' && at !== 'full') return <Tooltip title={label}><Button {...rest} className="sh-act" icon={icon} aria-label={name ?? label} /></Tooltip>
  const text = { ...rest, icon: look === 'icon' || secIcon === 'all' || (iconed && secIcon === 'now') ? icon : undefined, children: label }
  if (look === 'primary') return <Button {...text} type="primary" />
  if (look === 'outline') return <Button {...text} className="sh-act" color="primary" variant="outlined" />
  if (look === 'soft') return <Button {...text} className="sh-act" color="primary" variant="filled" />
  if (look === 'text') return <Button {...text} className="sh-act sh-text" type="link" />
  return <Button {...text} size={look === 'small' ? 'small' : undefined} />
}

/** A button that stands at the end of the section's content until the theme gives it another place. The section names the
 *  same button as `end`, so `Sec` can draw it there. */
export function EndNow({ children }: { children: ReactNode }) {
  return useTitle().secAt === 'now' ? <>{children}</> : null
}

export interface HeadParts { title: ReactNode; /** Text or a count. */ text?: ReactNode; status?: ReactNode; actions?: ReactNode; /** See `EndNow`. */ end?: ReactNode }
/** The title row, and what goes below the content. */
export function secHead({ title, text, status, actions, end }: HeadParts, m: { secAt: string; secAs: string; secInfo: string }): { head: ReactNode; foot: ReactNode } {
  const acts = actions || (m.secAt !== 'now' && end) ? <>{actions}{m.secAt !== 'now' && end}</> : null
  const count = [text, status, actions].filter(Boolean).length
  // Without a choice, or with a title alone, the row is what it always was.
  if ((!acts && !text && !status) || (m.secAt === 'now' && m.secInfo === 'right' && (m.secAs === 'now' || !actions) && count < 2)) {
    return { head: <div className="dz-sec-head">{title}{text}{status}{actions}</div>, foot: null }
  }
  const at = m.secAt === 'now' ? 'right' : m.secAt
  const statusAt = m.secInfo === 'split' || m.secInfo === 'foot' ? 'after' : m.secInfo
  const textAt = m.secInfo === 'split' ? 'right' : m.secInfo
  const here = (p: string) => {
    const [s, t, a] = [statusAt === p && status, textAt === p && text, at === p && acts]
    return s || t || a ? <>{s}{t && <span className="sh-info">{t}</span>}{a && <span className="sh-acts">{a}</span>}</> : null
  }
  const [after, right, below] = [here('after'), here('right'), here('below')]
  const wide = at === 'full'
  const [note, tail] = [textAt === 'foot' && text, (at === 'foot' || wide) && acts]
  return {
    head: (
      <div className="dz-sec-head sh">
        <div className="sh-row">{title}{after && <span className="sh-after">{after}</span>}{right && <span className="sh-side">{right}</span>}</div>
        {below && <div className="sh-below">{below}</div>}
      </div>
    ),
    foot: (note || tail) && <div className="sh-foot">{note && <span className="sh-info">{note}</span>}{tail && <span className={`sh-acts${wide ? ' full' : ''}`}>{tail}</span>}</div>,
  }
}
