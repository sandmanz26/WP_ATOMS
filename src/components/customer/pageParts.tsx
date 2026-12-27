// Page pieces the listing kit (../uat) does not have: form / detail page title, label-value grid,
// section links and the filter tag row. Shared by the Sales, Customer Notification and
// App Management modules. Sizes: UAT_SPEC.md "Form page".
import { useEffect, type ReactNode } from 'react'
import { Button, Tag, Typography } from 'antd'
import './page.css'

export function PageTitle({ title, status, actions }: { title: ReactNode; status?: ReactNode; actions?: ReactNode }) {
  // A page opened from a scrolled listing starts at the top.
  useEffect(() => { window.scrollTo(0, 0) }, [])
  return (
    <Typography.Title level={2} className="shell-title">
      <div className="pg-title"><span>{title}{status}</span>{actions && <span>{actions}</span>}</div>
    </Typography.Title>
  )
}

export interface InfoItem { label: ReactNode; value: ReactNode; span?: number }
export function InfoGrid({ items, cols = 3 }: { items: InfoItem[]; cols?: number }) {
  const used = items.reduce((n, i) => n + (i.span ?? 1), 0)
  return (
    <dl className="pg-info" style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}>
      {items.map((i, k) => (
        <div key={k} style={i.span ? { gridColumn: `span ${i.span}` } : undefined}><dt>{i.label}</dt><dd>{i.value === '' || i.value == null ? '-' : i.value}</dd></div>
      ))}
      {used % cols > 0 && <div style={{ gridColumn: `span ${cols - (used % cols)}` }} />}
    </dl>
  )
}

export function SectionTabs<K extends string>({ items, active, onSelect }: { items: { key: K; label: string }[]; active: K; onSelect: (k: K) => void }) {
  return (
    <nav className="pg-tabs" aria-label="Sections">
      {items.map((t) => <button key={t.key} type="button" aria-current={t.key === active} onClick={() => onSelect(t.key)}>{t.label}</button>)}
    </nav>
  )
}

export function FilterTags({ tags, onClear }: { tags: { label: string; clear: () => void }[]; onClear: () => void }) {
  if (!tags.length) return null
  return (
    <div className="pg-filters">
      <div>{tags.map((t) => <Tag key={t.label} closable onClose={(e) => { e.preventDefault(); t.clear() }}>{t.label}</Tag>)}</div>
      <Button type="primary" onClick={onClear}>Clear All</Button>
    </div>
  )
}

/** Label above a control, 24 + 8 + 32, 16 below. */
export function Field({ label, required, span, children }: { label: ReactNode; required?: boolean; span?: number; children: ReactNode }) {
  return <label className="pg-field" style={span ? { gridColumn: `span ${span}` } : undefined}><span>{required && <i>*</i>}{label}</span>{children}</label>
}

export function Card({ id, title, extra, children }: { id?: string; title: ReactNode; extra?: ReactNode; children: ReactNode }) {
  return <section id={id} className="pg-card"><h3 className="pg-h">{title}{extra != null && <small>{extra}</small>}</h3>{children}</section>
}
