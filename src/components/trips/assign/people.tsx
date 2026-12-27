// Fleet Owner, Vehicle and Driver in four looks. The lists also say who is already on another trip.
import { useId, useMemo, useState, type ReactNode } from 'react'
import { Input, Select } from 'antd'
import { SearchOutlined } from '@ant-design/icons'
import { FLEET_OWNERS } from '../tripsData'
import { Item } from '../TripModals'
import { Ava } from '../sets2/kit'
import type { Assign } from './useAssignDriver'
import type { AssignMix } from './mix'

interface Candidate { owner: string; name: string; phone: string }
const ALL_DRIVERS: Candidate[] = FLEET_OWNERS.flatMap((o) => o.drivers.map((d) => ({ owner: o.name, ...d })))

const Owner = ({ a, clear }: { a: Assign; clear?: boolean }) => (
  <Item label="Fleet Owner" error={a.need(a.form.owner, 'Fleet Owner')}>
    <Select aria-label="Fleet Owner" showSearch allowClear={clear} value={a.form.owner} onChange={(v) => a.patch({ owner: v, vehicle: undefined, driver: undefined })} options={FLEET_OWNERS.map((o) => ({ value: o.name, label: o.name }))} />
  </Item>
)
const Vehicle = ({ a }: { a: Assign }) => (
  <Item label="Vehicle" error={a.need(a.form.vehicle, 'Vehicle')}>
    <Select aria-label="Vehicle" showSearch disabled={!a.owner} value={a.form.vehicle} onChange={(v) => a.patch({ vehicle: v })} options={a.owner?.vehicles.map((v) => ({ value: v, label: v }))} />
  </Item>
)
function Selects({ a }: { a: Assign }) {
  const drivers = a.owner?.drivers.map((d) => ({ value: d.name, label: d.name, note: a.slots.length ? a.busy(d.name) : undefined }))
  return (
    <div className="ad-three">
      <Owner a={a} /><Vehicle a={a} />
      <Item label="Driver" error={a.need(a.form.driver, 'Driver')}>
        <Select aria-label="Driver" showSearch disabled={!a.owner} value={a.form.driver} onChange={(v) => a.patch({ driver: v })} options={drivers} optionRender={(o) => <span className="ad-optn">{o.label}{o.data.note && <small>{o.data.note}</small>}</span>} />
      </Item>
    </div>
  )
}

/** The chosen owner's drivers, or everyone. A saved driver who is no longer listed stays visible while editing. */
function useCandidates(a: Assign) {
  const { owner, driver, id } = a.form
  const list = ALL_DRIVERS.filter((d) => !owner || d.owner === owner)
  const saved = id ? a.schedule.drivers.find((d) => d.id === id) : undefined
  if (saved && saved.owner === owner && saved.name === driver && !list.some((d) => d.name === driver)) list.unshift({ owner, name: driver, phone: saved.phone })
  // Looks a year ahead per driver, so only when the dates or days change.
  const key = `${a.form.start}|${a.form.end}|${a.slots.join()}|${id}|${a.schedule.drivers.map((d) => d.id).join()}`
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const notes = useMemo(() => new Map([...new Set(ALL_DRIVERS.map((d) => d.name))].map((n) => [n, a.busy(n)])), [key])
  return { list, note: (name: string) => notes.get(name), pick: (d: Candidate) => a.patch({ owner: d.owner, driver: d.name, ...(d.owner === owner ? {} : { vehicle: undefined }) }) }
}
function Option({ name, checked, onPick, className, children }: { name: string; checked: boolean; onPick: () => void; className: string; children: ReactNode }) {
  return <label className={`ad-opt ${className}`}><input type="radio" name={name} checked={checked} onChange={onPick} />{children}</label>
}

function People({ a, cards }: { a: Assign; cards?: boolean }) {
  const { list, note, pick } = useCandidates(a)
  const [q, setQ] = useState('')
  const id = useId()
  const shown = list.filter((d) => `${d.name} ${d.phone} ${d.owner}`.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <>
      <div className="ad-two"><Owner a={a} clear /><Vehicle a={a} /></div>
      <Item label="Driver" error={a.need(a.form.driver, 'Driver')}>
        {!cards && <Input className="ad-search" aria-label="Search driver" placeholder="Search name or phone" allowClear prefix={<SearchOutlined />} value={q} onChange={(e) => setQ(e.target.value)} />}
        <div className={cards ? 'ad-people cards' : 'ad-people'} role="radiogroup" aria-label="Driver">
          {shown.map((d) => (
            <Option key={d.owner + d.name} name={id} className="person" checked={a.form.driver === d.name && a.form.owner === d.owner} onPick={() => pick(d)}>
              <Ava name={d.name} size={32} />
              <span className="t"><b>{d.name}</b><small>{d.phone}</small>{!a.form.owner && <small>{d.owner}</small>}{note(d.name) && <small className="busy">{note(d.name)}</small>}</span>
            </Option>
          ))}
          {!shown.length && <p className="ad-empty">No driver found</p>}
        </div>
      </Item>
    </>
  )
}

/** Three lists side by side: the owner opens its vehicles and drivers. */
function Columns({ a }: { a: Assign }) {
  const { list, note } = useCandidates(a)
  const id = useId()
  const { owner, vehicle, driver } = a.form
  const owners = [...FLEET_OWNERS.map((o) => o.name), ...(owner && !a.owner ? [owner] : [])]
  const vehicles = [...(a.owner?.vehicles ?? []), ...(vehicle && !a.owner?.vehicles.includes(vehicle) ? [vehicle] : [])]
  const empty = <p className="ad-empty">Select a fleet owner first</p>
  return (
    <div className="ad-cols">
      <Item label="Fleet Owner" error={a.need(owner, 'Fleet Owner')}>
        <div role="radiogroup" aria-label="Fleet Owner">{owners.map((o) => <Option key={o} name={`${id}o`} className="row" checked={owner === o} onPick={() => a.patch({ owner: o, vehicle: undefined, driver: undefined })}><span className="t">{o}</span></Option>)}</div>
      </Item>
      <Item label="Vehicle" error={a.need(vehicle, 'Vehicle')}>
        <div role="radiogroup" aria-label="Vehicle">{owner ? vehicles.map((v) => <Option key={v} name={`${id}v`} className="row" checked={vehicle === v} onPick={() => a.patch({ vehicle: v })}><span className="t">{v}</span></Option>) : empty}</div>
      </Item>
      <Item label="Driver" error={a.need(driver, 'Driver')}>
        <div role="radiogroup" aria-label="Driver">{owner ? list.map((d) => <Option key={d.name} name={`${id}d`} className="row" checked={driver === d.name} onPick={() => a.patch({ driver: d.name })}><Ava name={d.name} size={24} /><span className="t">{d.name}<small>{d.phone}</small>{note(d.name) && <small className="busy">{note(d.name)}</small>}</span></Option>) : empty}</div>
      </Item>
    </div>
  )
}

export function Person({ a, look }: { a: Assign; look: AssignMix['driver'] }) {
  return look === 'selects' ? <Selects a={a} /> : look === 'columns' ? <Columns a={a} /> : <People a={a} cards={look === 'cards'} />
}
