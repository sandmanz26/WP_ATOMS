// The floating mix panel beside a drawer ("dock") or on a details page. Prototype UI.
import { useEffect, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Button, Checkbox, Dropdown, message } from 'antd'
import { ArrowDownOutlined, ArrowUpOutlined, CheckCircleFilled, CopyOutlined, DownOutlined, HolderOutlined, MinusCircleFilled, RetweetOutlined, SlidersOutlined, UndoOutlined, DragOutlined } from '@ant-design/icons'
import { useStored } from '../trips/tables/shared'
import { useFloat } from '../trips/tables/useFloat'
import { Findable, Folds, MixRow, MixTabs, useHit, type Fold } from '../trips/mixui'
import { ColorRow } from '../trips/ColorRow'
import { openDefault, switches, type LinkedPage, type MixCombo, type MixDef, type MixGroup } from './engine'
import { EMPTY, PLACE, type FieldState, type FieldsDef } from './fields'
import { REC_WITH_AGO, flat, type Parts, rowTakesTone } from './parts'
import { GROUPS, type SamplesDef } from './samples'
import type { AlertsDef } from './alerts'
import { BentoMap, type BentoDef } from './bentomap'
import type { OrderDef, SectionsDef } from './sections'
import { HEAD_PARTS, headsText, type HeadPart, type HeadsDef } from './ownheads'
import { inTitle } from './ways'
import { DEFAULTS, PAGE_PARTS, THEME, THEME_PARTS, type PageSet, type ThemeKey } from './theme'
import './detailmix.css'
import './panel.css'

/** One line of the UX audit: what is wrong in the current design, and how the mix on screen answers it. */
export interface Check { need: string; how: string; /** Answered, but slower than with another option. */ slow?: boolean }
const Audit = ({ list }: { list: Check[] }) => (
  <div className="dmx-audit">
    <h5>From the UX audit of the current design</h5>
    <dl>{list.map((c) => <div key={c.need}><dt>{c.need}</dt><dd className={c.slow ? 'slow' : undefined}>{c.slow ? <MinusCircleFilled aria-label="Slower" /> : <CheckCircleFilled aria-label="Solved" />}{c.how}</dd></div>)}</dl>
  </div>
)

/** Which fields the details section shows. A real checkbox per field; the last one stays on. */
function FieldRows({ def, name, live, onShow, head }: { /** With its title, among other rows. */ head: boolean; def: FieldsDef; name: string; live: boolean; onShow: () => void }) {
  const s = def.use()
  const hit = useHit()
  const row = (part: typeof EMPTY | typeof PLACE, key: 'empty' | 'place') => <MixRow label={part.label} name={`${name}-${key}`} value={live ? s[key] : undefined} options={part.options} barred={live ? undefined : () => true} onChange={(v) => v && def.set({ [key]: v } as Partial<FieldState>)} />
  const last = def.labels.length - s.hidden.length === 1
  return (
    <div className="dmx-fields">
      {head && <h5>Fields in the details section</h5>}
      {live
        ? <p className="dmx-note">Untick what is not needed.{s.hidden.length > 0 && <> {s.hidden.length} hidden. <Button type="link" size="small" onClick={() => def.set({ hidden: [] })}>Show all</Button></>}</p>
        : <p className="dmx-note">Used with key facts "Details section". <Button type="link" size="small" onClick={onShow}>Turn it on</Button></p>}
      <div className="ticks" role="group" aria-label="Fields">
        {def.labels.filter((l) => hit('Fields in the details section', l)).map((l) => {
          const on = !s.hidden.includes(l)
          return <Checkbox key={l} checked={on} disabled={!live || (on && last)} onChange={() => def.set({ hidden: on ? [...s.hidden, l] : s.hidden.filter((x) => x !== l) })}>{l}</Checkbox>
        })}
      </div>
      {row(EMPTY, 'empty')}
      {row(PLACE, 'place')}
    </div>
  )
}

/** Other data for the same record, to see what a design does when there is a lot of it or none. */
function SampleRow({ def, name }: { def: SamplesDef; name: string }) {
  const on = def.use()
  const hit = useHit()
  const [more, setMore] = useState(false)
  const sets = Object.entries(def.sets).filter(([, s]) => s.label)
  const same = (l: string[]) => l.length === on.length && l.every((k) => on.includes(k))
  return (
    <div className="dmx-samples">
      <MixRow label="Try with" name={`${name}-data`} value={on.length ? sets.find(([, s]) => same(s.cases))?.[0] : 'real'} options={{ real: 'This record', ...Object.fromEntries(sets.map(([k, s]) => [k, s.label!])) }} onChange={(k) => def.pick(def.sets[k ?? '']?.cases ?? [])} />
      <p className="dmx-note"><Button type="link" size="small" aria-expanded={more} onClick={() => setMore(!more)}>{more ? 'Hide the cases' : 'Combine cases'}</Button>{more ? ' An opposite one switches off.' : on.length > 0 && ` ${on.length} on`}</p>
      <div className={`cases${more ? '' : ' shut'}`}>
      {(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).filter((g) => hit('Try with', GROUPS[g], ...Object.values(def.cases).filter((c) => c.group === g).map((c) => c.label))).map((g) => (
        <fieldset key={g} className="tt-row">
          <legend>{GROUPS[g]}</legend>
          <div>{Object.entries(def.cases).filter(([, c]) => c.group === g).map(([k, c]) => <label key={k} className="tt-opt"><input type="checkbox" checked={on.includes(k)} onChange={() => def.toggle(k)} /><span>{c.label}</span></label>)}</div>
        </fieldset>
      ))}
      </div>
    </div>
  )
}

