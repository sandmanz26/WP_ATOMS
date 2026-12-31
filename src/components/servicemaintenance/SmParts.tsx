// Parts shared by the Service & Maintenance details page and form: checklist cards,
// tyre cards, scroll-following section tabs, the confirm dialog.

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { Button, Modal } from 'antd'
import {
  ApiOutlined, BulbOutlined, CarOutlined, CloudOutlined, ControlOutlined, DashboardOutlined, EditOutlined, ExclamationCircleFilled,
  EyeOutlined, FilterOutlined, FireOutlined, FormatPainterOutlined, NodeIndexOutlined, SearchOutlined, SettingOutlined,
  ThunderboltOutlined, ToolOutlined, ExperimentOutlined, AimOutlined, BorderOutlined,
} from '@ant-design/icons'

export const ICONS: Record<string, ReactNode> = {
  'Air Conditioning': <CloudOutlined />, 'Air System': <ApiOutlined />, 'Auto Transmission': <NodeIndexOutlined />,
  'Body / Furnishing': <FormatPainterOutlined />, Clutch: <ControlOutlined />, 'Cooling System': <BorderOutlined />,
  'Electrical & Lighting System': <BulbOutlined />, Engine: <ThunderboltOutlined />, 'Exhaust System': <FireOutlined />,
  'Fuel System': <ExperimentOutlined />, 'Instrument Panel': <DashboardOutlined />, 'Lubrication / Filter': <FilterOutlined />,
  'Road Test': <CarOutlined />, 'Smoke Check': <SearchOutlined />, 'Steering & Suspension': <AimOutlined />,
  'Transmission System': <SettingOutlined />,
}

export function ChecklistCard({ name, count, mode, onClick }: { name: string; count: number; mode: 'view' | 'edit'; onClick?: () => void }) {
  return (
    <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, background: '#fafafa', padding: '12px 12px 14px', height: 112, position: 'relative' }}>
      <span style={{ width: 28, height: 28, borderRadius: 14, background: '#e6f4ff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, color: '#1f1f1f' }}>
        {ICONS[name] ?? <ToolOutlined />}
      </span>
      <Button
        type="text" size="small" aria-label={`${mode === 'view' ? 'View' : 'Edit'} ${name}`} onClick={onClick}
        icon={mode === 'view' ? <EyeOutlined /> : <EditOutlined />} style={{ position: 'absolute', top: 14, right: 8, color: '#8c8c8c' }}
      />
      <div style={{ fontSize: 14, lineHeight: '22px', fontWeight: 500, marginTop: 13, color: 'rgba(0,0,0,0.88)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{name}</div>
      <div style={{ fontSize: 12, lineHeight: '18px', color: '#8c8c8c', marginTop: 1 }}>{count} item selected</div>
    </div>
  )
}

/** Tyre card: what is inside is below the fold in every screenshot (assumption: tread depth and condition). */
export function TyreCard({ name, children }: { name: string; children?: ReactNode }) {
  return (
    <div style={{ border: '1px solid #f0f0f0', borderRadius: 8, padding: '12px 14px', minHeight: 120 }}>
      <div style={{ fontSize: 12, lineHeight: '18px', fontWeight: 700, marginBottom: 10 }}>{name}</div>
      {children ?? (
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12 }}>
          <div><div style={{ color: '#8c8c8c' }}>Tread Depth (mm)</div><div style={{ fontWeight: 600 }}>-</div></div>
          <div><div style={{ color: '#8c8c8c' }}>Condition</div><div style={{ fontWeight: 600 }}>-</div></div>
        </div>
      )}
    </div>
  )
}

export const subHeading = (text: ReactNode) => <h3 className="smx-h3">{text}</h3>

/** Section tabs over a scroll container whose children carry data-section. */
export function useSections(keys: string[], initial?: string) {
  const [active, setActive] = useState(initial ?? keys[0])
  const scroller = useRef<HTMLDivElement>(null)
  const clicked = useRef<string | null>(null)
  const block = (key: string) => scroller.current?.querySelector<HTMLElement>(`[data-section="${key}"]`)

  const jump = (key: string, smooth = true) => {
    const el = scroller.current
    const b = block(key)
    if (!el || !b) return
    clicked.current = key
    setActive(key)
    el.scrollTo({ top: key === keys[0] ? 0 : b.offsetTop - el.offsetTop, behavior: smooth ? 'smooth' : 'auto' })
  }
  const follow = () => {
    const el = scroller.current
    if (!el) return
    const atEnd = el.scrollTop + el.clientHeight >= el.scrollHeight - 2 && el.scrollTop > 0
    if (atEnd && clicked.current) { setActive(clicked.current); return }
    const passed = keys.filter((k) => { const b = block(k); return b && b.offsetTop - el.offsetTop <= el.scrollTop + 40 })
    setActive(passed[passed.length - 1] ?? keys[0])
  }
  useEffect(() => {
    if (initial && initial !== keys[0]) jump(initial, false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])
  return { active, scroller, jump, follow, release: () => { clicked.current = null } }
}

/** The warning dialog of SM-DEL-01: title with a warning icon, Cancel left, Confirm right. */
export function ConfirmDialog({ open, title, text, confirmText = 'Confirm', danger, onCancel, onConfirm }: {
  open: boolean; title: string; text: ReactNode; confirmText?: string; danger?: boolean; onCancel: () => void; onConfirm: () => void
}) {
  return (
    <Modal open={open} onCancel={onCancel} footer={null} width={520} style={{ top: 100 }} styles={{ content: { padding: '20px 24px 20px' } }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 16, lineHeight: '24px', fontWeight: 600, paddingRight: 24 }}>
        <ExclamationCircleFilled style={{ color: '#faad14', fontSize: 16 }} />{title}
      </div>
      <div style={{ fontSize: 14, lineHeight: '20px', marginTop: 6, color: 'rgba(0,0,0,0.88)' }}>{text}</div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 32 }}>
        <Button onClick={onCancel}>Cancel</Button>
        <Button type="primary" danger={danger} onClick={onConfirm} style={danger ? { background: '#ff4d4f' } : undefined}>{confirmText}</Button>
      </div>
    </Modal>
  )
}
