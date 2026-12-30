// Listing (APM-01 / APM-05 passenger, APM-02 / DAN-01 driver). Opens on the default Date filter
// 01–31 Dec 2026, which production shows as a tag with Clear All. Sizes: UAT_SPEC.md.

import { useMemo, type Dispatch, type SetStateAction } from 'react'
import { Button, DatePicker, Select, Tag } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { FilterButton, FilterField, ListPage, ListTable, ListToolbar, TwoLine, type DateRange } from '../uat'
import FilterPanel from '../employees/FilterPanel'
import { FilterTags } from '../customer/pageParts'
import { CATEGORIES, DEFAULT_RANGE, ago, dateOf, fmtDate, fmtTime, type Announcement, type AnnStatus } from './announcementsData'
import type { KindConfig } from './config'

interface Filters { date: DateRange; targets: string[]; subTargets: string[]; categories: string[]; statuses: string[] }
const NO_FILTERS: Filters = { date: null, targets: [], subTargets: [], categories: [], statuses: [] }
export interface ListState extends Filters { updated: DateRange; search: string }
export const INITIAL_LIST: ListState = { ...NO_FILTERS, date: [dayjs(DEFAULT_RANGE[0]), dayjs(DEFAULT_RANGE[1])], updated: null, search: '' }

const STATUSES: AnnStatus[] = ['Sent', 'Scheduled']
const opts = (v: string[]) => [...new Set(v)].map((x) => ({ value: x, label: x }))
const inRange = (iso: string, r: DateRange) => (!r?.[0] || !dayjs(iso).isBefore(r[0], 'day')) && (!r?.[1] || !dayjs(iso).isAfter(r[1], 'day'))
const any = (picked: string[], values: string[]) => !picked.length || values.some((v) => picked.includes(v))
const list = (v: string[]) => v.join(', ') || '-'
const text = (f: (a: Announcement) => string) => (a: Announcement, b: Announcement) => f(a).localeCompare(f(b))

export default function ListingPage({ cfg, rows: all, state, setState, onOpen, onCreate, onTemplates }: {
  cfg: KindConfig
  rows: Announcement[]
  state: ListState
  setState: Dispatch<SetStateAction<ListState>>
  onOpen: (a: Announcement) => void
  onCreate: () => void
  onTemplates: () => void
}) {
  const patch = (p: Partial<ListState>) => setState((s) => ({ ...s, ...p }))

  const rows = useMemo(() => {
    const q = state.search.trim().toLowerCase()
    return all
      .filter((a) => inRange(dateOf(a), state.date) && inRange(a.updatedAt, state.updated))
      .filter((a) => !q || [a.category, ...a.targets, ...a.subTargets, a.message].some((s) => s.toLowerCase().includes(q)))
      .filter((a) => any(state.targets, a.targets) && any(state.subTargets, a.subTargets) && any(state.categories, [a.category]) && any(state.statuses, [a.status]))
      .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt))
  }, [all, state])

  const columns: ColumnsType<Announcement> = [
    { title: 'Date', width: 150, sorter: text(dateOf), render: (_, a) => fmtDate(dateOf(a)) },
    { title: 'Time', width: 180, sorter: text((a) => dateOf(a).slice(11)), render: (_, a) => fmtTime(dateOf(a)) },
    { title: cfg.targetLabel, width: 200, render: (_, a) => list(a.targets) },
    { title: cfg.subTargetLabel, width: 200, render: (_, a) => list(a.subTargets) },
    { title: 'Category', width: 180, sorter: text((a) => a.category), dataIndex: 'category' },
    { title: 'View Count', width: 120, sorter: (a, b) => a.viewCount - b.viewCount, dataIndex: 'viewCount' },
    { title: 'Status', width: 150, render: (_, a) => <Tag color={a.status === 'Sent' ? 'success' : 'processing'}>{a.status}</Tag> },
    { title: 'Last Updated On', width: 180, sorter: text((a) => a.updatedAt), render: (_, a) => <TwoLine main={fmtDate(a.updatedAt)} sub={ago(a.updatedAt)} /> },
  ]

  const FIELDS: { key: 'targets' | 'subTargets' | 'categories' | 'statuses'; label: string; options: string[] }[] = [
    { key: 'targets', label: cfg.targetLabel, options: cfg.targetOptions },
    { key: 'subTargets', label: cfg.subTargetLabel, options: cfg.subTargetOptions(state.targets.length ? state.targets : cfg.targetOptions) },
    { key: 'categories', label: 'Category', options: CATEGORIES },
    { key: 'statuses', label: 'Status', options: STATUSES },
  ]
  const tags = FIELDS.filter((f) => state[f.key].length).map((f) => ({ label: `${f.label}: ${state[f.key].join(', ')}`, clear: () => patch({ [f.key]: [] }) }))
  if (state.date) tags.unshift({ label: `Date: ${state.date.map((d) => d?.format('DD MMM YYYY')).join(' - ')}`, clear: () => patch({ date: null }) })

  return (
    <ListPage top={6}>
      <ListToolbar date={state.updated} onDate={(updated) => patch({ updated })} search={state.search} onSearch={(search) => patch({ search })} searchPlaceholder={cfg.searchPlaceholder}>
        <FilterButton width={756} count={tags.length}>
          <FilterPanel heading="Filter" pad={16} headGap={20} clearGap={42} onClear={() => patch(NO_FILTERS)}>
            <FilterField label="Date"><DatePicker.RangePicker format="DD MMM YYYY" value={state.date} onChange={(date) => patch({ date })} /></FilterField>
            {FIELDS.map((f) => (
              <FilterField key={f.key} label={f.label}>
                <Select mode="multiple" allowClear maxTagCount="responsive" aria-label={f.label} placeholder="Select" value={state[f.key]} options={opts(f.options)} onChange={(v) => patch({ [f.key]: v })} />
              </FilterField>
            ))}
          </FilterPanel>
        </FilterButton>
        <Button onClick={onTemplates}>Announcement Templates</Button>
        <Button type="primary" onClick={onCreate}>Create Announcement</Button>
      </ListToolbar>
      <FilterTags tags={tags} onClear={() => patch(NO_FILTERS)} />
      <ListTable<Announcement> noun="records" rowKey="id" columns={columns} dataSource={rows} onRowClick={onOpen} />
    </ListPage>
  )
}
