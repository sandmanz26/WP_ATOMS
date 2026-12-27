// The highlight cards above the Trips table, see ./listMix `cards` and `hover`.
import { ArrowRightOutlined, CalendarOutlined, CloseOutlined, FileSearchOutlined, UserAddOutlined } from '@ant-design/icons'
import type { ReactNode } from 'react'
import type { HighlightKey } from '../tripsData'
import type { CardsProps } from './types'
import './cards.css'

const ICONS: Record<HighlightKey, ReactNode> = { unassigned: <UserAddOutlined />, review: <FileSearchOutlined />, ending: <CalendarOutlined /> }

export function Cards({ look, hover, items, active: picked, total, onPick }: CardsProps) {
  const arrow = hover === 'arrow' && <ArrowRightOutlined aria-hidden className="tl-card-arrow" />
  if (look) {
    const small = look === 'slim' || look === 'bar' || look === 'line' || look === 'tabs'
    const labelFirst = small && look !== 'line'
    return (
      <div role="group" aria-label="Highlights" className={`tl-cards tl-cards-${look}`} data-hover={hover}>
        {look === 'tabs' && (
          <button type="button" aria-pressed={!picked} onClick={() => picked && onPick(picked)} className="tl-card">
            <span className="tl-card-label">All</span><span className="tl-card-count">{total}</span>{picked && arrow}
          </button>
        )}
        {items.map((h) => {
          const on = picked === h.key
          return (
            <button key={h.key} type="button" aria-pressed={on} onClick={() => onPick(h.key)} className={`tl-card${h.count ? '' : ' tl-card-zero'}`}>
              {look === 'icon' && <span className="tl-card-icon">{ICONS[h.key]}</span>}
              {labelFirst
                ? <><span className="tl-card-label">{h.label}</span><span className="tl-card-count">{h.count}</span></>
                : <span className="tl-card-text"><span className="tl-card-count">{h.count}{look === 'share' && <span className="tl-card-of"> of {total}</span>}</span><span className="tl-card-label">{h.label}</span>{look === 'peek' && h.count > 0 && h.first && <span className="tl-card-first">{h.first}</span>}</span>}
              {look === 'share' && <span className="tl-card-track"><span style={{ width: `${total ? (h.count / total) * 100 : 0}%` }} /></span>}
              {!on && arrow}
              {on && look !== 'tabs' && <span className="tl-card-clear"><CloseOutlined aria-hidden />{small ? <span className="tl-card-sr">Clear</span> : 'Clear'}</span>}
            </button>
          )
        })}
      </div>
    )
  }
  return (
    <div className={hover && 'tl-cards-own'} data-hover={hover} style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 16, marginBottom: 24 }}>
      {items.map((h) => {
        const active = picked === h.key
        return (
          <button
            key={h.key} type="button" aria-pressed={active} onClick={() => onPick(h.key)}
            style={{ background: '#fff', border: `1px solid ${active ? '#1677ff' : '#f0f0f0'}`, borderRadius: 8, padding: '8px 16px 0', textAlign: 'left', cursor: 'pointer', font: 'inherit' }}
          >
            <span style={{ display: 'block', fontSize: 30, lineHeight: '38px', fontWeight: 600 }}>{h.count}</span>
            <span style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#8c8c8c', paddingBottom: 8, borderBottom: '1px solid #f0f0f0' }}>{h.label}</span>
            <span style={{ display: 'block', fontSize: 12, color: '#1677ff', padding: '6px 0' }}>{active ? 'Clear' : 'Filter'}</span>
            {arrow}
          </button>
        )
      })}
    </div>
  )
}
