// Presentation blocks of the mix-and-match drawers and details pages (Trips, Incidents, Customer Contract).
// No module data in here. Status chips are always the module's own Tag component, passed in as is
// (user, 23 Dec 2026: "chip itu tetap harus menggunakan apa yang sekarang").
import { createContext, useContext, useEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { createPortal } from 'react-dom'
import type { Dayjs } from 'dayjs'
import { Button, Tabs, Tooltip, Typography } from 'antd'
import { ArrowRightOutlined, CloseOutlined, DownOutlined, ExclamationCircleFilled, InfoCircleFilled, WarningFilled } from '@ant-design/icons'
import './detailmix.css'
import './look.css'
import './spacing.css'
import type { FieldsDef } from './fields'
import { MODELS, SPLITS, rowAttrs } from './parts'
import { Framed } from '../common/LookTable'
import { useMainTable } from '../trips/tables/tableStore'
import { UAT_TABLE, tableAttrs, type TableSet } from './tableLook'
import type { OrderDef } from './sections'
import { THEME, spaceOf } from './theme'
import { useStick } from './stick'
import { Pinned, usePinned } from './pin'
import { BackArrow, NavInHead, PageNav } from '../layout/PageNav'

/** A text link that does something on this screen. Looks like a link, works with Tab, Enter and Space. */
export const Act = ({ onClick, className, children }: { onClick?: () => void; className?: string; children: ReactNode }) => (
  <a role="button" tabIndex={0} className={className} onClick={onClick} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onClick?.() } }}>{children}</a>
)
/** The last line of a drawer, worded the same in every module. "See full details" on top is the way there. */
export const AlsoOnPage = ({ what }: { what: string }) => (what ? <p className="dm-sub">Also on the details page: {what}</p> : null)

/* ── Frame ── */

interface ShellMix extends Finish { layout: string; /** Page: how title and key facts sit in the header. */ top?: string }
interface Finish { band: string; tone: string; ink: string; inkat: string; surface: string; titles: string; density: string; radius: string; gutter: string; paint: string; type: string; font: string }
/** The theme's finish on a frame; detailmix.css and the dialog's css read it. */
export const finish = (m: Finish) => ({
  'data-band': m.band, 'data-tone': m.tone, 'data-ink': m.ink, 'data-inkat': m.inkat, 'data-surface': SPLITS.includes(m.surface) ? 'space' : m.surface, 'data-titles': m.titles, 'data-density': m.density,
  'data-paint': m.paint, 'data-type': m.type, 'data-font': m.font,
  style: { '--r': `${m.radius}px`, '--gut': `${m.gutter}px` } as CSSProperties,
})
/** Hairlines need stacked sections; side by side they become plain space. */
const surfaceOf = (m: ShellMix) => (m.surface === 'lines' && (m.layout === 'bento' || m.layout === 'halves') || SPLITS.includes(m.surface) ? 'space' : m.surface)

/** Where `Head` puts the buttons, worked out by `Shell`. A page has no top bar and no bottom of its own, and some of
 *  its headers set out the title row themselves: there the buttons stay beside the title. */
