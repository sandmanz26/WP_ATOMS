import { useEffect, useState } from 'react'
import AppLayout from '@/components/layout/AppLayout'
import CustomerContractsPage from '@/components/contracts/CustomerContractsPage'
import ContractDetailPage from '@/components/contracts/ContractDetailPage'
import EditBasicInformationPage from '@/components/contracts/edit/EditBasicInformationPage'
import EditPricePage from '@/components/contracts/edit/EditPricePage'
import EditGroupPage from '@/components/contracts/edit/EditGroupPage'
import LiveTrackingPage from '@/components/livetracking/LiveTrackingPage'
import LiveTrackingLegacyPage from '@/components/livetracking/LiveTrackingLegacyPage'
import LiveTrackingTestingPage from '@/components/livetracking/LiveTrackingTestingPage'
import LiveTrackingTesting2Page from '@/components/livetracking/LiveTrackingTesting2Page'
import Tracking2Page from '@/components/livetracking/Tracking2Page'
import WebTrackingPage from '@/components/livetracking/WebTrackingPage'
import { parseWebTrackingHash } from '@/components/livetracking/webTrackingData'
import TestingPage from '@/components/testing/TestingPage'
import InvoicePage from '@/components/invoice/InvoicePage'
import InvoiceDetailPage from '@/components/invoice/InvoiceDetailPage'
import InvoiceTesting2Page from '@/components/invoice/InvoiceTesting2Page'
import InvoiceDetailTesting2Page from '@/components/invoice/InvoiceDetailTesting2Page'
import NotificationPage from '@/components/sales-module/NotificationPage'
import CustomerNotificationPage from '@/components/notification/CustomerNotificationPage'
import CustomerNotificationDetailPage from '@/components/notification/CustomerNotificationDetailPage'
import RosterPage from '@/components/roster/RosterPage'
import Roster3Page from '@/components/roster/Roster3Page'
import Roster4Page from '@/components/roster/Roster4Page'
import LeavePage from '@/components/leave/LeavePage'
import ManageLeaveTypesPage from '@/components/leave/ManageLeaveTypesPage'
import LeaveProfilePage from '@/components/leave/LeaveProfilePage'
import EmployeePortalPage from '@/components/employeeportal/EmployeePortalPage'
import HrClaimsPage from '@/components/hrclaims/HrClaimsPage'
import TripsPage, { TripBlackoutPage } from '@/components/trips/TripsPage'
import TripDetailPage from '@/components/trips/TripDetailPage'
import TripFormPage from '@/components/trips/TripFormPage'
import TripHistoryPage from '@/components/trips/TripHistoryPage'
import VehicleFormPage from '@/components/fleet/VehicleFormPage'
import FleetPage from '@/components/fleet/FleetPage'
import { ModulePage, type ModuleKey } from '@/components/modules'
import FleetDetailPage from '@/components/fleet/FleetDetailPage'
import { Button } from 'antd'
import { useContracts } from '@/components/contracts/contractStore'
import { HOME, navigate, pageAt } from './routes'
import { startUrl, useUrlPath } from './url'
import { ArrowLeftOutlined, RollbackOutlined } from '@ant-design/icons'

export type AppPage =
  | { type: 'listing' }
  | { type: 'detail'; contractId: string }
  | { type: 'edit-basic'; contractId: string }
  | { type: 'edit-price'; contractId: string }
  | { type: 'edit-group'; contractId: string }
  | { type: 'live-tracking' }
  | { type: 'live-tracking-legacy' }
  | { type: 'live-tracking-testing' }
  | { type: 'live-tracking-testing-2' }
  | { type: 'tracking-2' }
  | { type: 'testing' }
  | { type: 'invoice' }
  | { type: 'invoice-detail'; invoiceId: string }
  | { type: 'invoice-testing-2' }
  | { type: 'invoice-detail-testing-2'; invoiceId: string }
  | { type: 'notification' }
  | { type: 'customer-notification' }
  | { type: 'customer-notification-detail'; notificationId: string }
  | { type: 'roster' }
  | { type: 'roster-3' }
  | { type: 'roster-4' }
  | { type: 'leave' }
  | { type: 'leave-types' }
  | { type: 'leave-profile'; employeeId: string }
  | { type: 'personal-dashboard' }
  | { type: 'claims' }
  | { type: 'trips'; openTripId?: string; only?: string[] }
  | { type: 'trips-blackout' }
  | { type: 'trip-create' }
  | { type: 'trip-edit'; tripId: string }
  | { type: 'trip-history'; tripId: string }
  | { type: 'trip-detail'; tripId: string }
  | { type: 'fleet'; openVehicleId?: string }
  | { type: 'module'; module: ModuleKey }
  | { type: 'fleet-create'; ownership: 'own' | 'subcon' }
  | { type: 'fleet-detail'; vehicleId: string }
  /** `send` runs Send for Approval as soon as the form opens. */
  | { type: 'fleet-edit'; vehicleId: string; send?: boolean }

