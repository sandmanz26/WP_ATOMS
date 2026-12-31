// The vehicle drawer and details page built from the user's mix (./mix). The drawer answers: can it take a trip, who has
// it, what runs out next. The page is the whole record. Rules: ./view, looks: ./looks.
import { many, stamp } from '../../detailmix/wording'
import { PerRow } from '../../detailmix/PerRow'
import type { ReactNode } from 'react'
import type { AppPage } from '@/App'
import { HeadActs } from '../../detailmix/acts'
import { BentoArea, rowsOfSpans } from '../../detailmix/bentomap'
import { AlsoOnPage, Arrange, DetailGrid, Head, Issues, Long, More, Sec, Shell, Stack, Tabbed, topFor, type FieldItem, type SecDef } from '../../detailmix/blocks'
import { switches } from '../../detailmix/engine'
import { DesignPanel } from '../../detailmix/MixPanel'
import { recordSec, type RecEvent } from '../../detailmix/Record'
import { THEME, agoShown, useNoSub } from '../../detailmix/theme'
import { UnderRows } from '../../detailmix/UnderRows'
import { NO_ACTIONS, useVehicleActions } from '../VehicleActions'
import { agoLabel, canEdit, type Vehicle } from '../fleetData'
import { FLEET_SAMPLES } from '../samples'
import { drawerAudit, pageAudit } from './audit'
import { HEAD_DATA } from './headstore'
import { BasicLook, EquipLook, FilesLook, FinanceLook, PapersLook, PeopleLook, Photo, SpecsLook, StateLook, papersOf, turnFields, useOff } from './looks'
import { NotValidLook, badTitle, notValid, takenBy } from './notvalid'
import { ALERTS, BOXES, FIELDS, SECTIONS, datesOn, drawerMix, fleetLink, isCheck, type DrawerMix, type PageMix } from './mix'
import { OneField } from './onefield'
import { PendingLook, openOf, todosOf } from './pending'
import { Chips, Headline, ICON, UNDER_KEYS, filesText, issuesOf, restOf, subOf, toldBy, topOf } from './parts'
import { filesOf, has, isOwn, turns } from './view'
import './fleetmix.css'

interface Props { v: Vehicle; onChanged: () => void; onNavigate: (page: AppPage) => void }

/** Edit stands apart; what a vehicle waits for (approval, or being sent for it) is a button too, not only in the menu. */
function useActs({ v, onChanged, onNavigate }: Props) {
  const { items, run, modal } = useVehicleActions({ vehicle: v, onChanged, onNavigate })
  const menu = items.filter((i) => i.key !== 'edit')
  const next = menu.find((i) => i.key === 'approve') ?? menu.find((i) => i.key === 'send')
  const edit = canEdit(v) ? () => run('edit') : undefined
  return { modal, edit, actions: <HeadActs menu={{ items: menu.length ? menu : NO_ACTIONS, onClick: ({ key }) => run(key) }} edit={{ onClick: edit, disabled: !edit }} extra={next && { label: next.label, onClick: () => run(next.key) }} /> }
}

const Top = ({ v, m, bar, actions }: { v: Vehicle; m: DrawerMix | PageMix; bar?: ReactNode; actions: ReactNode }) => {
  const noSub = useNoSub()
  return (
  <Head bar={bar} actions={actions} title={v.licensePlate} status={m.status !== 'fields' && <Chips v={v} look={m.status} />} sub={subOf(v, m, noSub)}>
    {toldBy(v, m.headline).length > 0 && !['kind', 'who'].includes(m.headline) && <Headline v={v} look={m.headline} cut={m.names === 'cut'} phone={m.phone !== 'hide'} />}
  </Head>
  )
}

