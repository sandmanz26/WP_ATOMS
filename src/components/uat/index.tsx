// Listing and detail-drawer building blocks, sized from the live UAT site
// (knowledge/modules/UAT_SPEC.md). Every module except Trips uses these, so a measurement is
// fixed in one place. Trips still uses common/DataTable and leave/PaginationBar.
import { useState, type ReactNode } from 'react'
import { Badge, Button, DatePicker, Drawer, Dropdown, Input, Popover, Table, Tooltip } from 'antd'
import type { MenuProps, TableProps } from 'antd'
import { CloseOutlined, DownOutlined, ExpandAltOutlined, FilterOutlined, SearchOutlined } from '@ant-design/icons'
import type { Dayjs } from 'dayjs'
import { TableLook, useFrozen } from '../common/LookTable'
import './uat.css'

export type DateRange = [Dayjs | null, Dayjs | null] | null

/** Page body under the title. `top`: some UAT listings start 2px lower (y 167 instead of 165). */
export function ListPage({ top = 0, children }: { top?: number; children: ReactNode }) {
  return <div className="u-page" style={{ paddingTop: top }}>{children}</div>
}

export interface Stat { label: ReactNode; value: ReactNode; active?: boolean; onClick?: () => void }

/** Count cards above a listing. `fill` spreads them over the full width (Incidents, Customer Notifications). */
export function StatCards({ items, fill }: { items: Stat[]; fill?: boolean }) {
  return (
    <div className={fill ? 'u-stats fill' : 'u-stats'}>
      {items.map((s, i) => (
        <button key={i} type="button" className="u-stat" aria-pressed={s.active} onClick={s.onClick}>
          <span>{s.value}</span>
          <p>{s.label}</p>
        </button>
      ))}
    </div>
  )
}

/** Fields of a filter popover: `span` 2 takes the whole row. */
export function FilterField({ label, span = 1, children }: { label: ReactNode; span?: 1 | 2; children: ReactNode }) {
  return <label className="u-field" style={span === 2 ? { gridColumn: '1 / -1' } : undefined}><span>{label}</span>{children}</label>
}

/**
 * The 32×32 filter icon and its popover. Filters apply at once. `count` shows a badge when filters are set.
 * `bare`: UAT has no "Clear All Filters" in this popover, so ours only appears once a filter is set.
 */
export function FilterButton({ children, width = 584, gap = 24, count = 0, bare, onClear }: {
  children: ReactNode; width?: number; gap?: 8 | 16 | 24; count?: number; bare?: boolean; onClear?: () => void
}) {
  const [open, setOpen] = useState(false)
  return (
    <Popover
      open={open}
      onOpenChange={setOpen}
      trigger="click"
      placement="bottomRight"
      content={(
        <div className="u-filter" style={{ width: width - 24 }}>
          <div style={{ rowGap: gap }}>{children}</div>
          {onClear && (!bare || count > 0) && <Button onClick={onClear}>Clear All Filters</Button>}
        </div>
      )}
    >
      <Badge count={count} size="small"><Button className="u-icon" aria-label="Filter" icon={<FilterOutlined />} /></Badge>
    </Popover>
  )
}

interface ToolbarProps {
  /** "Last Updated On :" range. Leave `onDate` out for listings without it. */
  date?: DateRange
  onDate?: (r: DateRange) => void
  dateLabel?: string
  dateWidth?: number
  search?: string
  onSearch?: (s: string) => void
  searchPlaceholder?: string
  searchWidth?: number
  /** Extra controls left of the search box (e.g. a month stepper). */
  before?: ReactNode
  /** FilterButton and action buttons, 8px apart. */
  children?: ReactNode
}

export function ListToolbar({ date, onDate, dateLabel = 'Last Updated On :', dateWidth = 250, search, onSearch, searchPlaceholder, searchWidth = 192.5, before, children }: ToolbarProps) {
  return (
    <div className="u-toolbar">
      {onDate && <><span className="u-date-label">{dateLabel}</span><DatePicker.RangePicker format="DD MMM YYYY" value={date} onChange={(v) => onDate(v)} style={{ width: dateWidth, marginLeft: -4 }} /></>}
      {before}
      {onSearch && <Input prefix={<SearchOutlined />} allowClear placeholder={searchPlaceholder} value={search} onChange={(e) => onSearch(e.target.value)} style={{ width: searchWidth }} />}
      {children && <div>{children}</div>}
    </div>
  )
}

/**
 * Listing table with UAT's pagination ("You are now viewing 1-10 of 23 vehicles").
 * Give every column a `width`: the table scrolls sideways when they add up to more than 1158.
 * Pass all rows; paging, page size and sorting are handled by AntD.
 */
