// Incidents listing with highlights, filters, search, download and the row drawer
// (INC-LST-01..03, INC-DRW-01, INC-ACT-01, INC-RES-01, INC-HIS-01, INC-CRT-05; sizes from UAT_SPEC.md).

import { useMemo, useState } from 'react'
import { useUrlDrawer } from '@/url'
import { Button, DatePicker, Select, Tooltip } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { DownloadOutlined, EditOutlined, ExpandAltOutlined, HistoryOutlined } from '@ant-design/icons'
import { FilterButton, FilterField, ListPage, ListTable, ListToolbar, StatCards, TwoLine, type DateRange } from '../uat'
import { HistoryDrawer, StatusTag, by, selectOptions, within } from './ui'
import { CATEGORIES, HIGHLIGHTS, INC_STATUSES, UNRESOLVED, highlightCount, type Incident, type TaxiClaim } from './incData'
import { ago, fmtDate } from './smData'
import IncDrawer from './IncDrawer'
import { useIncActions, type IncAction, type IncActionState } from './IncActions'

type SelectKey = 'category' | 'customer' | 'route' | 'owner' | 'vehicle' | 'driver' | 'status'
const VALUE: Record<SelectKey, (i: Incident) => string[]> = {
  category: (i) => i.categories.map((c) => c.category), customer: (i) => (i.schedule ? [i.schedule.customerCode] : []),
  route: (i) => (i.schedule ? [i.schedule.routeCode] : []), owner: (i) => (i.schedule ? [i.schedule.fleetOwner] : []),
  vehicle: (i) => (i.schedule ? [i.schedule.vehicle] : []), driver: (i) => (i.schedule ? [i.schedule.driver] : []), status: (i) => [i.status],
}
interface Filters { selects: Partial<Record<SelectKey, string[]>>; reported: DateRange; incident: DateRange }
const NO_FILTERS: Filters = { selects: {}, reported: null, incident: null }

export interface IncListInitial {
  search?: string; drawer?: string; actionsOpen?: boolean; historyOf?: string
  actions?: IncActionState
}

