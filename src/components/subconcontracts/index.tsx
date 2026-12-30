// Sub-contractor Contracts (Operations). Columns, filters and sizes follow UAT (UAT_SPEC.md):
// Pending Price / Ending cards, toolbar, 11-column table, 600px drawer, Merge Contract.
// See knowledge/modules/SUBCON_CONTRACTS_CODE.md.

import { useMemo, useState } from 'react'
import { useUrlFlag, useUrlParam } from '@/url'
import { Button, DatePicker, Dropdown, Tag, message, type MenuProps } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { DownOutlined } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import { DetailBody, FormHead, useLast, type Facts } from '../fleet/formPage'
import { FilterTitle, ReturnButton, inRange } from '../subcontractors/ui'
import { ago, fmtDate } from '../subconpayments/paymentsData'
import { SelectFilter, TripLines, uniq } from '../subconpayments/ui'
import { useHeadRow } from '../detailmix/Quick'
import { THEME } from '../detailmix/theme'
import { DetailDrawer, DetailGrid, DetailSection, FilterButton, FilterField, ListPage, ListTable, ListToolbar, StatCards, TwoLine, type DateRange } from '../uat'
import {
  CONTRACT_STATUSES, HIGHLIGHTS, NOW, SEED_CONTRACTS, mergeOf, mergeProblem, priceText,
  type ContractStatus, type ContractType, type PriceStatus, type SubconContract,
} from './contractsData'
import PriceModal from './PriceModal'
import { PriceSwitch } from './PriceStyled'
import { PRICE } from './priceMix'
import type { Price, PriceDialog, PriceKind } from './usePrice'

interface Filters { subcon?: string; customer?: string; status?: ContractStatus; type?: ContractType; start?: Dayjs; end?: Dayjs }

const COLOR: Record<PriceStatus | ContractStatus, string | undefined> = {
  'Pending Price': 'error', Saved: 'processing', Confirmed: 'success',
  Upcoming: 'processing', Active: 'success', Ending: 'warning', Ended: undefined,
}
const Status = ({ s }: { s: PriceStatus | ContractStatus }) => <Tag color={COLOR[s]} style={{ marginInlineEnd: 0 }}>{s}</Tag>
const updated = (c: SubconContract) => <TwoLine main={fmtDate(c.updatedOn)} sub={ago(c.updatedOn, NOW)} />

const COLUMNS: ColumnsType<SubconContract> = [
  { title: 'Sub-contractor', width: 200, sorter: (a, b) => a.subcon.localeCompare(b.subcon), dataIndex: 'subcon' },
  { title: 'Contract ID', width: 200, sorter: (a, b) => a.contractId.localeCompare(b.contractId), dataIndex: 'contractId' },
  { title: 'Contract Type', width: 150, dataIndex: 'contractType' },
  { title: 'Start Date', width: 150, sorter: (a, b) => a.startDate.localeCompare(b.startDate), render: (_, c) => fmtDate(c.startDate) },
  { title: 'End Date', width: 150, sorter: (a, b) => a.endDate.localeCompare(b.endDate), render: (_, c) => fmtDate(c.endDate) },
  { title: 'Customer Code', width: 150, sorter: (a, b) => a.customerCode.localeCompare(b.customerCode), dataIndex: 'customerCode' },
  { title: 'Trip', width: 200, render: (_, c) => <TripLines trips={c.trips} /> },
  { title: 'Contract Price', width: 150, render: (_, c) => priceText(c) },
  { title: 'Price Status', width: 150, render: (_, c) => <Status s={c.priceStatus} /> },
  { title: 'Contract Status', width: 150, render: (_, c) => <Status s={c.status} /> },
  { title: 'Last Updated On', width: 160, sorter: (a, b) => a.updatedOn.localeCompare(b.updatedOn), render: (_, c) => updated(c) },
]