// Every module above has registered its design style by now, so a style in the address is applied before the first render.
startUrl(HOME)

export default function App() {
  const asked = pageAt(useUrlPath())
  const contracts = useContracts()
  // An address can name a contract that does not exist (a typo, or one made before a refresh).
  const page: AppPage = 'contractId' in asked && !contracts.some((c) => c.id === asked.contractId) ? { type: 'listing' } : asked
  const goBack = () => navigate({ type: 'listing' })

  // PRD §9.2/§17 — "Return to Listing" must be hidden while the Customer
  // Notification detail page is in a multi-select mode (Email/SMS/Mark as
  // Not Required). That mode lives inside the page component, but this
  // button is rendered by AppLayout at the App level, so the page reports
  // its mode up via this callback.
  const [notifSelectModeActive, setNotifSelectModeActive] = useState(false)

  // MOVE-3676 — a web tracking link (`#/web-tracking/<driver|passenger>/<token>`)
  // opens a standalone page with no app chrome: drivers and passengers aren't users.
  const [hash, setHash] = useState(() => window.location.hash)
  useEffect(() => {
    const on = () => setHash(window.location.hash)
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  const webTracking = parseWebTrackingHash(hash)
  if (webTracking) return <WebTrackingPage key={hash} audience={webTracking.audience} tripId={webTracking.tripId} />

  if (page.type === 'detail') return <ContractDetailPage contractId={page.contractId} onNavigate={navigate} onBack={goBack} />
  if (page.type === 'edit-basic') return <EditBasicInformationPage contractId={page.contractId} onNavigate={navigate} onBack={goBack} />
  if (page.type === 'edit-price') return <EditPricePage contractId={page.contractId} onNavigate={navigate} onBack={goBack} />
  if (page.type === 'edit-group') return <EditGroupPage contractId={page.contractId} onNavigate={navigate} onBack={goBack} />

  if (page.type === 'live-tracking') {
    return (
      <AppLayout activeKey="live-tracking" breadcrumbLabel="Live Tracking" pageTitle="Live Tracking" onNavigate={navigate}>
        <LiveTrackingPage />
      </AppLayout>
    )
  }

  if (page.type === 'live-tracking-legacy') {
    return (
      <AppLayout activeKey="live-tracking-legacy" breadcrumbLabel="Live Tracking Legacy" pageTitle="Live Tracking Legacy" onNavigate={navigate}>
        <LiveTrackingLegacyPage />
      </AppLayout>
    )
  }

  if (page.type === 'live-tracking-testing') {
    return (
      <AppLayout activeKey="live-tracking-testing" breadcrumbLabel="Live Tracking Testing" pageTitle="Live Tracking Testing" onNavigate={navigate}>
        <LiveTrackingTestingPage />
      </AppLayout>
    )
  }

  if (page.type === 'live-tracking-testing-2') {
    return (
      <AppLayout
        activeKey="live-tracking-testing-2"
        breadcrumbLabel="Live Tracking"
        pageTitle="Live Tracking"
        onNavigate={navigate}
      >
        <LiveTrackingTesting2Page />
      </AppLayout>
    )
  }

  if (page.type === 'tracking-2') {
    return (
      <AppLayout activeKey="tracking-2" breadcrumbLabel="Tracking 2.0" pageTitle="Tracking 2.0" onNavigate={navigate}>
        <Tracking2Page />
      </AppLayout>
    )
  }

  if (page.type === 'testing') {
    return (
      <AppLayout activeKey="testing" breadcrumbLabel="Testing" pageTitle="Testing" onNavigate={navigate}>
        <TestingPage />
      </AppLayout>
    )
  }

  if (page.type === 'invoice') {
    return (
      <AppLayout activeKey="invoice" breadcrumbLabel="Invoice" pageTitle="Sales Module Invoice" onNavigate={navigate}>
        <InvoicePage onNavigate={navigate} />
      </AppLayout>
    )
  }

  if (page.type === 'invoice-detail') {
    return (
      <AppLayout
        activeKey="invoice"
        breadcrumbItems={['Invoice', 'Invoice Detail']}
        topBarRight={
          <Button
            size="small"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate({ type: 'invoice' })}
            style={{ borderRadius: 6 }}
          >
            Return to Invoice
          </Button>
        }
        onNavigate={navigate}
      >
        <InvoiceDetailPage invoiceId={page.invoiceId} onBack={() => navigate({ type: 'invoice' })} />
      </AppLayout>
    )
  }

  if (page.type === 'invoice-testing-2') {
    return (
      <AppLayout activeKey="invoice-testing-2" breadcrumbLabel="Invoice 2.0" pageTitle="Sales Module Invoice 2.0" onNavigate={navigate}>
        <InvoiceTesting2Page onNavigate={navigate} />
      </AppLayout>
    )
  }

  if (page.type === 'invoice-detail-testing-2') {
    return (
      <AppLayout
        activeKey="invoice-testing-2"
        breadcrumbItems={['Invoice 2.0', 'Invoice Detail']}
        topBarRight={
          <Button
            size="small"
            icon={<ArrowLeftOutlined />}
            onClick={() => navigate({ type: 'invoice-testing-2' })}
            style={{ borderRadius: 6 }}
          >
            Return to Invoice
          </Button>
        }
        onNavigate={navigate}
      >
        <InvoiceDetailTesting2Page invoiceId={page.invoiceId} onBack={() => navigate({ type: 'invoice-testing-2' })} />
      </AppLayout>
    )
  }

  if (page.type === 'notification') {
    return (
      <AppLayout activeKey="notification" breadcrumbLabel="Notifications" pageTitle="Notifications" onNavigate={navigate}>
        <NotificationPage />
      </AppLayout>
    )
  }

  if (page.type === 'customer-notification') {
    // No `pageTitle` — CustomerNotificationPage's own title switches on an
    // internal `surface` toggle (Customer Notifications / the driver-leave
    // and personal-dashboard prototypes riding along behind it), which this
    // route can't see, so the page keeps rendering its own title inline.
    return (
      <AppLayout activeKey="customer-notification" breadcrumbLabel="Customer Notification" onNavigate={navigate}>
        <CustomerNotificationPage onNavigate={navigate} />
      </AppLayout>
    )
  }

  if (page.type === 'customer-notification-detail') {
    return (
      <AppLayout
        activeKey="customer-notification"
        breadcrumbItems={['Customer Notification', 'Notification Details']}
        topBarRight={
          notifSelectModeActive ? <></> : (
            <Button
              size="small"
              icon={<ArrowLeftOutlined />}
              onClick={() => navigate({ type: 'customer-notification' })}
              style={{ borderRadius: 6 }}
            >
              Return to Listing
            </Button>
          )
        }
        onNavigate={navigate}
      >
        <CustomerNotificationDetailPage
          notificationId={page.notificationId}
          onBack={() => navigate({ type: 'customer-notification' })}
          onSelectModeChange={setNotifSelectModeActive}
        />
      </AppLayout>
    )
  }

  if (page.type === 'roster') {
    return (
      <AppLayout activeKey="roster" breadcrumbLabel="Roster Calendar" pageTitle="Operations Roster Calendar" onNavigate={navigate}>
        <RosterPage />
      </AppLayout>
    )
  }

  if (page.type === 'roster-3') {
    return (
      <AppLayout activeKey="roster-3" breadcrumbLabel="Roster 3.0" pageTitle="Roster Calendar 3.0" onNavigate={navigate}>
        <Roster3Page />
      </AppLayout>
    )
  }

  if (page.type === 'roster-4') {
    return (
      <AppLayout activeKey="roster-4" breadcrumbLabel="Roster" pageTitle="Operations Roster" onNavigate={navigate}>
        <Roster4Page />
      </AppLayout>
    )
  }

  if (page.type === 'leave') {
    return (
      <AppLayout activeKey="leave" breadcrumbLabel="Leave" pageTitle="Leave" onNavigate={navigate}>
        <LeavePage onNavigate={navigate} />
      </AppLayout>
    )
  }

  if (page.type === 'leave-types') {
    return (
      <AppLayout
        activeKey="leave"
        breadcrumbItems={['Leave', 'Manage Leave Types']}
        pageTitle="Manage Leave Types"
        onNavigate={navigate}
      >
        <ManageLeaveTypesPage onNavigate={navigate} />
      </AppLayout>
    )
  }

  if (page.type === 'leave-profile') {
    return (
      <AppLayout
        activeKey="leave"
        breadcrumbItems={['Leave', 'Leave Profile']}
        onNavigate={navigate}
      >
        <LeaveProfilePage employeeId={page.employeeId} onNavigate={navigate} />
      </AppLayout>
    )
  }

  if (page.type === 'trips') {
    return (
      <AppLayout activeKey="trips" breadcrumbLabel="Trips" pageTitle="Trips" onNavigate={navigate}>
        <TripsPage onNavigate={navigate} only={page.only} />
      </AppLayout>
    )
  }

  if (page.type === 'trips-blackout') {
    return (
      <AppLayout activeKey="trips" breadcrumbItems={['Trips', 'Set Blackout']} pageTitle="Set Blackout Day" onNavigate={navigate}>
        <TripBlackoutPage onNavigate={navigate} />
      </AppLayout>
    )
  }

  // The form brings its own AppLayout, like the vehicle form.
  if (page.type === 'trip-create') return <TripFormPage key="new" onNavigate={navigate} />
  if (page.type === 'trip-edit') return <TripFormPage key={page.tripId} tripId={page.tripId} onNavigate={navigate} />

  if (page.type === 'trip-history') {
    const back: AppPage = { type: 'trip-detail', tripId: page.tripId }
    return (
      <AppLayout
        activeKey="trips"
        breadcrumbItems={['Trips', 'Trip Details', 'Change History']}
        back={{ label: 'Return to Trip Details', onClick: () => navigate(back) }}
        onNavigate={navigate}
      >
        <TripHistoryPage tripId={page.tripId} />
      </AppLayout>
    )
  }

  if (page.type === 'trip-detail') {
    return (
      <AppLayout
        activeKey="trips"
        breadcrumbItems={['Trips', 'Trip Details']}
        back={{ label: 'Return to Listing', onClick: () => navigate({ type: 'trips' }), inHead: true }}
        onNavigate={navigate}
      >
        <TripDetailPage tripId={page.tripId} onNavigate={navigate} />
      </AppLayout>
    )
  }

  if (page.type === 'module') return <ModulePage module={page.module} onNavigate={navigate} />

  if (page.type === 'fleet') {
    return (
      <AppLayout activeKey="fleet" breadcrumbLabel="Fleet" pageTitle="Fleet" onNavigate={navigate}>
        <FleetPage onNavigate={navigate} />
      </AppLayout>
    )
  }

  // Bring their own AppLayout: "Return to Listing" must go through the form's discard check.
  if (page.type === 'fleet-create') return <VehicleFormPage key={page.ownership} ownership={page.ownership} onNavigate={navigate} />
  if (page.type === 'fleet-edit') return <VehicleFormPage key={page.vehicleId} vehicleId={page.vehicleId} send={page.send} onNavigate={navigate} />

  if (page.type === 'fleet-detail') {
    return (
      <AppLayout
        activeKey="fleet"
        breadcrumbItems={['Fleet', 'Fleet Details']}
        topBarRight={
          <Button icon={<RollbackOutlined />} onClick={() => navigate({ type: 'fleet' })}>Return to Listing</Button>
        }
        onNavigate={navigate}
      >
        <FleetDetailPage vehicleId={page.vehicleId} onNavigate={navigate} />
      </AppLayout>
    )
  }

  if (page.type === 'claims') {
    return (
      <AppLayout activeKey="claims" breadcrumbLabel="Claims" pageTitle="Claims" onNavigate={navigate}>
        <HrClaimsPage />
      </AppLayout>
    )
  }

  if (page.type === 'personal-dashboard') {
    return (
      <AppLayout activeKey="personal-dashboard" breadcrumbLabel="Personal Dashboard" pageTitle="Personal Dashboard" onNavigate={navigate}>
        <EmployeePortalPage />
      </AppLayout>
    )
  }

  return (
    <AppLayout activeKey="customer-contracts" breadcrumbLabel="Customer Contracts" pageTitle="Customer Contracts" onNavigate={navigate}>
      <CustomerContractsPage onNavigate={navigate} />
    </AppLayout>
  )
}
