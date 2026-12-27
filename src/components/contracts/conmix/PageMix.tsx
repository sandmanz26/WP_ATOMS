// The contract details page when a mix is on: the full story, set out over the width of the page.
import { useEffect } from 'react'
import type { MenuProps } from 'antd'
import { AuditOutlined, BankOutlined, CarOutlined, FileTextOutlined, HistoryOutlined, TagOutlined, TeamOutlined, WalletOutlined } from '@ant-design/icons'
import { isModel, Arrange, DetailGrid, Fields, Nothing, Sec, Shell, Tabbed, topFor, type SecDef } from '../../detailmix/blocks'
import { PriceHistoryTable } from '../ContractParts'
import type { ContractRecord } from '../contractStore'
import { PAGE_MAX, Actions, BuildUp, Charges, ContractHead, HistoryRows, OnTop, Receipt, Trips, chargesExtra, detailsOf, inModel, rowOf, tripsExtra, underOf } from './parts'
import { BOXES, Bento, PageBento, PriceTall, type Cell } from './bento'
import { TABLES } from './tripviews'
import { isPrice } from './pricehead'
import { FIELDS, SECTIONS, type PageMix as PageMixParts } from './mix'
import { audit, contactOf, emptyOf, filledOf, paymentOf, periodRun, priceEdits, priceLines } from './view'

