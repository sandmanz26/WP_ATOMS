// "<id>'s Change History" drawer (QUO-26). Opened from the Actions menu; when the
// quotation drawer is open it stacks on top of it and pushes it left.

import { useMemo, useState } from 'react'
import { Button, DatePicker, Drawer, Input, Popover, Select } from 'antd'
import { CheckCircleOutlined, CloseOutlined, FilterOutlined, SearchOutlined } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import { fmtHistoryStamp, type Quotation } from './quotationData'

const { RangePicker } = DatePicker

export default function ChangeHistoryDrawer({ quotation, open, onClose }: { quotation: Quotation; open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('')
  const [range, setRange] = useState<[Dayjs, Dayjs] | null>(null)
  const [kind, setKind] = useState<string[]>([])

  const items = useMemo(() => {
    const s = q.trim().toLowerCase()
    return [...quotation.history]
      .filter((h) => !s || [h.title, h.by, ...h.from, ...h.to].some((t) => t.toLowerCase().includes(s)))
      .filter((h) => !range || (!dayjs(h.on).isBefore(range[0], 'day') && !dayjs(h.on).isAfter(range[1], 'day')))
      .filter((h) => !kind.length || kind.includes(h.kind))
  }, [quotation.history, q, range, kind])

  return (
    <Drawer open={open} onClose={onClose} width={600} closable={false} destroyOnHidden styles={{ body: { padding: '24px 24px' } }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 }}>
        <div style={{ fontSize: 20, lineHeight: '28px', fontWeight: 700, color: '#393e46' }}>{quotation.id}&apos;s Change History</div>
        <Button type="text" aria-label="Close" icon={<CloseOutlined style={{ fontSize: 16 }} />} onClick={onClose} style={{ color: '#595959' }} />
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 22 }}>
        <Input
          prefix={<SearchOutlined style={{ color: '#595959' }} />} placeholder="Search for changes" allowClear
          value={q} onChange={(e) => setQ(e.target.value)} style={{ width: 242 }}
        />
        <RangePicker placeholder={['Start Date', 'End Date']} value={range} onChange={(v) => setRange(v as [Dayjs, Dayjs] | null)} style={{ width: 264 }} />
        <Popover
          trigger="click" placement="bottomRight" arrow={false}
          content={(
            <div style={{ width: 240 }}>
              <div style={{ fontSize: 14, marginBottom: 6 }}>Change Type</div>
              <Select
                mode="multiple" allowClear style={{ width: '100%' }} placeholder="Select change type" value={kind} onChange={setKind}
                options={[{ value: 'create', label: 'Create' }, { value: 'update', label: 'Update' }]}
              />
            </div>
          )}
        >
          <Button aria-label="Filter changes" icon={<FilterOutlined />} style={kind.length ? { borderColor: '#1677ff', color: '#1677ff' } : undefined} />
        </Popover>
      </div>

      <div style={{ marginTop: 15 }}>
        {items.map((h, i) => (
          <div key={i} style={{ display: 'flex' }}>
            <div style={{ width: 248, flexShrink: 0, textAlign: 'right', fontSize: 12, lineHeight: '20px' }}>
              <div style={{ color: 'rgba(0,0,0,0.65)' }}>{fmtHistoryStamp(h.on)}</div>
              <div style={{ fontWeight: 700, color: '#262626' }}>{h.by}</div>
            </div>
            <div style={{ width: 48, flexShrink: 0, position: 'relative' }}>
              <span
                style={{
                  position: 'absolute', left: 23, top: 5, width: 10, height: 10, borderRadius: '50%', background: '#fff',
                  border: `2px solid ${h.kind === 'create' ? '#52c41a' : '#faad14'}`,
                }}
              />
              {i < items.length - 1 && <span style={{ position: 'absolute', left: 27, top: 19, bottom: 4, width: 2, background: '#f0f0f0' }} />}
            </div>
            <div style={{ flex: 1, paddingBottom: 32, fontSize: 12, lineHeight: '20px', color: '#262626' }}>
              <div style={{ fontSize: 14, fontWeight: 700, lineHeight: '20px', marginBottom: 8 }}>{h.title}</div>
              <div style={{ marginBottom: 4 }}>From: {h.from.length ? '' : '-'}</div>
              {h.from.map((l) => <div key={l}>{l}</div>)}
              <div style={{ margin: '4px 0 2px' }}>To:</div>
              {h.to.map((l) => <div key={l}>{l}</div>)}
            </div>
          </div>
        ))}
        <div style={{ textAlign: 'center', fontSize: 12, color: '#1677ff', marginTop: 8 }}>
          <CheckCircleOutlined style={{ marginRight: 4 }} />
          All {items.length} items loaded
        </div>
      </div>
    </Drawer>
  )
}
