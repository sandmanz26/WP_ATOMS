// Search, filter and page buttons above a listing's table, see ./listMix `bar`, `filter` and `buttons`.
// Three independent pieces: the filter way (./Filters), the page buttons, and the layout that places them. The original
// layout here is the one of Trips; the other modules keep theirs in ../uat.
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Button, DatePicker, Dropdown, Input, Space, Tag, Tooltip, Typography } from 'antd'
import { CalendarOutlined, DownOutlined, MoreOutlined, SearchOutlined } from '@ant-design/icons'
import type { ListMix } from './listMix'
import type { PageAction, ToolbarProps } from './types'
import './toolbar.css'

const { Text } = Typography

/** The page's buttons in the way of ./listMix `buttons`. `primary` is the main one; `actions` are the others. */
export function PageButtons({ look, primary, actions }: { look: ListMix['buttons']; primary?: ReactNode; actions: PageAction[] }) {
  const quiet = actions.filter((a) => a.quiet)
  const loud = actions.filter((a) => !a.quiet)
  const icon = (a: PageAction) => <Tooltip key={a.key} title={a.label}><Button aria-label={a.label} icon={a.icon} disabled={a.disabled} onClick={a.onClick} /></Tooltip>
  const word = (a: PageAction, type?: 'link') => <Button key={a.key} type={type} disabled={a.disabled} onClick={a.onClick}>{a.label}</Button>
  const items = (list: PageAction[]) => list.map(({ quiet: _, ...a }) => a)

  if (look === 'menu' && actions.length) return <>{primary}<Dropdown menu={{ items: items([...loud, ...quiet]) }} trigger={['click']} placement="bottomRight"><Button aria-label="More actions" icon={<MoreOutlined />} /></Dropdown></>
  if (look === 'joined' && primary && loud.length) {
    return (
      <>
        {quiet.map(icon)}
        <Space.Compact>
          {primary}
          <Dropdown menu={{ items: items(loud) }} trigger={['click']} placement="bottomRight"><Button type="primary" aria-label="More actions" icon={<DownOutlined style={{ fontSize: 12 }} />} /></Dropdown>
        </Space.Compact>
      </>
    )
  }
  if (look === 'icons') return <>{loud.map((a) => (a.icon ? icon(a) : word(a)))}{quiet.map(icon)}{primary}</>
  if (look === 'group') return <>{actions.length > 0 && <Space.Compact>{[...loud, ...quiet].map((a) => word(a))}</Space.Compact>}{primary}</>
  if (look === 'float' && primary) {
    // On the body: the joined bar cuts what stands outside it. The empty mark makes room at the end of the page.
    return <>{quiet.map(icon)}{loud.map((a) => word(a))}<i className="tl-float-room" hidden />{createPortal(<div className="tl-float">{primary}</div>, document.body)}</>
  }
  return <>{quiet.map(icon)}{loud.map((a) => word(a, look === 'text' ? 'link' : undefined))}{primary}</>
}

/** True while the sticky bar is held at the top, to lift it off the rows. */
function useStuck(on: boolean) {
  const ref = useRef<HTMLDivElement>(null)
  const [stuck, setStuck] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!on || !el) return
    const check = () => setStuck(el.getBoundingClientRect().top <= (parseFloat(getComputedStyle(el).top) || 0) + 0.5)
    check()
    window.addEventListener('scroll', check, { passive: true })
    return () => { window.removeEventListener('scroll', check); setStuck(false) }
  }, [on])
  return [ref, stuck] as const
}