const ActsAt = createContext<{ at: string; foot: HTMLElement | null; page?: boolean; pin?: { slot: HTMLElement | null; keep: string; facts: Fact[]; body: RefObject<HTMLElement | null> } }>({ at: 'beside', foot: null })
const placeOf = (at: string, page?: boolean, top?: string) => (!page ? at : ['below', 'wide'].includes(at) && !['beside', 'slim', 'cards', 'next'].includes(top ?? '') ? 'below' : 'beside')
export function Shell({ mix: m, page, head, under = [], pin = under, row, mainTable, children, className = '' }: { /** The module's main table, when the user can mix it. */ mainTable?: TableSet; mix: ShellMix; page?: boolean; head: ReactNode; /** Facts for the row below the header, from `takeUnder`. */ under?: Fact[]; /** The key facts of the bar that stays while scrolling, `top` of `takeUnder`. */ pin?: Fact[]; /** The module's own row below the header, in the place of `under`. */ row?: ReactNode; children: ReactNode; className?: string }) {
  const theme = THEME.use().mix
  const { table } = theme
  const space = spaceOf(theme)
  const look = finish(m)
  const main = useMainTable(UAT_TABLE)
  const [foot, setFoot] = useState<HTMLElement | null>(null)
  const at = placeOf(theme.actsAt, page, m.top)
  const body = useRef<HTMLDivElement>(null)
  const { stick } = THEME.use().page
  const { keep } = theme
  useStick(body, page ? stick : 'none', keep)
  const frame = useRef<HTMLDivElement>(null)
  const [slot, setSlot] = useState<HTMLElement | null>(null)
  const pinned = usePinned(frame, keep !== 'none' && keep !== 'full')
  const top = <>{head}{row ?? <Under list={under} />}</>
  return (
    <ActsAt.Provider value={{ at, foot, page, pin: pinned ? { slot, keep, facts: pin, body } : undefined }}>
    <div
      ref={frame} data-keep={keep}
      className={`dm ax ${page ? 'dm-page' : 'dm-drawer'} ${className}`} {...look} style={{ ...look.style, ...space.style } as CSSProperties} data-sp={space['data-sp']} data-surface={surfaceOf(m)} data-split={m.layout !== 'group' && SPLITS.includes(m.surface) ? m.surface : undefined} data-layout={m.layout} data-top={m.top} {...tableAttrs(table, mainTable ?? main)}
    >
      <div className="dm-pinslot" ref={setSlot} />
      {keep === 'full' ? <div className="dm-keep">{top}</div> : top}
      <div className="dm-body" ref={body}><Framed.Provider value>{children}</Framed.Provider></div>
      {at === 'foot' && <div className="dm-actfoot" ref={setFoot} />}
    </div>
    </ActsAt.Provider>
  )
}

/** Link row, small line above the title, title with its status chip, actions, then headline and key facts. */
export function Head({ bar, media, kicker, title, status, lead, sub, actions, children }: {
  bar?: ReactNode
  /** Picture before the title: a calendar tile, initials. */
  media?: ReactNode
  kicker?: ReactNode; title: ReactNode; status: ReactNode
  /** The line that belongs to the title. */
  lead?: ReactNode
  sub?: ReactNode; actions: ReactNode; children?: ReactNode
}) {
  // In a drawer the title runs around the buttons, so its second line has the full width.
  const { at, foot, page, pin } = useContext(ActsAt)
  const inHead = useContext(NavInHead)
  const nav = page ? inHead : null
  const { chipsAt } = THEME.use().mix
  const beside = at === 'beside' || (at === 'bar' && !bar)
  const flow = !!bar && beside
  const chips = status && chipsAt !== 'after' && <div className="dm-chips">{status}</div>
  const under = (at === 'below' || at === 'wide') && <div className={`dm-actrow ${at}`}>{actions}</div>
  return (
    <header className="dm-head">
      {pin?.slot && createPortal(<Pinned keep={pin.keep} title={title} status={status} actions={at === 'foot' ? null : actions} back={nav && <BackArrow back={nav.nav.back} />} facts={pin.facts} body={pin.body} />, pin.slot)}
      {at === 'bar' && bar ? <div className="dm-topbar">{bar}{actions}</div> : bar}
      {at === 'foot' && foot && createPortal(actions, foot)}
      <div className={`dm-title${flow ? ' flow' : ''}`}>
        {flow && actions}
        <div className={media ? 'dm-withmedia' : undefined}>
          {media}
          <div>
            {nav?.at === 'head' && <PageNav {...nav.nav} />}
            {kicker && <span className="dm-kicker">{kicker}</span>}
            {chipsAt === 'above' && chips}
            <div className="dm-h1">{nav?.at === 'arrow' && <BackArrow back={nav.nav.back} />}<h1>{title}</h1>{!chips && status}</div>
            {chipsAt === 'own' && chips}
            {lead && <div className="dm-lead">{lead}</div>}
            {sub && <span className="dm-sub">{sub}</span>}
            {!bar && under}
          </div>
        </div>
        {!flow && beside && actions}
      </div>
      {bar && under}
      {children && <div className="dm-hero">{children}</div>}
    </header>
  )
}

