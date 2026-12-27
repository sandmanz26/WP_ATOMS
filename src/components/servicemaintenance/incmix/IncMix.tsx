// The Incident drawer (quick check) and details page (full account) built from the user's mix (./mix).
// Every fact has one place per screen; empty fields take no space (rules: ./view).
import type { ReactNode } from 'react'
import type { MenuProps } from 'antd'
import { Long, Act, AlsoOnPage, Arrange, DetailGrid, Facts, Fields, Head, Issues, More, Sec, Shell, Stack, Tabbed, filled, topFor, type Fact, type FieldItem, type SecDef } from '../../detailmix/blocks'
import { INC_SAMPLES } from '../samples'
import { THEME } from '../../detailmix/theme'
import { DesignPanel } from '../../detailmix/MixPanel'
import { StatusTag } from '../ui'
import type { Incident } from '../incData'
import { ago, fmtStamp } from '../smData'
import { drawerAudit, pageAudit } from './audit'
import { BentoArea, rowsOfSpans } from '../../detailmix/bentomap'
import { ALERTS, BOXES, FIELDS, SECTIONS, drawerMix, incLink, type DrawerMix, type PageMix } from './mix'
import { claims, empties, endedOn, env, has, isOpen, nowhere, onPage, drawerPenalties, penalties, pending, turned } from './view'
import { HEAD_DATA } from './headstore'
import { UnderRows } from '../../detailmix/UnderRows'
import { apartOf, toldBy, underKeys, Category, ClaimRows, ClaimTable, Cols, detailsOf, factsOf, Files, headOf, Headline, ICON, issuesOf, Story, titleOf, topOf, Trip, TripLink, underOf } from './parts'
import { CategoryLook, ClaimLook, ClaimShort, EnvLook, FilesLook, PenaltyLook, RecordLook, TRIP_LOOKS, TimelineLook, TripLook } from './looks'
import './incmix.css'

type Items = MenuProps['items']
/** The dialog behind a line of the Actions menu. */
const run = (items: Items, key: string) => () => { const it = items?.find((x) => x?.key === key); if (it && 'onClick' in it) (it.onClick as (() => void) | undefined)?.() }

const when = (at: string) => <>{fmtStamp(at)}<small>{ago(at)}</small></>
/** Cancelled or reopened: when, by whom and why, as in UAT. */
const turnedOf = (i: Incident): FieldItem[] => { const t = turned(i); return t ? [[t.labels[0], t.on && when(t.on)], [t.labels[1], t.by], [t.labels[2], t.reason, true]] : [] }
/** Who reported it into the system and last changed it. */
const recordOf = (i: Incident): FieldItem[] => [['Last Updated On', when(i.updated.on)], ['Last Updated By', i.updated.by], ['Created On', when(i.created.on)], ['Created By', i.created.by], ...turnedOf(i)]

interface Body { i: Incident; items: Items; actions: ReactNode; onEdit: () => void }

/** One fact alone looks lost in tiles or columns. */
const lookOf = (look: string, n: number) => (n < 2 && look !== 'line' ? 'icons' : look)

function Top({ i, m, page, bar, actions, claimsHere, under, below = {} }: { /** What a section of the drawer says already. */ below?: { what?: boolean; ended?: boolean }; under: Fact[]; i: Incident; m: DrawerMix | PageMix; page?: boolean; bar?: ReactNode; actions: ReactNode; claimsHere?: boolean }) {
  const sentence = m.headline === 'sentence'
  // UX audit, 23 Dec 2026: "what happened" is the first question, so every header answers it under the title.
  const said = below.what || sentence || !i.categories.length ? undefined : m.headline === 'what' ? i.categories.length === 1 && i.categories[0].offence : i.categories.length === 1 ? <><b>{i.categories[0].category}:</b> {i.categories[0].offence}</> : titleOf(i)
  const opts = { page, sentence, claimsHere, headline: m.headline }
  const details = m.facts === 'details'
  const facts = (look: string) => (details ? [] : factsOf(i, { ...opts, look }).filter((f) => !under.some((u) => u.key === f.key)))
  const n = facts(m.facts).length
  const look = lookOf(m.facts, n)
  const list = facts(look)
  const ended = below.ended ? undefined : endedOn(i)
  return (
    <Head
      bar={bar} actions={actions} status={<StatusTag status={i.status} />}
      kicker={m.headline === 'what' ? i.no : undefined} title={m.headline === 'what' ? titleOf(i) : i.no}
      {...headOf(i, m.headline, page)}
      sub={(said || ended) && <>{said && <span className="im-offence">{said}</span>}{ended && <span>{ended}</span>}</>}
    >
      {(!['number', 'what', 'leaf', 'party', 'above'].includes(m.headline) || list.length > 0) && <><Headline i={i} look={m.headline} page={page} claimsHere={claimsHere} /><Facts look={look} list={list} /></>}
    </Head>
  )
}

