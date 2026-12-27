// Pages below the Trips table, see ./listMix `pager`. With `more` TripsPage shows the rows of every page up to `page`.
import { useEffect, useState } from 'react'
import { Button, Input, Pagination, Select } from 'antd'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import PaginationBar from '../../leave/PaginationBar'
import type { PagerProps } from './types'
import './pager.css'

const SIZES = [10, 20, 50]

/** Enter opens the page; a number past the end opens the last one. */
function GoTo({ last, onPage }: { last: number; onPage: (p: number) => void }) {
  const [v, setV] = useState('')
  const go = () => { if (Number(v)) onPage(Math.min(Number(v), last)); setV('') }
  return <label className="tl-pg-goto">Go to page<Input inputMode="numeric" value={v} onChange={(e) => setV(e.target.value.replace(/\D/g, ''))} onPressEnter={go} onBlur={() => setV('')} /></label>
}

export function Pager({ look, page, pageSize, total, onPage, onPageSize }: PagerProps) {
  const last = Math.max(1, Math.ceil(total / pageSize))
  // The list can get shorter while a later page is open.
  useEffect(() => { if (look && page > last) onPage(last) }, [look, page, last])
  if (!look) return <PaginationBar noun="Trip" page={page} pageSize={pageSize} total={total} onPageChange={onPage} onPageSizeChange={onPageSize} />
  if (!total) return null

  const now = Math.min(page, last)
  const to = Math.min(now * pageSize, total)
  const range = `${(now - 1) * pageSize + 1} – ${to} of ${total}`

  if (look === 'more') return (
    <nav className="tl-pg tl-pg-more" aria-label="Pages">
      {now < last && <Button onClick={() => onPage(now + 1)}>Load more</Button>}
      <span className="tl-pg-count" aria-live="polite">Showing {to} of {total}</span>
    </nav>
  )

  const size = total > SIZES[0] && (
    <Select className="tl-pg-size" aria-label="Trips per page" value={pageSize} onChange={onPageSize} options={SIZES.map((n) => ({ value: n, label: `${n} / page` }))} />
  )
  const prev = <Button icon={<LeftOutlined />} aria-label="Previous page" disabled={now === 1} onClick={() => onPage(now - 1)} />
  const next = <Button icon={<RightOutlined />} aria-label="Next page" disabled={now === last} onClick={() => onPage(now + 1)} />
  const viewing = <span className="tl-pg-count" aria-live="polite">You are now viewing Trip {range}</span>
  if (look === 'top') return (
    <nav className="tl-pg tl-pg-top" aria-label="Pages">
      {viewing}
      {size}
      {last > 1 && <div className="tl-pg-arrows">{prev}{next}</div>}
    </nav>
  )
  if (look === 'pick') return (
    <nav className="tl-pg tl-pg-pick" aria-label="Pages">
      {viewing}
      {last > 1 && (
        <div className="tl-pg-list">
          {prev}
          <span>Page</span>
          <Select aria-label="Page" value={now} onChange={onPage} options={Array.from({ length: last }, (_, i) => ({ value: i + 1, label: i + 1 }))} />
          <span>of {last}</span>
          {next}
        </div>
      )}
      {size}
    </nav>
  )
  if (look === 'simple') return (
    <nav className="tl-pg tl-pg-simple" aria-label="Pages">
      {size}
      <span className="tl-pg-count" aria-live="polite">{range}</span>
      {last > 1 && <div className="tl-pg-arrows">{prev}{next}</div>}
    </nav>
  )
  return (
    <nav className={`tl-pg tl-pg-${look}`} aria-label="Pages">
      {viewing}
      {last > 1 && <Pagination className="tl-pg-pages" current={now} pageSize={pageSize} total={total} onChange={onPage} showSizeChanger={false} showLessItems={last > 7} />}
      {look === 'jump' && last > 1 && <GoTo last={last} onPage={onPage} />}
      {size}
    </nav>
  )
}