/* ── Headline looks every module can use (user, 23 Dec 2026: the Trips headers also for Customer Contract and Incident) ── */

/** A date as a calendar page. */
export const Leaf = ({ date }: { date: Dayjs }) => <time className="dm-leaf" dateTime={date.format('YYYY-MM-DD')}><span>{date.format('MMM')}</span><b>{date.format('D')}</b><small>{date.format('ddd')}</small></time>

/** Initials of a company or a person; the name itself always stands next to it. */
export function Mono({ name, icon }: { name?: string; icon: ReactNode }) {
  const words = name?.replace(/[^\p{L}\p{N} ]/gu, '').split(/\s+/).filter(Boolean) ?? []
  const letters = (words.length > 1 ? words[0][0] + words[1][0] : words[0]?.slice(0, 2) ?? '').toUpperCase()
  return <span className="dm-mono" aria-hidden>{letters || icon}</span>
}

/** Every key fact as "Label value" in running rows. */
export const Slim = ({ list }: { list: Fact[] }) => <dl className="dm-slim">{list.map((f) => <div key={f.key}><dt>{f.label}</dt><dd>{f.value}{f.now && <span className="dm-now">{f.note}</span>}</dd></div>)}</dl>

export interface Side { label: string; main: ReactNode; sub?: ReactNode; icon?: ReactNode }
/** Two questions side by side. */
export const Duo = ({ list }: { list: Side[] }) => <div className="dm-duo">{list.map((s) => <div key={s.label}><span className="dm-lab">{s.label}</span><p className="dm-strong">{s.main}</p>{s.sub && <p>{s.sub}</p>}</div>)}</div>
/** Two boxes with a label. */
export const Pair = ({ list }: { list: Side[] }) => <dl className="dm-pair">{list.map((s) => <div key={s.label}><dt><span aria-hidden>{s.icon}</span> {s.label}</dt><dd>{s.main}</dd>{s.sub && <dd className="dm-sub">{s.sub}</dd>}</div>)}</dl>

/** What a module fills the header models with: up to three facts, and two dates. */
export interface HeadFacts {
  sides: Side[]
  /** The two dates for the calendar tiles; without the second there is no end date. */
  days: [label: string, date: Dayjs, end: string, to: Dayjs | null]; daysNote?: ReactNode
}
const Cell = ({ s, icon = true }: { s: Side; icon?: boolean }) => <div><dt>{icon && <span aria-hidden>{s.icon}</span>}{s.label}</dt><dd>{s.main}</dd>{s.sub && <dd className="dm-sub">{s.sub}</dd>}</div>
/** Header models that are drawn the same in every module. `above` sits at the title itself, see each module's `headOf`. */
export function Model({ look, f }: { look: string; f: HeadFacts }) {
  if (look === 'three') return <dl className="dm-three">{f.sides.map((s) => <Cell key={s.label} s={s} />)}</dl>
  if (look === 'trio') return <dl className="dm-three plain">{f.sides.map((s) => <Cell key={s.label} s={s} icon={false} />)}</dl>
  if (look === 'banner') return <dl className="dm-three one">{f.sides.slice(0, 2).map((s) => <Cell key={s.label} s={s} icon={false} />)}</dl>
  if (look === 'rows') return <dl className="dm-hrows">{f.sides.map((s) => <div key={s.label}><i aria-hidden>{s.icon}</i><dt>{s.label}</dt><dd>{s.main}{s.sub && <span className="dm-sub">{s.sub}</span>}</dd></div>)}</dl>
  if (look === 'text') return <dl className="dm-text">{f.sides.map((s) => <div key={s.label}><dt>{s.label}</dt><dd>{s.main}</dd>{s.sub && <dd className="dm-sub">{s.sub}</dd>}</div>)}</dl>
  if (look === 'tiles') {
    const [a, start, b, end] = f.days
    return (
      <div className="dm-tiles2">
        <div><Leaf date={start} /><span><span className="dm-lab">{a}</span><b>{start.format('DD MMM YYYY')}</b></span></div>
        <span className="way">{f.daysNote}<i aria-hidden /></span>
        <div>{end && <Leaf date={end} />}<span><span className="dm-lab">{b}</span><b>{end ? end.format('DD MMM YYYY') : 'No end date'}</b></span></div>
      </div>
    )
  }
  return null
}
export const isModel = (look: string) => look in MODELS

