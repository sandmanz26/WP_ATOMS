// Who created and last changed a record, as "Additional Information" shows it (user, 28 Dec 2026: "name dan date nya
// digabung saja jadi cuman 2 column agar lebih hemat"). Theme part `rec`, the same in every module. "Four fields" is each
// module's own, as in UAT; the looks here take one entry per event instead of two fields.
import type { ReactNode } from 'react'
import { HistoryOutlined } from '@ant-design/icons'
import { Act, Long, More, type SecDef } from './blocks'
import { EndNow, SecAct } from './secacts'
import { Cut } from './Cut'
import { THEME, agoShown } from './theme'
import './record.css'

export interface RecEvent {
  /** "Last Updated", "Created". */
  name: string
  /** Date and time. */
  at?: string; ago?: string; by?: string
  /** A reason that goes with it, with its own label. */
  why?: [label: string, text: string | undefined]
}
const Avatar = ({ name }: { name?: string }) => <i aria-hidden>{(name ?? '-').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()}</i>
const nb = (s?: string) => (s ?? '-').split(', ').map((x) => x.replace(/ /g, '\u00a0')).join(', ')

/** "View Change History", for `link` below. */
export const HistoryLink = ({ onClick }: { onClick: () => void }) => <SecAct label="View Change History" icon={<HistoryOutlined />} onClick={onClick} now={<Act onClick={onClick}>View Change History</Act>} />

/** The section's body, and what stands beside its title. The link moves up there in the short looks, which saves a line. */
export function recordSec({ events: all, fields, link, as = 'same' }: { /** A look of this page's own, else the theme's. */ as?: string; events: RecEvent[]; fields: ReactNode; link?: ReactNode }): Pick<SecDef, 'node' | 'actions' | 'end'> {
  const look = as === 'same' ? THEME.get().mix.rec : as
  const events = agoShown() ? all : all.map((e) => ({ ...e, ago: undefined }))
  if (look === 'fields') return { node: <>{fields}{link && <EndNow><p className="dm-end">{link}</p></EndNow>}</>, end: link }
  return { node: <Events look={look} list={events} />, actions: link && <span className="dm-reclink">{link}</span> }
}

function Events({ look, list }: { look: string; list: RecEvent[] }) {
  const New = LOOKS[look]
  if (look === 'side' || look === 'four') return <Side list={list} row={look === 'four'} />
  if (New) return <div className={`dm-rec re-new re-${look}`}><New list={list} /></div>
  const why = list.filter((e) => e.why?.[1]).map((e) => <div key={e.name} className="why"><span className="dm-lab">{e.why![0]}</span><Long>{e.why![1]}</Long></div>)
  const ago = (e: RecEvent) => e.ago && <span className="ago">{e.ago}</span>
  if (look === 'line') return <div className="dm-rec line"><p>{list.map((e) => <span key={e.name}>{e.name} <b>{nb(e.at)}</b> by <b>{e.by ?? '-'}</b></span>)}</p>{why}</div>
  return (
    <div className={`dm-rec ${look}`}>
      <dl>
        {list.map((e) => (
          <div key={e.name}>
            {look === 'person' && <Avatar name={e.by} />}
            <dt>{e.name}</dt>
            {look === 'date' ? <><dd>{nb(e.at)}</dd><dd className="dm-sub">by {e.by ?? '-'}</dd></>
              : look === 'rows' ? <><dd>{e.by ?? '-'}</dd><dd className="dm-sub">{nb(e.at)}</dd></>
                : <><dd>{e.by ?? '-'}</dd><dd className="dm-sub">{nb(e.at)}{look === 'name' && ago(e)}</dd></>}
          </div>
        ))}
      </dl>
      {why}
    </div>
  )
}

/* ── Eight more looks (user, 28 Dec 2026: "additional information saya mau lebih banyak variant lagi … bersifat global").
      The events come newest first; a reason stands with its own event. Styled in ./record.css. ── */

type Look = (p: { list: RecEvent[] }) => ReactNode
const who = (e: RecEvent) => e.by || '-'
const Why = ({ e }: { e: RecEvent }) => (e.why ? <div className="why"><span className="dm-lab">{e.why[0]}</span><Long>{e.why[1] || '-'}</Long></div> : null)
const By = ({ e }: { e: RecEvent }) => <dd className="dm-sub by">by <Cut name={who(e)} /></dd>
/** Date, then how long ago, which moves to the next line as a whole. */
const When = ({ e }: { e: RecEvent }) => <>{nb(e.at)}{e.ago && <span className="ago">{e.ago}</span>}</>
/** One event per block: what `body` tells, then its reason. */
const each = (list: RecEvent[], body: (e: RecEvent) => ReactNode) => <dl>{list.map((e) => <div key={e.name}><dt>{e.name}</dt>{body(e)}{e.why && <dd className="dm-sub re-why"><Why e={e} /></dd>}</div>)}</dl>

