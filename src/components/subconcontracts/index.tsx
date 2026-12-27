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
import { ago, fmtDate, money } from '../subconpayments/paymentsData'
import { SelectFilter, TripLines, uniq } from '../subconpayments/ui'
import { DetailDrawer, DetailGrid, DetailSection, FilterButton, FilterField, ListPage, ListTable, ListToolbar, StatCards, TwoLine, type DateRange } from '../uat'
import {
  CONTRACT_STATUSES, HIGHLIGHTS, NOW, SEED_CONTRACTS,
  type ContractStatus, type ContractType, type PriceStatus, type SubconContract,
} from './contractsData'
import PriceModal, { type Price } from './PriceModal'

interface Filters { subcon?: string; customer?: string; status?: ContractStatus; type?: ContractType; start?: Dayjs; end?: Dayjs }

const COLOR: Record<PriceStatus | ContractStatus, string | undefined> = {
  'Pending Price': 'error', Saved: 'processing', Confirmed: 'success',
  Upcoming: 'processing', Active: 'success', Ending: 'warning', Ended: undefined,
}
const Status = ({ s }: { s: PriceStatus | ContractStatus }) => <Tag color={COLOR[s]} style={{ marginInlineEnd: 0 }}>{s}</Tag>
const priceText = (c: SubconContract) => (c.price === undefined ? '-' : `${money(c.price)} / ${c.priceType === 'Per Month' ? 'Month' : 'Trip'}`)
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
  const [openId, setOpenId] = useUrlParam('open')
  const [details, setDetails] = useUrlFlag('details')
  /** Ticked contracts while merging; null outside merge mode. */
  const [picked, setPicked] = useState<string[] | null>(null)
  const [pricing, setPricing] = useState<'price' | 'merge' | null>(null)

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

  const startMerge = () => {
    const list = contracts.filter((c) => picked?.includes(c.id))
    const same = (f: (c: SubconContract) => string) => new Set(list.map(f)).size === 1
    if (list.length < 2) msg.error('Please select at least 2 contracts to merge.')
    else if (!same((c) => c.subcon) || !same((c) => c.customerCode) || !same((c) => c.contractType)) msg.error('Only contracts with the same sub-contractor, customer code and contract type can be merged.')
    else setPricing('merge')
  }

  const save = (p: Price, confirm: boolean) => {
    if (pricing === 'merge' && picked) {
      const list = contracts.filter((c) => picked.includes(c.id))
      const merged: SubconContract = {
        ...list[0], ...setPrice(p, confirm),
        startDate: list.map((c) => c.startDate).sort()[0],
        endDate: list.map((c) => c.endDate).sort()[list.length - 1],
        trips: list.flatMap((c) => c.trips).sort(),
      }
      setContracts((l) => l.filter((c) => c.id === merged.id || !picked.includes(c.id)).map((c) => (c.id === merged.id ? merged : c)))
      setPicked(null)
      msg.success(`${list.length} contracts merged into ${merged.contractId}`)
    } else if (open) {
      setContracts((l) => l.map((c) => (c.id === open.id ? { ...c, ...setPrice(p, confirm) } : c)))
      msg.success(confirm ? 'Contract price confirmed' : 'Contract price saved')
    }
    setPricing(null)
  }

  const priceLabel = shown?.price === undefined ? 'Add Price' : 'Edit Price'
  const actions: MenuProps = {
    items: [{ key: 'price', label: priceLabel }, ...(shown?.priceStatus === 'Saved' ? [{ key: 'confirm', label: 'Confirm Price' }] : [])],
    onClick: ({ key }) => {
      if (key === 'price') { setPricing('price'); return }
      setContracts((l) => l.map((c) => (c.id === openId ? { ...c, priceStatus: 'Confirmed', ...stamp } : c)))
      msg.success('Contract price confirmed')
    },
  }
  const priceModal = (
    <PriceModal
      open={!!pricing} title={pricing === 'merge' ? 'Merge Contract' : priceLabel} suffix={pricing === 'merge' ? ' and Merge' : ''}
      initial={pricing === 'price' ? { price: shown?.price, priceType: shown?.priceType } : undefined}
      onCancel={() => setPricing(null)} onSave={save}
    />
  )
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
        <StatCards items={HIGHLIGHTS.map((h) => ({
          label: h.label, value: contracts.filter(h.match).length, active: highlight === h.key, onClick: () => setHighlight(highlight === h.key ? null : h.key),
        }))} />
        <ListToolbar date={range} onDate={setRange} search={search} onSearch={setSearch} searchPlaceholder="Search Customers">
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
        title={title} status={shown && <Status s={shown.status} />} actions={actions}
      >
        {shown && facts(shown).map((s) => <DetailSection key={s.key} title={s.title}><DetailGrid items={s.items} /></DetailSection>)}
      </DetailDrawer>
      {priceModal}
    </AppLayout>
  )
}