export function ListTable<T extends object>({ noun, onRowClick, total, ...props }: Omit<TableProps<T>, 'pagination'> & {
  noun: string
  /** Set only where a UAT row opens something. */
  onRowClick?: (row: T) => void
  total?: number
}) {
  // A filter or search that changes the number of rows goes back to page 1.
  const n = props.dataSource?.length
  const [paging, setPaging] = useState({ page: 1, n })
  if (paging.n !== n) setPaging({ page: 1, n })
  const x = (props.columns ?? []).reduce((n, c) => n + (typeof c.width === 'number' ? c.width : 150), 0)
  const columns = useFrozen(props.columns)
  return (
    <TableLook><Table<T>
      tableLayout="fixed"
      scroll={{ x }}
      showSorterTooltip={false}
      {...props}
      columns={columns}
      className={`u-table ${props.className ?? ''}`}
      onRow={(row, i) => ({ ...props.onRow?.(row, i), ...(onRowClick ? { onClick: () => onRowClick(row), style: { cursor: 'pointer' } } : {}) })}
      pagination={{ total, current: paging.page, onChange: (page) => setPaging({ page, n }), defaultPageSize: 10, showSizeChanger: true, pageSizeOptions: [10, 20, 50, 100], showTotal: (n, [a, b]) => `You are now viewing ${n ? a : 0}-${b} of ${n} ${noun}` }}
    /></TableLook>
  )
}

/** Main value with a muted second line ("23 Dec 2026" / "2 days ago"). */
export function TwoLine({ main, sub }: { main: ReactNode; sub?: ReactNode }) {
  return <><div>{main}</div>{sub != null && <span className="u-sub">{sub}</span>}</>
}

/** One line with an ellipsis; the full text shows on hover. */
export function Clip({ children }: { children: string }) {
  return <Tooltip title={children}><span className="u-clip">{children}</span></Tooltip>
}

/** Every quick-view drawer has this width (user, 24 Dec 2026: "pastikan semua drawer size sama"). */
export const DRAWER_WIDTH = 600
/** Quick-view drawer: "See full details" + close, then title + status with Actions / Edit on the right. */
export function DetailDrawer({ open, onClose, onFull, title, status, actions, onEdit, editItems, extra, titleSize = 30, titleGap = 16, subtitle, dock, body, children }: {
  open: boolean
  onClose: () => void
  onFull?: () => void
  title: ReactNode
  status?: ReactNode
  actions?: MenuProps
  onEdit?: () => void
  /** Edit as a dropdown (Customer Contract edits a part at a time). */
  editItems?: MenuProps
  extra?: ReactNode
  /** UAT uses 22 on Fleet, Employees, Sub-contractors, Drivers and Customer Contract. */
  titleSize?: 22 | 24 | 30
  /** Long titles (Route Point): larger title over this line, with the buttons on their own row below. */
  subtitle?: ReactNode
  /** Space between the link row and the title. */
  titleGap?: number
  /** Floats beside the drawer (the prototype's design panel). */
  dock?: ReactNode
  /** Replaces the whole inside of the drawer; gets the link row to place in its own header. */
  body?: (bar: ReactNode) => ReactNode
  children?: ReactNode
}) {
  const bar = (
    <div className="u-drawer-top">
      {onFull ? <Button type="link" icon={<ExpandAltOutlined />} onClick={onFull}>See full details</Button> : <span />}
      <Button type="text" className="u-close" aria-label="Close" icon={<CloseOutlined />} onClick={onClose} />
    </div>
  )
  const drawer = { open, onClose, width: DRAWER_WIDTH, closable: false, drawerRender: dock ? (panel: ReactNode) => <>{panel}{dock}</> : undefined }
  if (body) return <Drawer {...drawer} styles={{ body: { padding: 0 }, header: { display: 'none' } }}>{body(bar)}</Drawer>
  return (
    <Drawer {...drawer} styles={{ body: { padding: 24 }, header: { display: 'none' } }}>
      {bar}
      <div className={subtitle ? 'u-drawer-head stacked' : 'u-drawer-head'} style={{ marginTop: titleGap }}>
        <div><h3 style={subtitle ? undefined : { fontSize: titleSize }}>{title}</h3>{status}{subtitle && <p>{subtitle}</p>}</div>
        <div>
          {extra}
          {actions && <Dropdown menu={actions} trigger={['click']}><Button>Actions <DownOutlined /></Button></Dropdown>}
          {editItems ? <Dropdown menu={editItems} trigger={['click']}><Button type="primary">Edit <DownOutlined /></Button></Dropdown> : onEdit && <Button type="primary" onClick={onEdit}>Edit</Button>}
        </div>
      </div>
      {children}
    </Drawer>
  )
}

export function DetailSection({ title, extra, children }: { title: ReactNode; extra?: ReactNode; children: ReactNode }) {
  return <section className="u-section"><h4>{title}{extra}</h4>{children}</section>
}

/** Label over value, two columns, a line between rows. `span` 2 takes the whole row. */
export function DetailGrid({ items }: { items: { label: ReactNode; value: ReactNode; span?: 1 | 2 }[] }) {
  return (
    <dl className="u-grid">
      {items.map((it, i) => (
        <div key={i} style={it.span === 2 ? { gridColumn: '1 / -1' } : undefined}><dt>{it.label}</dt><dd>{it.value ?? '-'}</dd></div>
      ))}
    </dl>
  )
}
