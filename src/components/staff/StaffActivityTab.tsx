// Staff Activity tab (STF-02): Last Updated On range, "Search Staff" picker, filter button, and the
// empty state "Please select a staff to view staff activity". The log shown after a staff is
// picked is an assumption (no screenshot shows it).

import { useMemo, useState } from 'react'
import { Select } from 'antd'
import dayjs from 'dayjs'
import { FilterButton, ListTable, ListToolbar, type DateRange } from '../uat'
import FilterPanel, { MultiFilter } from '../employees/FilterPanel'
import { ACTIVITY_MODULES, STAFF_ACTIVITIES, fullName, type Staff, type StaffActivity } from './staffData'
import './staff.css'

export default function StaffActivityTab({ staff }: { staff: Staff[] }) {
  const [staffId, setStaffId] = useState<string | undefined>()
  const [range, setRange] = useState<DateRange>(null)
  const [modules, setModules] = useState<string[]>([])

  const rows = useMemo(() => STAFF_ACTIVITIES
    .filter((a) => a.staffId === staffId)
    .filter((a) => !range || ((!range[0] || !dayjs(a.on).isBefore(range[0], 'day')) && (!range[1] || !dayjs(a.on).isAfter(range[1], 'day'))))
    .filter((a) => !modules.length || modules.includes(a.module))
    .sort((a, b) => b.on.localeCompare(a.on)), [staffId, range, modules])

  return (
    <>
      <ListToolbar
        date={range} onDate={setRange}
        before={(
          <Select
            showSearch allowClear placeholder="Search Staff" style={{ width: 200 }} aria-label="Search Staff"
            optionFilterProp="label" value={staffId} onChange={setStaffId}
            options={staff.map((s) => ({ value: s.id, label: fullName(s) }))}
          />
        )}
      >
        <FilterButton count={modules.length ? 1 : 0}>
          <FilterPanel onClear={() => setModules([])}>
            <MultiFilter label="Module" value={modules} options={ACTIVITY_MODULES} onChange={setModules} />
          </FilterPanel>
        </FilterButton>
      </ListToolbar>

      {!staffId ? (
        <div className="stf-empty-card">Please select a staff to view staff activity</div>
      ) : (
        <ListTable<StaffActivity>
          noun="activities" rowKey="id" dataSource={rows}
          columns={[
            { title: 'Date & Time', width: 220, render: (_, a) => dayjs(a.on).format('DD MMM YYYY, HH:mm') },
            { title: 'Module', dataIndex: 'module', width: 180 },
            { title: 'Activity', dataIndex: 'activity', width: 758 },
          ]}
        />
      )}
    </>
  )
}
