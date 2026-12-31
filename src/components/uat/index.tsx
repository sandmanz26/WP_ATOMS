// Listing and detail-drawer building blocks, sized from the live UAT site
// (knowledge/modules/UAT_SPEC.md). Every module except Trips uses these, so a measurement is
// fixed in one place. What stands around the table follows ../listmix (cards, toolbar, pages); what is not set there
// is drawn as measured here. Trips still uses common/DataTable and leave/PaginationBar.
import { cloneElement, createContext, isValidElement, useContext, useState, type ReactElement, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Badge, Button, DatePicker, Drawer, Dropdown, Input, Popover, Table, Tooltip } from 'antd'
import type { MenuProps, TableProps } from 'antd'
import { ArrowRightOutlined, CloseOutlined, DownOutlined, ExpandAltOutlined, FilterOutlined, SearchOutlined } from '@ant-design/icons'
import type { Dayjs } from 'dayjs'
import { TableLook, useFrozen, usePinned } from '../common/LookTable'
import { QuickActs, QuickBody, QuickGrid, QuickSection, useQuick, type QuickFact, type QuickItem } from '../detailmix/Quick'
import { THEME } from '../detailmix/theme'
import { DrawerWays, LinkBar } from '../detailmix/ways'
import { Cards } from '../listmix/Cards'
import { emptyOf } from '../listmix/Empty'
import { useFilters } from '../listmix/Filters'
import { LIST } from '../listmix/listMix'
import { counted, live, setSlot, useListNow, useTell } from '../listmix/now'
import { Pager } from '../listmix/Pager'
import { cardIcon, readFields, readRest } from '../listmix/read'
import { actionsColumn } from '../listmix/RowActions'
import { PageButtons, Toolbar } from '../listmix/Toolbar'
import type { RowActs } from '../listmix/types'
import './uat.css'

export type DateRange = [Dayjs | null, Dayjs | null] | null

/** Page body under the title. `top`: some UAT listings start 2px lower (y 167 instead of 165). */
export function ListPage({ top = 0, children }: { top?: number; children: ReactNode }) {
  return <div className="u-page" style={{ paddingTop: top }}>{children}</div>
}

export interface Stat { label: ReactNode; value: ReactNode; active?: boolean; onClick?: () => void }

/** Count cards above a listing. `fill` spreads them over the full width (Incidents, Customer Notifications). */
export function StatCards({ items, fill, width, total, plain }: {
  items: Stat[]; fill?: boolean; /** Width of the original cards together. */ width?: string
  /** Every record, for "of 122". Leave it out when the cards count something else. */ total?: number
  /** Not above a listing's table: stays as it is (Roster). */ plain?: boolean
}) {
  const { cards, hover } = LIST.use()
  const { slot } = useListNow()
  useTell({ cards: !plain })
  if (!plain) live.clearCard = items.find((s) => s.active)?.onClick
  if (!plain && cards) {
    const active = items.findIndex((s) => s.active)
    const drawn = (
      <Cards
        look={cards} hover={hover} total={total} active={active < 0 ? null : String(active)} onPick={(k) => items[Number(k)].onClick?.()}
        items={items.map((s, i) => ({ key: String(i), label: s.label, count: s.value, icon: cardIcon(s.label) }))}
      />
    )
    return cards === 'bar' && slot ? createPortal(drawn, slot) : drawn
  }
  const own = !plain && hover
  return (
    <div className={`u-stats${fill ? ' fill' : ''}${own ? ' tl-cards-own' : ''}`} data-hover={own || undefined} style={{ width }}>
      {items.map((s, i) => (
        <button key={i} type="button" className="u-stat" aria-pressed={s.active} onClick={s.onClick}>
          <span>{s.value}</span>
          <p>{s.label}</p>
          {own === 'arrow' && <ArrowRightOutlined aria-hidden className="tl-card-arrow" />}
        </button>
      ))}
    </div>
  )
}

/** Set around a field that another filter way places: it draws only the control, with these props. */
const Bare = createContext<object | null>(null)
/** Fields of a filter popover: `span` 2 takes the whole row. A field of several controls says itself whether it is `on` and how to `clear` it. */
export function FilterField({ label, span = 1, children }: { label: ReactNode; span?: 1 | 2; children: ReactNode; on?: boolean; clear?: () => void }) {
  const bare = useContext(Bare)
  if (bare) {
    if (!isValidElement<{ style?: object }>(children) || typeof children.type === 'string') return <>{children}</>
    return cloneElement(children as ReactElement<{ style?: object }>, { ...bare, style: { width: '100%', ...children.props.style } })
  }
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
  /** Space to the table. */
  gap?: number
  /** Rows are being picked: the buttons are that step's own and stay as they are. */
  picking?: boolean
  /** FilterButton and action buttons, 8px apart. */
  children?: ReactNode
}