/** From one date to another, with how far it is. `share` 0 to 1. */
export function DateLine({ from, to, text, now, share, state }: { from: [string, ReactNode]; to: [string, ReactNode]; text?: ReactNode; now?: boolean; share: number; state?: 'open' | 'over' }) {
  return (
    <div className={`dm-dates${state ? ` ${state}` : ''}`}>
      <span><span className="dm-lab">{from[0]}</span><b>{from[1]}</b></span>
      <div>{text && <span className={now ? 'dm-now' : 'dm-sub'}>{text}</span>}<div className="bar" aria-hidden><i style={{ width: state === 'open' ? '100%' : `${share * 100}%` }} /></div></div>
      <span><span className="dm-lab">{to[0]}</span><b>{to[1]}</b></span>
    </div>
  )
}

/** Header layouts that put the facts next to the title, or on the edge of the header, need a short title and some facts. */
export const topFor = (top: string, { facts, longest, under = 0 }: { facts: number; longest: number; /** A row below the header has the edge already. */ under?: number }) =>
  (((!facts || under > 0) && (top === 'docked' || top === 'overlap')) || (longest > 32 && ['beside', 'slim', 'cards'].includes(top)) ? 'below' : top)

/* ── Key facts ── */

export interface Fact {
  key: string; label: string; icon?: ReactNode; value: ReactNode
  /** Second line, in the looks that have room for it. */
  note?: ReactNode
  /** The note in fewer words, for the row below the header. */
  brief?: string
  /** True when the note matters now ("3 days left"): every look shows it. */
  now?: boolean
  /** True when the value says nothing without its label ("Not applicable"): the looks without labels name it. */
  named?: boolean
}
/** The three facts for the row below the header, and what is left for the header or the details section. */
export function takeUnder(list: Fact[], order: string[], max = 3): { under: Fact[]; rest: Fact[]; /** The same facts, also without a row below the header. */ top: Fact[] } {
  const under = order.flatMap((k) => list.find((f) => f.key === k) ?? []).slice(0, max)
  if (THEME.get().mix.under === 'none') return { under: [], rest: list, top: under }
  return { under, top: under, rest: list.filter((f) => !under.includes(f)) }
}
function Under({ list }: { list: Fact[] }) {
  const { mix } = THEME.use()
  const { under } = mix
  if (!list.length || under === 'none') return null
  return (
    <dl className="dm-under" data-under={under} {...rowAttrs(mix)} style={{ '--n': list.length } as CSSProperties}>
      {list.map((f) => {
        // Never on a line of its own, so every box is as high as the others (user, 23 Dec 2026): a short note ("12 hr")
        // sits beside the value, a longer one beside the label, where there is room.
        const text = f.brief ?? f.note
        const note = text && <>{' '}<small className={f.now ? 'now' : undefined}>{text}</small></>
        const short = (typeof text !== 'string' || text.length <= 12) && !(typeof f.value === 'string' && f.value.length > 26)
        return <div key={f.key}>{under === 'icons' && <i aria-hidden>{f.icon}</i>}<dt>{f.label}{!short && note}</dt><dd>{f.value}{short && note}</dd></div>
      })}
    </dl>
  )
}