/* ── Reason and Remarks in a section of their own ── */

const NOTES = ['Reason Provided To Customer', 'Remarks']
const titleOfNotes = (l: [string, string][]) => (l.length === 1 ? l[0][0] : 'Reason and Remarks')
/** One text has its label as the title of the section. */
const OwnNotes = ({ list, look }: { list: [string, string][]; look: string }) => (list.length === 1
  ? <div className="dm-text"><Long>{list[0][1]}</Long></div>
  : <div className="im-notes">{look === 'text' ? list.map((x) => <div key={x[0]} className="im-own"><span className="dm-lab">{x[0]}</span><div className="dm-text"><Long>{x[1]}</Long></div></div>) : <Fields look={look} items={list} />}</div>)

/* ── Drawer ── */

/** Hidden for this module is the same as off in the theme, for the audit. */
function heard<M extends { problems: string }>(m: M): M { return ALERTS.get().length === Object.keys(ALERTS.kinds).length ? { ...m, problems: 'none' } : m }
export function IncMixDrawer({ i, items, actions, onEdit, bar, onFull }: Body & { bar: ReactNode; onFull: () => void }) {
  const { mix: m } = drawerMix.use()
  const switched = SECTIONS.use('drawer')
  const on = (k: string) => SECTIONS.shown(switched, k)
  const c = claims(i)
  const first = m.order === 'claims'
  const claimsFirst = (first || on('claimlist')) && c.n > 0
  const issues = ALERTS.keep(issuesOf(i, { look: m.problems, own: claimsFirst, onClaims: run(items, 'claims'), onEdit }), ALERTS.use(), m.problems)
  const details = m.facts === 'details'
  // Unpaid claims stand in the alert, and only there, when it is really on screen. The details section has the total like UAT.
  const claimsHere = c.n > 0 && !claimsFirst && (details || !issues.some((x) => x.key === 'unpaid'))
  const under = underOf(i, m.headline, false, claimsHere)
  // Icon row and One line name both roles in the label, a sentence says it in words, the rest in a small line.
  const trip = TRIP_LOOKS.includes(m.schedule) ? <TripLook i={i} look={m.schedule} details={details} /> : <Trip i={i} look={m.schedule} ownerSaid={!details} />
  const { empty } = FIELDS.use()
  const remarks: [string, string][] = [['Remarks', i.remarks], ['Reason Provided To Customer', i.reason]]
  // "Details section": remarks and reason belong to it, as in UAT.
  const hidden = FIELDS.use().hidden
  const own = on('notes') ? apartOf(i, m.apart, details ? hidden : []) : []
  const elsewhere = (l: string) => NOTES.includes(l) && (!on('notes') || own.some(([x]) => x === l))
  const notes = details ? [] : remarks.filter(([l, v]) => has(v) && !elsewhere(l))
  // The details section goes with every section UAT has, also an empty one (user, 24 Dec 2026: "masih salah dengan content
  // di drawer karena tidak sama"). In the other looks one category is told by the header.
  // A look the user chose needs its section, so the header leaves it out then.
  const oneHere = (details || m.category !== 'lines') && i.categories.length === 1 && !['what', 'sentence'].includes(m.headline)
  const showCat = m.headline !== 'sentence' && (i.categories.length > 1 || oneHere)
  const what: SecDef = { key: 'what', title: 'Category and Offence Details', icon: ICON.what, node: showCat && (m.category === 'lines' ? <Category i={i} look="inline" /> : <CategoryLook i={i} look={m.category} cols={m.categoryCols} />) }
  const sched: SecDef = { key: 'sched', title: 'Related Schedule', icon: ICON.sched, half: !['line', 'table', 'two', 'who'].includes(m.schedule) && notes.length === 1 && m.notes === 'text', node: i.schedule ? trip : details && <p className="dm-sub">No Related Schedule</p> }
  const claim: SecDef = {
    key: 'claims', title: 'Taxi Claims', icon: ICON.claims, extra: <Act onClick={run(items, 'claims')}>Manage Taxi Claims</Act>,
    // One claim is its own total.
    node: claimsFirst && <>{c.n > 1 && m.claims !== 'totals' && <p className="im-total"><b>{c.total}</b><span className="dm-sub">{c.note}</span></p>}{m.claims === 'rows' ? <ClaimRows i={i} short /> : m.claims === 'table' ? <ClaimShort i={i} /> : <ClaimLook i={i} look={m.claims} />}</>,
  }
  // Notes without a title of their own belong to Basic Information, as in UAT.
  const loose = m.notes !== 'text' && notes.length > 0 && <div className="im-notes"><Fields look={notes.length === 1 && m.notes === 'columns' ? 'stack' : m.notes} items={notes} /></div>
  const ownSec: SecDef = { key: 'apart', title: titleOfNotes(own), icon: ICON.notes, bottom: true, full: true, node: own.length > 0 && <OwnNotes list={own} look={m.notes} /> }
  const noteSecs: SecDef[] = m.notes === 'text'
    ? notes.map(([l, v]) => ({ key: l, title: l, icon: ICON.notes, half: true, bottom: true, node: <p className="dm-text">{v}</p> }))
    : [{ key: 'notes', title: 'Basic Information', icon: ICON.facts, bottom: true, node: loose }]
  const about: SecDef = { key: 'about', title: 'Basic Information', icon: ICON.facts, node: details && <DetailGrid fields={FIELDS} items={detailsOf(i, m.headline, false, under).filter(([l]) => (l !== 'Taxi Claims' || claimsHere || !c.n) && !elsewhere(l))} /> }
  const record: SecDef = { key: 'record', title: 'Additional Information', icon: ICON.info, bottom: true, node: on('record') && (m.record !== 'fields' ? <RecordLook i={i} look={m.record} /> : details ? <DetailGrid fields={FIELDS} items={recordOf(i)} /> : <Fields look="columns" items={recordOf(i)} />) }
  const pen: SecDef = { key: 'penalties', title: 'Penalties', icon: ICON.penalties, bottom: true, node: on('penalties') && (details && m.penalty === 'fields' ? <DetailGrid fields={FIELDS} items={drawerPenalties(i)} /> : (details || i.penaltyAmount || i.performance || i.penaltyRemarks || !pending(i)) && (m.penalty === 'fields' ? <Fields look="columns" items={drawerPenalties(i)} /> : <PenaltyLook look={m.penalty} items={drawerPenalties(i)} blanks={details && empty !== 'off'} />)) }
  const basic = (l: SecDef[]) => (on('basic') ? l : [])
  const trips = on('sched') ? [sched] : []
  const list = [...basic([about]), ...(m.order === 'trip' ? [...trips, ...basic([what, ...noteSecs]), ownSec] : [...(first ? [claim] : []), ...basic([what]), ...trips, ...basic(noteSecs), ownSec]), ...(first ? [] : [claim]), pen, record]
  // Only what the page really shows.
  const rest = onPage(i).filter((l) => l !== 'Penalties')
  const none = details ? '' : nowhere(i, { sched: on('sched'), claims: true })
  const more = m.extras === 'expand' && rest.length > 0
  return (
    <Shell mix={m} className="incmix" under={under} pin={topOf(i, m.headline, false, claimsHere).top} head={<Top i={i} m={m} bar={bar} actions={actions} claimsHere={claimsHere} under={under} below={{ what: oneHere && on('basic'), ended: on('record') && i.status === 'Cancelled' }} />}>
      {issues.length > 0 && <div className={`dm-top${issues.length > 1 || issues[0].tone !== 'info' ? ' dm-box' : ' im-solo'}`}><Issues look={m.problems} list={issues} /></div>}
      <Stack list={list} layout={m.layout} two order={SECTIONS.order} />
      {(none || rest.length > 0) && (
        <div className="im-rest">
          {none && <p className="dm-sub">{none}</p>}
          {more && <More label="Show more"><Extra i={i} /></More>}
          {!more && rest.length > 0 && <AlsoOnPage what={rest.join(', ')} />}
        </div>
      )}
    </Shell>
  )
}