export function ListToolbar({ date, onDate, dateLabel = 'Last Updated On :', dateWidth = 250, search, onSearch, searchPlaceholder, searchWidth = 192.5, gap, picking, before, children }: ToolbarProps) {
  const list = LIST.use()
  const now = useListNow()
  const { filter: own, rest, primary, actions, odd } = readRest(children, FilterButton)
  const { fields, clear } = readFields(own?.props.children, (el, props) => <Bare.Provider value={props}>{el}</Bare.Provider>)
  const count = own?.props.count ?? 0
  const clearFields = own?.props.onClear ?? clear ?? (() => {})
  const filter = useFilters({ filter: list.filter, fields, count, onClearFields: clearFields, original: own && cloneElement(own, { key: 'filter' }) })

  useTell({ any: !!(search || date || count) })
  live.clearBar = () => { if (count) clearFields(); onSearch?.(''); onDate?.(null) }
  live.create = /^(Create|Add|Submit)/.test(primary?.label ?? '') ? primary!.node : undefined
  live.tags = [
    ...(search ? [{ text: `Search: ${search}`, clear: () => onSearch?.('') }] : []),
    ...(date && onDate ? [{ text: `${dateLabel.replace(/ ?:$/, '')}: ${date.map((d) => d?.format('DD MMM YYYY')).join(' - ')}`, clear: () => onDate(null) }] : []),
    ...fields.flatMap((f) => (f.on && f.clear ? [{ text: `${f.label}: ${f.text}`, clear: f.clear }] : [])),
  ]

  const buttons = !rest.length ? null : picking || !list.buttons ? rest : <>{odd}<PageButtons look={list.buttons} primary={primary?.node} actions={actions} /></>
  const lead = list.cards === 'bar' && now.cards && <div ref={setSlot} />
  if (list.bar && !picking) {
    return (
      <Toolbar
        look={list.bar} filter={filter} lead={lead} before={before} title={counted(now.total, now.noun)} tags={[]}
        dates={onDate && { label: dateLabel.replace(/ ?:$/, ''), value: date ?? null, onChange: onDate, format: 'DD MMM YYYY' }}
        search={onSearch && { value: search, onChange: onSearch, placeholder: searchPlaceholder }}
      >{buttons}</Toolbar>
    )
  }
  return (
    <>
      {lead && <div className="tl-line is-first"><div className="tl-lead">{lead}</div><div className="tl-buttons">{buttons}</div></div>}
      <div className="u-toolbar" style={{ marginBottom: gap }}>
        {onDate && <><span className="u-date-label">{dateLabel}</span><DatePicker.RangePicker format="DD MMM YYYY" value={date} onChange={(v) => onDate(v)} style={{ width: dateWidth, marginLeft: -4 }} /></>}
        {before}
        {onSearch && <Input prefix={<SearchOutlined />} allowClear placeholder={searchPlaceholder} value={search} onChange={(e) => onSearch(e.target.value)} style={{ width: searchWidth }} />}
        {(filter.button || (buttons && !lead)) && <div>{filter.button}{!lead && buttons}</div>}
      </div>
      {filter.below}
    </>
  )
}

/**
 * Listing table with UAT's pagination ("You are now viewing 1-10 of 23 vehicles").
 * Give every column a `width`: the table scrolls sideways when they add up to more than 1158.
 * Pass all rows; paging, page size and sorting are handled by AntD.
 */