export function Facts({ look, list }: { look: string; list: Fact[] }) {
  // "Details section": the facts are a section of the body (DetailGrid).
  if (!list.length || look === 'details') return null
  if (look === 'icons' || look === 'line') {
    return <ul className={`dm-facts ${look}`}>{list.map((f) => <li key={f.key}>{look === 'icons' && f.icon && <span aria-hidden>{f.icon}</span>}<span className={f.named ? 'dm-sub' : 'sr'}>{f.label}: </span><span>{f.value}{f.now && <span className="dm-now">{f.note}</span>}</span></li>)}</ul>
  }
  const notes = look !== 'columns' && look !== 'strip'
  return <dl className={`dm-facts ${look}`} data-n={list.length}>{list.map((f) => <div key={f.key}><dt>{f.label}</dt><dd>{f.value}{f.note && (notes || f.now) && <small className={f.now ? 'now' : undefined}>{f.note}</small>}</dd></div>)}</dl>
}

/* ── Problems and open points: icon, name, what, the way to fix it. No tinted box. ── */

export interface Issue { key: string; tone: 'error' | 'warning' | 'info'; label: string; text?: ReactNode; action?: { label: string; onClick: () => void } }
const TONE = { error: <ExclamationCircleFilled className="err" />, warning: <WarningFilled className="warn" />, info: <InfoCircleFilled className="info" /> }
export function Issues({ look, list, max = 3 }: { look: string; list: Issue[]; max?: number }) {
  const [all, setAll] = useState(false)
  const [closed, setClosed] = useState(false)
  if (!list.length || look === 'none') return null
  // Closed until the record is opened again; what is wrong stays wrong, so the way back stays too.
  if (look === 'close' && closed) return <Act className="dm-reopen" onClick={() => setClosed(false)}>Show {list.length} {list.length === 1 ? 'alert' : 'alerts'}</Act>
  if (look === 'line') {
    const names = [...new Set(list.map((i) => i.label))].map((l) => { const n = list.filter((i) => i.label === l).length; return n > 1 ? `${l} (${n})` : l })
    const act = list.find((i) => i.action)?.action
    return (
      <p className="dm-problem-line">
        {TONE[list.some((i) => i.tone === 'error') ? 'error' : list[0].tone]}
        <Tooltip title={list.length > 1 && list.map((i) => <div key={i.key}>{i.label}{i.text && <>: {i.text}</>}</div>)}><b tabIndex={list.length > 1 ? 0 : undefined}>{names.join(', ')}</b></Tooltip>
        {list.length === 1 && list[0].text && <span className="dm-sub">{list[0].text}</span>}
        {act && <Act onClick={act.onClick}>{act.label}</Act>}
      </p>
    )
  }
  const rows = (
    <ul className="dm-issues" aria-label="Problems">
      {(all ? list : list.slice(0, max)).map((i) => <li key={i.key}>{TONE[i.tone]}<span><b>{i.label}</b> {i.text && <span className="dm-sub">{i.text}</span>}</span>{i.action && <Act onClick={i.action.onClick}>{i.action.label}</Act>}</li>)}
      {!all && list.length > max && <li><span /><Act onClick={() => setAll(true)}>Show {list.length - max} more</Act></li>}
    </ul>
  )
  return look === 'close' ? <div className="dm-closable">{rows}<Button type="text" size="small" icon={<CloseOutlined />} aria-label="Close alerts" onClick={() => setClosed(true)} /></div> : rows
}

/* ── Sections and where they go ── */

export interface SecDef {
  key: string; title: string; icon?: ReactNode; extra?: ReactNode
  /** Nothing to show: the section is left out. */
  node: ReactNode
  /** Drawer: short enough to share a row in "Side by side". */
  half?: boolean
  /** Drawer: belongs to the last sections, which "Bottom sections" sets out on its own. */
  bottom?: boolean
  /** Drawer: too wide for one of two columns at the bottom. */
  full?: boolean
  /** Page: belongs in the info column. */
  side?: boolean
  /** Page: columns out of 12 in the bento grid. */
  span?: number
  /** Page: sections with the same name share one cell of the bento grid, stacked; the first one sets the span. */
  cell?: string
  /** Page: rough height, to balance the two halves. */
  size?: number
}
export function Sec({ s, wide, span }: { s: SecDef; wide?: boolean; span?: number }) {
  return (
    <section className={`dz-sec dm-sec dm-box${wide ? ' wide' : ''}`} data-k={s.key} style={span ? { gridColumn: `span ${span}` } : undefined}>
      <div className="dz-sec-head"><h2>{s.icon && <span className="dm-ic" aria-hidden>{s.icon}</span>}{s.title}</h2>{s.extra}</div>
      <div className="dm-sec-body">{s.node}</div>
    </section>
  )
}

