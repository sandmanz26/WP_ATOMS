// Edit Daily Schedule (DSC-03): the date, Cancel / Save / Save and confirm, and the timeline with
// only the pinned drivers. Footer: "Drivers: n (pinned only) | Unassigned: n trips".

import { useState } from 'react'
import { Button } from 'antd'
import { CloseCircleOutlined } from '@ant-design/icons'
import ScheduleGrid from './ScheduleGrid'
import { DRIVERS, fmtDate, type ScheduleTrip } from './dailyScheduleData'

export default function EditPage({ date, trips, pinned, onCancel, onSave, onSaveConfirm }: {
  date: string
  trips: ScheduleTrip[]
  pinned: string[]
  onCancel: () => void
  onSave: () => void
  onSaveConfirm: () => void
}) {
  const [unassignedOpen, setUnassignedOpen] = useState(false)
  const drivers = DRIVERS.filter((d) => pinned.includes(d.id))
  const unassigned = trips.filter((x) => !x.driverId).length

  return (
    <div style={{ padding: '18px 32px 24px' }}>
      <div className="dsc-bar">
        <span className="dsc-date">{fmtDate(date)}</span>
        <div className="dsc-bar-right">
          <Button icon={<CloseCircleOutlined />} onClick={onCancel}>Cancel</Button>
          <Button type="primary" onClick={onSave}>Save</Button>
          <Button type="primary" onClick={onSaveConfirm}>Save and confirm</Button>
        </div>
      </div>
      <ScheduleGrid
        date={date} drivers={drivers} trips={trips} unassignedCount={unassigned} pinned={pinned} pinLocked
        unassignedOpen={unassignedOpen} onToggleUnassigned={() => setUnassignedOpen((o) => !o)}
        footer={`Drivers: ${drivers.length} (pinned only) | Unassigned: ${unassigned} trips`}
      />
    </div>
  )
}