/** Additional Information: status changes, unless they have a section of their own, then last updated and created. */
function recordOf(v: Vehicle, own: boolean, page?: boolean, one: PageMix['oneWhy'] = 'apart'): ReactNode {
  const all = own ? [] : turns(v)
  const whole = one === 'apart' ? [] : all.filter((t) => t.whyLabel)
  const list = all.filter((t) => !whole.includes(t))
  /** A narrow column breaks after the date, never inside the time. */
  const stampNb = (on: string) => stamp(on).split(', ').map((x) => x.replace(/ /g, '\u00a0')).join(', ')
  const at = (on: string) => (agoShown() ? <>{stampNb(on)}<small>{agoLabel(on)}</small></> : stamp(on))
  const base = [{ name: 'Last Updated', ...v.lastUpdated }, { name: 'Created', ...v.created }]
  const events: RecEvent[] = [...[...list.map((t) => ({ name: t.name, on: t.at.on, by: t.at.by, why: t.whyLabel ? [t.whyLabel, t.at.reason] as [string, string | undefined] : undefined })), { ...base[0], why: undefined }].sort((a, b) => b.on.localeCompare(a.on)), { ...base[1], why: undefined }]
    .map((e) => ({ name: e.name, at: stamp(e.on), ago: agoLabel(e.on), by: e.by, why: e.why }))
  const fields: FieldItem[] = [...list.flatMap((t) => turnFields(t).map(([l, x, w]): FieldItem => [l, l.endsWith(' On') ? at(t.at.on) : x, w])), ...base.flatMap((e): FieldItem[] => [[`${e.name} On`, at(e.on)], [`${e.name} By`, e.by]])]
  const rest = recordSec({ events, fields: <DetailGrid fields={FIELDS} wide={page} items={fields} /> }).node
  return whole.length ? <><OneField list={whole} look={one} />{rest}</> : rest
}

type Key = 'invalid' | 'photo' | 'basic' | 'people' | 'state' | 'notes' | 'papers' | 'equip' | 'specs' | 'finance' | 'record'
/** The sections both screens have. */
function sectionsOf(v: Vehicle, m: DrawerMix | PageMix, header: string[], on: (k: string) => boolean, off: string[], page?: boolean): Record<Key, SecDef> {
  const told = isCheck(m.equip) && m.busAt === 'list' && on('equip') ? [...header, 'check'] : header
  const bad = on('invalid') ? notValid(v, m, off) : []
  const taken = takenBy(v, m, bad)
  const own = isOwn(v)
  const apart = m.why === 'rows' || m.why === 'cards' || m.why === 'table'
  const dates = papersOf(v, m.dateAt, taken)
  const photo = m.photo !== 'none' && !!v.images?.length && <Photo v={v} />
  const sec = (key: Key, title: string, node: ReactNode, more: Partial<SecDef> = {}): SecDef => ({ key, title, icon: ICON[key], node: on(key) && node, ...more })
  return {
    invalid: sec('invalid', badTitle(bad) || 'Not Valid', bad.length > 0 && <NotValidLook v={v} m={m} list={bad} page={page} />, { span: 12, size: 2, extra: <span className="dm-sub">{bad.length} not valid</span> }),
    photo: { key: 'photo', title: 'Vehicle Image', icon: ICON.photo, node: m.photo === 'top' && photo, span: 12, size: 2 },
    basic: sec('basic', 'Basic Information', <PerRow n={m.basicPer} when={['all', 'main', 'brief'].includes(m.basic)}><BasicLook taken={taken} v={v} m={m} told={told} page={page} photo={m.photo === 'basic' && photo} /></PerRow>, { span: 12, size: 6 }),
    people: sec('people', told.includes('driver') ? 'Fleet Owner' : told.includes('owner') ? 'Driver' : 'Fleet Owner and Driver', m.people !== 'in' && !(told.includes('owner') && told.includes('driver')) && <PeopleLook v={v} m={m} told={told} />, { side: true, span: 6, size: 2 }),
    state: sec('state', 'Vehicle and Approval Status', apart && turns(v).length > 0 && <StateLook v={v} look={m.why} />, { side: true, span: 6, size: 2, bottom: true, full: true }),
    notes: sec('notes', 'Remarks', m.apart === 'own' && has(v.remarks) && <div className="dm-text"><Long>{v.remarks}</Long></div>, { side: true, span: 12, size: 1, bottom: true, full: true }),
    papers: sec('papers', m.dateAt === 'own' ? 'Expiry Dates' : 'Certificates & Permits', dates.length > 0 && <PerRow n={m.papersPer} when={m.papers === 'fields'}><PapersLook taken={taken} v={v} m={m} page={page} /></PerRow>, { span: 12, size: 4 }),
    equip: sec('equip', 'In-Vehicle Equipment', <PerRow n={m.equipPer} when={m.equip === 'fields'}><EquipLook taken={taken} v={v} m={m} page={page} /></PerRow>, { span: 12, size: 3 }),
    specs: sec('specs', 'Specifications', own && <PerRow n={m.specsPer} when={m.specs === 'fields'}><SpecsLook v={v} look={m.specs} page={page} /></PerRow>, { side: true, span: 6, size: 3 }),
    finance: sec('finance', 'Financial Data', own && <PerRow n={m.financePer} when={m.finance === 'fields'}><FinanceLook taken={taken} v={v} m={m} page={page} /></PerRow>, { side: true, span: 6, size: 3 }),
    record: sec('record', 'Additional Information', recordOf(v, apart && on('state'), page, 'oneWhy' in m ? m.oneWhy : 'apart'), { side: true, span: 12, size: 2, bottom: true }),
  }
}
/** Hidden for this module is the same as off in the theme, for the audit. */
function heard<M extends { problems: string }>(m: M): M { return ALERTS.get().length === Object.keys(ALERTS.kinds).length ? { ...m, problems: 'none' } : m }

