// Customer Contract listing (CCT-01). Sizes and columns: UAT_SPEC.md. "Group Contracts" turns the
// rows into checkboxes (PRD A.1) and checks the selection before the Create Group form opens (PRD A.2).
import { useMemo, useState, type Key } from 'react'
import { useUrlDrawer } from '@/url'
import { Button, DatePicker, Select, Tooltip, message } from 'antd'
import { ExpandAltOutlined, QuestionCircleOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import type { AppPage } from '@/App'
import type { Contract, ContractStatus } from '@/types/contract'
import { FilterButton, FilterField, ListPage, ListTable, ListToolbar, StatCards, TwoLine, type DateRange } from '../uat'
import ContractDrawer from './ContractDrawer'
import CreateGroupModal from './CreateGroupModal'
import { ContractStatusTag } from './ContractParts'
import { PRICE_HINT, ago, fmtDate, isEnding, money, parse, period, updateContracts, useContracts } from './contractStore'

const STATUSES: ContractStatus[] = ['Upcoming', 'Active', 'Ending', 'Ended', 'Voided']

interface Filters { codes: string[]; booking: string[]; groups: string[]; period: DateRange; creators: string[]; statuses: string[] }
const NO_FILTERS: Filters = { codes: [], booking: [], groups: [], period: null, creators: [], statuses: [] }

// PRD A.2: Term is invoiced monthly, the rest once.
const invoiceSchedule = (c: Contract) => (c.bookingType === 'Term' ? 'recurring' : 'once-off')

const text = (f: (c: Contract) => string) => (a: Contract, b: Contract) => f(a).localeCompare(f(b))
const date = (f: (c: Contract) => string) => (a: Contract, b: Contract) => parse(f(a)).valueOf() - parse(f(b)).valueOf()
const opts = (v: string[]) => [...new Set(v.filter(Boolean))].sort().map((x) => ({ value: x, label: x }))
const has = (list: string[], v: string) => !list.length || list.includes(v)

export default function CustomerContractsPage({ onNavigate }: { onNavigate: (page: AppPage) => void }) {
  const contracts = useContracts()
  const [search, setSearch] = useState('')
  const [updated, setUpdated] = useState<DateRange>(null)
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [card, setCard] = useState<'upcoming' | 'ending' | null>(null)
  const [drawerId, drawerOpen, openDrawer] = useUrlDrawer()

  const [grouping, setGrouping] = useState(false)
  const [keys, setKeys] = useState<Key[]>([])
  const [groupModal, setGroupModal] = useState(false)

  const patch = (p: Partial<Filters>) => setFilters((f) => ({ ...f, ...p }))
  const count = Object.values(filters).filter((v) => v && (v.length as number) > 0).length

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    const [uFrom, uTo] = updated ?? []
    const [pFrom, pTo] = filters.period ?? []
    return contracts.filter((c) =>
      (!q || [c.contractNo, c.customerCode, c.contractTitle, c.contractGroup, c.createdBy].some((s) => s.toLowerCase().includes(q)))
      && (!card || (card === 'upcoming' ? c.status === 'Upcoming' : isEnding(c)))
      && (!uFrom || !parse(c.lastUpdatedOn).isBefore(uFrom, 'day')) && (!uTo || !parse(c.lastUpdatedOn).isAfter(uTo, 'day'))
      // Contract Period: any overlap with the range.
      && (!pTo || !parse(c.contractPeriodStart).isAfter(pTo, 'day')) && (!pFrom || !c.contractPeriodEnd || !parse(c.contractPeriodEnd).isBefore(pFrom, 'day'))
      && has(filters.codes, c.customerCode) && has(filters.booking, c.bookingType) && has(filters.groups, c.contractGroup)
      && has(filters.creators, c.createdBy) && has(filters.statuses, c.status))
  }, [contracts, search, updated, filters, card])

  const picked = useMemo(() => contracts.filter((c) => keys.includes(c.id)), [contracts, keys])
  const opened = contracts.find((c) => c.id === drawerId)

  const setMode = (on: boolean) => { setGrouping(on); setKeys([]); openDrawer(null) }

  // PRD A.2: check the selection before the form opens.
  const group = () => {
    if (keys.length < 2) return message.warning('Select at least 2 contracts to create a group')
    if (new Set(picked.map((c) => c.customerCode)).size > 1) return message.error('Unable to group contracts — different customer code')
    if (new Set(picked.map(invoiceSchedule)).size > 1) return message.error('Unable to group contracts — different invoice generation schedule')
    if (picked.some((c) => c.status === 'Voided')) return message.error('Unable to group contracts — one or more contracts are voided')
    if (picked.some((c) => c.contractGroup?.trim())) return message.error('Unable to group contracts — one or more contracts are already in a group')
    setGroupModal(true)
  }

  const multi = (label: string, value: string[], options: { value: string; label: string }[], onChange: (v: string[]) => void) => (
    <FilterField label={label}>
      <Select mode="multiple" allowClear maxTagCount="responsive" aria-label={label} placeholder="Select" value={value} onChange={onChange} options={options} />
    </FilterField>
  )

  const columns: ColumnsType<Contract> = [
    { title: 'Contract No.', width: 160, sorter: text((c) => c.contractNo), dataIndex: 'contractNo' },
    { title: 'Customer Code', width: 150, sorter: text((c) => c.customerCode), dataIndex: 'customerCode' },
    { title: 'Contract Group', width: 180, render: (_, c) => c.contractGroup || '-' },
    { title: 'Booking Type', width: 130, sorter: text((c) => c.bookingType), dataIndex: 'bookingType' },
    { title: 'Contract Title', width: 240, sorter: text((c) => c.contractTitle), dataIndex: 'contractTitle' },
    { title: 'Contract Period', width: 220, sorter: date((c) => c.contractPeriodStart), render: (_, c) => period(c) },
    { title: <>Price <Tooltip title={PRICE_HINT}><QuestionCircleOutlined /></Tooltip></>, key: 'price', width: 130, render: (_, c) => money(c.price) },
    { title: 'Created By', width: 150, sorter: text((c) => c.createdBy), dataIndex: 'createdBy' },
    { title: 'Status', width: 130, sorter: text((c) => c.status), render: (_, c) => <ContractStatusTag status={c.status} /> },
    { title: 'Last Updated On', width: 170, sorter: date((c) => c.lastUpdatedOn), render: (_, c) => <TwoLine main={fmtDate(c.lastUpdatedOn)} sub={ago(c.lastUpdatedOn)} /> },
  ]

  const toggle = (k: 'upcoming' | 'ending') => () => setCard((v) => (v === k ? null : k))

  return (
    <ListPage>
      <StatCards total={contracts.length} items={[
        { label: 'Upcoming', value: contracts.filter((c) => c.status === 'Upcoming').length, active: card === 'upcoming', onClick: toggle('upcoming') },
        { label: 'Ending (Next 14 Days)', value: contracts.filter(isEnding).length, active: card === 'ending', onClick: toggle('ending') },
      ]} />

      {grouping ? (
        <ListToolbar picking before={<span>{keys.length ? `${keys.length} Contract${keys.length > 1 ? 's' : ''} Selected` : 'Select contracts to group'}</span>}>
          <Button onClick={() => setMode(false)}>Cancel</Button>
          <Button type="primary" disabled={keys.length < 2} onClick={group}>Group</Button>
        </ListToolbar>
      ) : (
        <ListToolbar date={updated} onDate={setUpdated} search={search} onSearch={setSearch} searchPlaceholder="Search Customer Contracts">
          <FilterButton bare count={count} onClear={() => setFilters(NO_FILTERS)}>
            {multi('Customer Code', filters.codes, opts(contracts.map((c) => c.customerCode)), (codes) => patch({ codes }))}
            {multi('Booking Type', filters.booking, opts(['Term', 'Ad-hoc', '-']), (booking) => patch({ booking }))}
            {multi('Contract Group', filters.groups, opts(contracts.map((c) => c.contractGroup)), (groups) => patch({ groups }))}
            <FilterField label="Contract Period"><DatePicker.RangePicker format="DD MMM YYYY" value={filters.period} onChange={(p) => patch({ period: p })} /></FilterField>
            {multi('Created By', filters.creators, opts(contracts.map((c) => c.createdBy)), (creators) => patch({ creators }))}
            <div style={{ paddingBottom: 16 }}>{multi('Status', filters.statuses, STATUSES.map((s) => ({ value: s, label: s })), (statuses) => patch({ statuses }))}</div>
          </FilterButton>
          <Button type="primary" onClick={() => setMode(true)}>Group Contracts</Button>
        </ListToolbar>
      )}

      <ListTable<Contract>
        rowActs={(c) => ({
          name: c.contractNo,
          items: [{ key: 'open', label: 'See details', icon: <ExpandAltOutlined />, onClick: () => onNavigate({ type: 'detail', contractId: c.id }) }],
          more: c.status === 'Ended' || c.status === 'Voided' ? [] : [
            { key: 'basic', label: 'Edit Basic Information', onClick: () => onNavigate({ type: 'edit-basic', contractId: c.id }) },
            { key: 'price', label: 'Edit Price', onClick: () => onNavigate({ type: 'edit-price', contractId: c.id }) },
          ],
        })}
        noun="customer contracts" rowKey="id" columns={columns} dataSource={rows}
        rowSelection={grouping ? { selectedRowKeys: keys, onChange: setKeys, columnWidth: 48 } : undefined}
        onRowClick={(c) => {
          if (grouping) setKeys((k) => (k.includes(c.id) ? k.filter((x) => x !== c.id) : [...k, c.id]))
          else { openDrawer(c.id) }
        }}
      />

      {opened && <ContractDrawer contract={opened} open={drawerOpen} onClose={() => openDrawer(null)} onNavigate={onNavigate} />}

      <CreateGroupModal
        open={groupModal} onCancel={() => setGroupModal(false)} selectedContracts={picked}
        onSuccess={(name) => {
          updateContracts(picked.map((c) => c.id), { contractGroup: name })
          setGroupModal(false)
          setMode(false)
          message.success(`Group "${name}" created successfully`)
        }}
      />
    </ListPage>
  )
}
