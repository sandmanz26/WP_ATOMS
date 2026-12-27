// Shared bits for the listing components (Highlight card, Listing table, Listing toolbar, Actions menu).
// Moved from src/stories/04-listing/shared.tsx. Each variant rebuilds the component in one production screenshot (docs/component-compare/<file>).
//
// - 100 % size (user, 22 Dec 2026): several screenshots were captured zoomed out (about 83–95 %);
//   their measured positions are divided by that capture scale and components use normal AntD metrics.
// - Whole components (user, 22 Dec 2026): stories no longer copy the screenshot crop. No fixed
//   size or overflow on the root, no slivers of neighbouring controls; tables show complete with
//   their pagination. The reference screenshot stays in Docs.

import type { CSSProperties, ReactNode } from 'react'
import { ConfigProvider, Pagination, Table, Tag } from 'antd'
import type { TableColumnsType } from 'antd'

/** The production screenshots render in Helvetica Neue (not SF Pro): narrower, the flat-topped "1". */
export const SHOT_FONT = "'Helvetica Neue', Helvetica, Arial, sans-serif"

/** Listing pages sit on this light grey around the white cards. */
export const PAGE_BG = '#f6f7f9'

/** Docs description with the reference image. encodeURI keeps the "@" (encodeURIComponent → %40 404s). */
export const refDoc = (file: string, capturedPct?: number) => ({
  docs: {
    description: {
      story:
        'The story shows the whole component; the reference screenshot below is a crop of the production screen.\n\n' +
        (capturedPct ? `Shown at 100%; the reference was captured at about ${capturedPct}%.\n\n` : '') +
        `![reference](${encodeURI(`/compare/${file}`)})`,
    },
  },
})

/** Story root: sized to its content with 20 px padding, on the listing page grey. */
export function Root({ bg = PAGE_BG, children, style }: { bg?: string; children: ReactNode; style?: CSSProperties }) {
  return (
    <ConfigProvider theme={{ token: { fontFamily: SHOT_FONT } }}>
      {/* src/index.css adds a grey divider between header cells; none of these screenshots have it. */}
      <style>{'[data-listing-root] .ant-table-thead > tr > th::after { display: none }'}</style>
      <div
        data-compare-root
        data-listing-root
        style={{ display: 'inline-block', padding: 20, background: bg, fontFamily: SHOT_FONT, ...style }}
      >
        {children}
      </div>
    </ConfigProvider>
  )
}

/** Absolutely placed box, in the root's CSS px. */
export function At({ x, y, w, h, children, style }: {
  x: number; y: number; w?: number; h?: number; children?: ReactNode; style?: CSSProperties
}) {
  return <div style={{ position: 'absolute', left: x, top: y, width: w, height: h, ...style }}>{children}</div>
}

/** Listing table look used by Fleet / Employees: grey header, no column splits. */
export function ListingTableTheme({ headerBg, cellPaddingBlock, textColor, children }: {
  headerBg: string; cellPaddingBlock?: number; textColor?: string; children: ReactNode
}) {
  return (
    <ConfigProvider
      theme={{
        ...(textColor ? { token: { colorText: textColor } } : {}),
        components: {
          Table: {
            headerBg,
            headerSplitColor: 'transparent',
            headerSortActiveBg: headerBg,
            headerSortHoverBg: headerBg,
            borderColor: '#f0f0f0',
            ...(cellPaddingBlock !== undefined ? { cellPaddingBlock } : {}),
          },
        },
      }}
    >
      {children}
    </ConfigProvider>
  )
}

/** Highlight (KPI) card: big count over a small grey-blue label. */
export function HighlightCard({ count, label, w, h, pad = 16, gap = 8, numSize = 34, numLine = 40, labelSize = 11.6, labelLine = 16, shadow, style }: {
  count: number | string; label: ReactNode; w: number | string; h: number
  pad?: number | string; gap?: number; numSize?: number; numLine?: number; labelSize?: number; labelLine?: number
  shadow?: string; style?: CSSProperties
}) {
  return (
    <div
      style={{
        width: w, height: h, boxSizing: 'border-box', background: '#fff', borderRadius: 8,
        boxShadow: shadow ?? '0 1px 3px rgba(0,0,0,0.06)', padding: pad,
        display: 'flex', flexDirection: 'column', gap, ...style,
      }}
    >
      <span style={{ fontSize: numSize, fontWeight: 700, lineHeight: `${numLine}px`, color: '#343538' }}>{count}</span>
      <span style={{ fontSize: labelSize, fontWeight: 600, lineHeight: `${labelLine}px`, color: '#657182' }}>{label}</span>
    </div>
  )
}