/** Which sections the drawer and the page show; what is only on the other one is not listed. */
function SectionRows({ def, page, always }: { def: SectionsDef; page: boolean; /** Shown by another choice, so it cannot be unticked here. */ always: string[] }) {
  const [other, here] = page ? ['drawer', 'page'] as const : ['page', 'drawer'] as const
  const l = def.use(here)
  const hit = useHit()
  const last = def.last(l, here)
  return (
    <div className="dmx-fields dmx-sections">
      <h5>Shown</h5>
      <p className="dmx-note">Untick what is not needed {page ? 'on this page. The drawer' : 'in the drawer. The details page'} has its own choice.{l.length > 0 && <Button type="link" size="small" onClick={() => def.showAll(here)}>Show all</Button>}</p>
      <div className="ticks" role="group" aria-label="Sections">
        {Object.entries(def.kinds).filter(([, k]) => k.only !== other && hit('Sections', k.label)).map(([key, k]) => {
          const set = always.includes(key)
          return <Checkbox key={key} checked={set || def.shown(l, key)} disabled={set || last === key} onChange={() => def.toggle(key, here)}>{k.label}{k.only === here && <small> ({here} only)</small>}</Checkbox>
        })}
      </div>
    </div>
  )
}

/** The drawer's sections in their order: drag one, or use its arrows. */
function OrderRows({ def }: { def: OrderDef }) {
  const own = def.use()
  const list = def.seen().filter((s) => s.on)
  const [held, hold] = useState<string>()
  const [over, setOver] = useState<string>()
  const drop = () => { hold(undefined); setOver(undefined) }
  if (list.length < 2) return null
  return (
    <div className="dmx-fields dmx-order">
      <h5>Order of sections</h5>
      <p className="dmx-note">Drag a section, or use its arrows. Drawer only.{own && <Button type="link" size="small" onClick={def.reset}>Undo own order</Button>}</p>
      <ol>
        {list.map((s, i) => (
          <li
            key={s.key} draggable className={held === s.key ? 'held' : over === s.key ? 'over' : undefined}
            onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', s.title); hold(s.key) }}
            onDragOver={(e) => { if (held) { e.preventDefault(); setOver(s.key) } }} onDrop={(e) => { e.preventDefault(); if (held) def.move(held, s.key); drop() }} onDragEnd={drop}
          >
            <HolderOutlined aria-hidden /><span>{s.title}</span>
            <Button type="text" size="small" icon={<ArrowUpOutlined />} aria-label={`Move ${s.title} up`} disabled={!i} onClick={() => def.move(s.key, list[i - 1].key)} />
            <Button type="text" size="small" icon={<ArrowDownOutlined />} aria-label={`Move ${s.title} down`} disabled={i === list.length - 1} onClick={() => def.move(s.key, list[i + 1].key)} />
          </li>
        ))}
      </ol>
    </div>
  )
}

/** The title row of one section on screen, apart from the theme (user, 29 Dec 2026: "harus bisa di override per section di
 *  specific module"). Only the rows that do something for that section. */
function HeadRows({ def, name, place }: { def: HeadsDef; name: string; place: string }) {
  const own = def.use(), list = def.seen(), { mix } = THEME.use()
  const [at, setAt] = useState<string>()
  // First one with a button: that is what differs most.
  const s = list.find((x) => x.key === at) ?? list.find((x) => own[x.key]) ?? list.find((x) => x.acts) ?? list[0]
  if (!s) return null
  const mine = own[s.key] ?? {}
  const now = { ...mix, ...mine }
  const fits = (k: HeadPart) => k === 'secHead' || (k === 'secInfo' ? s.info : s.acts)
  return (
    <Findable text={`Section titles section button icon status and text title row ${list.map((x) => x.title).join(' ')}`}>
      <div className="dmx-heads">
        <p className="dmx-note">For one section of the {place}. "As theme" follows Theme, Section title.{Object.keys(own).length > 0 && <Button type="link" size="small" onClick={() => def.clear()}>All as theme</Button>}</p>
        <div className="pick" role="group" aria-label="Section">
          {list.map((x) => <button key={x.key} type="button" aria-pressed={x === s} onClick={() => setAt(x.key)}>{x.title}{own[x.key] && <small> own</small>}</button>)}
        </div>
        {HEAD_PARTS.filter(fits).map((k) => (
          <MixRow key={`${s.key}-${k}`} label={THEME_PARTS[k].label} name={`${name}-${s.key}-${k}`} off="As theme" value={mine[k]} options={THEME_PARTS[k].options as Any} onChange={(v) => def.set(s.key, k, v)} barred={k === 'secIcon' && now.secAs === 'icon' ? () => true : undefined} />
        ))}
        {!s.acts && !s.info && <p className="dmx-note">{s.title} has no button, status or count beside its title.</p>}
        {own[s.key] && <Button size="small" icon={<UndoOutlined />} onClick={() => def.clear(s.key)}>{s.title} as theme</Button>}
      </div>
    </Findable>
  )
}

/** Ready-made combinations: a name and what it is for. */
function Combos({ list, now, onPick }: { list: MixCombo[]; now?: string; onPick: (key: string) => void }) {
  const hit = useHit()
  const found = list.filter((c) => hit('Ready-made combinations', c.label, c.note))
  return found.length > 0 && (
    <Findable text={found.map((c) => `Ready-made combinations ${c.label} ${c.note}`).join(' ')}>
      <div className="dmx-combos" role="group" aria-label="Ready-made combinations">
        <h4>Ready-made combinations</h4>
        <div>{found.map((c) => <button key={c.key} type="button" aria-pressed={now === c.key} onClick={() => onPick(c.key)}><b>{c.label}</b><small>{c.note}</small></button>)}</div>
      </div>
    </Findable>
  )
}

/** The alerts above the sections: all shown or none (user, 24 Dec 2026: "tambahkan opsi untuk menghilangkan ini"), and one checkbox per kind. */
function AlertRows({ def, off, onShow, note, name }: { def: AlertsDef; /** The theme turns every alert off. */ off: boolean; onShow: () => void; note?: string; name: string }) {
  const muted = def.use()
  const hit = useHit()
  const kinds = Object.keys(def.kinds)
  const none = off || muted.length === kinds.length
  return (
    <>
      <MixRow label="Alerts" name={`${name}-alerts`} value={none ? 'hide' : 'show'} options={{ show: 'Shown', hide: 'Hidden' }} onChange={(v) => {
        if (v === 'hide') return def.set(kinds)
        if (off) onShow()
        if (muted.length === kinds.length) def.set([])
      }} />
      {!none && (
        <div className="dmx-fields">
          <div className="ticks" role="group" aria-label="Alerts">
            {Object.entries(def.kinds).filter(([, l]) => hit('Alerts', l)).map(([k, l]) => <Checkbox key={k} checked={!muted.includes(k)} onChange={(e) => def.set(e.target.checked ? muted.filter((x) => x !== k) : [...muted, k])}>{l}</Checkbox>)}
          </div>
        </div>
      )}
      {(none || muted.length > 0) && note && <p className="dmx-note">{note}</p>}
    </>
  )
}

