// Shared pieces of the Service & Maintenance and Incidents pages (production look).

import { useState, type CSSProperties, type ReactNode } from 'react'
import { Button, Drawer, Input, DatePicker, Select, Tag, Dropdown, type MenuProps } from 'antd'
import { CheckCircleOutlined, CloseOutlined, DownOutlined, RollbackOutlined, SearchOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { FilterButton, FilterField, type DateRange } from '../uat'
import { fmtHistory, type HistoryItem } from './smData'
import './sm.css'

export function PageTitle({ children, tag }: { children: ReactNode; tag?: ReactNode }) {
  return <div className="smx-title"><h1>{children}</h1>{tag}</div>
}

const TAG_COLORS: Record<string, string | undefined> = {
  Draft: undefined, 'Pending Review': 'processing', Reviewed: 'success', Open: 'processing', Reopen: 'processing', Closed: 'success', Cancelled: 'warning',
}
export function StatusTag({ status }: { status: string }) {
  return <Tag color={TAG_COLORS[status]} style={{ margin: 0 }}>{status}</Tag>
}

/** True when the date part of `iso` is inside the range; an empty end is open. */
export const within = (iso: string, r: DateRange) => !r || ((!r[0] || !dayjs(iso).isBefore(r[0], 'day')) && (!r[1] || !dayjs(iso).isAfter(r[1], 'day')))
export const by = <T,>(f: (x: T) => string) => (a: T, b: T) => f(a).localeCompare(f(b))

export interface TabItem { key: string; label: string; errors?: number }
export function PillTabs({ items, active, onSelect, style }: { items: TabItem[]; active: string; onSelect: (key: string) => void; style?: CSSProperties }) {
  return (
    <div className="smx-tabs" role="tablist" style={style}>
      {items.map((t) => (
        <button key={t.key} type="button" role="tab" aria-selected={active === t.key} onClick={() => onSelect(t.key)}>
          {t.label}
          {!!t.errors && <span className="smx-badge">{t.errors}</span>}
        </button>
      ))}
    </div>
  )
}

/** White form / details card (UAT_SPEC.md "Form page"): 24 padding, 20/28 title. */
export function BarCard({ title, extra, right, children, section }: { title: ReactNode; extra?: ReactNode; right?: ReactNode; children: ReactNode; section?: string }) {
  return (
    <section className="smx-card" data-section={section}>
      <h2><span>{title}</span>{extra}{right && <span style={{ marginLeft: 'auto' }}>{right}</span>}</h2>
      {children}
    </section>
  )
}

/** Label over value, rows split by a thin line (details pages; the drawer uses the kit's DetailGrid). */
export interface InfoItem { label: string; value: ReactNode }
export function InfoGrid({ rows, cols }: { rows: InfoItem[][]; cols: number }) {
  return (
    <div className="smx-info">
      {rows.map((row, i) => (
        <div key={i} style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
          {row.map((f) => <div key={f.label}><span>{f.label}</span><div>{f.value}</div></div>)}
        </div>
      ))}
    </div>
  )
}

export function Field({ label, required, help, error, children, style }: {
  label: ReactNode; required?: boolean; help?: ReactNode; error?: string; children: ReactNode; style?: CSSProperties
}) {
  return (
    <div className="smx-field" style={style}>
      <div className="smx-field-label">{required && <span className="req">*</span>}{label}{help}</div>
      {children}
      {error && <div className="smx-field-error">{error}</div>}
    </div>
  )
}

export function ReturnToListing({ onClick }: { onClick: () => void }) {
  return <Button icon={<RollbackOutlined />} onClick={onClick}>Return to Listing</Button>
}

export function ActionsMenu({ items, open, onOpenChange }: { items: MenuProps['items']; open?: boolean; onOpenChange?: (o: boolean) => void }) {
  return (
    <Dropdown menu={{ items }} trigger={['click']} placement="bottomRight" open={open} onOpenChange={onOpenChange}>
      <Button>Actions <DownOutlined /></Button>
    </Dropdown>
  )
}

/** Change history drawer: search, date range, filter, then a timeline. */
export function HistoryDrawer({ open, title, items, width, onClose }: { open: boolean; title: string; items: HistoryItem[]; width: number; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [range, setRange] = useState<DateRange>(null)
  const [kinds, setKinds] = useState<HistoryItem['kind'][]>([])
  const [users, setUsers] = useState<string[]>([])
  const shown = items.filter((h) => within(h.at, range) && (!kinds.length || kinds.includes(h.kind)) && (!users.length || users.includes(h.by))
    && `${h.title} ${h.from} ${h.to} ${h.by}`.toLowerCase().includes(q.trim().toLowerCase()))
  const dot = { create: '#52c41a', update: '#1677ff', edit: '#faad14' }
  return (
    <Drawer
      open={open} onClose={onClose} width={width} closable={false} destroyOnClose
      styles={{ body: { padding: '24px 24px 24px 24px' } }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
        <span style={{ fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>{title}</span>
        <Button type="text" aria-label="Close" onClick={onClose} icon={<CloseOutlined style={{ fontSize: 18, color: '#8c8c8c' }} />} />
      </div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <Input prefix={<SearchOutlined style={{ color: '#8c8c8c' }} />} placeholder="Search for changes" allowClear style={{ width: 250 }} value={q} onChange={(e) => setQ(e.target.value)} />
        <DatePicker.RangePicker placeholder={['Start Date', 'End Date']} format="DD MMM YYYY" style={{ flex: 1 }} value={range} onChange={setRange} />
        <FilterButton width={480} count={Number(kinds.length > 0) + Number(users.length > 0)} onClear={() => { setKinds([]); setUsers([]) }}>
          <FilterField label="Actions"><Select mode="multiple" allowClear aria-label="Actions" value={kinds} onChange={setKinds} options={[{ value: 'create', label: 'Create' }, { value: 'update', label: 'Update' }, { value: 'edit', label: 'Edit' }]} /></FilterField>
          <FilterField label="Users"><Select mode="multiple" allowClear aria-label="Users" value={users} onChange={setUsers} options={selectOptions([...new Set(items.map((h) => h.by))])} /></FilterField>
        </FilterButton>
      </div>
      {shown.map((h, i) => (
        <div key={i} className="smx-history" style={{ minHeight: 100 }}>
          <div style={{ textAlign: 'right', fontSize: 12, lineHeight: '18px', color: '#595959' }}>
            {fmtHistory(h.at)}
            <div style={{ fontWeight: 600, color: 'rgba(0,0,0,0.88)' }}>{h.by}</div>
          </div>
          <div style={{ position: 'relative', display: 'flex', justifyContent: 'center' }}>
            {i < shown.length - 1 && <span style={{ position: 'absolute', top: 16, bottom: -6, width: 1, background: '#f0f0f0' }} />}
            <span style={{ width: 10, height: 10, borderRadius: 5, border: `2px solid ${dot[h.kind]}`, background: '#fff', marginTop: 5, position: 'relative' }} />
          </div>
          <div style={{ fontSize: 12, lineHeight: '24px', color: '#595959' }}>
            <div style={{ fontSize: 14, lineHeight: '20px', fontWeight: 700, color: 'rgba(0,0,0,0.75)', marginBottom: 4 }}>{h.title}</div>
            <div>From: <span style={{ color: 'rgba(0,0,0,0.88)' }}>{h.from}</span></div>
            <div>To: <span style={{ color: 'rgba(0,0,0,0.88)' }}>{h.to}</span></div>
          </div>
        </div>
      ))}
      <div style={{ textAlign: 'center', color: '#1677ff', fontSize: 12, marginTop: 6 }}>
        <CheckCircleOutlined /> All {shown.length} items loaded
      </div>
    </Drawer>
  )
}

export const selectOptions = (values: string[]) => values.map((v) => ({ value: v, label: v }))