/** Behind "Show more" in the drawer. */
function Extra({ i }: { i: Incident }) {
  return (
    <div className="im-extra">
      {i.timeline.length > 0 && <div><h3>Incident Timeline</h3><Story i={i} look="story" /></div>}
      {has(i.response) && <div><h3>Response and Follow Up</h3><div className="dm-text"><Long>{i.response}</Long></div></div>}
      {i.attachments.length > 0 && <div><h3>Attachments</h3><Files i={i} /></div>}
      {filled(env(i)).length > 0 && <div><h3>Environmental Conditions</h3><Fields look="three" items={env(i)} /></div>}
    </div>
  )
}

/** "Below the header" in the design panel, the same rows as Customer Contract. */
function HeadRows({ i, mix: m, page }: { i: Incident; mix: DrawerMix | PageMix; page?: boolean }) {
  const t = THEME.use().mix
  const switched = SECTIONS.use('drawer')
  const { unpaid, n } = claims(i)
  const claimsHere = !page && n > 0 && !(isOpen(i) && unpaid.length > 0) && !('order' in m && m.order === 'claims') && !SECTIONS.shown(switched, 'claimlist')
  return <UnderRows def={HEAD_DATA} keys={underKeys(page)} said={toldBy(m.headline)} shown={underOf(i, m.headline, page, claimsHere).length} row={t.under !== 'none'} inside={m.facts === 'details'} record="this incident" />
}