export function Toolbar(p: ToolbarProps) {
  const { filter, tags: own, lead: cards } = p
  const [ref, stuck] = useStuck(p.look === 'sticky')
  // Compact: a field stays open while it is used or filled.
  const [shown, setShown] = useState<'search' | 'dates' | null>(null)
  const pick = (more?: object) => p.dates && <DatePicker.RangePicker value={p.dates.value} placeholder={p.dates.placeholder} format={p.dates.format} onChange={(v) => p.dates!.onChange(v)} {...more} />
  const search = p.search && { placeholder: p.search.placeholder, allowClear: true, value: p.search.value, onChange: (e: { target: { value: string } }) => p.search!.onChange(e.target.value) }
  const tags = own.map((t) => <Tag key={t.text} closable onClose={(e) => { e.preventDefault(); t.clear() }} style={{ margin: 0 }}>{t.text}</Tag>)
  // After a batch change the design shows only Clear Filter, without a tag.
  const anyTag = own.length > 0 || !!p.only

  if (!p.look) {
    return (
      <>
        {/* With the highlights it takes two rows: page buttons beside them, search and filter below. */}
        {cards && <div className="tl-line is-first"><div className="tl-lead">{cards}</div><div className="tl-buttons">{p.children}</div></div>}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
          {p.dates && <Text style={{ fontSize: 14 }}>{p.dates.label} :</Text>}
          {pick()}
          {p.before}
          {search && <Input {...search} style={{ width: 222 }} />}
          {filter.button}
          {!cards && p.children}
        </div>
        {filter.below}
        {anyTag && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
            <div style={{ flex: 1, display: 'flex', gap: 8, flexWrap: 'wrap' }}>{tags}</div>
            <Button type="primary" onClick={p.onClearAll}>Clear Filter</Button>
          </div>
        )}
      </>
    )
  }

  const buttons = p.children && <div className="tl-buttons">{p.children}</div>
  const lead = cards && <div className="tl-lead">{cards}</div>
  const dated = p.dates && <span className="tl-dates"><span>{p.dates.label}</span>{pick()}</span>
  const find = <div className="tl-find">{search && <Input {...search} className="tl-search" />}{dated}{p.before}{filter.button}</div>

  const rows = () => {
    if (p.look === 'search') {
      return (
        <>
          <div className="tl-line">{search && <Input {...search} className="tl-search" prefix={<SearchOutlined />} />}{buttons}</div>
          <div className="tl-line tl-quiet">{lead}{dated}{p.before}{filter.button}</div>
        </>
      )
    }
    if (p.look === 'count') return <div className={lead ? 'tl-line has-lead' : 'tl-line'}><h2 className="tl-total" aria-live="polite">{p.title}</h2>{lead}{find}{buttons}</div>
    if (p.look === 'compact') {
      const close = () => setShown(null)
      return (
        <div className="tl-line">
          {lead}
          <div className="tl-find">
            {search && (shown === 'search' || p.search?.value
              ? <Input {...search} className="tl-search" autoFocus={shown === 'search'} onFocus={() => setShown('search')} onBlur={close} />
              : <Tooltip title={p.search?.placeholder}><Button aria-label={p.search?.placeholder} icon={<SearchOutlined />} onClick={() => setShown('search')} /></Tooltip>)}
            {p.dates && (shown === 'dates' || p.dates.value
              ? <span className="tl-dates"><span>{p.dates.label}</span>{pick({ autoFocus: shown === 'dates', defaultOpen: shown === 'dates', onOpenChange: (o: boolean) => { if (!o) close() } })}</span>
              : <Tooltip title={p.dates.label}><Button aria-label={p.dates.label} icon={<CalendarOutlined />} onClick={() => setShown('dates')} /></Tooltip>)}
            {p.before}
            {filter.button}
          </div>
          {buttons}
        </div>
      )
    }
    // With the highlights there is no room for one line: they share the first with the page buttons.
    return p.look === 'two' || lead ? <><div className="tl-line">{lead}{buttons}</div>{find}</> : <div className="tl-line">{find}{buttons}</div>
  }
  return (
    <div ref={ref} className={`tl-bar is-${p.look}${stuck ? ' is-stuck' : ''}`}>
      {rows()}
      {filter.below}
      {/* A link, so that the main button stays the only blue button. */}
      {anyTag && <div className="tl-tags">{tags}<Button type="link" size="small" onClick={p.onClearAll}>Clear Filter</Button></div>}
    </div>
  )
}
