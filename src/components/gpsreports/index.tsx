// GPS Trip Reports module (Operations), built from production screenshots GPS-01…GPS-04
// (Figma Screen Compare EVqdri0sSnM2610T4reZYM, page 144:51, frame 144:57).
// One page: the GPS Report listing. It opens with the prompt "Please search or filter to view
// trip GPS reports." (GPS-01) and shows rows once the date range, search or a filter changes (GPS-03).
// See knowledge/modules/GPS_TRIP_REPORTS_CODE.md.

import { message } from 'antd'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import GpsReportPage from './GpsReportPage'
import './gpsreports.css'

export default function ModuleRoot({ module, onNavigate }: { module: ModuleKey; onNavigate: (page: AppPage) => void }) {
  // Hook-based toasts (the static message API warns that it cannot read the theme context).
  const [toast, toastHolder] = message.useMessage()
  return (
    <AppLayout activeKey={module} onNavigate={onNavigate} breadcrumbItems={['GPS Trip Reports']} pageTitle="GPS Report">
      {toastHolder}
      <GpsReportPage toast={toast} />
    </AppLayout>
  )
}