/** Every section on screen is empty for this record. */
export const Nothing = () => <p className="dm-sub dm-nothing">Nothing filled in for the sections shown</p>

/** Drawer sections. Side by side: short ones pair up, one without a partner takes the full row.
 *  `two` pairs them in the stacked and grouped layouts as well, one row at a time so lines and cards keep working. */
export function Stack({ list: natural, layout, two, order }: { list: SecDef[]; layout: string; two?: boolean; /** The order the user made, see ./sections. */ order: OrderDef }) {
  const { bottom } = THEME.use().mix
  const list = order.sort(natural, order.use())
  // The panel lists what is on screen, under the titles it has here.
  const seen = JSON.stringify(list.map((s) => ({ key: s.key, title: s.title, on: !!s.node })))
  useEffect(() => { order.see(JSON.parse(seen)) }, [order, seen])
  const shown = list.filter((s) => s.node)
  if (!shown.length) return <Nothing />
  if (bottom === 'auto') return <Rows shown={shown} layout={layout} two={two} />
  // Only what really stands at the end: with another order the notes can be on top.
  const n = shown.length - 1 - shown.map((s) => !!s.bottom).lastIndexOf(false)
  const [top, tail] = [shown.slice(0, shown.length - n), shown.slice(shown.length - n)]
  return (
    <>
      {top.length > 0 && <Rows shown={top} layout={layout} two={two} />}
      {bottom === 'one' ? tail.map((s) => <Sec key={s.key} s={s} />) : n > 0 && <Pairs list={tail} half={(s) => !s.full} />}
    </>
  )
}
function Rows({ shown, layout, two }: { shown: SecDef[]; layout: string; two?: boolean }) {
  if (two && (layout === 'stack' || layout === 'group')) {
    const rows: SecDef[][] = []
    shown.forEach((s) => { const last = rows[rows.length - 1]; if (s.half && last?.length === 1 && last[0].half) last.push(s); else rows.push([s]) })
    return <>{rows.map((r) => (r.length === 1 ? <Sec key={r[0].key} s={r[0]} /> : <div key={r[0].key} className="dm-duo">{r.map((s) => <Sec key={s.key} s={s} />)}</div>))}</>
  }
  if (layout !== 'bento') return <>{shown.map((s) => <Sec key={s.key} s={s} />)}</>
  return <Pairs list={shown} half={(s) => !!s.half} />
}
/** Two columns: short ones pair up, one without a partner takes the full row. */
function Pairs({ list: shown, half }: { list: SecDef[]; half: (s: SecDef) => boolean }) {
  const wide = new Set<string>()
  let open: string | undefined
  for (const s of shown) {
    if (!half(s)) { if (open) wide.add(open); open = undefined; wide.add(s.key) } else open = open ? undefined : s.key
  }
  if (open) wide.add(open)
  return <div className="dm-duo">{shown.map((s) => <Sec key={s.key} s={s} wide={wide.has(s.key)} />)}</div>
}

