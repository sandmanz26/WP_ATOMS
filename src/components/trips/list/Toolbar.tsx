// Search, filter and page buttons above the Trips table, see ./listMix `bar`, `filter` and `buttons`.
// Three independent pieces: the filter way (./Filters), the page buttons, and the layout that places them.
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { Button, DatePicker, Dropdown, Input, Space, Tag, Tooltip, Typography } from 'antd'
import dayjs from 'dayjs'
import { CalendarOutlined, DownloadOutlined, DownOutlined, MoreOutlined, PlusOutlined, SearchOutlined, StopOutlined } from '@ant-design/icons'
import { useFilters } from './Filters'
import type { DateRange, ToolbarProps } from './types'
import './toolbar.css'

const { Text } = Typography

function PageButtons(p: ToolbarProps) {
  const create = <Button type="primary" icon={<PlusOutlined />} onClick={p.onCreate}>Create Trip</Button>
  const download = <Tooltip title="Download Trip"><Button aria-label="Download Trip" icon={<DownloadOutlined />} disabled={!p.canDownload} onClick={p.onDownload} /></Tooltip>
  const blackout = { key: 'blackout', label: 'Add Blackout Days', icon: <StopOutlined />, onClick: p.onBlackout }

  if (p.buttons === 'menu') {
    const items = [blackout, { key: 'download', label: 'Download Trip', icon: <DownloadOutlined />, disabled: !p.canDownload, onClick: p.onDownload }]
    return <>{create}<Dropdown menu={{ items }} trigger={['click']} placement="bottomRight"><Button aria-label="More actions" icon={<MoreOutlined />} /></Dropdown></>
  }
  if (p.buttons === 'joined') {
    return (
      <>
        {download}
        <Space.Compact>
          {create}
          <Dropdown menu={{ items: [blackout] }} trigger={['click']} placement="bottomRight"><Button type="primary" aria-label="More actions" icon={<DownOutlined style={{ fontSize: 12 }} />} /></Dropdown>
        </Space.Compact>
      </>
    )
  }
  if (p.buttons === 'icons') return <><Tooltip title="Add Blackout Days"><Button aria-label="Add Blackout Days" icon={<StopOutlined />} onClick={p.onBlackout} /></Tooltip>{download}{create}</>
  if (p.buttons === 'group') {
    return (
      <>
        <Space.Compact>
          <Button onClick={p.onBlackout}>Add Blackout Days</Button>
          <Button disabled={!p.canDownload} onClick={p.onDownload}>Download Trip</Button>
        </Space.Compact>
        {create}
      </>
    )
  }
  if (p.buttons === 'float') {
    // On the body: the joined bar cuts what stands outside it. The empty mark makes room at the end of the page.
    return <>{download}<Button onClick={p.onBlackout}>Add Blackout Days</Button><i className="tl-float-room" hidden />{createPortal(<div className="tl-float">{create}</div>, document.body)}</>
  }
  return <>{download}<Button type={p.buttons === 'text' ? 'link' : undefined} onClick={p.onBlackout}>Add Blackout Days</Button>{create}</>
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
  const filter = useFilters(p)
  const [ref, stuck] = useStuck(p.look === 'sticky')
  // Compact: a field stays open while it is used or filled.
  const [shown, setShown] = useState<'search' | 'dates' | null>(null)
  const dates = <DatePicker.RangePicker value={p.updated} placeholder={['Start of time', dayjs().format('DD MMM YYYY')]} onChange={(v) => p.onUpdated(v as DateRange)} />
  const search = { placeholder: 'Search for Trips', allowClear: true, value: p.search, onChange: (e: { target: { value: string } }) => p.onSearch(e.target.value) }
  // Filters added one by one already show their value and a remove button.
  const own = p.filter === 'add' ? p.tags.filter((t) => !p.fields.some((f) => f.on && t.text.startsWith(`${f.label}: `))) : p.tags
  const tags = own.map((t) => <Tag key={t.text} closable onClose={(e) => { e.preventDefault(); t.clear() }} style={{ margin: 0 }}>{t.text}</Tag>)
  // After a batch change the design shows only Clear Filter, without a tag.
  const anyTag = own.length > 0 || p.only

  if (!p.look) {
    return (
      <>
        {/* With the highlights it takes two rows: page buttons beside them, search and filter below. */}
        {p.lead && <div className="tl-line is-first"><div className="tl-lead">{p.lead}</div><div className="tl-buttons"><PageButtons {...p} /></div></div>}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end', gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
          <Text style={{ fontSize: 14 }}>Last Updated :</Text>
          {dates}
          <Input {...search} style={{ width: 222 }} />
          {filter.button}
          {!p.lead && <PageButtons {...p} />}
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

  const buttons = <div className="tl-buttons"><PageButtons {...p} /></div>
  const lead = p.lead && <div className="tl-lead">{p.lead}</div>
  const dated = <span className="tl-dates"><span>Last Updated</span>{dates}</span>
  const find = <div className="tl-find"><Input {...search} className="tl-search" />{dated}{filter.button}</div>

  const rows = () => {
    if (p.look === 'search') {
      return (
        <>
          <div className="tl-line"><Input {...search} className="tl-search" prefix={<SearchOutlined />} />{buttons}</div>
          <div className="tl-line tl-quiet">{lead}{dated}{filter.button}</div>
        </>
      )
    }
    if (p.look === 'count') return <div className={lead ? 'tl-line has-lead' : 'tl-line'}><h2 className="tl-total" aria-live="polite">{p.total} {p.total === 1 ? 'trip' : 'trips'}</h2>{lead}{find}{buttons}</div>
    if (p.look === 'compact') {
      const close = () => setShown(null)
      return (
        <div className="tl-line">
          {lead}
          <div className="tl-find">
            {shown === 'search' || p.search
              ? <Input {...search} className="tl-search" autoFocus={shown === 'search'} onFocus={() => setShown('search')} onBlur={close} />
              : <Tooltip title="Search for Trips"><Button aria-label="Search for Trips" icon={<SearchOutlined />} onClick={() => setShown('search')} /></Tooltip>}
            {shown === 'dates' || p.updated
              ? <span className="tl-dates"><span>Last Updated</span><DatePicker.RangePicker {...dates.props} autoFocus={shown === 'dates'} defaultOpen={shown === 'dates'} onOpenChange={(o: boolean) => { if (!o) close() }} /></span>
              : <Tooltip title="Last Updated"><Button aria-label="Last Updated" icon={<CalendarOutlined />} onClick={() => setShown('dates')} /></Tooltip>}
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
      {/* A link, so that Create Trip stays the only blue button. */}
      {anyTag && <div className="tl-tags">{tags}<Button type="link" size="small" onClick={p.onClearAll}>Clear Filter</Button></div>}
    </div>
  )
}
