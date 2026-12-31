// The Service & Maintenance drawer (quick check) and details page (whole record) built from the user's mix (./mix).
// Facts: ./view, looks: ./looks.
import { many, nothing } from '../../detailmix/wording'
import type { ReactNode } from 'react'
import { AlsoOnPage, Arrange, DetailGrid, Head, Issues, Long, More, Shell, Stack, Tabbed, topFor, type SecDef } from '../../detailmix/blocks'
import { HeadActs } from '../../detailmix/acts'
import { BentoArea, rowsOfSpans } from '../../detailmix/bentomap'
import { switches } from '../../detailmix/engine'
import { DesignPanel } from '../../detailmix/MixPanel'
import { PerRow } from '../../detailmix/PerRow'
import { recordSec } from '../../detailmix/Record'
import { THEME, agoShown, useNoSub } from '../../detailmix/theme'
import { UnderRows } from '../../detailmix/UnderRows'
import { StatusTag } from '../ui'
import { SM_SAMPLES } from '../smSamples'
import type { SmRecord } from '../smData'
import type { SmActions } from '../useSmActions'
import { drawerAudit, pageAudit } from './audit'
import { HEAD_DATA } from './headstore'
import { BasicLook, CheckLook, DamageLook, FileLook, None, TyreLook, useOff } from './looks'
import { ALERTS, BOXES, FIELDS, SECTIONS, drawerMix, smLink, type DrawerMix, type PageMix } from './mix'
import { Headline, ICON, UNDER_KEYS, basicOf, issuesOf, recEvents, recFields, toldBy, topOf } from './parts'
import { checksOf, has, jobTitle, measured, tyresOf } from './view'
import '../../fleet/fleetmix/fleetmix.css'
import './smmix.css'

interface Props { r: SmRecord; acts: SmActions; onEdit: () => void }

/** What a record waits for is a button too, not only in the menu, as the approval of a vehicle. */
const Acts = ({ r, acts, onEdit }: Props) => <HeadActs menu={{ items: acts.items }} edit={{ onClick: onEdit }} open={acts.menuOpen} onOpenChange={acts.setMenuOpen} extra={r.status === 'Pending Review' ? { label: 'Mark as Reviewed', onClick: () => acts.ask('review') } : undefined} />

function Top({ m, bar, ...p }: Props & { m: DrawerMix | PageMix; bar?: ReactNode }) {
  const noSub = useNoSub()
  const { r } = p
  const sno = m.headline === 'sno'
  return (
    <Head bar={bar} actions={<Acts {...p} />} title={sno ? r.sno : jobTitle(r)} status={<StatusTag status={r.status} />} sub={sno && !noSub ? jobTitle(r) : undefined}>
      {!sno && m.headline !== 'job' && <Headline r={r} look={m.headline} />}
    </Head>
  )
}

