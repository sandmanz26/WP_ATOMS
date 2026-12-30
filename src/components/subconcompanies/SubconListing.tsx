// Sub-contractors listing: highlight cards, toolbar, filter popover, filter chips, table (SUB-01, SUB-06 … SUB-09).

import { useMemo, useState } from 'react'
import { Button, Select, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import { PlusOutlined } from '@ant-design/icons'
import { FilterButton, FilterField, ListPage, ListTable, ListToolbar, StatCards, TwoLine, type DateRange } from '../uat'
import { FilterTitle, inRange } from '../subcontractors/ui'
import {
  APPROVAL_OPTIONS, HIGHLIGHTS, STATUS_OPTIONS, ago, fmtDate, initials, picName,
  type SubconApproval, type SubconCompany, type SubconStatus,
} from './subconCompaniesData'

const TAG: Record<SubconStatus | SubconApproval, string | undefined> = {
  Active: 'success', Suspended: 'warning', Deactivated: 'error',
  Approved: 'success', Rejected: 'error', 'Pending Approval': 'processing', 'Pending Information': undefined,
}
export const StatusTag = ({ s }: { s: SubconStatus | SubconApproval }) => <Tag color={TAG[s]}>{s}</Tag>

export default function SubconListing({ rows: all, onOpen, onCreate }: {
  rows: SubconCompany[]
  onOpen: (c: SubconCompany) => void
  onCreate: () => void
}) {
  const [highlight, setHighlight] = useState<SubconApproval | null>(null)
  const [search, setSearch] = useState('')
  const [range, setRange] = useState<DateRange>(null)
  const [status, setStatus] = useState<SubconStatus | undefined>()
  const [approval, setApproval] = useState<SubconApproval | undefined>()

  const rows = useMemo(() => {
    const q = search.trim().toLowerCase()
    return all
      .filter((c) => !highlight || c.approval === highlight)
      .filter((c) => !q || [c.name, c.phone ? `+65 ${c.phone}` : '', picName(c), `+65 ${c.picPhone}`, c.remarks ?? ''].some((s) => s.toLowerCase().includes(q)))
      .filter((c) => inRange(c.lastUpdated, range))
      .filter((c) => !status || c.status === status)
      .filter((c) => !approval || c.approval === approval)
      .sort((a, b) => b.lastUpdated.localeCompare(a.lastUpdated))
  }, [all, highlight, search, range, status, approval])

  const chips = [
    status && { label: `Subcontractor Status: ${status}`, clear: () => setStatus(undefined) },
    approval && { label: `Approval Status: ${approval}`, clear: () => setApproval(undefined) },
  ].filter((c) => !!c)
  const clearFilters = () => { setStatus(undefined); setApproval(undefined) }

  const columns: ColumnsType<SubconCompany> = [
    {
      title: 'Sub-contractor', width: 239, fixed: 'left', sorter: (a, b) => a.name.localeCompare(b.name),
      render: (_, c) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
          <span className="sco-avatar">{initials(c.name)}</span>
          <div style={{ minWidth: 0 }}><TwoLine main={c.name} sub={c.phone && `+65 ${c.phone}`} /></div>
        </div>
      ),
    },
    { title: 'Person-in-charge', width: 203, sorter: (a, b) => picName(a).localeCompare(picName(b)), render: (_, c) => <TwoLine main={picName(c)} sub={`+65 ${c.picPhone}`} /> },
    { title: 'Remarks', width: 179, sorter: (a, b) => (a.remarks ?? '').localeCompare(b.remarks ?? ''), render: (_, c) => c.remarks || '-' },
    { title: 'Sub-contractor Status', width: 179, sorter: (a, b) => a.status.localeCompare(b.status), render: (_, c) => <StatusTag s={c.status} /> },
    { title: 'Approval Status', width: 179, sorter: (a, b) => a.approval.localeCompare(b.approval), render: (_, c) => <StatusTag s={c.approval} /> },
    { title: 'Last Updated', width: 179, sorter: (a, b) => a.lastUpdated.localeCompare(b.lastUpdated), render: (_, c) => <TwoLine main={fmtDate(c.lastUpdated)} sub={ago(c.lastUpdated)} /> },
  ]

  return (
    <ListPage top={2}>
      <StatCards total={all.length} items={HIGHLIGHTS.map((h) => ({
        label: h.label, value: all.filter((c) => c.approval === h.key).length, active: highlight === h.key, onClick: () => setHighlight(highlight === h.key ? null : h.key),
      }))} />
      <ListToolbar date={range} onDate={setRange} search={search} onSearch={setSearch} searchPlaceholder="Search Sub-contractors" searchWidth={300}>
        <FilterButton width={600} count={chips.length} onClear={clearFilters}>
          <FilterTitle space={32} />
          <FilterField label="Subcontractor Status">
            <Select<SubconStatus> showSearch allowClear aria-label="Subcontractor Status" placeholder="Select subcontractor status"
              value={status} options={STATUS_OPTIONS.map((s) => ({ value: s, label: s }))} onChange={setStatus} />
          </FilterField>
          <FilterField label="Approval Status">
            <Select<SubconApproval> showSearch allowClear aria-label="Approval Status" placeholder="Select approval status"
              value={approval} options={APPROVAL_OPTIONS.map((s) => ({ value: s, label: s }))} onChange={setApproval} />
          </FilterField>
        </FilterButton>
        <Button type="primary" icon={<PlusOutlined />} onClick={onCreate}>Create Sub-contractor</Button>
      </ListToolbar>
      {chips.length > 0 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          {chips.map((c) => <Tag key={c.label} closable style={{ margin: 0 }} onClose={(e) => { e.preventDefault(); c.clear() }}>{c.label}</Tag>)}
          <Button type="primary" style={{ marginLeft: 'auto' }} onClick={clearFilters}>Clear All</Button>
        </div>
      )}
      <ListTable<SubconCompany> noun="Sub-contractors" rowKey="id" columns={columns} dataSource={rows} onRowClick={onOpen} />
    </ListPage>
  )
}