export default function IncListPage({ incidents, onFull, onCreate, onEdit, onAct, initial }: {
  incidents: Incident[]; onFull: (no: string) => void; onCreate: () => void; onEdit: (no: string) => void
  onAct: (no: string, action: IncAction, claims?: TaxiClaim[]) => void; initial?: IncListInitial
}) {
  const [updated, setUpdated] = useState<DateRange>(null)
  const [search, setSearch] = useState(initial?.search ?? '')
  const [filters, setFilters] = useState<Filters>(NO_FILTERS)
  const [highlight, setHighlight] = useState<string | null>(null)
  const [selected, drawerOpen, openDrawer] = useUrlDrawer(initial?.drawer)
  const [historyOf, setHistoryOf] = useState<string | undefined>(initial?.historyOf)

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    const h = HIGHLIGHTS.find((x) => x.key === highlight)
    return incidents
      .filter((i) => (!h || h.match(i)) && within(i.updated.on, updated) && within(i.reportedDate, filters.reported) && within(i.incidentDate, filters.incident))
      .filter((i) => (Object.keys(VALUE) as SelectKey[]).every((k) => !filters.selects[k]?.length || VALUE[k](i).some((v) => filters.selects[k]!.includes(v))))
      .filter((i) => !q || [i.no, i.liableParty, ...i.categories.map((c) => c.category), ...Object.values(i.schedule ?? {})].some((s) => String(s).toLowerCase().includes(q)))
  }, [incidents, search, updated, filters, highlight])

  // Wider than UAT's columns, whose headers wrap: ours stay on one line (user) and the table scrolls sideways.
  const columns: ColumnsType<Incident> = [
    { title: 'Incident No.', width: 168, dataIndex: 'no', sorter: by((i) => i.no) },
    { title: 'Reported Date', width: 134, sorter: by((i) => i.reportedDate), render: (_, i) => fmtDate(i.reportedDate) },
    { title: 'Incident Date', width: 128, sorter: by((i) => i.incidentDate), render: (_, i) => fmtDate(i.incidentDate) },
    { title: 'Incident Category', width: 140, render: (_, i) => i.categories.map((c) => c.category).join(', ') },
    { title: 'Customer Code', width: 140, sorter: by((i) => i.schedule?.customerCode ?? ''), render: (_, i) => i.schedule?.customerCode ?? '-' },
    { title: 'Route Code', width: 118, sorter: by((i) => i.schedule?.routeCode ?? ''), render: (_, i) => i.schedule?.routeCode ?? '-' },
    { title: 'Fleet Owner', width: 150, sorter: by((i) => i.schedule?.fleetOwner ?? ''), render: (_, i) => i.schedule?.fleetOwner ?? '-' },
    { title: 'Vehicle', width: 116, sorter: by((i) => i.schedule?.vehicle ?? ''), render: (_, i) => i.schedule?.vehicle ?? '-' },
    { title: 'Driver', width: 110, sorter: by((i) => i.schedule?.driver ?? ''), render: (_, i) => i.schedule?.driver ?? '-' },
    { title: 'Status', width: 105, render: (_, i) => <StatusTag status={i.status} /> },
    { title: 'Last Updated On', width: 146, sorter: by((i) => i.updated.on), render: (_, i) => <TwoLine main={fmtDate(i.updated.on)} sub={ago(i.updated.on)} /> },
  ]

  const patch = (f: Partial<Filters>) => setFilters((x) => ({ ...x, ...f }))
  const options = (k: SelectKey) => (k === 'category' ? CATEGORIES : k === 'status' ? INC_STATUSES : [...new Set(incidents.flatMap(VALUE[k]))].filter((v) => v !== '-').sort())
  const select = (label: string, k: SelectKey) => (
    <FilterField label={label}>
      <Select mode="multiple" allowClear maxTagCount="responsive" aria-label={label} value={filters.selects[k] ?? []} onChange={(v) => patch({ selects: { ...filters.selects, [k]: v } })} options={selectOptions(options(k))} />
    </FilterField>
  )
  const range = (label: string, k: 'reported' | 'incident') => (
    <FilterField label={label}><DatePicker.RangePicker aria-label={label} format="DD MMM YYYY" value={filters[k]} onChange={(v) => patch({ [k]: v })} /></FilterField>
  )
  const filterCount = Number(!!filters.reported) + Number(!!filters.incident) + Object.values(filters.selects).filter((v) => v?.length).length

  const download = () => {
    const head = ['Incident No.', 'Reported Date', 'Incident Date', 'Incident Category', 'Customer Code', 'Route Code', 'Fleet Owner', 'Vehicle', 'Driver', 'Status', 'Last Updated On']
    const body = rows.map((i) => [i.no, fmtDate(i.reportedDate), fmtDate(i.incidentDate), i.categories.map((c) => c.category).join('; '), i.schedule?.customerCode ?? '-', i.schedule?.routeCode ?? '-', i.schedule?.fleetOwner ?? '-', i.schedule?.vehicle ?? '-', i.schedule?.driver ?? '-', i.status, fmtDate(i.updated.on)])
    const csv = [head, ...body].map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }))
    Object.assign(document.createElement('a'), { href: url, download: 'incidents.csv' }).click()
    URL.revokeObjectURL(url)
  }

  const current = incidents.find((i) => i.no === selected) ?? null
  const historyInc = incidents.find((i) => i.no === historyOf)

  return (
    <ListPage>
      {/* UAT lays its five cards out in six places and leaves the last one empty. */}
      <StatCards fill width="calc((100% - 80px) / 6 * 5 + 64px)" total={incidents.length} items={HIGHLIGHTS.map((h) => ({
        label: h.label, value: highlightCount(h.key, incidents), active: highlight === h.key, onClick: () => setHighlight(highlight === h.key ? null : h.key),
      }))} />
      <ListToolbar date={updated} onDate={setUpdated} search={search} onSearch={setSearch} searchPlaceholder="Search Incidents">
        <FilterButton gap={16} count={filterCount}>
          {range('Reported Date', 'reported')}{range('Incident Date', 'incident')}
          {select('Incident Category', 'category')}{select('Customer Code', 'customer')}
          {select('Route Code', 'route')}{select('Fleet Owner', 'owner')}
          {select('Vehicle', 'vehicle')}{select('Driver', 'driver')}
          {select('Status', 'status')}
        </FilterButton>
        <Tooltip title="Download"><Button className="u-icon" aria-label="Download" icon={<DownloadOutlined />} onClick={download} disabled={!rows.length} /></Tooltip>
        <Button type="primary" onClick={onCreate}>Create Incident</Button>
      </ListToolbar>
      <ListTable<Incident>
        rowActs={(i) => ({
          name: i.no,
          items: [
            UNRESOLVED.includes(i.status) ? { key: 'edit', label: 'Edit', icon: <EditOutlined />, onClick: () => onEdit(i.no) } : { key: 'open', label: 'See details', icon: <ExpandAltOutlined />, onClick: () => onFull(i.no) },
            { key: 'history', label: 'View Change History', icon: <HistoryOutlined />, onClick: () => setHistoryOf(i.no) },
          ],
        })}
        noun="records" rowKey="no" columns={columns} dataSource={rows} onRowClick={(i) => { openDrawer(i.no) }} />

      {current ? (
        <DrawerWithActions
          key={current.no + current.status} incident={current} open={drawerOpen} initial={initial}
          onClose={() => openDrawer(null)} onFull={() => onFull(current.no)} onEdit={() => onEdit(current.no)}
          onAct={(a, c) => onAct(current.no, a, c)} onHistory={() => { openDrawer(null); setHistoryOf(current.no) }}
        />
      ) : null}
      <HistoryDrawer open={!!historyInc} width={600} title={`${historyInc?.no ?? ''}'s Change History`} items={historyInc?.history ?? []} onClose={() => setHistoryOf(undefined)} />
    </ListPage>
  )
}

function DrawerWithActions({ incident, open, initial, onClose, onFull, onEdit, onAct, onHistory }: {
  incident: Incident; open: boolean; initial?: IncListInitial; onClose: () => void; onFull: () => void; onEdit: () => void
  onAct: (a: IncAction, claims?: TaxiClaim[]) => void; onHistory: () => void
}) {
  const [actionsOpen, setActionsOpen] = useState(!!initial?.actionsOpen)
  const { items, modals } = useIncActions(incident, onAct, initial?.actions, onHistory)
  return (
    <>
      <IncDrawer incident={incident} open={open} onClose={onClose} onFull={onFull} onEdit={onEdit} items={items} actionsOpen={actionsOpen} onActionsOpen={setActionsOpen} />
      {modals}
    </>
  )
}