// ─── Moved from the old 04-listing/Listing.stories.tsx ───────────────────────

/** Listing pagination as the Employees screenshot shows it (AntD Pagination, count text, size changer). */
export function ListingPagination({ noun, total }: { noun: string; total: number }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 16 }}>
      <Pagination
        total={total} pageSize={10} showSizeChanger
        showTotal={(t, [from, to]) => `You are now viewing ${noun} ${from}–${to} of ${t}`}
      />
    </div>
  )
}
export interface Vehicle { plate: string; owner: string; phone?: string; capacity: number; remarks: string; vehicle: 'Active' | 'Deactivated' }
export const VEHICLES: Vehicle[] = [
  { plate: 'QATESTG01', owner: 'Gojek Indonesia', phone: '+65 88881234', capacity: 40, remarks: '-', vehicle: 'Deactivated' },
  { plate: 'QATESTG02', owner: 'Gojek Indonesia', phone: '+65 88881234', capacity: 30, remarks: '-', vehicle: 'Active' },
  { plate: 'QATEST02', owner: 'Digital Tester', capacity: 10, remarks: 'QA edit 6 Dec', vehicle: 'Active' },
  { plate: 'QATESTSC2', owner: 'Digital Tester', capacity: 12, remarks: '-', vehicle: 'Active' },
]

/** Fleet draws its status tags borderless, at ~13.5 px, larger than AntD's 12 px default. */
const FLEET_TAG = { fontSize: 13.6, lineHeight: '22px', paddingInline: 8, marginInlineEnd: 0 }
const statusTag = (s: string) =>
  <Tag bordered={false} style={FLEET_TAG} color={s === 'Deactivated' ? 'error' : s === 'Active' ? 'success' : undefined}>{s}</Tag>

/**
 * Fleet listing table at 100 %. `css` = column widths measured in the screenshot, `s` = the
 * screenshot's capture scale (widths are divided by it). Kept as real Fleet differences:
 * fixed row height (~81 px, single- and two-line rows alike), header text sitting high in a
 * 73 px two-line header, bold (700) header labels.
 */
export function FleetTable({ s, css, rows, rowH, headPad, headerBg = '#f0f1f3' }: { s: number; css: number[]; rows: Vehicle[]; rowH: number; headPad: number; headerBg?: string }) {
  const w = css.map((c) => Math.round(c / s))
  const head = () => ({ style: { paddingTop: headPad - 4.5, paddingBottom: headPad + 4.5, fontWeight: 700 } })
  const columns: TableColumnsType<Vehicle> = [
    { title: 'License Plate', dataIndex: 'plate', width: w[0], sorter: true },
    {
      title: 'Fleet Owners', width: w[1],
      render: (_, v) => (
        <>
          <div>{v.owner}</div>
          {v.phone && <div style={{ color: '#6b7a90' }}>{v.phone}</div>}
        </>
      ),
    },
    { title: <span style={{ display: 'inline-block', maxWidth: 100, whiteSpace: 'normal' }}>Passenger Capacity</span>, dataIndex: 'capacity', width: w[2], sorter: true },
    { title: 'Driver', width: w[3], render: () => '-' },
    { title: 'Remarks', dataIndex: 'remarks', width: w[4], sorter: true },
    { title: 'Vehicle Status', width: w[5], sorter: true, render: (_, v) => statusTag(v.vehicle) },
    { title: 'Approval Status', width: w[6], sorter: true, render: () => statusTag('Pending Information') },
  ]
  return (
    <div style={{ width: w.reduce((a, b) => a + b, 0) }}>
      <ListingTableTheme headerBg={headerBg} textColor="rgba(0,0,0,0.75)">
        <Table<Vehicle>
          tableLayout="fixed"
          columns={columns.map((c) => ({ ...c, onHeaderCell: head }))}
          dataSource={rows}
          rowKey="plate"
          pagination={false}
          onRow={() => ({ style: { height: rowH } })}
        />
      </ListingTableTheme>
      <ListingPagination noun="Fleet" total={rows.length} />
    </div>
  )
}

