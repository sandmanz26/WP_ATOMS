// The filter ways of the Trips toolbar, see ./listMix `filter`. `button` stands in the toolbar, `below` under it.
import { cloneElement, isValidElement, useState, type ReactElement, type ReactNode } from 'react'
import { Button, Drawer, Dropdown, Modal, Popover, Typography } from 'antd'
import { CloseOutlined, DownOutlined, FilterOutlined, PlusOutlined } from '@ant-design/icons'
import type { FilterField, ToolbarProps } from './types'

const { Text } = Typography
const ALWAYS = ['customer', 'booking', 'driver', 'status']

const Field = ({ f }: { f: FilterField }) => (
  <div className={f.date ? 'tl-field is-date' : 'tl-field'}><span className="tl-field-label">{f.label}</span>{f.control}</div>
)
type Control = ReactElement<{ placeholder?: string; variant?: 'borderless'; defaultOpen?: boolean; autoFocus?: boolean; value?: unknown; onChange?: (v: unknown) => void }>
const withProps = (f: FilterField, props: Control['props']) => (isValidElement(f.control) ? cloneElement(f.control as Control, props) : f.control)
/** Values picked; a date range is one. */
const picked = (f: FilterField) => { const v = (f.control as Control).props?.value; return !f.on ? 0 : !f.date && Array.isArray(v) ? v.length : 1 }
const empty = (f: FilterField) => (f.control as Control).props?.onChange?.(f.date ? null : [])
const GROUPS = [['Trip', ['customer', 'booking', 'tripType', 'routeType', 'status']], ['Schedule', ['start', 'futureEdit']], ['People and vehicle', ['owner', 'vehicle', 'driver']]] as const
const Count = ({ n }: { n: number }) => (n > 0 ? <span className="tl-count" aria-label={`${n} active`}>{n}</span> : null)