/** Page sections: an info column beside the work, a bento grid, two balanced halves, or one sheet. */
export function Arrange({ list, layout }: { list: SecDef[]; layout: string }) {
  const shown = list.filter((s) => s.node)
  if (!shown.length) return <Nothing />
  const col = (l: SecDef[]) => l.map((s) => <Sec key={s.key} s={s} />)
  // Sections can be hidden: a column without any, or one section alone, takes the full width.
  if (shown.length === 1 || ((layout === 'side' || layout === 'left') && new Set(shown.map((s) => !!s.side)).size === 1)) return <>{col(shown)}</>
  if (layout === 'side' || layout === 'left') {
    const main = <div key="m" className="dm-col">{col(shown.filter((s) => !s.side))}</div>
    const info = <aside key="i" className="dm-col info">{col(shown.filter((s) => s.side))}</aside>
    return <div className={`dm-cols ${layout}`}>{layout === 'left' ? [info, main] : [main, info]}</div>
  }
  if (layout === 'halves') {
    const cols: SecDef[][] = [[], []]
    const sum = [0, 0]
    shown.forEach((s) => { const i = sum[0] <= sum[1] ? 0 : 1; cols[i].push(s); sum[i] += Math.max(1, s.size ?? 2) })
    return <div className="dm-cols halves">{cols.map((c, i) => <div key={i} className="dm-col">{col(c)}</div>)}</div>
  }
  if (layout === 'bento') {
    // Fill every row to 12: the last section of a short row takes what is left.
    const cells: SecDef[][] = []
    shown.forEach((s) => { const c = s.cell && cells.find((x) => x[0].cell === s.cell); if (c) c.push(s); else cells.push([s]) })
    const spans = cells.map((c) => c[0].span ?? 6)
    let row = 0
    spans.forEach((n, i) => { if (row + n > 12) { spans[i - 1] += 12 - row; row = 0 } row = (row + n) % 12 })
    if (row) spans[spans.length - 1] += 12 - row
    return <div className="dm-bento">{cells.map((c, i) => c.length === 1 ? <Sec key={c[0].key} s={c[0]} span={spans[i]} /> : <div key={c[0].key} className="dm-cell" style={{ gridColumn: `span ${spans[i]}` }}>{col(c)}</div>)}</div>
  }
  return <>{col(shown)}</>
}

/* ── Tabs ── */

export interface TabItem { key: string; label: string; count?: number }
/** The tabs themselves, always AntD's; `look` is one of parts `TABS`. */
export function TabBar({ look, items, active, onChange, label }: { look: string; items: TabItem[]; active: string; onChange: (key: string) => void; label: string }) {
  return (
    <Tabs
      className="dm-tabs" data-tabs={look} aria-label={label} type={look === 'card' ? 'card' : 'line'} tabPosition={look === 'side' ? 'left' : 'top'} activeKey={active} onChange={onChange}
      items={items.map((t) => ({ key: t.key, label: <>{t.label}{t.count !== undefined && <span className="dm-count">{t.count}</span>}</> }))}
    />
  )
}
export interface TabGroup extends TabItem { list: SecDef[] }
/** The sections of a details page in tabs. A tab without anything to show is left out; one tab alone needs no bar. */
export function Tabbed({ look, groups, layout }: { look: string; groups: TabGroup[]; layout: string }) {
  const shown = groups.map((g) => ({ ...g, list: g.list.filter((s) => s.node) })).filter((g) => g.list.length)
  const [picked, pick] = useState('')
  const g = shown.find((x) => x.key === picked) ?? shown[0]
  if (!g) return <Nothing />
  // Two columns need something in both; a single section takes the width.
  const cols = layout === 'side' || layout === 'left'
  const l = cols && (g.list.every((s) => s.side) || !g.list.some((s) => s.side)) || (g.list.length === 1 && layout !== 'sheet') || (look === 'side' && layout !== 'bento') ? 'stack' : layout
  const body = <Arrange key={g.key} list={g.list} layout={l} />
  if (shown.length === 1) return body
  const bar = <TabBar look={look} items={shown} active={g.key} onChange={pick} label="Sections" />
  return look === 'side' ? <div className="dm-sidetabs">{bar}<div className="dm-col">{body}</div></div> : <>{bar}{body}</>
}

/* ── Small parts ── */