/* ── Drawer ── */

const ORDER: Record<DrawerMix['order'], Key[]> = { usual: [], dates: ['papers'], about: ['basic', 'papers'], people: ['people'], equip: ['equip'] }
/** With the same Edit and Actions as the page (user, 30 Dec 2026: "jika di detail ada action itu juga harus ditambahkan"); UAT has none here. */
export function FleetMixDrawer({ bar, ...p }: Props & { bar: ReactNode }) {
  const { v } = p
  const { actions, modal, edit } = useActs(p)
  const { mix: m } = drawerMix.use()
  HEAD_DATA.use()
  const switched = SECTIONS.use('drawer')
  const on = (k: string) => SECTIONS.shown(switched, k)
  const { under, top } = topOf(v, m, on('people'))
  const off = useOff()
  const told = [...toldBy(v, m.headline), ...under.map((f) => f.key)]
  const s = sectionsOf(v, m, told, on, off)
  const files: SecDef = { key: 'filelist', title: 'Images & Documents', icon: ICON.files, extra: filesOf(v).length > 0 && <span className="dm-sub">{many(filesOf(v).length, 'file')}</span>, node: on('filelist') && <FilesLook v={v} look={m.files} /> }
  const later = [s.specs, s.finance].filter((x) => x.node)
  const first = ORDER[m.order]
  const usual: SecDef[] = [s.invalid, s.photo, s.basic, s.people, s.notes, s.equip, s.papers, ...(m.extras === 'all' ? later : []), files, s.state, s.record]
  const list = [...usual.filter((x) => first.includes(x.key as Key)), ...usual.filter((x) => !first.includes(x.key as Key))]
  const issues = ALERTS.keep(issuesOf(v, m, edit), ALERTS.use(), m.problems)
  const rest = [...(m.basic === 'brief' && s.basic.node ? restOf(v, m, told, off) : []), ...(m.extras === 'page' ? later.map((x) => x.title) : []), ...(files.node ? [] : [filesText(v)])].filter(Boolean)
  return (
    <Shell heads={SECTIONS.heads.drawer} mix={m} className="fleetmix" under={under} pin={top} head={<Top v={v} m={m} bar={bar} actions={actions} />}>
      {issues.length > 0 && <div className="dm-top dm-box"><Issues look={m.problems} list={issues} /></div>}
      <Stack list={list} layout={m.layout} two order={SECTIONS.order} />
      {((m.extras === 'expand' && later.length > 0) || rest.length > 0) && (
        <div className="fx-rest">
          {m.extras === 'expand' && later.length > 0 && <More label={`Show ${later.map((x) => x.title).join(' and ')}`}><div className="fx-extra">{later.map((x) => <div key={x.key}><h3>{x.title}</h3>{x.node}</div>)}</div></More>}
          <AlsoOnPage what={rest.join(', ')} />
        </div>
      )}
      {modal}
    </Shell>
  )
}

/** "Below the header" in the design panel, the same rows as the other modules. */
function HeadRows({ v, m, where }: { v: Vehicle; m: DrawerMix | PageMix; where: 'drawer' | 'page' }) {
  const on = SECTIONS.shown(SECTIONS.use(where), 'people')
  HEAD_DATA.use()
  return <UnderRows def={HEAD_DATA} keys={UNDER_KEYS} said={toldBy(v, m.headline)} shown={topOf(v, m, on).under.length} row={THEME.use().mix.under !== 'none'} inside record="this vehicle" />
}
export function DrawerPanel({ v }: { v: Vehicle }) {
  const { mix } = drawerMix.use()
  return <DesignPanel def={drawerMix} top={<HeadRows v={v} m={mix} where="drawer" />} audit={drawerAudit(heard(mix))} store="fleet.drawer.panel" samples={FLEET_SAMPLES} />
}

