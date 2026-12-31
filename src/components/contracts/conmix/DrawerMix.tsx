// Inside of the contract drawer when a mix is on: the quick check.
import { nothing } from '../../detailmix/wording'
import { PerRow } from '../../detailmix/PerRow'
import type { ReactNode } from 'react'
import { Typography, type MenuProps } from 'antd'
import { CarOutlined, FileTextOutlined, TeamOutlined, WalletOutlined } from '@ant-design/icons'
import { AlsoOnPage, DetailGrid, Fields, More, Shell, Stack, type SecDef } from '../../detailmix/blocks'
import type { ContractRecord } from '../contractStore'
import { Actions, Charges, ContractHead, OnTop, Trips, chargesExtra, detailsOf, rowOf, tripsExtra, underOf } from './parts'
import { TABLES, VIEWS } from './tripviews'
import { isChargeTable } from './chargelooks'
import { FIELDS, SECTIONS, type DrawerMix as DrawerMixParts } from './mix'
import { recordSec } from '../../detailmix/Record'
import { useNoSub } from '../../detailmix/theme'
import { audit, contactOf, filledOf, onPage, recEvents } from './view'

export default function DrawerMix({ c, mix: m, bar, actions, editItems }: { c: ContractRecord; mix: DrawerMixParts; bar: ReactNode; actions: MenuProps; editItems: MenuProps }) {
  const switched = SECTIONS.use('drawer')
  const noSub = useNoSub()
  const on = (k: string) => SECTIONS.shown(switched, k)
  // Customer first brings who to call; otherwise the contacts stay on the page unless the section is turned on.
  const contact = m.order === 'customer' || on('who') ? filledOf(contactOf(c)).filter(([l]) => l !== 'Address') : []
  const trips: SecDef = { key: 'trips', title: 'Trips', icon: <CarOutlined />, half: m.layout === 'bento' && m.trips !== 'table' && !(m.trips in VIEWS) && !(m.trips in TABLES), extra: tripsExtra(c, m.trips, m.tripsNote), node: on('trips') && c.trips.length > 0 && <Trips c={c} look={m.trips} days={m.daysAs} same={m.sameAs} max={3} /> }
  const charges: SecDef = {
    key: 'charges', title: 'Other Charges', icon: <WalletOutlined />, half: m.charges === 'line' || (m.layout === 'bento' && !isChargeTable(m.charges)), bottom: true, full: isChargeTable(m.charges),
    extra: chargesExtra(c, m.chargesNote), node: on('charges') && c.otherCharges.length > 0 && <Charges c={c} look={m.charges} max={3} />,
  }
  // "Details section": the remarks belong to it, as in UAT.
  const details = m.facts === 'details'
  // Named once: without this line a contract that is still being filled in looks finished.
  const empty = nothing([on('trips') && !c.trips.length && 'Trips', on('charges') && !c.otherCharges.length && 'Other Charges'].filter(Boolean) as string[], c.price == null && !details ? ['Price'] : [])
  const who: SecDef = { key: 'contact', title: 'Customer Details', icon: <TeamOutlined />, bottom: true, node: contact.length > 0 && <PerRow n={m.contactPer}><Fields items={contact} /></PerRow> }
  const record = recordSec({ events: recEvents(c), fields: <dl className="dm-grid columns">{audit(c).map((a) => <div key={a.label}><dt>{a.label}</dt><dd>{a.value}{a.note && <small>{a.note}</small>}</dd></div>)}</dl> }).node
  // Hidden below the number, the title of the contract keeps a place, also without the details section.
  const lone = noSub && m.headline !== 'title'
  const list: SecDef[] = [
    { key: 'about', title: 'Basic Information', icon: <FileTextOutlined />, node: (details || lone) && on('basic') && <PerRow n={m.aboutPer}><DetailGrid fields={FIELDS} items={detailsOf(c, m, { remarks: m.notes === 'section' }).filter(([l]) => details || l === 'Contract Title')} /></PerRow> },
    ...(m.order === 'customer' ? [who] : []),
    ...(m.order === 'price' ? [charges, trips] : [trips, charges]), ...(m.order === 'customer' ? [] : [who]),
    {
      key: 'notes', title: 'Contract Remarks', icon: <FileTextOutlined />, half: true, bottom: true,
      // A long remark opens on click.
      node: !details && on('basic') && m.notes === 'section' && c.contractRemark && <Typography.Paragraph className="cmx-remark" ellipsis={{ rows: 3, expandable: true, symbol: 'Show more' }}>{c.contractRemark}</Typography.Paragraph>,
    },
    { key: 'record', title: 'Additional Information', icon: <FileTextOutlined />, bottom: true, node: on('record') && record },
  ]
  return (
    <Shell heads={SECTIONS.heads.drawer} mix={m} className="conmix" under={underOf(c, m).under} pin={underOf(c, m).top} row={rowOf(c, m)} head={<ContractHead c={c} mix={m} bar={bar} remarks={m.notes === 'header'} actions={<Actions actions={actions} editItems={editItems} />} />}>
      <OnTop c={c} look={m.problems} />
      <Stack list={list} layout={m.layout} two order={SECTIONS.order} />
      <div className="dm-foot cmx-foot">
        {empty && <p className="dm-sub">{empty}</p>}
        {m.extras === 'expand' && !on('record')
          ? <More label="Show more">{record}</More>
          : <AlsoOnPage what={onPage(c, contact.length > 0, on('record'), on)} />}
      </div>
    </Shell>
  )
}