export const FLEET_CSS_COLS = [150, 200, 150, 200, 150, 150, 156]

export interface Employee { name: string; eligibility: string; company: string; dept: string; job: string; role: string; status: 'Draft' | 'Active' }
export const EMPLOYEES: Employee[] = [
  { name: 'XY Lee', eligibility: 'Citizen', company: '-', dept: '-', job: '-', role: '-', status: 'Draft' },
  { name: 'QATEST Ch09Driver', eligibility: 'Citizen', company: 'Westpoint Transit', dept: 'Digital', job: 'QATEST Bus Driver', role: 'Operations Executive', status: 'Active' },
  { name: 'QATEST Roster One', eligibility: 'Work Pass Not Required', company: '-', dept: '-', job: '-', role: '-', status: 'Draft' },
  { name: 'Xing Yun Lee', eligibility: 'Citizen', company: '-', dept: '-', job: '-', role: '-', status: 'Draft' },
]

export const EMPLOYEE_COLUMNS: TableColumnsType<Employee> = [
  { title: 'Full Name', dataIndex: 'name', width: 214, sorter: true },
  { title: 'Employment Eligibility', dataIndex: 'eligibility', width: 214, sorter: true },
  { title: 'Hiring Company', dataIndex: 'company', width: 193, sorter: true },
  { title: 'Department', dataIndex: 'dept', width: 171, sorter: true },
  { title: 'Job Title', dataIndex: 'job', width: 193, sorter: true },
  { title: 'Access Role', dataIndex: 'role', width: 193 },
  {
    title: 'Employment Status', width: 170,
    render: (_, e) => (
      <Tag bordered={false} color={e.status === 'Draft' ? 'processing' : 'success'} style={{ fontSize: 13.6, lineHeight: '26px' }}>
        {e.status}
      </Tag>
    ),
  },
]

export const LABEL = { color: 'rgba(0,0,0,0.75)', whiteSpace: 'nowrap' as const, lineHeight: '32px', display: 'block' }

/**
 * Toolbar controls at 100 %, spaced as in the screenshot: x / width in the screenshot's CSS px,
 * divided by the capture scale `s` (x measured from the label's left edge). Controls keep the
 * AntD 32 px height. `fontSize` is the control text size measured in these toolbars (≈13.3 px,
 * the same in Trips, Fleet and Customers), kept as a real module difference.
 */
export function ToolbarRow({ s, fontSize, items }: {
  s: number; fontSize: number; items: [number, number, (w: number) => ReactNode][]
}) {
  const x0 = items[0][0]
  const [lx, lw] = items[items.length - 1].slice(0, 2) as [number, number]
  return (
    <ConfigProvider theme={{ token: { fontSize } }}>
      <div style={{ position: 'relative', width: (lx + lw - x0) / s, height: 32 }}>
        {items.map(([x, w, node]) => (
          <At key={x} x={(x - x0) / s} y={0} style={{ fontSize }}>{node(w / s)}</At>
        ))}
      </div>
    </ConfigProvider>
  )
}

/** "All variants" story: each variant under a small caption, laid out side by side (wraps) or stacked. */
export function VariantGrid({ items, column = false }: { items: [string, ReactNode][]; column?: boolean }) {
  return (
    <div data-compare-root style={{ display: 'flex', flexDirection: column ? 'column' : 'row', flexWrap: 'wrap', alignItems: 'flex-start', gap: 24, padding: 24, background: '#fff', ...(column ? { width: 'max-content' } : {}) }}>
      {items.map(([caption, node]) => (
        <figure key={caption} style={{ margin: 0 }}>
          <figcaption style={{ font: '12px/16px system-ui, sans-serif', color: '#657182', marginBottom: 6 }}>{caption}</figcaption>
          {node}
        </figure>
      ))}
    </div>
  )
}
