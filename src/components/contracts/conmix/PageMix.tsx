// The contract details page when a mix is on: the full story, set out over the width of the page.
import { nothing } from '../../detailmix/wording'
import { PerRow } from '../../detailmix/PerRow'
import { AdjustLook, adjustShown, adjustSize } from './adjust'
import { Subtotals } from './subtotal'
import { useEffect } from 'react'
import { Button, type MenuProps } from 'antd'
import { AuditOutlined, BankOutlined, CarOutlined, EditOutlined, FileTextOutlined, HistoryOutlined, PercentageOutlined, TagOutlined, TeamOutlined, WalletOutlined } from '@ant-design/icons'
import { Arrange, Long, Nothing, Sec, Shell, Tabbed, topFor, type SecDef } from '../../detailmix/blocks'
import type { ContractRecord } from '../contractStore'
import { PAGE_MAX, Actions, BuildUp, Charges, ContractHead, HistoryRows, OnTop, Trips, chargesExtra, detailsOf, rowOf, tripsExtra, underOf } from './parts'
import { BOXES, Bento, PageBento, PriceTall, type Cell } from './bento'
import { TABLES } from './tripviews'
import { isChargeTable } from './chargelooks'
import { AsBasic, Basic, Contact, Payment, type Fit } from './sectionlooks'
import { isPrice } from './pricehead'
import { PriceLog, logCount, logOf, wideLog } from './pricelog'
import { PriceSum, sumSize, wideSum } from './pricesum'
import { FIELDS, SECTIONS, type PageMix as PageMixParts } from './mix'
import { audit, contactOf, emptyOf, filledOf, paymentOf, priceLines, recEvents } from './view'
import { switches } from '../../detailmix/engine'
import { SecAct } from '../../detailmix/secacts'
import { recordSec } from '../../detailmix/Record'
import { useNoSub } from '../../detailmix/theme'

const LISTS = ['Trips', 'Other Charges']

