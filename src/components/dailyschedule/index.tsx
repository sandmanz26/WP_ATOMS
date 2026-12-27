// Daily Schedule module (Operations), built from production screenshots DSC-01…DSC-06
// (Figma Screen Compare EVqdri0sSnM2610T4reZYM, frame 162:34). Owns two pages: the listing
// (timeline per driver) and Edit Daily Schedule (pinned drivers only).
// See knowledge/modules/DAILY_SCHEDULE_CODE.md.

import { useState } from 'react'
import { useUrlParam } from '@/url'
import { Button, message } from 'antd'
import { RollbackOutlined } from '@ant-design/icons'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import ListingPage from './ListingPage'
import EditPage from './EditPage'
import { INITIAL_TRIPS, TODAY, type ScheduleTrip } from './dailyScheduleData'
import './dailyschedule.css'

const MODULE = 'Daily Schedule'

export default function ModuleRoot({ module, onNavigate }: { module: ModuleKey; onNavigate: (page: AppPage) => void }) {
  const [page, setPage] = useUrlParam<'listing' | 'edit'>('page', 'listing')
  const [date, setDate] = useState(TODAY)
  const [pinned, setPinned] = useState<string[]>([])
  const [trips, setTrips] = useState<ScheduleTrip[]>(INITIAL_TRIPS)
  // Hook-based toasts (the static message API warns that it cannot read the theme context).
  const [toast, toastHolder] = message.useMessage()

  const go = (p: 'listing' | 'edit') => { setPage(p); window.scrollTo?.(0, 0) }
  const togglePin = (id: string) => setPinned((list) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id]))
  const confirmPinned = () => setTrips((list) => list.map((x) => (x.driverId && pinned.includes(x.driverId) ? { ...x, status: 'Confirmed' } : x)))

  if (page === 'edit') {
    return (
      <AppLayout
        activeKey={module} onNavigate={onNavigate} breadcrumbItems={[MODULE, 'Edit Daily Schedule']} pageTitle={MODULE}
        topBarRight={<Button icon={<RollbackOutlined />} onClick={() => go('listing')}>Return to Listing</Button>}
      >
        {toastHolder}
        <EditPage
          date={date} trips={trips} pinned={pinned}
          // DSC-04 shows production losing the plate numbers after Cancel (a bug); here the listing comes back unchanged.
          onCancel={() => go('listing')}
          onSave={() => { toast.success('Daily schedule saved successfully'); go('listing') }}
          onSaveConfirm={() => { confirmPinned(); toast.success('Daily schedule saved and confirmed successfully'); go('listing') }}
        />
      </AppLayout>
    )
  }

  return (
    <AppLayout activeKey={module} onNavigate={onNavigate} breadcrumbItems={[MODULE]} pageTitle={MODULE}>
      {toastHolder}
      <ListingPage
        date={date} onDate={setDate} trips={trips} pinned={pinned} onTogglePin={togglePin}
        onConfirmAll={() => {
          setTrips((list) => list.map((x) => (x.driverId ? { ...x, status: 'Confirmed' } : x)))
          toast.success('All assigned trips confirmed')
        }}
        onEditAssignment={() => {
          if (!pinned.length) { toast.error('Please pin at least 1 driver before editing assignments.'); return }
          go('edit')
        }}
      />
    </AppLayout>
  )
}