/* ── Page ── */

export function FleetMixPage(p: Props) {
  const { v } = p
  const off = useOff(true)
  const { mix } = fleetLink.use()
  HEAD_DATA.use()
  const m: PageMix = { ...datesOn(mix), top: topFor(mix.top, v.licensePlate.length) as PageMix['top'] }
  const switched = SECTIONS.use('page')
  const on = (k: string) => SECTIONS.shown(switched, k)
  const { actions, modal, edit } = useActs(p)
  const { under, top } = topOf(v, m, on('people'))
  const s = sectionsOf(v, m, [...toldBy(v, m.headline), ...under.map((f) => f.key)], on, off, true)
  const n = filesOf(v).length
  const files: SecDef = { key: 'files', title: 'Images & Documents', icon: ICON.files, extra: n > 0 && <span className="dm-sub">{many(n, 'file')}</span>, span: 12, size: 3, node: on('files') && <FilesLook v={v} look={m.files} page /> }
  const todos = todosOf(v, m, off, on('invalid') ? notValid(v, m, off).map((b) => b.label) : [])
  const pending: SecDef = { key: 'pending', title: 'Pending', icon: ICON.pending, span: 12, size: 2, extra: <span className="dm-sub">{openOf(todos).length} open</span>, node: on('pending') && openOf(todos).length > 0 && <PendingLook list={todos} look={m.pend} /> }
  const usual: SecDef[] = [s.invalid, pending, s.photo, s.basic, s.people, s.state, s.papers, s.equip, s.specs, s.finance, files, s.notes, s.record]
  // Bento: what is short stands beside Basic Information, the rest two by two.
  const at = (x: SecDef, span: number, cell?: string): SecDef => ({ ...x, span, cell })
  const all = m.layout !== 'bento' ? usual : [s.invalid, pending, s.photo, s.basic.node ? at(s.basic, 8) : s.basic, ...[s.people, s.state, s.notes, s.record].map((x) => at(x, s.basic.node ? 4 : 12, 'beside')), at(s.papers, 6), at(s.equip, s.papers.node ? 6 : 12), s.specs, s.finance, files]
  const issues = ALERTS.keep(issuesOf(v, m, edit), ALERTS.use(), m.problems)
  const [head, ...rest] = [s.basic, ...all.filter((x) => x !== s.basic && x !== s.invalid && x !== pending)]
  const plain = m.layout === 'side' || m.layout === 'left' || m.layout === 'bento'
  const rows = plain || s.photo.node ? <Arrange list={all} layout={m.layout} /> : <>{s.invalid.node && <Sec s={s.invalid} />}{pending.node && <Sec s={pending} />}{head.node && <Sec s={head} />}{rest.some((x) => x.node) && <Arrange list={rest} layout={m.layout} />}</>
  // The two tabs of the UAT page.
  const groups = [{ key: 'info', label: 'Vehicle Information', list: all.filter((x) => x !== files) }, { key: 'files', label: 'Images & Documents', count: n, list: [files] }]
  return (
    <Shell heads={SECTIONS.heads.page} mix={m} page className="fleetmix" under={under} pin={top} head={<Top v={v} m={m} actions={actions} />}>
      {issues.length > 0 && <div className="dm-top dm-box"><Issues look={m.problems} list={issues} /></div>}
      {switches(m) ? <Tabbed look={m.tabs} layout={m.layout} groups={groups} /> : m.layout === 'bento' ? <BentoArea def={BOXES} list={all} rows={rowsOfSpans(all)}>{rows}</BentoArea> : rows}
      {modal}
    </Shell>
  )
}
export function PagePanel({ v }: { v: Vehicle }) {
  const { mix } = fleetLink.use()
  return <DesignPanel def={drawerMix} link={fleetLink} top={<HeadRows v={v} m={mix} where="page" />} audit={pageAudit(heard(mix))} store="fleet.page.panel" samples={FLEET_SAMPLES} />
}
