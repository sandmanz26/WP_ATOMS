// What can be done with a trip on the contract's details page (user, 29 Dec 2026: "harusnya trips table di customer
// contract ada action nya"; MOVE-2593): View opens the trip's details in a new tab, Edit its edit page in this one, and the
// Trip Status beside them. The drawer has neither, as in UAT: without the provider nothing is drawn.
import { createContext, useContext, type ReactNode } from 'react'
import { Button, Tag, Tooltip } from 'antd'
import { EditOutlined, EyeOutlined } from '@ant-design/icons'
import type { AppPage } from '@/App'
import type { Trip } from '@/types/contract'
import { TRIPS } from '../../trips/tripsData'
import type { ContractRecord } from '../contractStore'
import './tripacts.css'

const COLOR: Record<string, string> = { Active: 'success', Upcoming: 'processing', Ending: 'warning', Cancelled: 'error' }
export const TripStatusTag = ({ status }: { status?: string }) => (status ? <Tag color={COLOR[status] ?? 'default'} className="ta-tag">{status}</Tag> : <>-</>)

/** The record in the Trips module. The sample contracts are not in there by number, so the others open a trip of the same type. */
function linked(c: ContractRecord, t: Trip) {
  const own = TRIPS.filter((x) => x.contractId === c.contractNo), same = TRIPS.filter((x) => x.tripType === t.tripType)
  const list = own.length ? own : same.length ? same : TRIPS
  return list[Math.max(c.trips.findIndex((x) => x.id === t.id), 0) % list.length]
}

type Go = { c: ContractRecord; onNavigate: (page: AppPage) => void }
const Can = createContext<Go | null>(null)
export const TripActions = ({ children, ...go }: Go & { children: ReactNode }) => <Can.Provider value={go}>{children}</Can.Provider>
export const useCanAct = () => !!useContext(Can)

export function TripActs({ t }: { t: Trip }) {
  const go = useContext(Can)
  if (!go) return null
  const id = linked(go.c, t)?.id, name = t.tripDescription || t.linkedRoute || t.tripType
  return (
    <span className="ta">
      <Tooltip title="View"><Button type="link" size="small" icon={<EyeOutlined />} aria-label={`View ${name}, opens in a new tab`} href={`#/trips/${id}`} target="_blank" rel="noreferrer" /></Tooltip>
      <Tooltip title="Edit"><Button type="link" size="small" icon={<EditOutlined />} aria-label={`Edit ${name}`} onClick={() => go.onNavigate({ type: 'trip-edit', tripId: id })} /></Tooltip>
    </span>
  )
}
/** The name of a trip in the looks that are not tables, with its status and actions behind it. */
export function TripName({ t, bold = true, children }: { t: Trip; bold?: boolean; children: ReactNode }) {
  const name = bold ? <b title={typeof children === 'string' ? children : undefined}>{children}</b> : <span>{children}</span>
  return useCanAct() ? <span className="ta-name">{name}<span className="ta-end">{t.tripStatus && <TripStatusTag status={t.tripStatus} />}<TripActs t={t} /></span></span> : name
}