export default function PageMix({ c, mix: chosen, actions, editItems }: { c: ContractRecord; mix: PageMixParts; actions: MenuProps; editItems: MenuProps }) {
  const grid = chosen.grid !== 'same'
  const boxes = BOXES.use()
  const mix = grid ? { ...chosen, layout: 'bento' as const } : chosen
  // Long names need the full width; a headline that tells everything leaves nothing to hang on the edge.
  const extra = +!!c.contractGroup + +!!c.priceType
  const details = mix.facts === 'details'
  const { under, rest: others } = underOf(c, mix, true)
  const facts = under.length ? others.length : details || mix.headline === 'slim' ? 0 : mix.headline === 'sentence' ? +!!c.contractGroup + +(mix.period === 'progress' && !!periodRun(c)) : mix.headline === 'duo' ? extra : isModel(mix.headline) ? ['code', 'type', c.priceType && 'ptype', c.contractGroup && 'group'].filter((k) => k && !inModel(mix.headline, k)).length : 1 + extra
  const longest = Math.max(mix.headline === 'title' ? c.contractTitle.length : 0, c.customerCode.length)
  const m = { ...mix, top: topFor(mix.top, { under: under.length || +(mix.below !== 'none'), facts, longest }) as typeof mix.top }
  useEffect(() => { window.scrollTo(0, 0) }, [])
  const price = priceLines(c)
  const n = { t: Math.min(c.trips.length, PAGE_MAX + 1), o: Math.min(c.otherCharges.length, PAGE_MAX + 1) }
  const infoCol = m.layout === 'side' || m.layout === 'left'
  // Label on the left where a section is narrow, side by side where it is wide.
  const fields = infoCol || m.layout === 'bento' ? 'left' : m.layout === 'sheet' ? 'three' : 'columns'
  const inHead = isPrice(m.headline) || m.below !== 'none'
  const asColumns = m.price === 'columns'
  // Rough heights, to keep columns even.
  const h = (rows: number, row: number) => 72 + Math.ceil(rows) * row
  const line = infoCol ? 34 : 46
  const [contact, pay] = [filledOf(contactOf(c)), filledOf(paymentOf(c))]
  const two = fields === 'columns' ? 2 : 1

  const auditNode = (look: string) => (
    <>
      <dl className={`dm-grid ${look}`}>{audit(c).map((a) => <div key={a.label}><dt>{a.label}</dt><dd>{a.value}{a.note && <small>{a.note}</small>}</dd></div>)}</dl>
      <p className="dm-sub dm-none">Not filled in: {emptyOf(c).join(', ')}</p>
    </>
  )

  const tabled = m.trips === 'table' || m.trips in TABLES
  const s: Record<string, SecDef> = {
    price: {
      key: 'price', title: 'Price Summary', icon: <TagOutlined />, side: true, size: h(price.lines.length + 1, 40) + 20 * price.lines.filter((l) => l.note).length,
      node: !inHead && (m.price === 'columns' ? <BuildUp {...price} /> : <Receipt {...price} />),
    },
    trips: { key: 'trips', title: 'Trips', icon: <CarOutlined />, extra: tripsExtra(c, m.trips, m.tripsNote), size: h(n.t, tabled ? 38 : 56) + 24, node: n.t > 0 && <Trips c={c} look={m.trips} page /> },
    charges: { key: 'charges', title: 'Other Charges', icon: <WalletOutlined />, extra: chargesExtra(c, m.chargesNote), size: h(n.o, m.charges === 'table' || infoCol ? 37 : 56), node: n.o > 0 && <Charges c={c} look={m.charges} page /> },
    contact: { key: 'contact', title: 'Customer Details', icon: <TeamOutlined />, side: true, size: h(contact.length / two, line) + 16, node: contact.length > 0 && <Fields look={fields} items={contact} /> },
    payment: { key: 'payment', title: 'Payment Details', icon: <BankOutlined />, side: true, size: h(pay.length / two, line) + 16, node: pay.length > 0 && <Fields look={fields} items={pay} /> },
    // Title, period, types and group are in the header, so only the remarks are left.
    basic: { key: 'basic', title: 'Basic Information', icon: <FileTextOutlined />, side: true, size: 130, node: !details && c.contractRemark && <Fields look="stack" items={[['Contract Remarks', c.contractRemark]]} /> },
    history: {
      key: 'history', title: 'Price Change History', icon: <HistoryOutlined />, size: 380, extra: <span className="dm-sub">{priceEdits(c).length} changes</span>,
      node: <div id="price-history" className="cmx-history">{m.history === 'table' ? <PriceHistoryTable contract={c} newest /> : <HistoryRows c={c} />}</div>,
    },
    audit: {
      key: 'audit', title: 'Additional Information', icon: <AuditOutlined />, side: true, size: 250,
      node: auditNode(fields === 'three' ? 'four' : fields),
    },
  }
  const switched = SECTIONS.use('page')
  for (const k of Object.keys(s)) if (!SECTIONS.shown(switched, k)) s[k] = { ...s[k], node: false }
  const on = (l: SecDef[]) => l.filter((x) => x.node)
  const sum = (l: SecDef[]) => on(l).reduce((a, x) => a + x.size!, 0)
  // The build-up in columns runs across the page above everything else.
  // So does a trips table with many columns, unless it has the width already.
  const wide = !!s.trips.node && tabled && n.t > 1 && c.trips.some((t) => t.startDate)
  const top = [...(asColumns && s.price.node ? [s.price] : []), ...(infoCol && wide ? [s.trips] : [])]
  const rest = (l: SecDef[]) => l.filter((x) => !top.includes(x))

  const about: SecDef = { key: 'about', title: 'Basic Information', icon: <FileTextOutlined />, span: 12, node: details && SECTIONS.shown(switched, 'basic') && <DetailGrid fields={FIELDS} wide={!grid} items={detailsOf(c, m, { page: true })} /> }
  const tabs = !grid && m.tabs !== 'none'

  // The user's own bento: each box is drawn for the width it got.
  const byHand = !!boxes?.on && !tabs && m.layout === 'bento'
  const fitted = (w: number) => (w >= 8 ? 'three' : w >= 6 ? 'columns' : 'left')
  const adapt = (x: SecDef, w: number): SecDef => {
    if (!x.node) return x
    switch (x.key) {
      case 'price': return { ...x, node: w >= 8 ? <BuildUp {...price} /> : <PriceTall {...price} /> }
      case 'trips': return tabled && w < (wide ? 12 : 7) ? { ...x, extra: tripsExtra(c, 'rows', m.tripsNote), node: <Trips c={c} look="rows" page /> } : x
      case 'charges': return m.charges === 'table' && w < 5 ? { ...x, node: <Charges c={c} look="rows" page /> } : x
      case 'contact': return { ...x, node: <Fields look={fitted(w)} items={contact} /> }
      case 'payment': return { ...x, node: <Fields look={fitted(w)} items={pay} /> }
      case 'history': return m.history === 'table' && w < 8 ? { ...x, node: <div id="price-history" className="cmx-history"><HistoryRows c={c} /></div> } : x
      case 'audit': return { ...x, node: auditNode(w >= 10 ? 'four' : w >= 6 ? 'columns' : 'left') }
      case 'about': return { ...x, node: <DetailGrid fields={FIELDS} wide items={detailsOf(c, m, { page: true })} /> }
      default: return x
    }
  }
  const own = { list: [s.price, s.trips, s.charges, about, s.basic, s.contact, s.payment, s.history, s.audit], adapt, first: grid ? [] : ['about', ...top.map((x) => x.key)] }

  let body
  if (grid) {
    body = <PageBento own={own} look={m.grid} s={{ ...s, about } as Parameters<typeof PageBento>[0]['s']} price={price} build={<BuildUp {...price} />} showPrice={!inHead && SECTIONS.shown(switched, 'price')} wideTrips={wide} manyTrips={n.t > 7} auditWide={auditNode('four')}
      amount={(k) => price.lines.find((l) => l.label === (k === 'trips' ? 'Trips' : 'Other Charges'))?.value} />
  } else if (tabs) {
    const full = (x: SecDef): SecDef => ({ ...x, side: false, span: 12 })
    body = <Tabbed look={m.tabs} layout={m.layout} groups={[
      { key: 'basic', label: 'Basic Information', list: [about, { ...s.basic, side: false, span: 6 }, { ...s.price, span: asColumns ? 12 : 6 }] },
      { key: 'trips', label: 'Trips', count: c.trips.length, list: [full(s.trips)] },
      { key: 'charges', label: 'Other Charges', count: c.otherCharges.length, list: [full(s.charges)] },
      { key: 'customer', label: 'Customer Details', list: [{ ...s.contact, side: false, span: 6 }, { ...s.payment, span: 6 }] },
      { key: 'history', label: 'Price Change History', count: priceEdits(c).length, list: [full(s.history)] },
      { key: 'info', label: 'Additional Information', list: [{ ...s.audit, side: false, span: 12, node: auditNode('four') }] },
    ]} />
  } else if (infoCol) {
    // Short and long contracts differ a lot, so what is not work or price moves to wherever the columns end level:
    // the price history and the audit fields beside or below, billing and remarks in either column.
    const wideFields = (x: SecDef, look: string, items: [string, string][]): SecDef => ({ ...x, side: false, size: h(items.length / (look === 'three' ? 3 : 1), 46), node: x.node && <Fields look={look} items={items} /> })
    const pay3 = wideFields(s.payment, 'three', pay)
    const basic1 = wideFields(s.basic, 'stack', c.contractRemark && !details ? [['Contract Remarks', c.contractRemark]] : [])
    const across = { ...s.audit, node: auditNode('four') }
    const plans = (m.history === 'table' ? [1] : [0, 1]).flatMap((hist) => [0, 1].flatMap((aud) => [0, 1].flatMap((bas) => [0, 1].map((py) => {
      const main = [...rest([s.trips]), s.charges, ...(py ? [pay3] : []), ...(bas ? [basic1] : []), ...(hist ? [] : [s.history])]
      const info = rest([s.price, s.contact, ...(py ? [] : [s.payment]), ...(bas ? [] : [s.basic]), ...(aud ? [] : [s.audit])])
      const height = (l: SecDef[]) => sum(l) + 12 * on(l).length
      return { main, info, below: [...(hist ? [s.history] : []), ...(aud ? [across] : [])], cost: Math.abs(height(main) - height(info)) + 24 * (aud + bas + py) + (on(info).length && on(main).length ? 0 : 9999) }
    }))))
    const best = plans.reduce((a, b) => (b.cost < a.cost ? b : a))
    body = <><Arrange layout={m.layout} list={[...best.main, ...best.info]} />{on(best.below).map((x) => <Sec key={x.key} s={x} />)}</>
  } else if (m.layout === 'halves') {
    body = <Arrange layout="halves" list={rest([s.trips, s.price, s.charges, s.contact, s.payment, s.history, s.basic, s.audit])} />
  } else if (m.layout === 'bento') {
    const few = !s.contact.node && !s.payment.node
    const rows = m.history === 'rows'
    const receipt = !top.length && !!s.price.node
    // A few charges leave room beside the price history.
    const fill = wide && rows && receipt && n.o < 5
    const across = { ...s.audit, node: auditNode('four') }
    body = (
      <Bento own={own} rows={few
        ? [
          // Price as columns already has its own row on top.
          !receipt ? [[6, [s.trips]], [6, [s.charges]]] : n.t > 3 || n.o > 4 ? [[4, [s.price, s.basic]], [8, [s.trips, s.charges]]] : [[4, [s.price, s.basic]], [4, [s.trips]], [4, [s.charges]]],
          ...(rows ? [[[7, [s.history]], [5, [s.audit]]]] as Cell[][] : [[[12, [s.history]]], [[12, [across]]]] as Cell[][]),
          ...(!receipt ? [[[12, [s.basic]]]] as Cell[][] : []),
        ]
        : [
          receipt ? [[4, [s.price]], [4, [s.contact, s.basic]], [4, [s.payment]]] : [[4, [s.contact]], [4, [s.payment]], [4, [s.audit]]],
          ...(wide
            ? [[[12, [s.trips]]], [[7, [s.charges, ...(fill ? [{ ...s.audit, node: auditNode('columns') }] : [])]], [5, [rows ? s.history : receipt ? s.audit : s.basic]]], ...(rows ? [] : [[[12, [s.history]]]])] as Cell[][]
            : [m.charges === 'table' ? [[6, [s.trips]], [6, [s.charges]]] : [[7, [s.trips]], [5, [s.charges]]], rows && receipt ? [[7, [s.history]], [5, [s.audit]]] : [[12, [s.history]]]] as Cell[][]),
          ...(receipt && !fill && ((wide && rows) || (!wide && !rows)) ? [[[12, [across]]]] as Cell[][] : []),
          ...(!receipt && !(wide && !rows) ? [[[12, [s.basic]]]] as Cell[][] : []),
        ]}
      />
    )
  } else {
    body = <Arrange layout="sheet" list={[s.price, s.trips, s.charges, s.contact, s.payment, s.history, s.basic, s.audit]} />
  }

  return (
    <Shell page mix={m} className="conmix" under={under} pin={underOf(c, m, true).top} row={rowOf(c, m, true)} head={<ContractHead page c={c} mix={m} actions={<Actions actions={actions} editItems={editItems} />} />}>
      <OnTop c={c} look={m.problems} />
      {about.node && !tabs && !grid && !byHand && <Sec s={about} />}
      {m.layout !== 'sheet' && !tabs && !grid && !byHand && top.map((x) => <Sec key={x.key} s={x} />)}
      {tabs || grid || byHand || on(rest(Object.values(s))).length > 0 ? body : !about.node && !top.length && <Nothing />}
    </Shell>
  )
}
