// The Contract Period as a line (user, 24 Dec 2026: "konsep line bagus tapi ada yang missing yaitu bulan sekarang nya ...
// orang mengira itu adalah harga"). Every line marks this month and says what it is about.
//   NowBar    the plain line with a mark    timeline  start, now, end    scale  a box per month, this one filled
//   dots      a dot per month               left      months passed and months left
import type { CSSProperties, ReactNode } from 'react'
import type { periodRun } from './view'

export type Run = NonNullable<ReturnType<typeof periodRun>>
export const PERIODS = { timeline: 'Start, now, end', scale: 'Month boxes', dots: 'Month dots', left: 'Passed and left', own: 'Period in own row' } as const
export type PeriodLook = keyof typeof PERIODS

/** `tag`: this month above the mark; without it the text beside the line has to say it. */
export function NowBar({ run, tag = true, children }: { run: Run; tag?: boolean; /** Another line than the plain one. */ children?: ReactNode }) {
  return (
    <div className="nb" style={{ '--p': `${run.pct}%` } as CSSProperties}>
      {tag && <span className="at"><span>Now: {run.now}</span></span>}
      <span className="ln" aria-hidden>{children ?? <i className="bar"><i style={{ width: `${run.pct}%` }} /></i>}<i className="mk" /></span>
    </div>
  )
}

const Ends = ({ run, left }: { run: Run; left?: ReactNode }) => <div className="d"><span>{run.from}</span>{left}<span>{run.to}</span></div>
const Title = ({ left }: { left?: ReactNode }) => <div className="d"><small>Contract Period</small>{left}</div>

export function PeriodLine({ look, run, left, urgent }: { look: PeriodLook; run: Run; left?: ReactNode; urgent?: boolean }) {
  if (look === 'timeline') return (
    <><Title left={left} />
      <ol className="tl"><li className="past"><small>Start Date</small><b>{run.from}</b></li><li className="now"><small>Now</small><b>{run.now}</b></li><li><small>End Date</small><b>{run.to}</b></li></ol></>
  )
  if (look === 'left') return (
    <><Title />
      <div className="lf" style={{ gridTemplateColumns: `minmax(max-content, ${run.pct}fr) minmax(max-content, ${100 - run.pct}fr)` }}><span>{run.passed} passed</span><b className={urgent ? 'cmx-warn' : undefined}>{run.rest} left</b></div>
      <div className="d"><span>{run.from}</span><span>Now: {run.now}</span><span>{run.to}</span></div></>
  )
  if (look === 'own') return <><Title left={left} /><NowBar run={run} /><Ends run={run} /></>
  // Up to 14 boxes: a long contract has several months in one.
  return (
    <><Title left={left} />
      <ol className={look === 'dots' ? 'mo dt' : 'mo'} aria-label={`${run.from} to ${run.to}, now ${run.now}`}>
        {run.cells.map((x) => <li key={x.key} className={x.at} aria-hidden><i>{look === 'scale' && x.label}</i>{look === 'dots' && <span>{x.label}</span>}<small>{x.year}</small></li>)}
      </ol></>
  )
}
