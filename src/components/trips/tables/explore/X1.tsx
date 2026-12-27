// X1 Rich rows, with the original table's data (22 Dec 2026, second pass).
// 22 Dec 2026 de-stiffened: point / people / date cells from ../cells (type tag,
// stop name, muted address, one line each), 60 px rows, soft header.
// Look kept from the first X1: 64 px rows, status as the left colour edge,
// 14 / 12 type, avatars beside driver names, View / Edit on hover. Content is
// now the original ("Current") table word for word: the same twelve columns in
// the same order, full point descriptions, names with phones, "+N more" lists,
// the next future edit date. Start Time stays pinned left; Status and Last
// Updated On pin right once the table is scrolled sideways.
import { Tooltip } from 'antd'
import { fmtTime, listedDrivers, nextFutureEdit, type Trip } from '../../tripsData'
import { Avatar } from '../../drawerux3/kit'
import { NoResult, type TripTableProps } from '../shared'
import { PointCell, SeveralCell, DateCell, Dash, StatusPill } from '../cells'
import { QuickActions, SortHead, StatusDot, rowA11y } from './xkit'

const unique = (v: string[]) => [...new Set(v)]
/** Same wording as the original table: "A, B, +2 more", full list on hover. */
const short = (list: string[]) => (list.length > 2 ? `${list.slice(0, 2).join(', ')}, +${list.length - 2} more` : list.join(', '))

function Several({ values, phones, people }: { values: string[]; phones?: string[]; people?: boolean }) {
  if (!values.length) return <Dash />
  return (
    <Tooltip title={values.length > 2 ? values.join(', ') : undefined}>
      <span className={people ? 'c-people' : undefined}>
        {people && <span className="ex-avas">{values.slice(0, 2).map((n) => <Avatar key={n} name={n} size={24} />)}</span>}
        <span className="sc-two"><span className="sc-main">{short(values)}</span>{phones && <span className="sc-sub">{short(phones)}</span>}</span>
      </span>
    </Tooltip>
  )
}


export default function X1(p: TripTableProps) {
  const h = { sort: p.sort, onSort: p.onSort }
  return (
    <div className="tx tx-x1" role="table" aria-label="Trips">
      <div className="tx-scroll" onScroll={(e) => e.currentTarget.toggleAttribute('data-moved', e.currentTarget.scrollLeft > 0)}>
        <div className="tx-head" role="row">
          <span className="c-time"><SortHead k="startTime" label="Start Time" {...h} /></span>
          <SortHead k="customerCode" label="Customer Code" {...h} />
          <SortHead k="bookingType" label="Booking Type" {...h} />
          <SortHead k="routeCode" label="Route Code" {...h} />
          <span>First Point</span>
          <span>Last Point</span>
          <span>Fleet Owner</span>
          <span>Vehicle</span>
          <span>Driver</span>
          <SortHead k="futureEdit" label="Next Future Edit" {...h} />
          <span className="c-status"><SortHead k="status" label="Status" {...h} /></span>
          <span className="c-upd"><SortHead k="updated" label="Last Updated On" {...h} /></span>
        </div>
        {!p.rows.length && <div className="tx-empty"><NoResult onClearFilters={p.onClearFilters} /></div>}
        {p.rows.map((t: Trip) => {
          const d = listedDrivers(t)
          const pts = t.route?.points
          return (
            <div key={t.id} {...rowA11y(t, p)}>
              <span className="c-time"><b>{fmtTime(t.startTime)}</b></span>
              <span>{t.customerCode ? <span className="sc-main">{t.customerCode}</span> : <Dash />}</span>
              <span>{t.bookingType ? <span className={`sc-bk${t.bookingType === 'Ad-hoc' ? ' adhoc' : ''}`}>{t.bookingType}</span> : <Dash />}</span>
              <span><b>{t.route?.code ?? '-'}</b>{t.route?.status === 'Removed' && <em className="tx-danger">Removed from system</em>}</span>
              <span><PointCell p={pts?.[0]} /></span>
              <span><PointCell p={pts?.[pts.length - 1]} /></span>
              <span><SeveralCell values={unique(d.map((x) => x.owner))} phones={unique(d.map((x) => x.ownerPhone))} /></span>
              <span><SeveralCell values={unique(d.map((x) => x.vehicle))} /></span>
              <span><Several values={d.map((x) => x.name)} phones={d.map((x) => x.phone)} people /></span>
              <span><DateCell iso={nextFutureEdit(t)?.effectiveOn} /></span>
              <span className="c-status"><StatusPill t={t} own={<StatusDot t={t} />} /></span>
              <span className="c-upd"><DateCell iso={t.updated.on} /><QuickActions t={t} p={p} /></span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