export function ListTable<T extends object>({ noun, onRowClick, rowActs, ...props }: Omit<TableProps<T>, 'pagination'> & {
  noun: string
  /** Set only where a UAT row opens something. */
  onRowClick?: (row: T) => void
  /** What the actions of a row can do (../listmix `actions`); without it they open the row. */
  rowActs?: (row: T) => RowActs
}) {
  const list = LIST.use()
  const { any } = useListNow()
  // To see a short list and "No results".
  const rows = list.try === 'none' ? [] : list.try === 'few' ? props.dataSource?.slice(0, 3) : props.dataSource
  // A filter or search that changes the number of rows goes back to page 1.
  const n = rows?.length ?? 0
  const [paging, setPaging] = useState({ page: 1, n })
  const [size, setSize] = useState(10)
  if (paging.n !== n) setPaging({ page: 1, n })
  const toPage = (page: number) => setPaging({ page, n })

  // Not where rows are being picked, nor beside a module's own column of actions; with `rowActs` that column gives way.
  const own = (c: { title?: unknown }) => typeof c.title === 'string' && /^actions?$/i.test(c.title)
  const taken = !!props.rowSelection || (!rowActs && props.columns?.some(own))
  const acts = taken ? undefined : rowActs ?? (onRowClick && ((row: T): RowActs => ({ name: 'this row', items: [{ key: 'open', label: 'See details', icon: <ExpandAltOutlined />, onClick: () => onRowClick(row) }] })))
  const sample = acts && rows?.length ? acts(rows[0]) : undefined
  const actions = acts ? actionsColumn(list.actions, list.confirm, acts, sample) : []
  useTell({ listing: true, noun, total: n, acts: !!acts, deletes: !!sample?.remove })

  const columns = useFrozen(actions.length ? props.columns?.filter((c) => !own(c)) : props.columns) ?? []
  const all = list.actions === 'front' ? [...actions, ...columns] : [...columns, ...actions]
  const pinned = usePinned(all)
  const x = all.reduce((sum, c) => sum + (typeof c.width === 'number' ? c.width : 150), 0)
  const card = live.clearCard
  // A sentence of the module gives way to the chosen look; a drawing of its own (GPS: search first) stays.
  const empty = typeof props.locale?.emptyText === 'object' ? undefined : emptyOf({
    look: list.empty, noun, create: live.create, tags: live.tags,
    onClearAll: any || card ? () => { live.clearBar?.(); live.clearCard?.() } : undefined,
  })
  const pager = list.pager && <Pager look={list.pager} page={paging.page} pageSize={size} total={n} sizes={SIZES} viewing={(range) => `${range} ${noun}`} onPage={toPage} onPageSize={(s) => { setSize(s); toPage(1) }} />
  // AntD still sorts and cuts the pages; only its row of pages is replaced.
  const more = list.pager === 'more'
  return (
    <>
      {list.pager === 'top' && pager}
      <TableLook><Table<T>
        tableLayout="fixed"
        scroll={{ x }}
        showSorterTooltip={false}
        {...props}
        dataSource={rows}
        locale={empty ? { ...props.locale, emptyText: empty } : props.locale}
        columns={pinned}
        className={`u-table ${props.className ?? ''}`}
        onRow={(row, i) => ({ ...props.onRow?.(row, i), ...(onRowClick ? { onClick: () => onRowClick(row), style: { cursor: 'pointer' } } : {}) })}
        pagination={list.pager
          ? { current: more ? 1 : paging.page, pageSize: more ? paging.page * size : size, onChange: toPage, position: ['none', 'none'] }
          : { current: paging.page, pageSize: size, onChange: (page, s) => { setSize(s); toPage(page) }, showSizeChanger: true, pageSizeOptions: SIZES, showTotal: (t, [a, b]) => `You are now viewing ${t ? a : 0}-${b} of ${t} ${noun}` }}
      /></TableLook>
      {list.pager !== 'top' && pager}
    </>
  )
}
const SIZES = [10, 20, 50, 100]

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
export function DetailDrawer({ open, onClose, onFull, title, status, actions, onEdit, editItems, extra, titleSize = 30, titleGap = 16, subtitle, dock, body, facts, said, also, editOff, acts, plain, children }: {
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
  /** With the theme on: the row below the header, what the header tells besides it, and what only the details page has. */
  facts?: QuickFact[]
  said?: string[]
  also?: string
  /** Edit is there but off for this record. */
  editOff?: boolean
  /** With the theme on: the header's buttons, when the module brings its own (`extra` in the original). */
  acts?: ReactNode
  /** A form or a history, not a record: keeps the original frame. */
  plain?: boolean
  children?: ReactNode
}) {
  const themed = THEME.use().on && !plain
  const bar = (
    <div className="u-drawer-top">
      {onFull ? <Button type="link" icon={<ExpandAltOutlined />} onClick={onFull}>See full details</Button> : <span />}
      <Button type="text" className="u-close" aria-label="Close" icon={<CloseOutlined />} onClick={onClose} />
    </div>
  )
  const drawer = { open, onClose, width: DRAWER_WIDTH, closable: false, drawerRender: dock ? (panel: ReactNode) => <>{panel}{dock}</> : undefined }
  if (body) return <Drawer {...drawer} styles={{ body: { padding: 0 }, header: { display: 'none' } }}><DrawerWays.Provider value={{ onFull, onClose }}>{body(<LinkBar onFull={onFull} onClose={onClose} />)}</DrawerWays.Provider></Drawer>
  if (themed) return (
    <Drawer {...drawer} styles={{ body: { padding: 0 }, header: { display: 'none' } }}>
      <DrawerWays.Provider value={{ onFull, onClose }}>
        <QuickBody
          bar={<LinkBar onFull={onFull} onClose={onClose} />} title={title} status={status} sub={subtitle} facts={facts} said={said} also={also}
          actions={acts ?? (actions || onEdit || editItems ? <QuickActs actions={actions} edit={onEdit || editItems ? { onClick: onEdit, menu: editItems, disabled: editOff } : undefined} /> : extra && <div className="dm-acts">{extra}</div>)}
        >
          {children}
        </QuickBody>
      </DrawerWays.Provider>
    </Drawer>
  )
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
  if (useQuick()) return <QuickSection title={title} extra={extra}>{children}</QuickSection>
  return <section className="u-section"><h4>{title}{extra}</h4>{children}</section>
}

/** Label over value, two columns, a line between rows. `span` 2 takes the whole row. */
export function DetailGrid({ items }: { items: QuickItem[] }) {
  const told = useQuick()
  if (told) return <QuickGrid items={items} told={told} />
  return (
    <dl className="u-grid">
      {items.map((it, i) => (
        <div key={i} style={it.span === 2 ? { gridColumn: '1 / -1' } : undefined}><dt>{it.label}</dt><dd>{it.value ?? '-'}</dd></div>
      ))}
    </dl>
  )
}