/** The four fields in the layout of the details section, which follows "Details section" in the theme (user, 29 Dec 2026:
 *  "harusnya ada opsi bersebelahan seperti basic information"). Without the time ago. */
function Side({ list, row }: { list: RecEvent[]; row: boolean }) {
  const { detail } = THEME.use().mix
  return (
    <div className={`dm-detail re-side${row ? ' row' : ''}`} data-look={detail}>
      <dl>
        {list.flatMap((e) => [<div key={e.name}><dt>{e.name} On</dt><dd>{nb(e.at)}</dd></div>, <div key={`${e.name} by`}><dt>{e.name} By</dt><dd>{who(e)}</dd></div>])}
        {list.filter((e) => e.why?.[1]).map((e) => <div key={`${e.name} why`} className="full"><dt>{e.why![0]}</dt><dd className="txt"><Long>{e.why![1]}</Long></dd></div>)}
      </dl>
    </div>
  )
}

const LOOKS: Record<string, Look | undefined> = {
  table: ({ list }) => (
    <table className="dm-table"><thead><tr><th>Event</th><th>By</th><th>Date</th></tr></thead>
      <tbody>{list.flatMap((e) => [
        <tr key={e.name} className={e.why && 'has'}><td className="ev">{e.name}</td><td className="nm"><Cut name={who(e)} /></td><td className="on">{nb(e.at)}</td></tr>,
        ...(e.why ? [<tr key={`${e.name} why`}><td className="re-why" colSpan={3}><Why e={e} /></td></tr>] : []),
      ])}</tbody></table>
  ),
  latest: ({ list: [first, ...rest] }) => (
    <>
      {first && each([first], (e) => <><dd className="big"><Cut name={who(e)} /></dd><dd className="dm-sub"><When e={e} /></dd></>)}
      {rest.length > 0 && <More label={`Show ${rest.length} older event${rest.length > 1 ? 's' : ''}`}>{each(rest, (e) => <><dd>{nb(e.at)}</dd><By e={e} /></>)}</More>}
    </>
  ),
  dots: ({ list }) => each(list, (e) => <><dd><When e={e} /></dd><By e={e} /></>),
  /** Told from the start, so the oldest comes first. Never changed: said in words, not as the same name and date twice. */
  sentence: ({ list }) => {
    const [last, first] = list
    const same = list.length === 2 && !!last.at && last.at === first.at && last.by === first.by && !last.why
    return (
      <>
        <p>{(same ? [first] : [...list].reverse()).map((e) => <span key={e.name}>{e.name[0] + e.name.slice(1).toLowerCase()} by <b>{who(e)}</b> on <b>{nb(e.at)}</b>{e.ago && `, ${e.ago.toLowerCase().replace(/ /g, '\u00a0')}`}{same && ', and not updated since'}. </span>)}</p>
        {list.map((e) => <Why key={e.name} e={e} />)}
      </>
    )
  },
  boxes: ({ list }) => each(list, (e) => <><dd><Cut name={who(e)} /></dd><dd className="dm-sub">{nb(e.at)}</dd></>),
  ago: ({ list }) => each(list, (e) => <><dd className="big">{e.ago ?? nb(e.at)}</dd>{e.ago && <dd className="dm-sub">{nb(e.at)}</dd>}<By e={e} /></>),
  avatars: ({ list }) => each(list, (e) => <><dd className="nm"><Avatar name={e.by} /><Cut name={who(e)} /></dd><dd className="dm-sub at">{nb(e.at)}</dd></>),
  pair: ({ list }) => each(list, (e) => <><dd><Cut name={who(e)} /></dd><dd className="dm-sub">{nb(e.at)}{e.ago && <span className="ago">{e.ago}</span>}</dd></>),
  duo: ({ list }) => each(list, (e) => <><dd>{nb(e.at)}</dd><By e={e} /></>),
  /** Often one person did it all: the name is said once. */
  people: ({ list }) => <>{[...new Set(list.map(who))].map((n) => <section key={n}><Cut name={n} bold />{each(list.filter((e) => who(e) === n), (e) => <dd><When e={e} /></dd>)}</section>)}</>,
}