export function DrawerPanel({ i }: { i: Incident }) {
  const { mix } = drawerMix.use()
  return <DesignPanel def={drawerMix} top={<HeadRows i={i} mix={mix} />} audit={drawerAudit(heard(mix))} store="incidents.drawer.panel" always={mix.order === 'claims' ? ['claimlist'] : []} samples={INC_SAMPLES} />
}

/* ── Page ── */

function Details({ i, look, envLook, files }: { i: Incident; look: string; envLook: string; files: string }) {
  const side = [
    ...(filled(env(i)).length ? [{ t: 'Environmental Conditions', n: envLook === 'fields' ? <Fields look="three" items={env(i)} /> : <EnvLook i={i} look={envLook} /> }] : []),
    ...(has(i.response) ? [{ t: 'Response and Follow Up', n: <div className="dm-text"><Long>{i.response}</Long></div> }] : []),
    ...(i.attachments.length ? [{ t: 'Attachments', n: files === 'list' ? <Files i={i} /> : <FilesLook i={i} look={files} /> }] : []),
  ].map((b) => <div key={b.t}><h3>{b.t}</h3>{b.n}</div>)
  const story = i.timeline.length > 0 && <div><h3>Incident Timeline</h3>{look === 'day' || look === 'latest' ? <TimelineLook i={i} look={look} /> : <Story i={i} look={look} />}</div>
  if (!story && !side.length) return null
  return <div className={`im-details${story && side.length ? ' two' : ''}${look === 'table' ? ' log' : ''}`}>{story}{side.length > 0 && <div className="im-stack">{side}</div>}</div>
}