type Key = 'basic' | 'notes' | 'files' | 'check' | 'tyres' | 'damage' | 'replacement' | 'record'
/** The sections both screens have, and the names of those with nothing in them. */
function sectionsOf(r: SmRecord, m: DrawerMix | PageMix, told: string[], on: (k: string) => boolean, off: string[], page?: boolean): { s: Record<Key, SecDef>; empty: string[] } {
  const empty: string[] = []
  const sec = (key: Key, title: string, node: ReactNode, more: Partial<SecDef> = {}): SecDef => ({ key, title, icon: ICON[key], node: on(key) && node, ...more })
  /** A section without data: said in the section, named at the end, or left out. */
  const or = (key: Key, title: string, there: boolean, node: ReactNode) => {
    if (there || !on(key)) return there && node
    if (m.noSec === 'say') return <None>Not filled in</None>
    if (m.noSec === 'line') empty.push(title)
    return false
  }
  const sum = (n: number, one: string, more?: string) => n > 0 && <span className="dm-sub">{many(n, one, more)}</span>
  const { done } = checksOf(r)
  const [dmg, rep] = [r.damage ?? [], r.replacement ?? []]
  const text = (list: string[], noun: string) => <DamageLook list={list} look={m.damage} noun={noun} page={page} />
  const one = m.damageAt === 'one' && on('damage') && on('replacement')
  const s: Record<Key, SecDef> = {
    basic: sec('basic', 'Basic Information', <PerRow n={m.basicPer} when={m.basic === 'all' || m.basic === 'groups'}><BasicLook list={basicOf(r, m, told, off)} look={m.basic} page={page} /></PerRow>, { span: 12, size: 4 }),
    notes: sec('notes', 'Remarks', m.apart === 'own' && has(r.remarks) && !off.includes('Remarks') && <div className="dm-text"><Long>{r.remarks}</Long></div>, { side: true, span: 6, size: 1, bottom: true, full: true }),
    files: sec('files', 'Attachment', m.attach !== 'in' && has(r.attachment) && !off.includes('Attachment') && <FileLook name={r.attachment!} look={m.attach} />, { side: true, span: 6, size: 1, bottom: true, full: true }),
    check: sec('check', 'Preventive Maintenance Checklist', or('check', 'Preventive Maintenance Checklist', done.length > 0, <CheckLook r={r} m={m} page={page} />), { span: 12, size: 1 + done.length, extra: sum(done.length, 'item') }),
    tyres: sec('tyres', 'Tyre Check', or('tyres', 'Tyre Check', tyresOf(r).some(measured), <PerRow n={m.tyrePer} when={m.tyre === 'fields'}><TyreLook r={r} m={m} page={page} /></PerRow>), { side: true, span: 12, size: 4 }),
    damage: one
      ? sec('damage', dmg.length && !rep.length && m.noSec !== 'say' ? 'Damage' : rep.length && !dmg.length && m.noSec !== 'say' ? 'Replacement' : 'Damage & Replacement', dmg.length && rep.length
        ? <div className="sx-two"><div><h3>Damage</h3>{text(dmg, 'Damage')}</div><div><h3>Replacement</h3>{text(rep, 'Replacement')}</div></div>
        : dmg.length || rep.length
          ? m.noSec === 'say' ? <div className="sx-two"><div><h3>Damage</h3>{dmg.length ? text(dmg, 'Damage') : <None>Not filled in</None>}</div><div><h3>Replacement</h3>{rep.length ? text(rep, 'Replacement') : <None>Not filled in</None>}</div></div> : text(dmg.length ? dmg : rep, dmg.length ? 'Damage' : 'Replacement')
          : or('damage', 'Damage', false, null), { span: 12, size: 2 + Math.max(dmg.length, rep.length) })
      : sec('damage', 'Damage', or('damage', 'Damage', dmg.length > 0, text(dmg, 'Damage')), { span: 6, size: 1 + dmg.length, extra: sum(dmg.length, 'damage', 'damages') }),
    replacement: sec('replacement', 'Replacement', !one && or('replacement', 'Replacement', rep.length > 0, text(rep, 'Replacement')), { span: 6, size: 1 + rep.length, extra: sum(rep.length, 'replacement') }),
    record: sec('record', 'Additional Information', recordSec({ events: recEvents(r), fields: <DetailGrid fields={FIELDS} wide={page} items={recFields(r, agoShown())} /> }).node, { side: true, span: 12, size: 2, bottom: true }),
  }
  // One section, and one or both parts of it empty.
  if (one && m.noSec === 'line') { if (!rep.length) empty.push('Replacement'); if (dmg.length === 0 && rep.length > 0) empty.push('Damage') }
  return { s, empty }
}
const LISTS = ['Damage', 'Replacement']
const Empty = ({ list }: { list: string[] }) => (list.length ? <p className="dm-sub">{nothing(list.filter((l) => LISTS.includes(l)), list.filter((l) => !LISTS.includes(l)))}</p> : null)
/** Hidden for this module is the same as off in the theme, for the audit. */
function heard<M extends { problems: string }>(m: M): M { return ALERTS.get().length === Object.keys(ALERTS.kinds).length ? { ...m, problems: 'none' } : m }
/** What the alert names already is not named again at the end. */
const left = (empty: string[], issues: { key: string }[]) => empty.filter((l) => !(l === 'Preventive Maintenance Checklist' && issues.some((i) => i.key === 'gaps')))

/* ── Drawer ── */

