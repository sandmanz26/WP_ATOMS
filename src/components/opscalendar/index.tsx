// Operations Calendar module (Operations), rebuilt from production screenshots OPC-01…OPC-06
// (Figma Screen Compare 162:8). See knowledge/modules/OPERATIONS_CALENDAR_CODE.md.

import { useState } from 'react'
import { message } from 'antd'
import { WarningFilled } from '@ant-design/icons'
import dayjs from 'dayjs'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import { INITIAL_EVENTS, TODAY, UNASSIGNED_TRIPS_NEXT_7_DAYS, type OpsEvent } from './opsCalendarData'
import OpsCalendarPage from './OpsCalendarPage'
import CreateEventDrawer from './CreateEventDrawer'
import './opscalendar.css'

export default function ModuleRoot({ module, onNavigate }: { module: ModuleKey; onNavigate: (page: AppPage) => void }) {
  const [events, setEvents] = useState<OpsEvent[]>(INITIAL_EVENTS)
  const [month, setMonth] = useState(dayjs(TODAY).startOf('month'))
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [msg, msgHolder] = message.useMessage()

  return (
    <AppLayout
      activeKey={module}
      breadcrumbItems={['Operations Calendar']}
      onNavigate={onNavigate}
      pageTitle={
        <span className="opc-title">
          Operations Calendar
          <span className="opc-banner">
            <WarningFilled />
            <span><b>{UNASSIGNED_TRIPS_NEXT_7_DAYS}</b> unassigned trips in next 7 days</span>
          </span>
        </span>
      }
    >
      {msgHolder}
      <OpsCalendarPage events={events} month={month} onMonthChange={setMonth} onCreate={() => setDrawerOpen(true)} />
      <CreateEventDrawer
        open={drawerOpen} events={events} message={msg}
        onClose={() => setDrawerOpen(false)}
        onCreate={(e) => {
          setEvents((list) => [...list, e])
          setDrawerOpen(false)
          setMonth(dayjs(e.startDate).startOf('month'))
          msg.success('Event created successfully')
        }}
      />
    </AppLayout>
  )
}