export function IncMixPage({ i, items, actions, onEdit }: Body) {
  const { mix } = incLink.use()
  const switched = SECTIONS.use('page')
  const on = (k: string) => SECTIONS.shown(switched, k)
  // Long names need the full width; a headline that tells everything leaves nothing to hang on the edge.
  const sentence = mix.headline === 'sentence'
  const longest = Math.max(mix.headline === 'what' ? titleOf(i)?.length ?? 0 : 0, mix.headline === 'party' || mix.headline === 'above' ? i.liableParty.length : 0)
  const under = underOf(i, mix.headline, true)
  const m: PageMix = { ...mix, top: topFor(mix.top, { under: under.length, facts: mix.facts === 'details' ? 0 : factsOf(i, { page: true, sentence, look: mix.facts, headline: mix.headline }).length, longest }) as PageMix['top'] }
  const c = claims(i)
  const drawerClaims = drawerMix.use().mix.claims
  const column = m.layout === 'side' || m.layout === 'left'
  const fields = (items: FieldItem[]) => (column ? <div className="im-rows"><Fields look="left" items={items} /></div> : <Cols items={items} />)
  const multi = i.categories.length > 1
  // One category is told by the header, unless the user chose a look for its section.
  const oneHere = !multi && i.categories.length === 1 && m.category !== 'lines' && !['what', 'sentence'].includes(m.headline)
  const showCat = (m.headline !== 'sentence' && multi) || oneHere
  const cat = m.category === 'lines' ? <Category i={i} look="inline" page /> : <CategoryLook i={i} look={m.category} cols={m.categoryCols} page />
  const withDetails = m.facts === 'details'
  const field = FIELDS.use()
  const own = on('notes') ? apartOf(i, m.apart, withDetails && field.place === 'both' ? field.hidden : []) : []
  const elsewhere = (l: string) => NOTES.includes(l) && (!on('notes') || own.some(([x]) => x === l))
  const notes = withDetails ? [] : filled([['Remarks', i.remarks || '-', true], ['Reason Provided To Customer', i.reason || '-', true]]).filter(([l]) => !elsewhere(l))
  const ownSec: SecDef = { key: 'notes', title: titleOfNotes(own), icon: ICON.notes, span: 12, size: 1 + own.length, node: own.length > 0 && (own.length === 1 ? <OwnNotes list={own} look="stack" /> : <Cols items={own} />) }
  const hasDetails = i.timeline.length > 0 || has(i.response) || i.attachments.length > 0 || env(i).some(([, v]) => has(v))
  const issues = ALERTS.keep(issuesOf(i, { look: m.problems, page: true, onClaims: run(items, 'claims'), onEdit }), ALERTS.use(), m.problems)

  const basic: SecDef = {
    key: 'basic', title: showCat && !notes.length ? 'Category and Offence Details' : 'Basic Information', icon: ICON.basic, size: 1 + notes.length,
    node: (showCat || notes.length > 0) && <div className="im-stack">{showCat && (notes.length ? <div><h3>Category and Offence Details</h3>{cat}</div> : cat)}{notes.length > 0 && <Cols items={notes.map(([l, v]) => [l, v])} />}</div>,
  }
  const sched: SecDef = { key: 'sched', title: 'Related Schedule', icon: ICON.sched, extra: <TripLink />, side: true, size: 3, node: i.schedule && (TRIP_LOOKS.includes(m.schedule) ? <TripLook i={i} look={m.schedule} details={withDetails} page /> : <Trip i={i} look={m.schedule} page ownerSaid />) }
  const details: SecDef = { key: 'details', title: 'Incident Details', icon: ICON.details, span: 12, size: 2 + Math.min(i.timeline.length, 9) + (has(i.response) ? 2 : 0) + Math.min(i.attachments.length, 7), node: hasDetails && <Details i={i} look={m.timeline} envLook={m.env} files={m.files} /> }
  const pen: SecDef = {
    key: 'penalties', title: 'Penalties', icon: ICON.penalties, side: true, size: has(i.penaltyRemarks) ? 3 : 2,
    node: <div className="im-stack tight">{m.penalty === 'fields' ? fields(penalties(i)) : <PenaltyLook look={m.penalty} items={penalties(i)} />}<Act className="im-hist">View Incident History of Liable Party</Act></div>,
  }
  const claim: SecDef = { key: 'claims', title: 'Taxi Claims', icon: ICON.claims, extra: <span className="im-sum">Total Claims: <b>{c.total}</b></span>, span: 12, size: 1 + Math.min(c.n, 11) * 1.5, node: c.n > 0 && (m.claims === 'table' ? <ClaimTable i={i} narrow={m.layout === 'bento' || drawerClaims === 'table' ? <ClaimShort i={i} page /> : undefined} /> : m.claims === 'rows' ? <ClaimRows i={i} /> : <ClaimLook i={i} look={m.claims} page />) }
  const info: SecDef = {
    key: 'info', title: 'Additional Information', icon: ICON.info, side: true, span: 12, size: 2,
    node: m.record === 'fields' ? fields(recordOf(i)) : <RecordLook i={i} look={m.record} />,
  }
  for (const s of [basic, sched, details, pen, claim, info]) if (!on(s.key)) s.node = false
  const placed = place({ basic, sched, details, pen, claim, info }, m)
  // After what stands beside each other on top.
  const at = placed.indexOf(details)
  const list = [...placed.slice(0, at), ownSec, ...placed.slice(at)]
  const about: SecDef = { key: 'about', title: 'Basic Information', icon: ICON.basic, span: 12, node: withDetails && on('basic') && <DetailGrid fields={FIELDS} wide items={detailsOf(i, m.headline, true, under).filter(([l]) => !elsewhere(l))} /> }
  // The four tabs of the UAT page.
  const groups = [
    { key: 'basic', label: 'Basic Information', list: [about, { ...basic, span: 6 }, { ...sched, span: 6 }, ownSec, info] },
    { key: 'details', label: 'Incident Details', list: [details] },
    { key: 'penalties', label: 'Penalties', list: [pen] },
    { key: 'claims', label: 'Taxi Claims', count: c.n, list: [claim] },
  ]
  // The details section shows its empty fields itself.
  const of = (l: string) => (['Vehicle', 'Driver'].includes(l) ? 'sched' : penalties(i).some(([x]) => x === l) ? 'penalties' : env(i).some(([x]) => x === l) || ['Incident Timeline', 'Response and Follow Up', 'Attachments'].includes(l) ? 'details' : 'basic')
  const lost = nowhere(i, { sched: on('sched'), claims: on('claims') })
  const gaps = empties(i).filter((l) => on(NOTES.includes(l) ? 'notes' : of(l))).filter((l) => !withDetails || !['Liable Party', 'Other Parties Involved', 'Remarks', 'Reason Provided To Customer'].includes(l))
  // These looks show an empty amount or column as "-" already.
  const dashed = m.penalty === 'table' ? ['Penalty Amount', 'Performance Adjustment', 'Action(s) Taken'] : m.penalty === 'amount' ? ['Penalty Amount'] : []
  const left = gaps.filter((l) => !dashed.includes(l))
  const pageRows = <>{about.node && <Sec s={about} />}{(!about.node || list.some((x) => x.node)) && <Arrange list={list} layout={m.layout} />}</>
  return (
    <Shell mix={m} page className="incmix" under={under} pin={topOf(i, m.headline, true).top} head={<Top i={i} m={m} page actions={actions} under={under} below={{ what: oneHere && on('basic') }} />}>
      {issues.length > 0 && <div className="dm-top dm-box"><Issues look={m.problems} list={issues} /></div>}
      {m.tabs !== 'none' ? <Tabbed look={m.tabs} layout={m.layout} groups={groups} /> : m.layout === 'bento' ? <BentoArea def={BOXES} list={[about, ...list]} rows={rowsOfSpans([about, ...list])}>{pageRows}</BentoArea> : pageRows}
      {(lost || left.length > 0) && <p className="dm-sub im-gaps">{lost} {left.length > 0 && <>Not filled in: {left.join(', ')}.</>}</p>}
    </Shell>
  )
}