const facts = (c: SubconContract): (Facts & { items: NonNullable<Facts['items']> })[] => [
  { key: 'basic', title: 'Basic Information', items: [
    { label: 'Contract Status', value: <Status s={c.status} /> },
    { label: 'Contract Type', value: c.contractType },
    { label: 'Contract ID', value: c.contractId },
    { label: 'Customer Code', value: c.customerCode },
    { label: 'Start Date', value: fmtDate(c.startDate) },
    { label: 'End Date', value: fmtDate(c.endDate) },
  ] },
  { key: 'price', title: 'Price', items: [
    { label: 'Contract Price', value: priceText(c) },
    { label: 'Price Status', value: <Status s={c.priceStatus} /> },
  ] },
  { key: 'trips', title: 'Trip Details', items: [{ label: 'Trip', value: <TripLines trips={c.trips} />, span: 2 }] },
  { key: 'additional', title: 'Additional Information', items: [
    { label: 'Last Updated On', value: updated(c) },
    { label: 'Last Updated By', value: c.updatedBy },
  ] },
]

/** Kept across menu switches, like the other modules. */
let appContracts = SEED_CONTRACTS

export default function ModuleRoot({ module, onNavigate }: { module: ModuleKey; onNavigate: (page: AppPage) => void }) {
  const [msg, holder] = message.useMessage()
  const [contracts, setState] = useState(appContracts)
  const setContracts = (f: (l: SubconContract[]) => SubconContract[]) => setState((l) => (appContracts = f(l)))
  const [highlight, setHighlight] = useState<string | null>(null)
  const [range, setRange] = useState<DateRange>(null)
  const [search, setSearch] = useState('')
  const [filters, setFilters] = useState<Filters>({})
  const themed = THEME.use().on
  const row = useHeadRow()
  const [openId, setOpenId] = useUrlParam('open')
  const [details, setDetails] = useUrlFlag('details')
  /** The open dialog, part of the address: `price=add|edit` for the open contract, `price=merge` with `ids`. */
  const [pricing, setPricing] = useUrlParam<PriceKind>('price')
  const [ids, setIds] = useUrlParam('ids')
  /** Ticked contracts while merging; null outside merge mode. */
  const [picked, setPicked] = useState<string[] | null>(ids ? ids.split(',') : null)

  const patch = (p: Partial<Filters>) => setFilters((f) => ({ ...f, ...p }))
  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    const h = HIGHLIGHTS.find((x) => x.key === highlight)
    return contracts
      .filter((c) => !h || h.match(c))
      .filter((c) => !q || [c.customerCode, c.subcon, c.contractId].some((s) => s.toLowerCase().includes(q)))
      .filter((c) => inRange(c.updatedOn, range))
      .filter((c) => !filters.subcon || c.subcon === filters.subcon)
      .filter((c) => !filters.customer || c.customerCode === filters.customer)
      .filter((c) => !filters.status || c.status === filters.status)
      .filter((c) => !filters.type || c.contractType === filters.type)
      .filter((c) => !filters.start || dayjs(c.startDate).isSame(filters.start, 'day'))
      .filter((c) => !filters.end || dayjs(c.endDate).isSame(filters.end, 'day'))
      .sort((a, b) => b.updatedOn.localeCompare(a.updatedOn))
  }, [contracts, highlight, search, range, filters])

  const open = contracts.find((c) => c.id === openId)
  const shown = useLast(open)
  const stamp = { updatedOn: NOW, updatedBy: 'Daniel Roy' }
  const setPrice = (p: Price, confirm: boolean) => ({ ...p, priceStatus: confirm ? 'Confirmed' as const : 'Saved' as const, ...stamp })

  const mergeList = pricing === 'merge' ? contracts.filter((c) => ids?.split(',').includes(c.id)) : []
  const now: PriceDialog | null = pricing === 'merge'
    ? (mergeProblem(mergeList) ? null : { kind: 'merge', list: mergeList })
    : pricing && open ? { kind: open.price === undefined ? 'add' : 'edit', list: [open] } : null
  // Kept while the dialog closes, so its title does not change on the way out.
  const dialog = useLast(now)
  const openMerge = (list: string[]) => { setIds(list.join(',')); setPricing('merge') }
  const closePrice = () => { setPricing(null); setIds(null) }

  const startMerge = () => {
    const list = contracts.filter((c) => picked?.includes(c.id))
    const problem = mergeProblem(list)
    if (problem) msg.error(problem)
    else openMerge(list.map((c) => c.id))
  }

  const save = (p: Price, confirm: boolean) => {
    if (now?.kind === 'merge') {
      const merged = { ...mergeOf(now.list), ...setPrice(p, confirm) }
      const gone = now.list.map((c) => c.id)
      setContracts((l) => l.filter((c) => c.id === merged.id || !gone.includes(c.id)).map((c) => (c.id === merged.id ? merged : c)))
      setPicked(null)
      msg.success(`${gone.length} contracts merged into ${merged.contractId}`)
    } else if (open) {
      setContracts((l) => l.map((c) => (c.id === open.id ? { ...c, ...setPrice(p, confirm) } : c)))
      msg.success(confirm ? 'Contract price confirmed' : 'Contract price saved')
    }
    closePrice()
  }

  /* The design panel opens each dialog with a contract that fits; the open one when it does. */
  const fitting: Record<PriceKind, SubconContract[] | undefined> = useMemo(() => {
    const one = (priced: boolean) => { const c = [...(open ? [open] : []), ...contracts].find((x) => (x.price !== undefined) === priced); return c && [c] }
    const twins = (c: SubconContract) => contracts.filter((x) => !mergeProblem([c, x]))
    const first = contracts.find((c) => twins(c).length > 1)
    return { add: one(false), edit: one(true), merge: first && twins(first).slice(0, 3) }
  }, [contracts, open])
  const show = (kind: PriceKind) => {
    const list = fitting[kind]
    if (!list) return
    if (kind === 'merge') { setDetails(false); setOpenId(null); setPicked(list.map((c) => c.id)); openMerge(list.map((c) => c.id)) } else { setPicked(null); setIds(null); setOpenId(list[0].id); setPricing(kind) }
  }
  const panel = (at: 'page' | 'drawer' | 'dialog') => (
    <PriceSwitch at={at} kind={at === 'dialog' ? dialog?.kind : undefined} can={(k) => !!fitting[k]} onShow={show}
      // A pick opens a dialog to look at; the UAT button only goes back.
      onPick={at === 'dialog' ? undefined : () => { if (PRICE.get().on) show(open?.price === undefined ? 'add' : 'edit') }} />
  )

  const priceLabel = shown?.price === undefined ? 'Add Price' : 'Edit Price'
  const actions: MenuProps = {
    items: [{ key: 'price', label: priceLabel }, ...(shown?.priceStatus === 'Saved' ? [{ key: 'confirm', label: 'Confirm Price' }] : [])],
    onClick: ({ key }) => {
      if (key === 'price') { setPricing(shown?.price === undefined ? 'add' : 'edit'); return }
      setContracts((l) => l.map((c) => (c.id === openId ? { ...c, priceStatus: 'Confirmed', ...stamp } : c)))
      msg.success('Contract price confirmed')
    },
  }
  const priceModal = <PriceModal open={!!now} dialog={dialog} onCancel={closePrice} onSave={save} />
  const title = shown && `[${shown.contractId}] ${shown.subcon}`

  if (details && shown) {
    return (
      <AppLayout
        activeKey={module} breadcrumbItems={['Sub-contractor Contracts', 'Contract Details']} onNavigate={onNavigate}
        topBarRight={<ReturnButton onClick={() => { setDetails(false); setOpenId(null) }} />}
      >
        {holder}
        <div className="fp">
          <FormHead title={title} status={<Status s={shown.status} />} actions={<Dropdown trigger={['click']} menu={actions}><Button>Actions <DownOutlined /></Button></Dropdown>} />
          <DetailBody sections={facts(shown)} />
        </div>
        {priceModal}
        {panel(now ? 'dialog' : 'page')}
      </AppLayout>
    )
  }

  const date = (label: string, key: 'start' | 'end') => (
    <FilterField label={label}><DatePicker aria-label={label} format="DD MMM YYYY" value={filters[key] ?? null} onChange={(d) => patch({ [key]: d ?? undefined })} /></FilterField>
  )

  return (
    <AppLayout activeKey={module} breadcrumbLabel="Sub-contractor Contracts" pageTitle="Sub-contractor Contracts" onNavigate={onNavigate}>
      {holder}
      <ListPage top={2}>
        <StatCards total={contracts.length} items={HIGHLIGHTS.map((h) => ({
          label: h.label, value: contracts.filter(h.match).length, active: highlight === h.key, onClick: () => setHighlight(highlight === h.key ? null : h.key),
        }))} />
        <ListToolbar picking={!!picked} date={range} onDate={setRange} search={search} onSearch={setSearch} searchPlaceholder="Search Customers">
          <FilterButton width={656} count={Object.values(filters).filter(Boolean).length} onClear={() => setFilters({})}>
            <FilterTitle space={10} />
            <SelectFilter label="Sub-contractor" options={uniq(contracts.map((c) => c.subcon))} value={filters.subcon} onChange={(subcon) => patch({ subcon })} />
            <SelectFilter label="Customer Code" options={uniq(contracts.map((c) => c.customerCode))} value={filters.customer} onChange={(customer) => patch({ customer })} />
            <SelectFilter label="Status" options={CONTRACT_STATUSES} value={filters.status} onChange={(status) => patch({ status })} />
            <SelectFilter<ContractType> label="Contract Type" options={['Pre-assigned', 'Replacement']} value={filters.type} onChange={(type) => patch({ type })} />
            {date('Start Date', 'start')}
            {date('End Date', 'end')}
          </FilterButton>
          {picked
            ? <>
                <Button onClick={() => setPicked(null)}>Cancel</Button>
                <Button type="primary" disabled={!picked.length} onClick={startMerge}>Merge ({picked.length})</Button>
              </>
            : <Button type="primary" onClick={() => setPicked([])}>Merge Contract</Button>}
        </ListToolbar>
        <ListTable<SubconContract>
          noun="contracts" rowKey="id" columns={COLUMNS} dataSource={rows}
          rowSelection={picked ? { selectedRowKeys: picked, onChange: (keys) => setPicked(keys as string[]), columnWidth: 49 } : undefined}
          onRowClick={(c) => (picked ? setPicked(picked.includes(c.id) ? picked.filter((x) => x !== c.id) : [...picked, c.id]) : setOpenId(c.id))}
        />
      </ListPage>
      <DetailDrawer
        open={!!open} onClose={() => setOpenId(null)} onFull={() => { setDetails(true); window.scrollTo?.(0, 0) }}
        title={title} status={shown && <><Status s={shown.status} />{themed && <>{' '}<Status s={shown.priceStatus} /></>}</>} actions={actions}
        said={['Contract Status', 'Price Status', 'Contract ID']}
        facts={shown && [{ label: 'Contract Period', value: `${fmtDate(shown.startDate)} - ${fmtDate(shown.endDate)}`, of: ['Start Date', 'End Date'] }, { label: 'Contract Price', value: priceText(shown) }]}
        dock={now ? undefined : panel('drawer')}
      >
        {/* The header row has the price. */}
        {shown && facts(shown).filter((s) => !row || s.key !== 'price').map((s) => <DetailSection key={s.key} title={s.title}><DetailGrid items={s.items} /></DetailSection>)}
      </DetailDrawer>
      {priceModal}
      {now ? panel('dialog') : !open && panel('page')}
    </AppLayout>
  )
}