export type FieldItem = [label: string, value: ReactNode, wide?: boolean]
const blank = (v: ReactNode) => v === undefined || v === null || v === '' || v === '-' || v === false
/** Label and value. Empty fields do not take a cell; `empties` names them in one line instead (details page). */
export function Fields({ look = 'columns', items, empties }: { look?: string; items: FieldItem[]; empties?: boolean }) {
  const none = items.filter(([, v]) => blank(v)).map(([l]) => l)
  const full = items.filter(([, v]) => !blank(v))
  return (
    <>
      {full.length > 0 && <dl className={`dm-grid ${look}`}>{full.map(([l, v, wide]) => <div key={l} className={wide ? 'wide' : undefined}><dt>{l}</dt><dd><Long>{v}</Long></dd></div>)}</dl>}
      {empties && none.length > 0 && <p className="dm-sub dm-none">Not filled in: {none.join(', ')}</p>}
    </>
  )
}
/** Fields with sentences: read, not looked up, so they are not bold. */
const WRITTEN = /^(Instructions to Driver|Customer Requests|Contract Remarks|Remarks|Reason Provided To Customer)$/
/** The details section as the product team knows it: every field, empty ones as "-", label above value, a line between
 *  the rows. Two columns, four where there is room (`wide`). A field the headline already tells is left out by the module. */
export function DetailGrid({ items, wide, fields }: { items: FieldItem[]; wide?: boolean; fields: FieldsDef }) {
  const { detail } = THEME.use().mix
  const s = fields.use()
  const all = wide && s.place === 'drawer'
  const left = all ? items : items.filter(([l]) => !s.hidden.includes(l))
  const empty = all || s.empty === 'dash' ? [] : left.filter(([, v]) => blank(v))
  const shown = left.filter((f) => !empty.includes(f))
  return (
    <div className={`dm-detail${wide ? ' wide' : ''}`} data-look={detail}>
      {shown.length > 0 && <dl>{shown.map(([l, v, full]) => <div key={l} className={full ? 'full' : undefined}><dt>{l}</dt><dd className={!blank(v) && WRITTEN.test(l) ? 'txt' : undefined}>{blank(v) ? '-' : <Long>{v}</Long>}</dd></div>)}</dl>}
      {s.empty === 'line' && empty.length > 0 && <p className="dm-sub">Not filled in: {empty.map(([l]) => l).join(', ')}</p>}
      {!shown.length && s.empty !== 'line' && <p className="dm-sub">No fields to show</p>}
    </div>
  )
}
export const filled = (items: FieldItem[]) => items.filter(([, v]) => !blank(v))

/** Details kept behind one click. */
/** The first `max` of a long list and a button for the rest. One item too many is simply shown. */
export function useCap<T>(list: T[], max: number, noun: string): [T[], ReactNode] {
  const [open, setOpen] = useState(false)
  if (list.length <= max + 1) return [list, null]
  return [open ? list : list.slice(0, max), <Button key="cap" type="link" className="dm-cap-more" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show less' : `Show ${list.length - max} more ${noun}`}</Button>]
}

/** Written text: a few lines, the rest behind "Show more". Anything else passes through. */
export function Long({ children, rows = 4 }: { children: ReactNode; rows?: number }) {
  if (typeof children !== 'string' || children.length < 120) return <>{children}</>
  return <Typography.Paragraph className="dm-long" ellipsis={{ rows, expandable: 'collapsible', symbol: (open: boolean) => (open ? 'Show less' : 'Show more') }}>{children}</Typography.Paragraph>
}

export function More({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false)
  return (
    <div className="dm-more">
      <Button type="link" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show less' : label} <DownOutlined className={open ? 'up' : ''} /></Button>
      {open && <div>{children}</div>}
    </div>
  )
}

export interface End { top?: ReactNode; name: ReactNode; sub?: ReactNode; tip?: ReactNode }
/** From here to there, with what happens in between. */
export function Journey({ from, to, mid }: { from: End; to: End; mid?: ReactNode }) {
  const end = (e: End, cls: string) => <span className={cls}>{e.top && <b>{e.top}</b>}<Tooltip title={e.tip}><span className="n">{e.name}</span></Tooltip>{e.sub && <span className="dm-sub">{e.sub}</span>}</span>
  return <div className="dm-journey">{end(from, 'a')}<span className="mid"><span className="dm-sub">{mid}</span><i aria-hidden><ArrowRightOutlined /></i></span>{end(to, 'z')}</div>
}