/** Where the sections go depends on what this incident has, so no column or cell is left half empty. */
function place(s: Record<'basic' | 'sched' | 'details' | 'pen' | 'claim' | 'info', SecDef>, m: PageMix): SecDef[] {
  const { basic, sched, details, pen, claim, info } = s
  if (m.layout === 'bento') {
    const first = [basic, sched].filter((x) => x.node)
    // Only the category to tell: it shares a row with the penalties, the trip gets the full width.
    if (first.length === 2 && basic.size === 1) return [{ ...basic, span: 6 }, { ...pen, span: 6 }, { ...sched, span: 12 }, details, claim, info]
    if (first.length === 2) {
      const wide = ['trip', 'columns', 'table', 'two', 'who'].includes(m.schedule)
      return [{ ...basic, span: wide ? 5 : 6 }, { ...sched, span: wide ? 7 : 6 }, details, ...(claim.node && m.claims === 'rows' ? [{ ...claim, span: 8 }, { ...pen, span: 4 }, info] : [claim, { ...pen, span: 5 }, { ...info, span: 7 }])]
    }
    if (!first.length) return [details, claim, { ...pen, span: 5 }, { ...info, span: 7 }]
    return [...first.map((x) => ({ ...x, span: x.size === 1 ? 6 : 7 })), { ...pen, span: 5 }, details, claim, info]
  }
  if (m.layout === 'side' || m.layout === 'left') {
    const main = [basic, details, claim].filter((x) => x.node)
    // Little to tell, so the info column would be the longer one: the schedule, or else the penalties, takes the main column.
    if (main.reduce((n, x) => n + (x.size ?? 2), 0) < 6) {
      if (sched.node) return [basic, { ...sched, side: false }, details, claim, pen, info]
      return [basic, details, claim, { ...pen, side: false }, info]
    }
    return [basic, details, claim, sched, pen, info]
  }
  // Halves of a short record: the tall one opposite the two small ones.
  if (m.layout === 'halves' && !sched.node && !details.node) return [basic, info, pen, claim]
  return [basic, sched, details, pen, claim, info]
}

export function PagePanel({ i }: { i: Incident }) {
  const { mix } = incLink.use()
  return <DesignPanel def={drawerMix} link={incLink} top={<HeadRows i={i} mix={mix} page />} audit={pageAudit(heard(mix))} store="incidents.page.panel" samples={INC_SAMPLES} />
}
