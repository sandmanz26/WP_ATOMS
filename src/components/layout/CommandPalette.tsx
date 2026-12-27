import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { SearchOutlined } from '@ant-design/icons'
import type { AppPage } from '@/App'
import { MENU, isGroup } from './menu'

interface Row { id: string; title: string; path: string; kind: 'List' | 'Create'; icon: React.ReactNode; page: AppPage }
interface Section { title: string; icon?: React.ReactNode; rows: Row[] }

const rowsOf = (l: { key: string; label: string; path: string; page: AppPage; create?: { path: string; page: AppPage }[] }, icon: React.ReactNode): Row[] => [
  { id: l.path, title: l.label, path: l.path, kind: 'List', icon, page: l.page },
  ...(l.create ?? []).map((c): Row => ({ id: c.path, title: l.label, path: c.path, kind: 'Create', icon, page: c.page })),
]

const SECTIONS: Section[] = [
  { title: 'Navigation', rows: MENU.flatMap((e) => (isGroup(e) ? [] : rowsOf(e, e.icon))) },
  ...MENU.filter(isGroup).map((g) => ({ title: g.label, icon: g.icon, rows: g.children.flatMap((c) => rowsOf(c, g.icon)) })),
]

/** UAT's "Search…" command palette: every word must appear in the page title, menu group or path. */
export default function CommandPalette({ open, onClose, onNavigate }: { open: boolean; onClose: () => void; onNavigate?: (p: AppPage) => void }) {
  const [q, setQ] = useState('')
  const [active, setActive] = useState(0)
  const list = useRef<HTMLDivElement>(null)

  const sections = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    return SECTIONS
      .map((s) => ({ ...s, rows: s.rows.filter((r) => words.every((w) => `${r.title} ${s.title} ${r.path} ${r.kind}`.toLowerCase().includes(w))) }))
      .filter((s) => s.rows.length)
  }, [q])
  const flat = sections.flatMap((s) => s.rows)

  useEffect(() => { if (open) { setQ(''); setActive(0) } }, [open])
  useEffect(() => { list.current?.querySelector('[aria-selected=true]')?.scrollIntoView({ block: 'nearest' }) }, [active])

  if (!open) return null
  const go = (r?: Row) => { if (r) { onNavigate?.(r.page); onClose() } }
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose()
    else if (e.key === 'ArrowDown') { e.preventDefault(); setActive((i) => Math.min(i + 1, flat.length - 1)) }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((i) => Math.max(i - 1, 0)) }
    else if (e.key === 'Enter') go(flat[active])
    else if (e.key === 'Tab') e.preventDefault()
  }

  return createPortal(
    <div className="cmdk-mask" onMouseDown={onClose}>
      <div className="cmdk" role="dialog" aria-modal="true" aria-label="Command menu" onMouseDown={(e) => e.stopPropagation()} onKeyDown={onKeyDown}>
        <div className="cmdk-input">
          <SearchOutlined />
          <input
            autoFocus
            role="combobox"
            aria-expanded
            aria-controls="cmdk-list"
            aria-activedescendant={flat[active] && `cmdk-${active}`}
            placeholder="Search pages (title, group, path)"
            value={q}
            onChange={(e) => { setQ(e.target.value); setActive(0) }}
          />
        </div>
        <div className="cmdk-list" id="cmdk-list" role="listbox" ref={list}>
          {flat.length === 0 && (
            <div className="cmdk-empty">
              <b>No results</b>
              <p>
                Search matches <strong>page title</strong>, <strong>sidebar group</strong>, and <strong>URL path</strong> (substring).
                Examples: <code>trip</code>, <code>fleet</code>, <code>service</code>. Add words to narrow: <code>trip create</code>.
              </p>
            </div>
          )}
          {sections.map((s) => (
            <div key={s.title}>
              <div className={s.icon ? 'cmdk-head has-icon' : 'cmdk-head'}>{s.icon && <i>{s.icon}</i>}{s.title}</div>
              {s.rows.map((r) => {
                const i = flat.indexOf(r)
                return (
                  <div key={r.id} id={`cmdk-${i}`} role="option" aria-selected={i === active} className="cmdk-row" onMouseMove={() => setActive(i)} onClick={() => go(r)}>
                    <span className="cmdk-icon">{r.icon}</span>
                    <span>
                      <span className="cmdk-title">{r.title}<em className={r.kind === 'Create' ? 'create' : undefined}>{r.kind}</em></span>
                      <span className="cmdk-path">{r.path}</span>
                    </span>
                  </div>
                )
              })}
            </div>
          ))}
        </div>
        <div className="cmdk-foot">
          <span><kbd>↑↓</kbd>move<kbd>↵</kbd>open</span>
          <span><kbd>esc</kbd>close<kbd>/</kbd>or<kbd>⌘K</kbd></span>
        </div>
      </div>
    </div>,
    document.body,
  )
}
