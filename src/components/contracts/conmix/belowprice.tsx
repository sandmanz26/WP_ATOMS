// Price and Contract Period in the row below the header (user, 24 Dec 2026, about Price 4: "saya suka ini tapi kalau kita
// taruh di header nanti bisa jadi tidak konsisten"). The header keeps what every module has there: number, title, status and
// buttons. The row takes the theme's Row color; the key facts of the theme's own row follow under the price.
import { rowAttrs, rowVars } from '../../detailmix/parts'
import type { CSSProperties, ReactNode } from 'react'
import type { Fact } from '../../detailmix/blocks'
import { THEME } from '../../detailmix/theme'
import { NowBar, PERIODS, PeriodLine, type PeriodLook, type Run } from './period'

export const BELOW = { none: 'None', line: 'Progress line', side: 'Price beside line', edge: 'Line as edge', months: 'Months', ring: 'Ring', three: 'Three columns', slim: 'One line', card: 'Card', duo: 'Two cards', float: 'Floating card', ...PERIODS } as const
const FRAME: Record<string, string> = { card: 'cards', duo: 'cards', float: 'float' }

export function BelowPrice({ look, label, hint, amount, type, dates, note, urgent, run, months, facts, children }: {
  look: string; label: string; hint?: ReactNode
  /** Left out for a contract without a price. */
  amount?: string; type?: string
  dates: string; note?: string; urgent?: boolean
  /** Only for a contract that is running and has an end date; the dates take its place. */
  run: Run | null
  /** Length of the contract, for "Months". */
  months: number
  facts: Fact[]; /** The amounts that make up the total, on the page. */ children?: ReactNode
}) {
  const theme = THEME.use().mix
  const left = note && <small className={urgent ? 'now' : undefined}>{note}</small>
  const sub = amount && type && <small>{type}</small>
  const price = amount && <div className="p"><small>{label} {hint}</small><b className="n">{amount}</b></div>
  const bar = run && <NowBar run={run} />
  // These two have no room above the line: the text says the month.
  const thin = run && <NowBar run={run} tag={false} />
  const now = run && <small>Now: {run.now}</small>
  const name = <small>Contract Period</small>
  const when = <div className="w"><small>Contract Period</small><b>{dates}</b>{left}</div>
  const ends = run && <div className="d"><span>{run.from}</span>{left}<span>{run.to}</span></div>
  const n = months >= 2 && months <= 24 ? months : 12
  const track = look === 'months' && run
    ? <NowBar run={run}><i className="seg" aria-hidden>{Array.from({ length: n }, (_, i) => <i key={i} style={{ '--w': `${Math.max(0, Math.min(1, (run.pct / 100) * n - i)) * 100}%` } as CSSProperties} />)}</i></NowBar> : bar
  const stack = <><div className="t">{price || (run && <small>Contract Period</small>)}{sub}</div>{run ? <div className="w">{price && name}{track}{ends}</div> : when}</>
  const count = note?.match(/^(.*?)\s*(\d+ \w+)(.*)$/)

  const cells: ReactNode[] =
    run && look in PERIODS ? [<div className={look === 'own' ? 'own' : 'cols split'} key="a">{price && <div className="p">{price}{sub}</div>}<div className="w"><PeriodLine look={look as PeriodLook} run={run} left={left} urgent={urgent} /></div></div>]
      : look in PERIODS ? [<div className="cols split" key="a">{price && <div className="p">{price}{sub}</div>}{when}</div>]
      : look === 'side' ? [<div className="cols" key="a">{price && <div className="p">{price}{sub}</div>}<div className="w">{run ? <>{name}{bar}{ends}</> : when}</div></div>]
      : look === 'edge' ? [<div className="edge" key="a"><div className="row">{amount && <span className="p"><span className="sr">{label}</span><b className="n">{amount}</b>{sub}{hint}</span>}<span className="w"><span className="sr">Contract Period</span>{dates}{now}{left}</span></div>{thin}</div>]
        : look === 'ring' ? [<div className="row" key="a">{price && <div className="p">{price}{sub}</div>}<div className="ringed">{run && <svg viewBox="0 0 36 36" aria-hidden><circle cx="18" cy="18" r="15" pathLength="100" /><circle cx="18" cy="18" r="15" pathLength="100" strokeDasharray={`${run.pct} 100`} /></svg>}{when}</div></div>]
          : look === 'three' ? [<div className="cols auto" key="a">{price && <div className="p">{price}{sub}</div>}<div className="w"><small>Contract Period</small><b>{dates}</b></div>{count && <div className="w"><small>{count[1]}{count[3]}</small><b className={urgent ? 'cmx-warn' : undefined}>{count[2]}</b></div>}</div>]
            : look === 'slim' ? [<div className="row one" key="a">{amount && <span className="p"><span className="sr">{label}</span><b>{amount}</b>{sub}{hint}</span>}{run ? <><span className="sr">Contract Period {dates}</span>{thin}<span className="w">{now}{left}</span></> : <span className="w">{dates}{left}</span>}</div>]
              : look === 'duo' ? [...(price ? [<div key="a">{price}{sub}</div>] : []), <div key="b">{run ? <div className="w"><small>Contract Period</small><b>{dates}</b>{bar}{left}</div> : when}</div>]
                : [<div className="stack" key="a">{stack}</div>]
  return (
    <div className={`dm-under cb cb-${look}`} data-under={FRAME[look] ?? 'own'} {...rowAttrs(theme)} style={{ ...rowVars(theme), '--n': look === 'duo' ? cells.length : 1 } as CSSProperties}>
      {cells}
      {children && <div className="full">{children}</div>}
      {facts.length > 0 && <div className="full facts"><dl>{facts.map((f) => <div key={f.key}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl></div>}
    </div>
  )
}