type Any = Record<string, string>
/** Not worth a word in the heading of a group. */
const AS_IS = /^Beside the label$|^As (now|chosen|the table style|the drawer|Spacing|the layout|content color)/
/** Only a table that scrolls has something to fix, so fixing a column shows all of them. */
const ALL_COLS = { tcols: 'all' } as const
const TITLE_ROW = ['actsAt', 'actsAs', 'chipsAt', 'keep', 'labInk', 'valInk', 'ways', 'secAt', 'secAs', 'secInfo', 'secHead', 'tcols', 'recAgo', 'secIcon', 'waysShow', 'tabRad', 'rowNote', 'keepPad', 'tabFix', 'subAt', 'also', 'titleSize', 'secSize', 'tabPage']
/** Chosen from Ant Design's palette. */
const COLORS = ['tone', 'ink', 'rowhue', 'labInk', 'valInk']
/** Theme rows a form has besides the finish. */
const FORM_ROWS = ['keep', 'keepPad', 'field', 'fieldSize']
const where = 'Trips, Incidents, Customer Contract, Fleet, Service & Maintenance, Assign Driver and the forms'

/** What stands under Customize below the rows of options, one line per group, down to the last one and also when nothing
 *  was changed (user, 24 Dec 2026: "klo saya mau copy trips ya harus sampe bawah bawahnya dong"). */
function extrasOf(def: Pick<MixDef<Parts>, 'fields' | 'alerts' | 'sections' | 'moreText'>, bento: BentoDef | undefined, page: boolean, problems: string): string[] {
  const out: string[] = []
  const say = (l: string[]) => l.join(', ') || 'None'
  const split = (all: string[], off: string[]) => `On ${say(all.filter((x) => !off.includes(x)))} \u00b7 Off ${say(off)}`
  const more = def.moreText()
  if (more) out.push(more)
  const map = bento?.get()
  if (bento && map?.on) { const { titles } = bento.last(); out.push(`Bento map: ${map.rows.map((r) => r.map((c) => `${c.keys.map((k) => titles[k] ?? k).join(' + ')} ${c.w}/12`).join(' | ')).join(' / ')}`) }
  const s = def.sections
  if (s) {
    if (!page) out.push(`Order of sections: ${say(s.order.names())}`)
    const here = Object.keys(s.kinds).filter((k) => (s.kinds[k].only ?? (page ? 'page' : 'drawer')) === (page ? 'page' : 'drawer'))
    out.push(`Sections: ${split(here.map((k) => s.kinds[k].label), here.filter((k) => !s.shown(s.get(page ? 'page' : 'drawer'), k)).map((k) => s.kinds[k].label))}`)
  }
  if (s) { const h = s.heads[page ? 'page' : 'drawer']; const own = h.get(); if (Object.keys(own).length) out.push(`Section titles apart from the theme: ${headsText(own, Object.fromEntries([...document.querySelectorAll<HTMLElement>('.dm .dm-sec[data-k]')].map((e) => [e.dataset.k!, e.querySelector('h2')?.textContent ?? ''])))}`) }
  if (def.alerts) { const { kinds, get } = def.alerts; out.push(`Alerts: ${problems === 'none' ? 'All off in the theme \u00b7 ' : ''}${split(Object.values(kinds), get().map((k) => kinds[k]))}`) }
  if (def.fields) { const f = def.fields.get(); out.push(`Fields in the details section: ${split([...def.fields.labels], f.hidden)} \u00b7 ${EMPTY.label} ${EMPTY.options[f.empty]} \u00b7 ${PLACE.label} ${PLACE.options[f.place]}`) }
  return out
}

/** Theme or Customize. The theme is one choice for every module; what a module shows is set for that module only
 *  (user, 23 Dec 2026). `link` adds the page versions; `onPick` runs after any change. */
