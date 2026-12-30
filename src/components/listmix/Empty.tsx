// A listing's table without rows, see ./listMix `empty`. AntD keeps emptyText in the visible part of a scrolling table.
import { cloneElement, isValidElement, type ReactNode } from 'react'
import { Button, Tag, type ButtonProps } from 'antd'
import { CalendarOutlined, CloseOutlined, SearchOutlined } from '@ant-design/icons'
import type { EmptyProps } from './types'
import './empty.css'

/** A bus stop with an empty timetable. */
const BUS_STOP = (
  <svg className="tl-no-picture" width="136" height="80" viewBox="0 0 136 80" fill="none" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M4 78.5h128" stroke="#d9d9d9" />
    <g stroke="#8c8c8c">
      <path d="M50 20h70M55 20v58M115 20v58" fill="#fff" />
      <path d="M46 14h78v6H46z" fill="#f5f5f5" />
      <path d="M80 62h30M85 62v16M105 62v16" />
      <rect x="62" y="30" width="24" height="24" rx="2" fill="#fff" />
    </g>
    <path d="M67 37h14M67 42h14M67 47h8" stroke="#d9d9d9" />
    <path d="M24 28v50" stroke="#8c8c8c" />
    <circle cx="24" cy="17" r="11" fill="#e6f4ff" stroke="#1677ff" />
    <path d="M19 12.5h10v8H19zM19 17h10M21.5 20.5v1.5M26.5 20.5v1.5" stroke="#1677ff" />
  </svg>
)

/** Undefined keeps the table's own "No data". */
export function emptyOf({ look, noun, tags, onClearAll, create }: EmptyProps): ReactNode | undefined {
  if (!look) return undefined
  const line = <p className="tl-no-line">{onClearAll ? `No ${noun} match your search or filters` : `No ${noun} yet`}</p>
  if (look === 'text') return <div className="tl-no">{line}</div>

  if (look === 'left') return (
    <div className="tl-no tl-no-left">
      {line}
      {onClearAll && <Button type="link" onClick={onClearAll}>Clear Filter</Button>}
      {isValidElement<ButtonProps>(create) && create.type === Button ? cloneElement(create, { type: 'link', icon: undefined }) : create}
    </div>
  )

  const button = onClearAll ? <Button onClick={onClearAll}>Clear Filter</Button> : create
  if (look === 'icon') return (
    <div className="tl-no tl-no-strong">
      <span className="tl-no-icon" aria-hidden>{onClearAll ? <SearchOutlined /> : <CalendarOutlined />}</span>
      {line}
      {button}
    </div>
  )
  if (look === 'picture') return <div className="tl-no tl-no-strong">{BUS_STOP}{line}{button}</div>
  if (look === 'rows') return (
    <div className="tl-no tl-no-strong tl-no-ghost">
      <div className="tl-no-rows" aria-hidden>{[0, 1, 2].map((r) => <div key={r}>{[0, 1, 2, 3, 4, 5].map((c) => <i key={c} />)}</div>)}</div>
      {line}
      {button}
    </div>
  )
  return (
    <div className="tl-no tl-no-strong">
      {line}
      {!!tags.length && (
        <div className="tl-no-tags">
          {tags.map((t) => (
            <Tag key={t.text} closeIcon={<button type="button" aria-label={`Remove ${t.text}`}><CloseOutlined /></button>} onClose={(e) => { e.preventDefault(); t.clear() }}>
              <span>{t.text}</span>
            </Tag>
          ))}
        </div>
      )}
      {button}
    </div>
  )
}
