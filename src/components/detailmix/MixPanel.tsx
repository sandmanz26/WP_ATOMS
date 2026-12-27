// The floating mix panel beside a drawer ("dock") or on a details page. Prototype UI.
import { Fragment, useEffect, useState, type ReactNode } from 'react'
import { Button, Checkbox, Segmented, message } from 'antd'
import { ArrowDownOutlined, ArrowUpOutlined, CheckCircleFilled, CopyOutlined, DownOutlined, HolderOutlined, MinusCircleFilled, RetweetOutlined, SlidersOutlined, UndoOutlined } from '@ant-design/icons'
import { useStored } from '../trips/tables/shared'
import { MixRow } from '../trips/mixui'
import { openDefault, type LinkedPage, type MixDef } from './engine'
import { EMPTY, PLACE, type FieldState, type FieldsDef } from './fields'
import { TELLS_ALL, flat, type Parts, rowTakesTone } from './parts'
import { GROUPS, type SamplesDef } from './samples'
import type { AlertsDef } from './alerts'
import { BentoMap, type BentoDef } from './bentomap'
import type { OrderDef, SectionsDef } from './sections'
import { STYLE_NAMES } from './styles'
import { DEFAULTS, PAGE_PARTS, THEME, THEME_PARTS, type PageSet, type ThemeKey } from './theme'
import './detailmix.css'

/** One line of the UX audit: what is wrong in the current design, and how the mix on screen answers it. */
export interface Check { need: string; how: string; /** Answered, but slower than with another option. */ slow?: boolean }
const Audit = ({ list }: { list: Check[] }) => (
  <div className="dmx-audit">
    <h4>From the UX audit of the current design</h4>
    <dl>{list.map((c) => <div key={c.need}><dt>{c.need}</dt><dd className={c.slow ? 'slow' : undefined}>{c.slow ? <MinusCircleFilled aria-label="Slower" /> : <CheckCircleFilled aria-label="Solved" />}{c.how}</dd></div>)}</dl>
  </div>
)