export function DesignPanel<D extends Parts, P extends Parts = D>({ def, link, audit, floating = !!link, original = 'UAT', product, what = 'Design', top, onPick, store, samples, always = [], drag, alone = false }: {
  def: MixDef<D>; link?: LinkedPage<P>
  audit: Check[]
  /** Over the page instead of beside a drawer. */
  floating?: boolean
  /** Name of the original design. */
  original?: string
  /** This module also has a design made by the product team; it gets a button next to Default. */
  product?: boolean
  /** Word before the name on the bar. */
  what?: string
  /** Can be moved, for a panel over a dialog; the name its place is kept under. */
  drag?: string
  /** Only this module's own rows: the theme has nothing to say here. */
  alone?: boolean
  /** Sections that another choice puts on screen. */
  always?: string[]
  samples?: SamplesDef; top?: ReactNode; onPick?: () => void; store: string
}) {
  // Stored: picking the first style swaps the whole page, and the panel should stay open through it.
  const [stored, save] = useStored(store, !floating)
  const [open, setOpenState] = useState(stored)
  const setOpen = (v: boolean) => { setOpenState(v); save(v) }
  const [lastTab, setTab] = useStored<'theme' | 'custom'>('design.panel.tab', 'theme')
  const tab = alone ? 'custom' : lastTab
  const [folds, setFolds] = useStored<Partial<Record<'theme' | 'custom', string[]>>>(`${store}.groups`, {})
  const t = THEME.use()
  const drawer = def.use()
  const page = link?.use()
  const ordered = !!(def.sections?.order.use ?? (() => null))()
  // The two sides have the same shape; which one is on screen does not matter to the rows below.
  const side = (link ?? def) as unknown as { parts: Parts; theme: string[]; content: string[]; tidy: (m: Any) => Any; pick?: (m: Any, was: Any) => Any; idle?: (m: Any) => string[]; rows?: string[]; groups?: MixGroup[]; start: () => Any; set: (m: Any) => void; reset: () => void; shuffle: () => void; text: (m: Any) => string }
  const { mix, custom } = (page ?? drawer) as unknown as { mix: Any; custom: boolean }
  const did = (f: () => void) => () => { f(); onPick?.() }
  // Without boxes there is nothing to pad.
  const noBox = flat(mix.surface) && mix.layout !== 'group'
  // The section is switched off, or the module shows it in a way of its own (Incidents, under Customize).
  const seen = def.sections?.get(page ? 'page' : 'drawer')
  const noRec = (!!seen && !['record', 'info', 'audit'].some((k) => ((d) => d && (d.only ?? (page ? 'page' : 'drawer')) === (page ? 'page' : 'drawer'))(def.sections!.kinds[k]) && def.sections!.shown(seen, k))) || !['fields', 'theme'].includes((mix as Record<string, string>).record ?? 'fields')
  // A module can have a row of its own there (price below the header).
  const noRow = t.mix.under === 'none' && ((mix as Record<string, string>).below ?? 'none') === 'none'
  /** The colours, each a list of Ant Design's palette. Label and value never have the same one. */
  const color = (k: string, part: Parts[string], value: string, set: (v: string) => void) => {
    const auto = part.options.auto as string | undefined
    const other = k === 'labInk' ? t.mix.valInk : k === 'valInk' ? t.mix.labInk : undefined
    return <ColorRow key={k} label={part.label} name={`${store}-${k}`} fill={k === 'tone' || k === 'rowhue'} off={auto} value={t.on && value && value !== 'auto' ? value : undefined} disabled={k === 'rowhue' && noRow}
      barred={other ? { name: other, why: k === 'labInk' ? 'The value has this color' : 'The label has this color' } : undefined} onChange={(v) => did(() => set(v ?? 'auto'))()} />
  }
  const row = (k: string, part: Parts[string], value: string, set: (v: string) => void, options = part.options) => COLORS.includes(k) ? color(k, part, value, set) : (
    <MixRow
      key={k} label={part.label} name={`${store}-${k}`} value={t.on ? value : undefined} options={options} onChange={(v) => { if (v !== undefined) did(() => set(v))() }}
      // What this module would turn back at once: it does not go with the rest of the mix.
      barred={k === 'spPad' ? (noBox ? () => true : undefined) : ((k === 'rowtone' || k === 'rowhue') && noRow) || (k === 'rowline' && t.mix.under !== 'strip') || (k === 'rowNote' && t.mix.under === 'none') || ((k === 'rec' || k === 'recAgo') && noRec) || (k === 'recAgo' && !REC_WITH_AGO.includes(t.mix.rec)) || (k === 'secIcon' && t.mix.secAs === 'icon') || (k === 'tabRad' && t.mix.table === 'lines') || (k === 'keepPad' && (t.mix.keep === 'full' || (t.mix.keep === 'none' && (!!link || !!def.form)))) ? () => true : k === 'head' || k === 'under' || k === 'table' || k === 'detail' || k === 'rowtone' || k === 'rowhue' || k === 'rowline' || k === 'rec' || k === 'bottom' || k === 'field' || k === 'fieldSize' || TITLE_ROW.includes(k) || (k.startsWith('sp') && k !== 'spPad') || !t.on ? undefined : (v) => (side.pick ?? side.tidy)({ ...mix, [k]: v }, mix)[k] !== v}
    />
  )
  const has = (k: string) => (!!def.form && ((FORM_ROWS.includes(k) && !(def.form === 'dialog' && k.startsWith('keep'))) || k.startsWith('sp'))) || side.theme.includes(k) || ((k === 'detail' || k === 'under' || k === 'rowtone' || k === 'rowhue' || k === 'rowline' || k === 'rec' || k === 'table' || k === 'bottom' || TITLE_ROW.includes(k) || k.startsWith('sp')) && !!def.fields) || (k === 'head' && 'headline' in side.parts)
  // Nothing on screen takes the colour.
  const noTone = mix.band === 'white' && mix.paint === 'plain' && (noRow || !rowTakesTone(t.mix)) && !['tone', 'bar'].includes(t.mix.table)
  const shownAs = (k: ThemeKey) => k === 'head' || k === 'under' || k === 'rowline' || k === 'rec' || k === 'table' || k === 'bottom' || k === 'field' || k === 'fieldSize' || TITLE_ROW.includes(k) || k.startsWith('sp') ? t.mix[k] : k === 'rowtone' || k === 'rowhue' ? (noRow ? '' : t.mix[k]) : k === 'detail' ? (mix.facts === 'details' ? t.mix.detail : '') : k === 'tone' && noTone ? '' : mix[k]
  /** `infos`: what is chosen in the rows of `more`. */
  const look = (title: string, keys: ThemeKey[], more?: ReactNode, note?: ReactNode, infos: string[] = []): Fold[] => {
    const here = keys.filter(has)
    if (!here.length && !more) return []
    return [{ id: title, label: title, info: t.on ? [...infos, ...here.map((k) => (THEME_PARTS[k].options as Any)[shownAs(k)])].filter((x) => x && !AS_IS.test(x)).join(', ') : '', body: (
      <>
        {more}
        {note}
        {here.map((k) => row(k, THEME_PARTS[k], shownAs(k),
          // A colour on a white header would show nothing, and a detail look needs the details section.
          (v) => THEME.set({ [k]: v, ...(k === 'detail' && { facts: 'details' as const }), ...(k === 'tone' && noTone && { band: 'tint' }), ...(k === 'tabFix' && v !== 'none' && ALL_COLS) })))}
      </>
    ) }]
  }
  const alerts = link?.alerts ?? def.alerts
  // Tables depend on what the module shows, so the screen itself is asked.
  const [tables, setTables] = useState(true)
  useEffect(() => { if (open) setTables([...document.querySelectorAll<HTMLElement>('.dm .dm-table')].some((e) => e.offsetParent !== null)) })
  const withTable = side.content.filter((k) => 'table' in side.parts[k].options).map((k) => `${side.parts[k].label}: ${side.parts[k].options.table}`)
  // Only with a bento: another layout has no boxes to move.
  const inBento = !!link?.bento && t.on && !switches(mix) && (mix.layout === 'bento' || link.pinned(mix as never))
  // Any other layout has a way in (user, 28 Dec 2026: "configuration layout kok sudah hilang"): it turns the page into a bento.
  const arrange = !!link?.bento && t.on && (
    <Button size="small" icon={<DragOutlined />} onClick={did(() => {
      if (!inBento) { if (switches(mix)) side.set({ ...mix, tabs: 'none' }); THEME.setPage({ layout: 'bento' }) }
      setTab('custom')
      setFolds({ ...folds, custom: [...(folds.custom ?? []), 'Page layout'] })
      setTimeout(() => document.querySelector('.dmx-map')?.scrollIntoView({ block: 'start' }), 100)
    })}>Drag and drop the sections</Button>
  )
  const map = inBento && <Findable text="Drag and drop the sections page layout bento map"><BentoMap def={link!.bento!} sections={def.sections} /></Findable>
  const pageRow = (k: 'layout' | 'top') => link && row(k, PAGE_PARTS[k], k === 'layout' && link.pinned(mix as never) ? '' : mix[k], (v) => { if (k === 'layout') { link.unpin(); link.bento?.off() } THEME.setPage({ [k]: v }) })
  const sides = inBento || (!!link && t.on && !switches(mix) && ['side', 'left', 'halves'].includes(mix.layout))
  const stickRow = sides && row('stick', PAGE_PARTS.stick, t.page.stick, (v) => THEME.setPage({ stick: v as PageSet['stick'] }))
  // Theme, but looked for under Customize too, where the other tabs are.
  const jumpRow = !!link && t.on && <Findable text="Tabs that scroll to the section">{row('jump', PAGE_PARTS.jump, t.page.jump, (v) => { if (v !== 'none' && switches(mix)) side.set({ ...mix, tabs: 'none' }); THEME.setPage({ jump: v as PageSet['jump'] }) })}<p className="dmx-note">Every section as a tab; a click scrolls to it. On the details page of every module.{switches(mix) && ' Takes the place of Tabs.'}</p></Findable>
  // The groups of the module, and the panel's own rows in the group they belong to. Rows not named are under "Other".
  const every = side.rows ?? side.content
  // In a form without sections to hide, `order` is a row like any other.
  const apart = ['grid', 'tabs', ...(def.sections ? ['order'] : [])]
  const named = side.groups?.flatMap((g) => g.keys) ?? []
  const grouped: MixGroup[] = (side.groups ?? []).map((g) => ({ ...g, keys: g.keys.filter((k) => k !== 'grid') }))
  const groupOf = (label: string, at: 'first' | 'last') => {
    const g = grouped.find((x) => x.label === label) ?? { label, keys: [] }
    if (!grouped.includes(g)) grouped[at === 'first' ? 'unshift' : 'push'](g)
    return g
  }
  if (def.form && side.groups) {
    // A form has no key facts; `top` is about the panel itself and stands above the groups.
    const left = every.filter((k) => !named.includes(k) && !apart.includes(k))
    if (left.length) groupOf('Other', 'last').keys.push(...left)
  } else if (side.groups) {
    const head = groupOf('Header', 'first')
    head.keys = [...head.keys, ...['@top', '@alerts'].filter((k) => !named.includes(k))]
    const left = every.filter((k) => !named.includes(k) && !apart.includes(k))
    if (left.length) groupOf('Other', 'last').keys.push(...left)
  } else grouped.push({ label: '', keys: ['@top', '@alerts', ...every.filter((k) => !apart.includes(k))] })
  if (!named.includes('@rec')) groupOf('Additional Information', 'last').keys.push('@rec')
  if (link) { const g = groupOf('Page layout', 'last'); g.keys = ['@layout', ...g.keys, ...(every.includes('tabs') && !named.includes('tabs') ? ['tabs'] : [])] }
  if (!named.includes('@fields')) groupOf('Fields in the details section', 'last').keys.push('@fields')
  if (link) grouped.push(grouped.splice(grouped.findIndex((g) => g.label === 'Page layout'), 1)[0])
  groupOf('Sections and order', 'last').keys.push(...(apart.includes('order') && every.includes('order') && !named.includes('order') ? ['order'] : []), '@sections')
  const heads = !def.form && t.on ? def.sections?.heads[link ? 'page' : 'drawer'] : undefined
  if (heads) grouped.push({ label: 'Section titles', keys: ['@heads'] })
  const idle = t.on ? side.idle?.(mix) ?? [] : []
  const rows = grouped.flatMap((g) => g.keys).filter((k) => k in side.parts && !idle.includes(k))
  const contentRow = (k: string) => {
    const part = side.parts[k]
    if (k === 'headline') return t.on && t.mix.head !== 'title'
      ? <p key={k} className="dmx-note">Headline: set by the theme, header model {THEME_PARTS.head.options[t.mix.head]}.</p>
      : row(k, part, mix[k], (v) => side.set({ ...mix, [k]: v }), Object.fromEntries(def.headlines.map((h) => [h, part.options[h]])))
    // Picking a ready-made order replaces the user's own.
    const sorted = k === 'order' && !link
    // Several at once: the letters of what is ticked make the option.
    if (part.checks) {
      const { checks } = part, now = mix[k]
      return (
        <Findable key={k} text={`${part.label} ${Object.values(checks).join(' ')}`}>
          <fieldset className="tt-row"><legend>{part.label}</legend><div className="dmx-fields"><div className="ticks">{Object.entries(checks).map(([c, l]) => <Checkbox key={c} checked={now.includes(c)} onChange={(e) => side.set({ ...mix, [k]: Object.keys(checks).filter((x) => (x === c ? e.target.checked : now.includes(x))).join('') || '-' })}>{l}</Checkbox>)}</div></div></fieldset>
        </Findable>
      )
    }
    return Object.keys(part.options).length > 1 && row(k, part, sorted && ordered ? '' : mix[k], (v) => { if (sorted) def.sections?.order.reset(); side.set({ ...mix, [k]: v }) })
  }
  // Where a section is a table its look can be picked right there (user, 24 Dec 2026: "kalau pilih table harusnya ada
  // pilihan style table nya"). The theme's own row, so every table keeps one look; once, below the last of them.
  const lastTable = t.on && has('table') ? rows.filter((k) => /^table|and table$/i.test(side.parts[k]?.options[mix[k]] ?? '')).pop() : undefined
  // A row about that same table (`categoryCols`) stays with it.
  const tableEnd = lastTable && rows[rows.indexOf(lastTable) + 1]?.startsWith(lastTable) ? rows[rows.indexOf(lastTable) + 1] : lastTable
  const tableRow = <Findable key="tablelook">{row('table', { ...THEME_PARTS.table, label: 'Table style' }, t.mix.table, (v) => THEME.set({ table: v as typeof t.mix.table }))}{row('tabRad', THEME_PARTS.tabRad, t.mix.tabRad, (v) => THEME.set({ tabRad: v as typeof t.mix.tabRad }))}<p className="dmx-note">One style and radius for the tables in {where}, the same as under Theme, Tables in drawers and details pages.</p></Findable>
  // Beside every table, so it is found where the columns are missed. One choice for all of them.
  const isTable = (k: string) => t.on && has('tcols') && /\btable\b/i.test(side.parts[k]?.options[mix[k]] ?? '')
  const colsRow = (k: string) => (
    <Findable key={`tcols-${k}`}>
      <MixRow label={THEME_PARTS.tcols.label} name={`${store}-tcols-${k}`} value={t.mix.tcols} options={THEME_PARTS.tcols.options} onChange={(v) => { if (v) did(() => THEME.set({ tcols: v }))() }} />
      <MixRow label={THEME_PARTS.tabFix.label} name={`${store}-tabfix-${k}`} value={t.mix.tabFix} options={THEME_PARTS.tabFix.options} onChange={(v) => { if (v) did(() => THEME.set({ tabFix: v, ...(v !== 'none' && ALL_COLS) }))() }} />
      <MixRow label={THEME_PARTS.tabPage.label} name={`${store}-tabpage-${k}`} value={t.mix.tabPage} options={THEME_PARTS.tabPage.options} onChange={(v) => { if (v) did(() => THEME.set({ tabPage: v }))() }} />
      <p className="dmx-note">Fixing a column also shows all columns: only a table that scrolls needs it. One choice for all tables inside drawers and details pages, the same as under Theme, Tables in drawers and details pages.</p>
    </Findable>
  )
  const blocks: Record<string, () => ReactNode> = {
    '@heads': () => heads && <HeadRows key="heads" def={heads} name={store} place={link ? 'details page' : 'drawer'} />,
    '@top': () => top && <div key="top">{top}</div>,
    '@alerts': () => alerts && <AlertRows key="alerts" name={store} def={alerts} off={mix.problems === 'none'} onShow={did(() => THEME.set({ problems: 'list' }))} note={def.alertNote} />,
    '@fields': () => def.fields && <FieldRows key="fields" head={named.includes('@fields')} def={def.fields} name={store} live={t.on && mix.facts === 'details'} onShow={did(() => THEME.set({ facts: 'details' }))} />,
    '@rec': () => !def.form && t.on && has('rec') && <Findable key="rec">{row('rec', THEME_PARTS.rec, t.mix.rec, (v) => THEME.set({ rec: v as typeof t.mix.rec }))}{REC_WITH_AGO.includes(t.mix.rec) && row('recAgo', THEME_PARTS.recAgo, t.mix.recAgo, (v) => THEME.set({ recAgo: v as typeof t.mix.recAgo }))}{!link && row('also', THEME_PARTS.also, t.mix.also, (v) => THEME.set({ also: v as typeof t.mix.also }))}<p className="dmx-note">One style in all modules, also under Theme.</p></Findable>,
    '@layout': () => (arrange || jumpRow || rows.includes('grid')) && <div key="layout">
      {!inBento && arrange && <Findable><p className="dmx-note">{arrange} Changes the page layout to Bento grid.</p></Findable>}
      {every.includes('grid') && !idle.includes('grid') && contentRow('grid')}
      {map}
      {jumpRow}
    </div>,
    '@sections': () => def.sections && <div key="sections">
      {!link && t.on && <Findable text="Order of sections drag"><OrderRows def={def.sections.order} /></Findable>}
      <SectionRows def={def.sections} page={!!link} always={always} />
    </div>,
  }
  const start = side.start()
  const ownHeads = Object.keys(heads?.get() ?? {}).length
  const away = seen && def.sections ? Object.entries(def.sections.kinds).filter(([k, d]) => (d.only ?? (link ? 'page' : 'drawer')) === (link ? 'page' : 'drawer') && !always.includes(k) && !def.sections!.shown(seen, k)).length : 0
  const infoOf = (keys: string[]) => {
    const own = keys.filter((k) => k in side.parts && !idle.includes(k) && Object.keys(side.parts[k].options).length > 1)
    // "1" or "Rows" alone says nothing next to other choices.
    const word = (k: string) => { const { label, options } = side.parts[k]; const v = options[mix[k]] ?? ''; return own.length > 1 && v.length < 6 ? `${label} ${v}` : AS_IS.test(v) ? '' : v }
    const said = keys.flatMap((k) => (k === 'headline' && t.mix.head !== 'title' ? THEME_PARTS.head.options[t.mix.head]
      : k === '@rec' ? THEME_PARTS.rec.options[t.mix.rec]
      : k === '@fields' ? (def.fields?.get().hidden.length ? `${def.fields.get().hidden.length} fields hidden` : 'All fields')
      : k === '@layout' ? [link?.pinned(mix as never) ? side.parts.grid?.options[mix.grid] ?? '' : (PAGE_PARTS.layout.options as Any)[mix.layout]]
      : k === '@heads' ? [ownHeads ? '' : 'All as theme']
      : k === '@sections' ? !def.sections ? [] : [ordered ? 'Own order' : '', away ? `${away} hidden` : 'All shown']
      : own.includes(k) && !(k === 'order' && ordered) ? word(k) : []))
    return t.on ? said.filter(Boolean).join(', ') : ''
  }
  const customFolds: Fold[] = grouped.flatMap((g) => {
    const body = g.keys.flatMap((k): ReactNode[] => (blocks[k] ? [blocks[k]()] : !(k in side.parts) || idle.includes(k) ? [] : [contentRow(k), isTable(k) && colsRow(k), k === tableEnd && tableRow])).filter(Boolean)
    if (!body.length) return []
    const mine = g.keys.flatMap((k) => (k === '@layout' ? ['grid'] : [k])).filter((k) => k in side.parts && !idle.includes(k) && Object.keys(side.parts[k].options).length > 1)
    return [{
      id: g.label || 'rows', label: g.label, plain: !g.label, info: infoOf(g.keys),
      changed: t.on ? mine.filter((k) => mix[k] !== start[k] && !(k === 'headline' && t.mix.head !== 'title')).length + (g.keys.includes('@heads') ? ownHeads : 0) : 0,
      body: <>{g.note && <p className="dmx-note">{g.note}</p>}{body}</>,
    }]
  })
  if (t.on && audit.length) {
    const slow = audit.filter((c) => c.slow).length
    customFolds.push({ id: 'audit', label: 'UX audit', info: `${audit.length - slow} solved${slow ? `, ${slow} slower` : ''}`, body: <Audit list={audit} /> })
  }
  const pickCombo = (key: string) => did(() => { if ('order' in (def.combos?.find((c) => c.key === key)?.mix ?? {})) def.sections?.order.reset(); def.combo(key) })()
  const themeText = () => [THEME.text(), ...(link ? (['layout', 'top'] as const).filter((k) => mix[k] in PAGE_PARTS[k].options).map((k) => `${PAGE_PARTS[k].label} ${(PAGE_PARTS[k].options as Any)[mix[k]]}`) : []), ...(link ? [`${PAGE_PARTS.jump.label} ${PAGE_PARTS.jump.options[t.page.jump]}`] : []), ...(sides ? [`${PAGE_PARTS.stick.label} ${PAGE_PARTS.stick.options[t.page.stick]}`] : [])].join(' \u00b7 ')
  /** Everything set under Customize, also what is not a row of options (user, 24 Dec 2026). */
  const moduleText = () => [side.text(mix), ...extrasOf({ ...def, alerts }, link && inBento ? link.bento : undefined, !!link, mix.problems)].join('\n')
  const put = (text: string, name: string) => navigator.clipboard.writeText(text).then(() => message.success(`${name} copied`), () => message.error('Could not copy the design'))
  // One button that says what it copies (user, 28 Dec 2026: "Copy all" did not tell theme or one module).
  const screen = link ? 'details page' : def.form ? 'form' : 'drawer'
  const themeBlock = () => `Theme, all modules (${t.name})
${themeText()}`
  const moduleBlock = () => `${def.module} ${screen} only
${moduleText()}`
  const copies = [
    { key: 'both', name: `Theme + ${def.module}`, note: 'Everything you see on this screen', text: () => `${themeBlock()}

${moduleBlock()}` },
    { key: 'theme', name: 'Theme only', note: 'Colors, header, spacing, tables: all modules', text: themeBlock },
    { key: 'module', name: alone ? def.module : `${def.module} only`, note: `Sections and fields of the ${def.module} ${screen}`, text: moduleBlock },
  ]
  if (alone) copies.splice(0, 2)
  const copyMenu = (
    <Dropdown
      trigger={['click']} placement="topRight" disabled={!t.on} getPopupContainer={(e) => e.closest<HTMLElement>('.dmx') ?? document.body}
      menu={{ items: copies.map((c) => ({ key: c.key, label: <span className="dmx-copyitem"><b>{c.name}</b><small>{c.note}</small></span> })), onClick: ({ key }) => { const c = copies.find((x) => x.key === key)!; put(c.text(), c.name) } }}
    >
      <Button size="small" icon={<CopyOutlined />}>Copy…</Button>
    </Dropdown>
  )
  // Details pages only: a drawer's or dialog's panel has its place beside it. One place for every module.
  const float = useFloat(drag ?? 'details.panel.pos')
  const loose = (!!link || !!drag) && floating
  const name = t.on ? `${t.name}${link ? ` v${t.version + 1}${t.pageEdited ? ', edited' : ''}` : ''}${custom ? ' + custom' : ''}` : product && t.product ? 'Product' : original
  const panel = (
    <div ref={loose ? float.box : undefined} style={loose ? float.style : undefined} className={`dmx ${floating ? 'dmx-page' : 'dmx-dock'}${loose ? ' loose' : ''}`} role="region" aria-label={`${def.module} design`}>
      {open && (
        <MixTabs
          value={tab} onTab={(v) => setTab(v as typeof tab)} head={samples && <SampleRow def={samples} name={store} />}
          tabs={([
            { value: 'theme', label: 'Theme, all modules', body: (
              <>
                <p className="dmx-note">Changes {where} together. Every design keeps its own changes.</p>
                {link && (
                  <div className="tt-presets" role="group" aria-label="Page versions">
                    {Array.from({ length: link.count }, (_, v) => <button key={v} type="button" aria-pressed={t.on && t.version === v && !t.pageEdited} onClick={did(() => { link.unpin(); link.bento?.off(); THEME.setVersion(v) })}>{t.name} v{v + 1}</button>)}
                  </div>
                )}
                <Folds open={folds.theme} onOpen={(l) => setFolds({ ...folds, theme: l })} list={[
                  ...look('Header', [...(def.form ? [] : ['titleSize' as const, 'subAt' as const]), 'head', 'band', 'tone', 'ink', 'inkat', 'under', 'rowhue', 'rowtone', 'rowline', 'rowNote', 'detail', 'problems'], pageRow('top'), undefined, link ? [(PAGE_PARTS.top.options as Any)[mix.top]] : []),
                  // A group of its own (user, 31 Dec 2026: "saya butuh tempat configure global untuk table inside drawer dan detail").
                  ...look('Tables in drawers and details pages', ['table', 'tabRad', 'tcols', 'tabFix', 'tabPage'], undefined, <p className="dmx-note">For all tables in all modules, in drawers and details pages. The main tables of the listings have their own panel.{t.on && !tables && <> No table on this screen now.{withTable.length > 0 && <> To see one here, choose under Customize {withTable.join(' or ')}.</>}</>}</p>),
                  ...(!def.form ? look('Title row', ['actsAt', 'actsAs', 'chipsAt', ...(link ? [] : ['ways' as const, 'waysShow' as const])], undefined, !link && t.mix.waysShow === 'full' ? <p className="dmx-note">Without the cross, Esc or a click outside still closes the drawer.</p> : link && ['bar', 'foot'].includes(t.mix.actsAt) ? <p className="dmx-note">The details page has no {t.mix.actsAt === 'bar' ? 'top bar' : 'bottom bar'}: here the buttons stand beside the title.</p>
                    : !link && t.mix.actsAt === 'bar' && inTitle(t.mix.ways) && <p className="dmx-note">With "{THEME_PARTS.ways.options[t.mix.ways]}" there is no top bar: the buttons stand beside the title.</p>) : []),
                  ...(!link && !def.form ? look('Also on the details page', ['also'], undefined, <p className="dmx-note">The text below the last section of a drawer. One style in all modules.</p>) : []),
                  ...look(link ? 'Page layout and sections' : 'Sections', [...(link ? [] : ['layout' as const, 'bottom' as const]), 'surface', 'titles', 'radius', 'rec', 'recAgo'], pageRow('layout'), arrange && <Findable text={inBento ? undefined : 'Drag and drop the sections page layout'}><p className="dmx-note">{arrange}{!inBento && ' Changes the page layout to Bento grid.'}</p></Findable>, link && !link.pinned(mix as never) ? [(PAGE_PARTS.layout.options as Any)[mix.layout]] : []),
                  ...(!def.form ? look('Section title', ['secSize', 'secAt', 'secAs', 'secIcon', 'secInfo', 'secHead'], undefined, <p className="dmx-note">{t.mix.secAs === 'primary' ? 'Several primary buttons on one screen compete with each other and with Edit in the header.' : 'Shows on sections with a button, status chip or count. Titles on the left keep their own row.'}{heads && <Button type="link" size="small" onClick={() => { setTab('custom'); setFolds({ ...folds, custom: [...(folds.custom ?? []), 'Section titles'] }) }}>Set one section apart</Button>}</p>) : []),
                  ...(def.form !== 'dialog' ? look('While scrolling', ['keep', 'keepPad'], <>{jumpRow}{stickRow}</>, <p className="dmx-note">Scroll the {link || def.form ? 'page' : 'drawer'} to see it.{!link && !def.form && ' "See full details" and close always stay.'}</p>, link ? [t.page.jump !== 'none' ? `Tabs: ${PAGE_PARTS.jump.options[t.page.jump]}` : ''] : []) : []),
                  ...(def.form ? look('Input fields', ['field', 'fieldSize']) : []),
                  ...look('Color and type', ['paint', 'labInk', 'valInk', 'type', 'font'], undefined, <p className="dmx-note">Content color uses the header's color, also when the header itself is white.</p>),
                  ...look('Spacing', ['density', 'gutter', 'spSec', 'spPad', 'spHead', 'spRows', 'spLabel'], undefined, <p className="dmx-note">In px. "As Spacing" follows the first row.</p>),
                ]} />
              </>
            ) },
            { value: 'custom', label: `Customize ${def.module}`, body: (
              <>
                <p className="dmx-note">
                  {custom ? `Your own content for ${def.module}, kept with this design only.` : `Content suggested for ${t.default ?? t.style}. What you change here is for ${def.module} only.`}
                  {custom && <Button type="link" size="small" onClick={side.reset}>Use suggested</Button>}
                </p>
                {!link && def.combos && <Combos list={def.combos} now={t.on ? def.comboNow() : undefined} onPick={pickCombo} />}
                {def.form && side.groups && top}
                <Folds open={folds.custom} onOpen={(l) => setFolds({ ...folds, custom: l })} list={customFolds} />
              </>
            ) },
          ] satisfies { value: 'theme' | 'custom'; label: string; body: ReactNode }[]).filter((x) => !alone || x.value === 'custom')}
        />
      )}
      <div className="tt-bar">
        {loose && float.grip}
        <Button type="text" icon={<SlidersOutlined />} aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className="dmx-name">{what}: {name}</span> <DownOutlined className={`tt-caret${open ? '' : ' up'}`} />
        </Button>
        {open && <Button size="small" icon={<RetweetOutlined />} onClick={did(() => (tab === 'theme' ? THEME.shuffle(!!link) : side.shuffle()))}>Shuffle</Button>}
        {open && copyMenu}
        {product && <Button size="small" disabled={!t.on && t.product} onClick={did(THEME.product)} title="The product team's design of the Trip drawer and page">Product</Button>}
        <Button size="small" disabled={!t.on && !(product && t.product)} onClick={did(THEME.off)} title="All modules in their original design, as in UAT">UAT</Button>
        {DEFAULTS.map((d, n) => (
          <Button key={d.slug} size="small" icon={n ? undefined : <UndoOutlined />} disabled={t.default === d.name && !custom && !t.version && !t.pageEdited} onClick={did(() => openDefault(n))} title={t.on && t.slot === d.slug ? `Undo your changes to ${d.name}, all modules` : `Open ${d.name} as you left it`}>{d.name}</Button>
        ))}
        {loose && float.back}
      </div>
    </div>
  )
  // Outside the page, or the menu on the left covers it and its grip.
  return loose ? createPortal(panel, document.body) : panel
}