export function useFilters(p: ToolbarProps): { button: ReactNode; below: ReactNode } {
  // Which way is open, not just "open": another way picked in the panel starts closed.
  const way = p.filter ?? 'popover'
  const [openWay, setOpenWay] = useState<string | null>(null)
  /** Filters the user added one by one (`add`); one with a value shows in any case. */
  const [added, setAdded] = useState<string[]>([])
  const open = openWay === way
  const setOpen = (o: boolean) => setOpenWay(o ? way : null)
  const count = p.fields.filter((f) => f.on).length
  const clear = <Button disabled={!count} onClick={p.onClearFields}>Clear all filters</Button>
  const face = (label: string) => ({
    icon: <FilterOutlined />, className: `tl-filter${open || count ? ' is-on' : ''}`, 'aria-expanded': open,
    children: <>{label}<Count n={count} /></>,
  })

  if (p.filter === 'drawer') {
    return {
      below: null,
      button: (
        <>
          <Button {...face('Filter')} onClick={() => setOpen(true)} />
          <Drawer
            title="Filter" placement="right" width={400} open={open} onClose={() => setOpen(false)}
            footer={<div className="tl-drawer-foot">{clear}<Button type="primary" onClick={() => setOpen(false)}>Done</Button></div>}
          >
            <div className="tl-fields is-one">{p.fields.map((f) => <Field key={f.key} f={f} />)}</div>
          </Drawer>
        </>
      ),
    }
  }
  if (p.filter === 'panel') {
    return {
      button: <Button {...face('Filter')} aria-controls="tl-panel" onClick={() => setOpen(!open)} />,
      below: open && (
        <section id="tl-panel" className="tl-panel" aria-label="Filter">
          <div className="tl-fields">{p.fields.map((f) => <Field key={f.key} f={f} />)}</div>
          <div className="tl-panel-foot">{clear}<Button onClick={() => setOpen(false)}>Close</Button></div>
        </section>
      ),
    }
  }
  if (p.filter === 'row') {
    const rest = p.fields.filter((f) => !ALWAYS.includes(f.key))
    const more = <div className="tl-more"><div className="tl-fields is-two">{rest.map((f) => <Field key={f.key} f={f} />)}</div>{clear}</div>
    return {
      button: null,
      below: (
        <div className="tl-frow">
          {ALWAYS.flatMap((k) => p.fields.filter((f) => f.key === k)).map((f) => <div key={f.key} className="tl-frow-item">{withProps(f, { placeholder: f.label })}</div>)}
          <Popover content={more} trigger="click" open={open} onOpenChange={setOpen} placement="bottomRight" arrow={false}><Button {...face('More filters')} /></Popover>
        </div>
      ),
    }
  }

  if (p.filter === 'pills') {
    return {
      button: null,
      below: (
        <div className="tl-pills">
          {p.fields.map((f) => (
            <Popover key={f.key} trigger="click" placement="bottomLeft" arrow={false} content={<div className="tl-pill-pop"><Field f={{ ...f, date: false }} /></div>}>
              <Button className={f.on ? 'tl-pill is-on' : 'tl-pill'}>{f.label}<Count n={picked(f)} /><DownOutlined /></Button>
            </Popover>
          ))}
          {count > 0 && <Button type="link" onClick={p.onClearFields}>Clear all filters</Button>}
        </div>
      ),
    }
  }
  if (p.filter === 'add') {
    const shown = [...added, ...p.fields.filter((f) => f.on && !added.includes(f.key)).map((f) => f.key)].flatMap((k) => p.fields.filter((f) => f.key === k))
    const items = p.fields.filter((f) => !shown.includes(f)).map((f) => ({ key: f.key, label: f.label }))
    return {
      button: (
        <Dropdown menu={{ items, onClick: ({ key }) => setAdded([...added, key]) }} trigger={['click']} disabled={!items.length}>
          <Button icon={<PlusOutlined />} className={count ? 'tl-filter is-on' : 'tl-filter'}>Add filter<Count n={count} /></Button>
        </Dropdown>
      ),
      below: shown.length > 0 && (
        <div className="tl-pills">
          {shown.map((f) => (
            <div key={f.key} className={f.date ? 'tl-added is-date' : 'tl-added'}>
              <span>{f.label}</span>
              {/* Just added: its choices open at once. */}
              {withProps(f, { variant: 'borderless', ...(f.date ? {} : { placeholder: 'Any' }), ...(f.on ? {} : { defaultOpen: true, autoFocus: true }) })}
              <Button type="text" size="small" icon={<CloseOutlined />} aria-label={`Remove ${f.label}`} onClick={() => { setAdded(added.filter((k) => k !== f.key)); if (f.on) empty(f) }} />
            </div>
          ))}
          {count > 0 && <Button type="link" onClick={() => { setAdded([]); p.onClearFields() }}>Clear all filters</Button>}
        </div>
      ),
    }
  }
  if (p.filter === 'groups') {
    const body = (
      <div className="tl-groups">
        {GROUPS.map(([name, keys]) => (
          <section key={name} aria-label={name}>
            <h4>{name}</h4>
            <div className={name === 'Schedule' ? 'is-half' : undefined}>{keys.flatMap((k) => p.fields.filter((f) => f.key === k)).map((f) => <Field key={f.key} f={{ ...f, date: false }} />)}</div>
          </section>
        ))}
        <div className="tl-groups-foot">{clear}</div>
      </div>
    )
    return { below: null, button: <Popover content={body} trigger="click" open={open} onOpenChange={setOpen} placement="bottom" arrow={false}><Button {...face('Filter')} /></Popover> }
  }
  if (p.filter === 'dialog') {
    return {
      below: null,
      button: (
        <>
          <Button {...face('Filter')} onClick={() => setOpen(true)} />
          <Modal title="Filter" width={640} open={open} onCancel={() => setOpen(false)} footer={<div className="tl-dialog-foot">{clear}<Button type="primary" onClick={() => setOpen(false)}>Done</Button></div>}>
            <div className="tl-fields is-two tl-dialog">{[...p.fields.filter((f) => !f.date), ...p.fields.filter((f) => f.date)].map((f) => <Field key={f.key} f={{ ...f, date: false }} />)}</div>
          </Modal>
        </>
      ),
    }
  }

  const content = (
    <div style={{ width: 700 }}>
      <Text strong style={{ fontSize: 16, display: 'block', marginBottom: 16 }}>Filter</Text>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, minmax(0, 1fr))', gap: 16, marginBottom: 16 }}>
        {p.fields.map((f) => <div key={f.key} style={{ gridColumn: `span ${f.date ? 6 : 3}`, minWidth: 0 }}><Text style={{ fontSize: 13, display: 'block', marginBottom: 6 }}>{f.label}</Text>{f.control}</div>)}
      </div>
      <Button onClick={p.onClearFields}>Clear all filters</Button>
    </div>
  )
  return {
    below: null,
    button: (
      <Popover content={content} trigger="click" open={open} onOpenChange={setOpen} placement="bottomRight" arrow={false}>
        <Button aria-label="Filter" icon={<FilterOutlined />} style={open || p.tags.length > 0 ? { borderColor: '#1677ff', color: '#1677ff' } : undefined} />
      </Popover>
    ),
  }
}
