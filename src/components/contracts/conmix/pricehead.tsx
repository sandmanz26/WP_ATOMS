// More headlines that lead with the amount (user, 24 Dec 2026, about the header with the large price):
//   p2 one line   p3 a tinted box   p4 a line for the period   p5 three columns   p6 the amount very large   p7 two numbers: price and time left
import type { ReactNode } from 'react'
import { NowBar, type Run } from './period'

export const PRICES = { p2: 'Price 2', p3: 'Price 3', p4: 'Price 4', p5: 'Price 5', p6: 'Price 6', p7: 'Price 7' } as const
export const isPrice = (h: string) => h === 'price' || h in PRICES

export function PriceHead({ look, label, hint, amount, type, dates, note, urgent, run }: {
  look: string; label: string; hint?: ReactNode; amount: string; type?: string
  /** Contract Period as text. */
  dates: string; note?: string; urgent?: boolean
  run: Run | null
}) {
  const left = note && <span className={urgent ? 'cmx-warn' : 'dm-sub'}>{note}</span>
  const lab = <span className="dm-sub">{label} {hint}</span>
  const sub = type && <span className="dm-sub">{type}</span>
  const when = <><span className="dm-sub">Contract Period</span><b>{dates}</b>{left}</>
  if (look === 'p2') return <div className="ph ph2"><span className="a"><span className="sr">{label}</span><b>{amount}</b>{sub}{hint}</span><span className="w"><span className="sr">Contract Period</span>{dates}{left}</span></div>
  if (look === 'p3') return <div className="ph ph3"><div>{lab}<b className="n">{amount}</b>{sub}</div><div>{when}</div></div>
  if (look === 'p4') return (
    <div className="ph ph4">
      <div className="t"><span>{lab}<b className="n">{amount}</b></span>{sub}</div>
      {run ? <><span className="dm-sub">Contract Period</span><NowBar run={run} /><div className="d"><span>{run.from}</span>{left}<span>{run.to}</span></div></> : <div className="d"><span>{dates}</span>{left}</div>}
    </div>
  )
  if (look === 'p5') return <div className="ph ph5"><div>{lab}<b>{amount}</b></div>{type && <div><span className="dm-sub">Price Type</span><b>{type}</b></div>}<div>{when}</div></div>
  if (look === 'p6') {
    const m = amount.match(/^(\D*)([\d,]+)(\.\d+)?$/)
    return <div className="ph ph6">{lab}<b className="n" aria-label={amount}>{m ? <><small>{m[1].trim()}</small>{m[2]}<small>{m[3]}</small></> : amount}</b><span className="d">{sub}<span className="dm-sub">{dates}</span>{left}</span></div>
  }
  // "Ends in 4 months": the number is what counts. Without one the dates take its place.
  const n = note?.match(/^(.*?)\s*(\d+ \w+)(.*)$/)
  return <div className="ph ph7"><div>{lab}<b className="n">{amount}</b>{sub}</div>{n ? <div><span className="dm-sub">{n[1]}{n[3]}</span><b className={`n${urgent ? ' cmx-warn' : ''}`}>{n[2]}</b><span className="dm-sub">{dates}</span></div> : <div>{when}</div>}</div>
}