export default function PageMix({ c, mix: chosen, actions, editItems }: { c: ContractRecord; mix: PageMixParts; actions: MenuProps; editItems: MenuProps }) {
  const grid = chosen.grid !== 'same'
  const boxes = BOXES.use()
  const mix = grid ? { ...chosen, layout: 'bento' as const } : chosen
  // Long names need the full width; a headline that tells everything leaves nothing to hang on the edge.
  const details = mix.facts === 'details'
  const longest = Math.max(mix.headline === 'title' ? c.contractTitle.length : 0, c.customerCode.length)
  // "Period first" takes the period out of the row below the header, so it is said once.
  const m = { ...mix, top: topFor(mix.top, longest) as typeof mix.top, ...(mix.about === 'period' && SECTIONS.shown(SECTIONS.get('page'), 'basic') && { period: 'section' as 'text' }) }
  const { under } = underOf(c, m, true)
  useEffect(() => { window.scrollTo(0, 0) }, [])
  const price = priceLines(c)
  const n = { t: Math.min(c.trips.length, PAGE_MAX + 1), o: Math.min(c.otherCharges.length, PAGE_MAX + 1) }
  const infoCol = m.layout === 'side' || m.layout === 'left'
  // Label on the left where a section is narrow, side by side where it is wide.
  const fields: Fit = infoCol || m.layout === 'bento' ? 'left' : m.layout === 'sheet' ? 'three' : 'columns'
  const inHead = isPrice(m.headline) || m.below !== 'none'
  const asColumns = wideSum(m.priceSum)
  const summary = m.priceSum === 'columns' ? <BuildUp {...price} /> : <PriceSum c={c} look={m.priceSum} {...price} />
  // Rough heights, to keep columns even.
  const h = (rows: number, row: number) => 72 + Math.ceil(rows) * row
  const line = infoCol ? 34 : 46
  const [contact, pay] = [filledOf(contactOf(c)), filledOf(paymentOf(c))]
  const two = fields === 'columns' ? 2 : 1

  // Basic Information, and sections "As Basic Information", show their empty fields themselves: not named a second time.
  const { empty } = FIELDS.use()
  const said = empty === 'off' ? [] : [...detailsOf(c, m, { page: true, remarks: m.remarks === 'in' }), ...(m.contact === 'basic' ? contactOf(c).all : []), ...(m.payment === 'basic' ? paymentOf(c).all : [])].map(([l]) => l)
  const gaps = m.gaps === 'show' ? emptyOf(c).filter((l) => !said.includes(l)) : []
  const auditNode = (look: string) => (
    <>
      {m.record === 'basic' ? <AsBasic fields={FIELDS} fit={look === 'four' ? 'three' : 'columns'} items={audit(c).map((a) => [a.label, a.note ? <>{a.value}<small>{a.note}</small></> : a.value])} /> : recordSec({ events: recEvents(c), fields: <dl className={`dm-grid ${look}`}>{audit(c).map((a) => <div key={a.label}><dt>{a.label}</dt><dd>{a.value}{a.note && <small>{a.note}</small>}</dd></div>)}</dl> }).node}
      {gaps.length > 0 && <p className="dm-sub dm-none">{nothing(gaps.filter((l) => LISTS.includes(l)), gaps.filter((l) => !LISTS.includes(l)))}</p>}
    </>
  )

  const adjustNode = (wide: boolean) => <AdjustLook c={c} look={m.adjust} sum={m.adjustSum === 'show'} wide={wide} fields={FIELDS} />
  const tabled = m.trips === 'table' || m.trips in TABLES
  const s: Record<string, SecDef> = {
    price: {
      key: 'price', title: 'Price Summary', icon: <TagOutlined />, side: true, size: sumSize(c, m.priceSum, price.lines),
      node: !inHead && summary,
    },
    adjust: { key: 'adjust', title: 'Discount and Surcharge', icon: <PercentageOutlined />, side: true, size: adjustSize(c, m.adjust), node: adjustShown(c, m.adjustSum === 'show') && adjustNode(fields === 'three') },
    trips: { key: 'trips', title: 'Trips', icon: <CarOutlined />, extra: tripsExtra(c, m.trips, m.tripsNote), size: h(n.t, tabled ? 38 : 56) + 24, node: n.t > 0 && <Trips c={c} look={m.trips} days={m.daysAs} same={m.sameAs} page /> },
    charges: { key: 'charges', title: 'Other Charges', icon: <WalletOutlined />, extra: chargesExtra(c, m.chargesNote), size: h(n.o, isChargeTable(m.charges) || infoCol ? 37 : 56), node: n.o > 0 && <Charges c={c} look={m.charges} page /> },
    contact: { key: 'contact', title: 'Customer Details', icon: <TeamOutlined />, side: true, size: h(contact.length / two, line) + 16, node: contact.length > 0 && <PerRow n={m.contactPer}><Contact fields={FIELDS} c={c} look={m.contact} fit={fields} /></PerRow> },
    payment: { key: 'payment', title: 'Payment Details', icon: <BankOutlined />, side: true, size: h(pay.length / two, line) + 16, node: pay.length > 0 && <PerRow n={m.paymentPer}><Payment fields={FIELDS} c={c} look={m.payment} fit={fields} /></PerRow> },
    // The remarks when they stand apart from the details section.
    basic: { key: 'basic', title: 'Contract Remarks', icon: <FileTextOutlined />, side: true, size: 130, node: c.contractRemark && (!details || m.remarks === 'section' || m.remarks === 'top') && <p className="dm-text"><Long>{c.contractRemark}</Long></p> },
    history: {
      key: 'history', title: 'Price Change History', icon: <HistoryOutlined />, size: logOf(c).length ? 380 : 100, extra: logCount(c),
      node: <div id="price-history" className="cmx-history">{m.priceLog === 'rows' && logOf(c).length ? <HistoryRows c={c} /> : <PriceLog c={c} look={m.priceLog} />}</div>,
    },
    audit: {
      key: 'audit', title: 'Additional Information', icon: <AuditOutlined />, side: true, size: 250,
      node: auditNode(fields === 'three' ? 'four' : fields),
    },
  }
  const switched = SECTIONS.use('page')
  const noSub = useNoSub()
  for (const k of Object.keys(s)) if (!SECTIONS.shown(switched, k)) s[k] = { ...s[k], node: false }
  const tabs = !grid && switches(m)
  // Edit per section: left out where the header's Edit is off too (Ended, Voided).
  const edit = (title: string, key: string) => {
    const item = editItems.items?.find((x) => x?.key === key) as { disabled?: boolean } | undefined
    if (!item || item.disabled) return undefined
    const go = () => editItems.onClick?.({ key } as Parameters<NonNullable<MenuProps['onClick']>>[0])
    return <SecAct label="Edit" name={`Edit ${title}`} icon={<EditOutlined />} onClick={go} now={<Button size="small" icon={<EditOutlined />} aria-label={`Edit ${title}`} onClick={go}>Edit</Button>} />
  }
  const hasAbout = details && SECTIONS.shown(switched, 'basic')
  // The subtitle is hidden and there is no details section: the title of the contract still stands in one.
  const lone = noSub && !details && m.headline !== 'title' && SECTIONS.shown(switched, 'basic')
  // One button per edit page stands in the first of its sections that is on screen.
  const money = (['price', 'trips', 'charges', 'adjust'] as const).filter((k) => s[k].node)
  const editable: Record<string, string> = m.edits === 'none' ? {} : {
    ...Object.fromEntries((m.edits === 'all' ? money : money.slice(0, 1)).map((k) => [k, 'edit-price'])),
    ...((m.edits === 'all' || !hasAbout) && { basic: 'edit-basic' }), payment: 'payment',
  }
  for (const [k, to] of Object.entries(editable)) s[k] = { ...s[k], actions: edit(s[k].title, to) }
  // The user's own bento: each box is drawn for the width it got.
  const byHand = !!boxes?.on && !tabs && m.layout === 'bento'
  // Read before anything else: above every arrangement, but not in a bento the user set out.
  const first = m.remarks === 'top' && !byHand && !tabs && s.basic.node ? s.basic : null
  if (first) s.basic = { ...first, node: false }
  const on = (l: SecDef[]) => l.filter((x) => x.node)
  const sum = (l: SecDef[]) => on(l).reduce((a, x) => a + x.size!, 0)
  // The build-up in columns runs across the page above everything else.
  // So does a trips table with many columns, unless it has the width already.
  const wide = !!s.trips.node && tabled && n.t > 1 && c.trips.some((t) => t.startDate)
  const top = [...(asColumns && s.price.node ? [s.price, ...(s.adjust.node ? [s.adjust] : [])] : []), ...(infoCol && wide ? [s.trips] : [])]
  const rest = (l: SecDef[]) => l.filter((x) => !top.includes(x))

  const basicNode = (wide: boolean) => <PerRow n={m.aboutPer}><Basic c={c} look={m.about} fields={FIELDS} wide={wide} items={detailsOf(c, m, { page: true, remarks: m.remarks === 'in' }).filter(([l]) => hasAbout || l === 'Contract Title')} /></PerRow>
  const about: SecDef = { key: 'about', title: 'Basic Information', icon: <FileTextOutlined />, span: 12, actions: m.edits !== 'none' && edit('Basic Information', 'edit-basic'), node: (hasAbout || lone) && basicNode(!grid) }
  const fitted = (w: number): Fit => (w >= 8 ? 'three' : w >= 6 ? 'columns' : 'left')
  // A table stays a table in a narrow box (user, 28 Dec 2026: "table sudah di set tapi kok tidak berubah").
  const narrowTrips = (x: SecDef): SecDef => (x.node && tabled ? { ...x, node: <Trips c={c} look={m.trips} days={m.daysAs} same={m.sameAs} page tight /> } : x)
  const adapt = (x: SecDef, w: number): SecDef => {
    if (!x.node) return x
    switch (x.key) {
      case 'price': return m.priceSum === 'list' || m.priceSum === 'columns' ? { ...x, node: w >= 8 ? <BuildUp {...price} /> : <PriceTall {...price} /> } : x
      case 'adjust': return { ...x, node: adjustNode(w >= 8) }
      case 'trips': return tabled && w < (wide ? 12 : 7) ? narrowTrips(x) : x
      case 'charges': return w < 7 && x.node ? { ...x, node: <Charges c={c} look={m.charges} page tight /> } : x
      case 'contact': return { ...x, node: <PerRow n={m.contactPer}><Contact fields={FIELDS} c={c} look={m.contact} fit={fitted(w)} /></PerRow> }
      case 'payment': return { ...x, node: <PerRow n={m.paymentPer}><Payment fields={FIELDS} c={c} look={m.payment} fit={fitted(w)} /></PerRow> }
      case 'audit': return { ...x, node: auditNode(w >= 10 ? 'four' : w >= 6 ? 'columns' : 'left') }
      case 'about': return { ...x, node: basicNode(w >= 8 || m.about === 'fields') }
      default: return x
    }
  }
  const own = { list: [s.price, s.adjust, s.trips, s.charges, about, s.basic, s.contact, s.payment, s.history, s.audit], adapt, first: grid ? [] : ['about', ...top.map((x) => x.key)] }

  const full = (x: SecDef): SecDef => ({ ...x, side: false, span: 12 })
  const groups = [
    { key: 'basic', label: 'Basic Information', list: [...(m.remarks === 'top' ? [{ ...s.basic, side: false, span: 12 }, about] : [about, { ...s.basic, side: false, span: 6 }]), { ...s.price, span: asColumns ? 12 : 6 }, { ...s.adjust, side: false, span: 6 }] },
    { key: 'trips', label: 'Trips', count: c.trips.length, list: [full(s.trips)] },
    { key: 'charges', label: 'Other Charges', count: c.otherCharges.length, list: [full(s.charges)] },
    { key: 'customer', label: 'Customer Details', list: [{ ...s.contact, side: false, span: 6 }, { ...s.payment, span: 6 }] },
    { key: 'history', label: 'Price Change History', count: logOf(c).length, list: [full(s.history)] },
    { key: 'info', label: 'Additional Information', list: [{ ...s.audit, side: false, span: 12, node: auditNode('four') }] },
  ]

  let body
  if (grid) {
    body = <PageBento own={own} acts={s.price.actions} look={m.grid} tall={m.priceSum === 'list' || m.priceSum === 'columns' ? undefined : summary} s={{ ...s, ...(['b1', 'b3', 'b5'].includes(m.grid) && s.charges.node && { charges: { ...s.charges, node: <Charges c={c} look={m.charges} page tight /> } }), about } as Parameters<typeof PageBento>[0]['s']} price={price} build={m.priceSum === 'list' ? <BuildUp {...price} /> : summary} showPrice={!inHead && SECTIONS.shown(switched, 'price')} wideTrips={wide} manyTrips={n.t > 7} auditWide={auditNode('four')}
      amount={(k) => price.lines.find((l) => l.label === (k === 'trips' ? 'Trips' : 'Other Charges'))?.value} />
  } else if (tabs) {
    body = <Tabbed look={m.tabs} layout={m.layout} groups={groups} />
  } else if (infoCol) {
    // Short and long contracts differ a lot, so what is not work or price moves to wherever the columns end level:
    // the price history and the audit fields beside or below, billing and remarks in either column.
    const pay3: SecDef = { ...s.payment, side: false, size: h(pay.length / (m.payment === 'rows' ? 1 : 3), 46), node: s.payment.node && <PerRow n={m.paymentPer}><Payment fields={FIELDS} c={c} look={m.payment} fit="three" /></PerRow> }
    const basic1: SecDef = { ...s.basic, side: false }
    const across = { ...s.audit, node: auditNode('four') }
    const plans = [0, 1].flatMap((hist) => [0, 1].flatMap((aud) => [0, 1].flatMap((bas) => [0, 1].map((py) => {
      const main = [...rest([s.trips]), s.charges, ...(py ? [pay3] : []), ...(bas ? [basic1] : []), ...(hist ? [] : [s.history])]
      const info = rest([s.price, s.adjust, s.contact, ...(py ? [] : [s.payment]), ...(bas ? [] : [s.basic]), ...(aud ? [] : [s.audit])])
      const height = (l: SecDef[]) => sum(l) + 12 * on(l).length
      return { main, info, below: [...(hist ? [s.history] : []), ...(aud ? [across] : [])], cost: Math.abs(height(main) - height(info)) + 24 * (aud + bas + py) + (on(info).length && on(main).length ? 0 : 9999) }
    }))))
    const best = plans.reduce((a, b) => (b.cost < a.cost ? b : a))
    body = <><Arrange layout={m.layout} list={[...best.main, ...best.info]} />{on(best.below).map((x) => <Sec key={x.key} s={x} />)}</>
  } else if (m.layout === 'halves') {
    body = <Arrange layout="halves" list={rest([narrowTrips(s.trips), s.price, s.adjust, s.charges, s.contact, s.payment, s.history, s.basic, s.audit])} />
  } else if (m.layout === 'bento') {
    const few = !s.contact.node && !s.payment.node
    const rows = !wideLog(m.priceLog)
    const receipt = !top.length && !!s.price.node
    // A few charges leave room beside the price history.
    const fill = wide && rows && receipt && n.o < 5
    const across = { ...s.audit, node: auditNode('four') }
    body = (
      <Bento own={own} rows={few
        ? [
          // Price as columns already has its own row on top.
          !receipt ? [[6, [s.trips]], [6, [s.charges]]] : n.t > 3 || n.o > 4 ? [[4, [s.price, s.adjust, s.basic]], [8, [s.trips, s.charges]]] : [[4, [s.price, s.adjust, s.basic]], [4, [s.trips]], [4, [s.charges]]],
          ...(rows ? [[[7, [s.history]], [5, [s.audit]]]] as Cell[][] : [[[12, [s.history]]], [[12, [across]]]] as Cell[][]),
          ...(!receipt ? [[[12, [s.basic]]]] as Cell[][] : []),
        ]
        : [
          receipt ? [[4, [s.price, s.adjust]], [4, [s.contact, s.basic]], [4, [s.payment]]] : [[4, [s.contact]], [4, [s.payment]], [4, [s.audit]]],
          ...(wide
            ? [[[12, [s.trips]]], [[7, [s.charges, ...(fill ? [{ ...s.audit, node: auditNode('columns') }] : [])]], [5, [rows ? s.history : receipt ? s.audit : s.basic]]], ...(rows ? [] : [[[12, [s.history]]]])] as Cell[][]
            : [isChargeTable(m.charges) ? [[6, [s.trips]], [6, [s.charges]]] : [[7, [s.trips]], [5, [s.charges]]], rows && receipt ? [[7, [s.history]], [5, [s.audit]]] : [[12, [s.history]]]] as Cell[][]),
          ...(receipt && !fill && ((wide && rows) || (!wide && !rows)) ? [[[12, [across]]]] as Cell[][] : []),
          ...(!receipt && !(wide && !rows) ? [[[12, [s.basic]]]] as Cell[][] : []),
        ]}
      />
    )
  } else {
    body = <Arrange layout="sheet" list={[s.price, s.adjust, s.trips, s.charges, s.contact, s.payment, s.history, s.basic, s.audit]} />
  }

  const sections = (
    <>
      {first && <Sec s={first} />}
      {about.node && !tabs && !grid && !byHand && <Sec s={about} />}
      {m.layout !== 'sheet' && !tabs && !grid && !byHand && top.map((x) => <Sec key={x.key} s={x} />)}
      {tabs || grid || byHand || on(rest(Object.values(s))).length > 0 ? body : !about.node && !top.length && <Nothing />}
    </>
  )
  return (
    <Subtotals c={c} show={m.subRow}><Shell heads={SECTIONS.heads.page} page mix={m} className="conmix" under={under} pin={underOf(c, m, true).top} row={rowOf(c, m, true)} head={<ContractHead page c={c} mix={m} remarks={m.remarks === 'header'} actions={<Actions actions={actions} editItems={editItems} />} />}>
      <OnTop c={c} look={m.problems} />
      {sections}
    </Shell></Subtotals>
  )
}