/** Which fields the details section shows. A real checkbox per field; the last one stays on. */
function FieldRows({ def, name, live, onShow }: { def: FieldsDef; name: string; live: boolean; onShow: () => void }) {
  const s = def.use()
  const row = (part: typeof EMPTY | typeof PLACE, key: 'empty' | 'place') => <MixRow label={part.label} name={`${name}-${key}`} value={live ? s[key] : undefined} options={part.options} barred={live ? undefined : () => true} onChange={(v) => v && def.set({ [key]: v } as Partial<FieldState>)} />
  const last = def.labels.length - s.hidden.length === 1
  return (
    <div className="dmx-fields">
      <h4>Fields in the details section</h4>
      {live
        ? <p className="dmx-note">Untick what is not needed.{s.hidden.length > 0 && <> {s.hidden.length} hidden. <Button type="link" size="small" onClick={() => def.set({ hidden: [] })}>Show all</Button></>}</p>
        : <p className="dmx-note">Used with key facts "Details section". <Button type="link" size="small" onClick={onShow}>Turn it on</Button></p>}
      <div className="ticks" role="group" aria-label="Fields">
        {def.labels.map((l) => {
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
  const sets = Object.entries(def.sets).filter(([, s]) => s.label)
  const same = (l: string[]) => l.length === on.length && l.every((k) => on.includes(k))
  return (
    <div className="dmx-samples">
      <MixRow label="Try with" name={`${name}-data`} value={on.length ? sets.find(([, s]) => same(s.cases))?.[0] : 'real'} options={{ real: 'This record', ...Object.fromEntries(sets.map(([k, s]) => [k, s.label!])) }} onChange={(k) => def.pick(def.sets[k ?? '']?.cases ?? [])} />
      <p className="dmx-note">Or combine cases. An opposite one switches off.</p>
      {(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((g) => (
        <fieldset key={g} className="tt-row">
          <legend>{GROUPS[g]}</legend>
          <div>{Object.entries(def.cases).filter(([, c]) => c.group === g).map(([k, c]) => <label key={k} className="tt-opt"><input type="checkbox" checked={on.includes(k)} onChange={() => def.toggle(k)} /><span>{c.label}</span></label>)}</div>
        </fieldset>
      ))}
    </div>
  )
}

/** Which sections the drawer and the page show; what is only on the other one is not listed. */
function SectionRows({ def, page, always }: { def: SectionsDef; page: boolean; /** Shown by another choice, so it cannot be unticked here. */ always: string[] }) {
  const [other, here] = page ? ['drawer', 'page'] as const : ['page', 'drawer'] as const
  const l = def.use(here)
  const last = def.last(l, here)
  return (
    <div className="dmx-fields dmx-sections">
      <h4>Sections</h4>
      <p className="dmx-note">Untick what is not needed {page ? 'on this page. The drawer' : 'in the drawer. The details page'} has its own choice.{l.length > 0 && <Button type="link" size="small" onClick={() => def.showAll(here)}>Show all</Button>}</p>
      <div className="ticks" role="group" aria-label="Sections">
        {Object.entries(def.kinds).filter(([, k]) => k.only !== other).map(([key, k]) => {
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
      <h4>Order of sections</h4>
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

/** The alerts above the sections: all shown or none (user, 24 Dec 2026: "tambahkan opsi untuk menghilangkan ini"), and one checkbox per kind. */
function AlertRows({ def, off, onShow, note, name }: { def: AlertsDef; /** The theme turns every alert off. */ off: boolean; onShow: () => void; note?: string; name: string }) {
  const muted = def.use()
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
            {Object.entries(def.kinds).map(([k, l]) => <Checkbox key={k} checked={!muted.includes(k)} onChange={(e) => def.set(e.target.checked ? muted.filter((x) => x !== k) : [...muted, k])}>{l}</Checkbox>)}
          </div>
        </div>
      )}
      {(none || muted.length > 0) && note && <p className="dmx-note">{note}</p>}
    </>
  )
}

type Any = Record<string, string>
const TITLE_ROW = ['actsAt', 'actsAs', 'chipsAt', 'nav', 'keep']
/** Theme rows a form has besides the finish. */
const FORM_ROWS = ['nav', 'keep', 'field', 'fieldSize']
const where = 'Trips, Incidents, Customer Contract, Assign Driver and the forms'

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
  if (def.alerts) { const { kinds, get } = def.alerts; out.push(`Alerts: ${problems === 'none' ? 'All off in the theme \u00b7 ' : ''}${split(Object.values(kinds), get().map((k) => kinds[k]))}`) }
  if (def.fields) { const f = def.fields.get(); out.push(`Fields in the details section: ${split([...def.fields.labels], f.hidden)} \u00b7 ${EMPTY.label} ${EMPTY.options[f.empty]} \u00b7 ${PLACE.label} ${PLACE.options[f.place]}`) }
  return out
}

/** Theme or Customize. The theme is one choice for every module; what a module shows is set for that module only
 *  (user, 23 Dec 2026). `link` adds the page versions; `onPick` runs after any change. */
export function DesignPanel<D extends Parts, P extends Parts = D>({ def, link, audit, floating = !!link, original = 'UAT', product, what = 'Design', top, onPick, store, samples, always = [] }: {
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
  /** Sections that another choice puts on screen. */
  always?: string[]
  samples?: SamplesDef; top?: ReactNode; onPick?: () => void; store: string
}) {
  // Stored: picking the first style swaps the whole page, and the panel should stay open through it.
  const [stored, save] = useStored(store, !floating)
  const [open, setOpenState] = useState(stored)
  const setOpen = (v: boolean) => { setOpenState(v); save(v) }
  const [tab, setTab] = useStored<'theme' | 'custom'>('design.panel.tab', 'theme')
  const t = THEME.use()
  const drawer = def.use()
  const page = link?.use()
  const ordered = !!(def.sections?.order.use ?? (() => null))()
  // The two sides have the same shape; which one is on screen does not matter to the rows below.
  const side = (link ?? def) as unknown as { parts: Parts; theme: string[]; content: string[]; tidy: (m: Any) => Any; pick?: (m: Any, was: Any) => Any; idle?: (m: Any) => string[]; rows?: string[]; set: (m: Any) => void; reset: () => void; shuffle: () => void; text: (m: Any) => string }
  const { mix, custom } = (page ?? drawer) as unknown as { mix: Any; custom: boolean }
  const did = (f: () => void) => () => { f(); onPick?.() }
  // Without boxes there is nothing to pad.
  const noBox = flat(mix.surface) && mix.layout !== 'group'
  // A module can have a row of its own there (price below the header).
  const noRow = t.mix.under === 'none' && ((mix as Record<string, string>).below ?? 'none') === 'none'
  const row = (k: string, part: Parts[string], value: string, set: (v: string) => void, options = part.options) => (
    <MixRow
      key={k} label={part.label} name={`${store}-${k}`} value={t.on ? value : undefined} options={options} onChange={(v) => { if (v !== undefined) did(() => set(v))() }}
      // What this module would turn back at once: it does not go with the rest of the mix.
      mark={k === 'tone' ? (v) => <i className="dmx-tone" data-tone={v} aria-hidden /> : k === 'rowhue' ? (v) => <i className="dmx-tone" data-tone={v === 'same' ? t.mix.tone : v} aria-hidden /> : k === 'ink' ? (v) => <i className="dmx-tone ink" data-tone={t.mix.tone} data-ink={v} aria-hidden /> : undefined}
      barred={k === 'spPad' ? (noBox ? () => true : undefined) : ((k === 'rowtone' || k === 'rowhue') && noRow) || (k === 'rowtone' && t.mix.rowhue === 'white') ? () => true : k === 'head' && t.on && t.mix.under !== 'none' ? (v) => TELLS_ALL.includes(v) : k === 'head' || k === 'under' || k === 'table' || k === 'detail' || k === 'rowtone' || k === 'rowhue' || k === 'bottom' || k === 'field' || k === 'fieldSize' || TITLE_ROW.includes(k) || (k.startsWith('sp') && k !== 'spPad') || !t.on ? undefined : (v) => (side.pick ?? side.tidy)({ ...mix, [k]: v }, mix)[k] !== v}
    />
  )
  const has = (k: string) => (!!def.form && ((FORM_ROWS.includes(k) && !(def.form === 'dialog' && (k === 'nav' || k === 'keep'))) || k.startsWith('sp'))) || side.theme.includes(k) || ((k === 'detail' || k === 'under' || k === 'rowtone' || k === 'rowhue' || k === 'table' || k === 'bottom' || TITLE_ROW.includes(k) || k.startsWith('sp')) && !!def.fields) || (k === 'head' && 'headline' in side.parts)
  // Nothing on screen takes the colour.
  const noTone = mix.band === 'white' && mix.paint === 'plain' && (noRow || !rowTakesTone(t.mix)) && !['tone', 'bar'].includes(t.mix.table)
  const look = (title: string, keys: ThemeKey[], more?: ReactNode, note?: ReactNode) => (
    <div>
      <h4>{title}</h4>
      {more}
      {note}
      {keys.filter(has).map((k) => row(k, THEME_PARTS[k], k === 'head' || k === 'under' || k === 'table' || k === 'bottom' || k === 'field' || k === 'fieldSize' || TITLE_ROW.includes(k) || k.startsWith('sp') ? t.mix[k] : k === 'rowtone' || k === 'rowhue' ? (noRow || (k === 'rowtone' && t.mix.rowhue === 'white') ? '' : t.mix[k]) : k === 'detail' ? (mix.facts === 'details' ? t.mix.detail : '') : k === 'tone' && noTone ? '' : mix[k],
        // A colour on a white header would show nothing, and a detail look needs the details section.
        (v) => THEME.set({ [k]: v, ...(k === 'detail' && { facts: 'details' as const }), ...(k === 'tone' && noTone && { band: 'tint' }) })))}
    </div>
  )
  // Tables depend on what the module shows, so the screen itself is asked.
  const [tables, setTables] = useState(true)
  useEffect(() => { if (open) setTables([...document.querySelectorAll<HTMLElement>('.dm .dm-table')].some((e) => e.offsetParent !== null)) })
  const withTable = side.content.filter((k) => 'table' in side.parts[k].options).map((k) => `${side.parts[k].label}: ${side.parts[k].options.table}`)
  // Only with a bento: another layout has no boxes to move.
  const inBento = !!link?.bento && t.on && (mix.tabs ?? 'none') === 'none' && (mix.layout === 'bento' || link.pinned(mix as never))
  const map = inBento && <BentoMap def={link!.bento!} sections={def.sections} />
  const pageRow = (k: 'layout' | 'top') => link && row(k, PAGE_PARTS[k], k === 'layout' && link.pinned(mix as never) ? '' : mix[k], (v) => { if (k === 'layout') { link.unpin(); link.bento?.off() } THEME.setPage({ [k]: v }) })
  const sides = inBento || (!!link && t.on && (mix.tabs ?? 'none') === 'none' && ['side', 'left', 'halves'].includes(mix.layout))
  const stickRow = sides && row('stick', PAGE_PARTS.stick, t.page.stick, (v) => THEME.setPage({ stick: v as PageSet['stick'] }))
  const rows: string[] = (side.rows ?? side.content).filter((k) => !t.on || !side.idle?.(mix).includes(k))
  // The bento and its map stand first: they decide the page.
  const contentRow = (k: string) => {
    const part = side.parts[k]
    if (k === 'headline') return t.on && t.mix.head !== 'title'
      ? <p key={k} className="dmx-note">Headline: set by the theme, header model {THEME_PARTS.head.options[t.mix.head]}.</p>
      : row(k, part, mix[k], (v) => side.set({ ...mix, [k]: v }), Object.fromEntries(def.headlines.map((h) => [h, part.options[h]])))
    // Picking a ready-made order replaces the user's own.
    const sorted = k === 'order' && !link
    return Object.keys(part.options).length > 1 && row(k, part, sorted && ordered ? '' : mix[k], (v) => { if (sorted) def.sections?.order.reset(); side.set({ ...mix, [k]: v }) })
  }
  // Where a section is a table its look can be picked right there (user, 24 Dec 2026: "kalau pilih table harusnya ada
  // pilihan style table nya"). The theme's own row, so every table keeps one look; once, below the last of them.
  const lastTable = t.on && has('table') ? rows.filter((k) => /^table|and table$/i.test(side.parts[k]?.options[mix[k]] ?? '')).pop() : undefined
  // A row about that same table (`categoryCols`) stays with it.
  const tableEnd = lastTable && rows[rows.indexOf(lastTable) + 1]?.startsWith(lastTable) ? rows[rows.indexOf(lastTable) + 1] : lastTable
  const tableRow = <Fragment key="tablelook">{row('table', { ...THEME_PARTS.table, label: 'Table style' }, t.mix.table, (v) => THEME.set({ table: v as typeof t.mix.table }))}<p className="dmx-note">One style for the tables in {where}, as "{THEME_PARTS.table.label}" under Theme.</p></Fragment>
  const themeText = () => [THEME.text(), ...(link ? (['layout', 'top'] as const).filter((k) => mix[k] in PAGE_PARTS[k].options).map((k) => `${PAGE_PARTS[k].label} ${(PAGE_PARTS[k].options as Any)[mix[k]]}`) : []), ...(sides ? [`${PAGE_PARTS.stick.label} ${PAGE_PARTS.stick.options[t.page.stick]}`] : [])].join(' \u00b7 ')
  /** Everything set under Customize, also what is not a row of options (user, 24 Dec 2026). */
  const moduleText = () => [side.text(mix), ...extrasOf(def, link && inBento ? link.bento : undefined, !!link, mix.problems)].join('\n')
  const put = (text: string, name: string) => navigator.clipboard.writeText(text).then(() => message.success(`${name} copied`), () => message.error('Could not copy the design'))
  const copyOne = (label: string, text: () => string) => <Button className="dmx-copy" size="small" icon={<CopyOutlined />} disabled={!t.on} onClick={() => put(text(), label === 'theme' ? 'Theme' : label)}>Copy {label} only</Button>
  const name = t.on ? `${t.name}${link ? ` v${t.version + 1}${t.pageEdited ? ', edited' : ''}` : ''}${custom ? ' + custom' : ''}` : product && t.product ? 'Product' : original
  return (
    <div className={`dmx ${floating ? 'dmx-page' : 'dmx-dock'}`} role="region" aria-label={`${def.module} design`}>
      {open && (
        <div className="tt-panel">
          <Segmented block value={tab} onChange={setTab} options={[{ value: 'theme', label: 'Theme, all modules' }, { value: 'custom', label: `Customize ${def.module}` }]} />
          {samples && <SampleRow def={samples} name={store} />}
          {tab === 'theme' ? (
            <>
              {copyOne('theme', themeText)}
              <p className="dmx-note">Changes {where} together. Every design keeps its own changes.</p>
              <div className="tt-presets" role="group" aria-label="Themes">
                {STYLE_NAMES.map((n) => <button key={n} type="button" aria-pressed={t.on && t.name === n} onClick={did(() => THEME.pick(n))}>{n}</button>)}
              </div>
              {link && (
                <div className="tt-presets" role="group" aria-label="Page versions">
                  {Array.from({ length: link.count }, (_, v) => <button key={v} type="button" aria-pressed={t.on && t.version === v && !t.pageEdited} onClick={did(() => { link.unpin(); link.bento?.off(); THEME.setVersion(v) })}>{t.name} v{v + 1}</button>)}
                </div>
              )}
              {look('Header', ['head', 'band', 'tone', 'ink', 'inkat', 'under', 'rowhue', 'rowtone', 'facts', 'detail', 'problems'], pageRow('top'), t.on && t.mix.under !== 'none' && has('under') && <p className="dmx-note">Greyed header models already show the facts that are now below the header.</p>)}
              {!def.form && look('Title row', ['actsAt', 'actsAs', 'chipsAt'], undefined, link && ['bar', 'foot', 'wide'].includes(t.mix.actsAt) && <p className="dmx-note">The details page has no {t.mix.actsAt === 'bar' ? 'top bar' : t.mix.actsAt === 'foot' ? 'bottom bar' : 'full width row'}: here the buttons stand {t.mix.actsAt === 'wide' ? 'below' : 'beside'} the title.</p>)}
              {(link || def.form === 'page') && look('Breadcrumb', ['nav'])}
              {def.form !== 'dialog' && look('While scrolling', ['keep'], undefined, <p className="dmx-note">Scroll the {link || def.form ? 'page' : 'drawer'} to see it.</p>)}
              {stickRow}
              {def.form && look('Input fields', ['field', 'fieldSize'])}
              {look('Style', [...(link ? [] : ['layout' as const, 'bottom' as const]), 'surface', 'titles', 'radius', 'table'], pageRow('layout'), inBento && <p className="dmx-note">Move the boxes of the bento yourself: <Button type="link" size="small" onClick={() => setTab('custom')}>Open the bento map</Button></p>)}
              {look('Spacing', ['density', 'gutter', 'spSec', 'spPad', 'spHead', 'spRows', 'spLabel'], undefined, <p className="dmx-note">In px. "As Spacing" follows the first row.</p>)}
              {look('Color and type', ['paint', 'type', 'font'], undefined, <p className="dmx-note">Content color uses the header's color, also when the header itself is white.</p>)}
              {t.on && !tables && has('table') && <p className="dmx-note">No table on this screen, so "{THEME_PARTS.table.label}" shows elsewhere.{withTable.length > 0 && <> To see it here, choose under Customize {withTable.join(' or ')}.</>}</p>}
            </>
          ) : (
            <>
              {copyOne(def.module, moduleText)}
              <p className="dmx-note">
                {custom ? `Your own content for ${def.module}, kept with this design only.` : `Content suggested for ${t.default ?? t.style}. What you change here is for ${def.module} only.`}
                {custom && <Button type="link" size="small" onClick={side.reset}>Use suggested</Button>}
              </p>
              {t.on && <Audit list={audit} />}
              {top}
              {def.alerts && <AlertRows name={store} def={def.alerts} off={mix.problems === 'none'} onShow={did(() => THEME.set({ problems: 'list' }))} note={def.alertNote} />}
              {rows.includes('grid') && contentRow('grid')}
              {map}
              {rows.filter((k) => k !== 'grid').map((k) => (k === tableEnd ? [contentRow(k), tableRow] : contentRow(k)))}
              {def.sections && !link && t.on && <OrderRows def={def.sections.order} />}
              {def.sections && <SectionRows def={def.sections} page={!!link} always={always} />}
              {def.fields && <FieldRows def={def.fields} name={store} live={t.on && mix.facts === 'details'} onShow={did(() => THEME.set({ facts: 'details' }))} />}
            </>
          )}
        </div>
      )}
      <div className="tt-bar">
        <Button type="text" icon={<SlidersOutlined />} aria-expanded={open} onClick={() => setOpen(!open)}>
          <span className="dmx-name">{what}: {name}</span> <DownOutlined className={`tt-caret${open ? '' : ' up'}`} />
        </Button>
        {open && <Button size="small" icon={<RetweetOutlined />} onClick={did(() => (tab === 'theme' ? THEME.shuffle(!!link) : side.shuffle()))}>Shuffle</Button>}
        {open && <Button size="small" icon={<CopyOutlined />} disabled={!t.on} onClick={() => put(`${themeText()}\n${moduleText()}`, 'Design')} title={`Theme and ${def.module}`}>Copy all</Button>}
        {product && <Button size="small" disabled={!t.on && t.product} onClick={did(THEME.product)} title="The product team's design of the Trip drawer and page">Product</Button>}
        <Button size="small" disabled={!t.on && !(product && t.product)} onClick={did(THEME.off)} title="All modules in their original design, as in UAT">UAT</Button>
        {DEFAULTS.map((d, n) => (
          <Button key={d.slug} size="small" icon={n ? undefined : <UndoOutlined />} disabled={t.default === d.name && !custom && !t.version && !t.pageEdited} onClick={did(() => openDefault(n))} title={t.on && t.slot === d.slug ? `Undo your changes to ${d.name}, all modules` : `Open ${d.name} as you left it`}>{d.name}</Button>
        ))}
      </div>
    </div>
  )
}
