// Activity tab (MOVE-4458, 6 Nov 2026 version): account picker outside the filter; filter holds Module,
// Event Type and Date. No search, no Last Updated range and no Create Account on this tab (#CR 28 Oct).
// Empty until an account is picked.

import { useMemo, useState } from 'react'
import { DatePicker, Select } from 'antd'
import { FilterButton, FilterField, ListTable, ListToolbar, type DateRange } from '../uat'
import FilterPanel, { MultiFilter } from '../employees/FilterPanel'
import { inRange } from './AccountsTab'
import { EVENT_TYPES, MODULES, fmtDateTime, fullName, type Account, type Activity } from './amData'

export default function ActivityTab({ accounts, activities }: { accounts: Account[]; activities: Activity[] }) {
  const [who, setWho] = useState<string>()
  const [modules, setModules] = useState<string[]>([])
  const [events, setEvents] = useState<string[]>([])
  const [range, setRange] = useState<DateRange>(null)
  const rows = useMemo(() => activities
    .filter((a) => a.actorId === who)
    .filter((a) => !modules.length || modules.includes(a.module))
    .filter((a) => !events.length || events.includes(a.event))
    .filter((a) => inRange(a.on, range))
    .sort((a, b) => b.on.localeCompare(a.on)), [activities, who, modules, events, range])
  return (
    <>
      <div style={{ paddingBottom: 8 }}>
        <ListToolbar before={(
          <Select
            showSearch allowClear placeholder="Select account" aria-label="Select account" style={{ width: 240 }} optionFilterProp="label" value={who} onChange={setWho}
            options={accounts.map((a) => ({ value: a.id, label: fullName(a) }))}
          />
        )}>
          <FilterButton count={[modules.length, events.length, range].filter(Boolean).length}>
            <FilterPanel onClear={() => { setModules([]); setEvents([]); setRange(null) }}>
              <MultiFilter label="Module" value={modules} options={MODULES} onChange={setModules} />
              <MultiFilter label="Event Type" value={events} options={EVENT_TYPES} onChange={setEvents} />
              <FilterField label="Date"><DatePicker.RangePicker format="DD MMM YYYY" value={range} onChange={setRange} /></FilterField>
            </FilterPanel>
          </FilterButton>
        </ListToolbar>
      </div>
      {!who
        ? <div className="amx-empty">Please select an account to view the account activity</div>
        : (
          <ListTable<Activity>
            noun="activities" rowKey="id" dataSource={rows}
            columns={[
              { title: 'Module', dataIndex: 'module', width: 200 },
              { title: 'Event Type', dataIndex: 'event', width: 140 },
              { title: 'Before', dataIndex: 'before', width: 314 },
              { title: 'After', dataIndex: 'after', width: 314 },
              { title: 'Date & Time', width: 190, render: (_, a) => fmtDateTime(a.on) },
            ]}
          />
        )}
    </>
  )
}