const ORDER: Record<DrawerMix['order'], Key[]> = { usual: [], check: ['check'], tyres: ['tyres'], damage: ['damage', 'replacement'] }
export function SmMixDrawer({ bar, ...p }: Props & { bar: ReactNode }) {
  const { r } = p
  const { mix: m } = drawerMix.use()
  HEAD_DATA.use()
  const noSub = useNoSub()
  const switched = SECTIONS.use('drawer')
  const on = (k: string) => SECTIONS.shown(switched, k)
  const off = useOff()
  const told = toldBy(m.headline, noSub)
  const { under, top } = topOf(r, told)
  const { s, empty } = sectionsOf(r, m, [...told, ...under.map((f) => f.key)], on, off)
  const later = m.extras !== 'all' && tyresOf(r).some(measured) ? s.tyres : undefined
  const first = ORDER[m.order]
  const usual = [s.basic, s.notes, s.files, s.check, ...(later ? [] : [s.tyres]), s.damage, s.replacement, s.record]
  const list = [...usual.filter((x) => first.includes(x.key as Key)), ...usual.filter((x) => !first.includes(x.key as Key))]
  const issues = ALERTS.keep(issuesOf(r, p.onEdit), ALERTS.use(), m.problems)
  const gone = left(empty, m.problems === 'none' ? [] : issues)
  const more = later?.node && m.extras === 'expand'
  const rest = later?.node && m.extras === 'page' ? later.title : ''
  return (
    <Shell heads={SECTIONS.heads.drawer} mix={m} className="fleetmix smmix" under={under} pin={top} head={<Top {...p} m={m} bar={bar} />}>
      {issues.length > 0 && <div className="dm-top dm-box"><Issues look={m.problems} list={issues} /></div>}
      <Stack list={list} layout={m.layout} two order={SECTIONS.order} />
      {(gone.length > 0 || more || rest) && (
        <div className="fx-rest">
          <Empty list={gone} />
          {more && <More label={`Show ${later.title}`}><div className="fx-extra"><div><h3>{later.title}</h3>{later.node}</div></div></More>}
          {rest && <AlsoOnPage what={rest} />}
        </div>
      )}
    </Shell>
  )
}

/** "Below the header" in the design panel, the same rows as the other modules. */
function HeadRows({ r, m }: { r: SmRecord; m: DrawerMix | PageMix }) {
  HEAD_DATA.use()
  const told = toldBy(m.headline, useNoSub())
  return <UnderRows def={HEAD_DATA} keys={UNDER_KEYS} said={told} shown={topOf(r, told).under.length} row={THEME.use().mix.under !== 'none'} inside record="this record" />
}
export function DrawerPanel({ r }: { r: SmRecord }) {
  const { mix } = drawerMix.use()
  return <DesignPanel def={drawerMix} top={<HeadRows r={r} m={mix} />} audit={drawerAudit(heard(mix))} store="service.drawer.panel" samples={SM_SAMPLES} />
}

/* ── Page ── */

export function SmMixPage(p: Props) {
  const { r } = p
  const { mix } = smLink.use()
  HEAD_DATA.use()
  const noSub = useNoSub()
  const off = useOff(true)
  const m: PageMix = { ...mix, top: topFor(mix.top, (mix.headline === 'sno' ? r.sno : jobTitle(r)).length) as PageMix['top'] }
  const switched = SECTIONS.use('page')
  const on = (k: string) => SECTIONS.shown(switched, k)
  const told = toldBy(m.headline, noSub)
  const { under, top } = topOf(r, told)
  const { s, empty } = sectionsOf(r, m, [...told, ...under.map((f) => f.key)], on, off, true)
  const all: SecDef[] = [s.basic, s.check, s.tyres, s.damage, s.replacement, s.notes, s.files, s.record]
  const issues = ALERTS.keep(issuesOf(r, p.onEdit), ALERTS.use(), m.problems)
  // The three tabs of the UAT page; Additional Information stands with the basics.
  const groups = [
    { key: 'basic', label: 'Basic Information', list: [s.basic, s.notes, s.files, s.record] },
    { key: 'preventive', label: 'Preventive & Inspection', list: [s.check, s.tyres] },
    { key: 'damage', label: 'Damage & Replacement', list: [s.damage, s.replacement] },
  ]
  const rows = <Arrange list={all} layout={m.layout} />
  return (
    <Shell heads={SECTIONS.heads.page} mix={m} page className="fleetmix smmix" under={under} pin={top} head={<Top {...p} m={m} />}>
      {issues.length > 0 && <div className="dm-top dm-box"><Issues look={m.problems} list={issues} /></div>}
      {switches(m) ? <Tabbed look={m.tabs} layout={m.layout} groups={groups} /> : m.layout === 'bento' ? <BentoArea def={BOXES} list={all} rows={rowsOfSpans(all)}>{rows}</BentoArea> : rows}
      <Empty list={left(empty, m.problems === 'none' ? [] : issues)} />
    </Shell>
  )
}
export function PagePanel({ r }: { r: SmRecord }) {
  const { mix } = smLink.use()
  return <DesignPanel def={drawerMix} link={smLink} top={<HeadRows r={r} m={mix} />} audit={pageAudit(heard(mix))} store="service.page.panel" samples={SM_SAMPLES} />
}
