import { useState, useEffect } from 'react'
import { Button, Dropdown, Modal, Tooltip, message } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import type { ColumnsType } from 'antd/es/table'
import { DownOutlined, ExclamationCircleFilled, MoreOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import relativeTime from 'dayjs/plugin/relativeTime'
import { TwoLine } from '../uat'
import { Card, InfoGrid, PageTitle, SectionTabs } from '../customer/pageParts'
import { NOTIFICATIONS, type TripNotification, type TripNotificationStatus } from './notificationData'
import {
  NotificationStatusBadge, TripStatusBadge, computeContractNotificationStatus,
  canMarkAsNotRequired, canSendNotification, markAsNotRequiredTooltip, sendNotificationTooltip, syncTripAssignment,
} from './notificationStatusLogic'
import EditRecipientsModal from './EditRecipientsModal'
import SendEmailModal from './SendEmailModal'
import SendSMSModal from './SendSMSModal'
import SendFeedbackModal from './SendFeedbackModal'
import StatusSwitcher from './StatusSwitcher'

dayjs.extend(relativeTime)

const ROW_ACTION_ITEMS = [
  { key: 'view', label: 'View trip details' },
  { key: 'track', label: 'Track trip' },
  { key: 'history', label: 'View send history' },
]

const TAB_ITEMS = [
  { key: 'basic', label: 'Basic Information' },
  { key: 'trips', label: 'Trips in Daily Schedule' },
  { key: 'additional', label: 'Additional Information' },
]

interface Props {
  notificationId: string
  onBack: () => void
  onSelectModeChange?: (active: boolean) => void
}

export default function CustomerNotificationDetailPage({ notificationId, onSelectModeChange }: Props) {
  const notification = NOTIFICATIONS.find((n) => n.id === notificationId) ?? NOTIFICATIONS[0]

  // Local, session-only trips override — this page has no backend, so
  // Send Email/SMS and Mark as Not Required update state here.
  const [trips, setTrips] = useState<TripNotification[]>(notification.trips)

  // Mirror every trip change back onto the shared NOTIFICATIONS record so
  // the listing table's Progress/Notification Status columns (computed
  // fresh from NOTIFICATIONS on its own mount) stay in sync with whatever
  // was sent/marked here, instead of only living in this page's state.
  useEffect(() => {
    notification.trips = trips
  }, [trips, notification])

  // Contract-level status is always computed from trips, never stored —
  // see notificationStatusLogic.tsx / PRD §2.2.
  const contractStatus = computeContractNotificationStatus(trips)
  const sentCount = trips.filter((t) => t.notificationStatus === 'Sent').length

  const [activeTab, setActiveTab] = useState('basic')

  // Local, session-only recipients override + toast — this page has no
  // backend, so Edit Recipients updates state here rather than persisting.
  const [phoneNumbers, setPhoneNumbers] = useState(notification.phoneNumbers)
  const [emails, setEmails] = useState(notification.emails)
  const [emailCc, setEmailCc] = useState(notification.emailCc)
  const [editRecipientsOpen, setEditRecipientsOpen] = useState(false)

  // PRD §7.6 / Appendix B — enable/disable rules
  const ACTIONS_ITEMS = [
    { key: 'edit-recipients', label: 'Edit Recipients', onClick: () => setEditRecipientsOpen(true) },
    {
      key: 'mark-not-required',
      disabled: !canMarkAsNotRequired(contractStatus),
      label: markAsNotRequiredTooltip(contractStatus)
        ? <Tooltip title={markAsNotRequiredTooltip(contractStatus)} placement="left">Mark as Not Required</Tooltip>
        : 'Mark as Not Required',
      onClick: () => { setSendMode('notRequired'); setSelectedRowKeys([]) },
    },
  ]

  const sendDisabled = !canSendNotification(contractStatus)
  const SEND_MENU_ITEMS = [
    { key: 'email', label: 'Email', disabled: sendDisabled, onClick: () => { setSendMode('email'); setSelectedRowKeys([]) } },
    { key: 'sms',   label: 'SMS',   disabled: sendDisabled, onClick: () => { setSendMode('sms'); setSelectedRowKeys([]) } },
  ]

  // ── Multi-select modes (PRD §8.2/§8.3 for Email, §9 for SMS, §10.2 for Mark as Not Required) ──
  const [sendMode, setSendMode] = useState<'none' | 'email' | 'sms' | 'notRequired'>('none')
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([])
  const [sendEmailOpen, setSendEmailOpen] = useState(false)
  const [sendSmsOpen, setSendSmsOpen] = useState(false)
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [feedbackLoading, setFeedbackLoading] = useState(false)
  const [notRequiredConfirmOpen, setNotRequiredConfirmOpen] = useState(false)

  useEffect(() => {
    onSelectModeChange?.(sendMode !== 'none')
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [sendMode])

  const selectedTrips = selectedRowKeys.map((k) => trips[Number(k)]).filter(Boolean) as TripNotification[]

  const cancelSendMode = () => {
    setSendMode('none')
    setSelectedRowKeys([])
  }

  const handlePreviewEmail = () => {
    if (selectedTrips.length === 0) {
      message.error('Select at least one schedule to preview the email')
      return
    }
    const hasResendRequired = selectedTrips.some((t) => t.notificationStatus === 'Resend Required')
    const allResendRequired = selectedTrips.every((t) => t.notificationStatus === 'Resend Required')
    if (hasResendRequired && !allResendRequired) {
      message.error('"Resend Required" schedules cannot be sent together with other statuses — select only one group')
      return
    }
    setSendEmailOpen(true)
  }

  const handleSendEmail = () => {
    setSendEmailOpen(false)
    setFeedbackOpen(true)
    setFeedbackLoading(true)
    setTimeout(() => {
      // Sending an email always moves the trip to Sent, even if it was
      // Not Required — PRD §8.8 step 5.
      const selectedSet = new Set(selectedRowKeys.map(String))
      setTrips((prev) => prev.map((t, i) => (selectedSet.has(String(i)) ? { ...t, notificationStatus: 'Sent' } : t)))
      setFeedbackLoading(false)
    }, 700)
  }

  const handlePreviewSMS = () => {
    if (selectedTrips.length !== 1) {
      message.error('Select 1 schedule to preview the SMS')
      return
    }
    setSendSmsOpen(true)
  }

  const handleSendSMS = () => {
    setSendSmsOpen(false)
    setFeedbackOpen(true)
    setFeedbackLoading(true)
    setTimeout(() => {
      const selectedSet = new Set(selectedRowKeys.map(String))
      setTrips((prev) => prev.map((t, i) => (selectedSet.has(String(i)) ? { ...t, notificationStatus: 'Sent' } : t)))
      setFeedbackLoading(false)
    }, 700)
  }

  const handleReturnFromFeedback = () => {
    setFeedbackOpen(false)
    cancelSendMode()
  }

  const handleConfirmNotRequired = () => {
    // PRD §10.4 — update trips, recalculate contract status (computed
    // automatically from trips), capture in send history, then close.
    const selectedSet = new Set(selectedRowKeys.map(String))
    setTrips((prev) => prev.map((t, i) => (selectedSet.has(String(i)) ? { ...t, notificationStatus: 'Not Required' } : t)))
    setNotRequiredConfirmOpen(false)
    message.success('Notification marked as not required')
    cancelSendMode()
  }

  const handleSwitchTripStatus = (index: number, status: TripNotificationStatus) => {
    setTrips((prev) => prev.map((t, i) => (i === index ? syncTripAssignment({ ...t, notificationStatus: status }, index) : t)))
  }

  const notAvailable = (label: string) => void message.info(`${label} is not yet available`)

  const tripColumns: ColumnsType<TripNotification> = [
    { title: 'Date', dataIndex: 'date', width: 190, sorter: (a, b) => dayjs(a.date).valueOf() - dayjs(b.date).valueOf(), render: (v: string) => dayjs(v).format('DD MMM YYYY') },
    { title: 'Start Time', dataIndex: 'startTime', width: 165, sorter: (a, b) => dayjs(`${a.date} ${a.startTime}`).format('HHmm').localeCompare(dayjs(`${b.date} ${b.startTime}`).format('HHmm')) },
    { title: 'Driver', dataIndex: 'driver' },
    { title: 'Vehicle', dataIndex: 'vehicle', width: 190 },
    { title: 'Notification Status', dataIndex: 'notificationStatus', width: 228, sorter: (a, b) => a.notificationStatus.localeCompare(b.notificationStatus), render: (v: TripNotificationStatus) => <TripStatusBadge status={v} /> },
    {
      title: 'Action', key: 'action', width: 100,
      render: () => (
        <Dropdown menu={{ items: ROW_ACTION_ITEMS, onClick: ({ key }) => notAvailable(ROW_ACTION_ITEMS.find((a) => a.key === key)!.label) }} trigger={['click']}>
          <Button type="text" size="small" aria-label="Trip actions" icon={<MoreOutlined />} />
        </Dropdown>
      ),
    },
  ]

  const selecting = (word: string, action: React.ReactNode) => (
    <>
      <span style={{ marginRight: 12 }}>{selectedTrips.length} {word} selected</span>
      <Button onClick={cancelSendMode}>Cancel</Button>
      {action}
    </>
  )
  const actions = {
    none: (
      <>
        <Dropdown menu={{ items: ACTIONS_ITEMS }} trigger={['click']}><Button>Actions <DownOutlined /></Button></Dropdown>
        <Dropdown menu={{ items: SEND_MENU_ITEMS }} trigger={['click']}>
          <Tooltip title={sendNotificationTooltip(contractStatus) ?? ''}><Button type="primary">Send <DownOutlined /></Button></Tooltip>
        </Dropdown>
      </>
    ),
    email: selecting('schedule(s)', <Button type="primary" onClick={handlePreviewEmail}>Preview Email</Button>),
    sms: selecting('schedule', <Button type="primary" onClick={handlePreviewSMS}>Preview SMS</Button>),
    notRequired: selecting('schedule(s)', <Button type="primary" disabled={!selectedTrips.length} onClick={() => setNotRequiredConfirmOpen(true)}>Notification Not Required</Button>),
  }

  // Trips a mode cannot use lose their checkbox: email and SMS need an assigned trip (PRD §8.2, §9),
  // Not Required takes Pending Assignment or Ready to Sent only (PRD §10.2). SMS goes to one trip.
  const selectable = (t: TripNotification) => (sendMode === 'notRequired'
    ? t.notificationStatus === 'Pending Assignment' || t.notificationStatus === 'Ready to Sent'
    : t.notificationStatus !== 'Pending Assignment')

  const stamp = (d: string) => {
    const on = dayjs(d.replace(/(am|pm)$/, ' $1'))
    return <TwoLine main={d.includes(':') ? on.format('DD MMM YYYY, h:mm a') : on.format('DD MMM YYYY')} sub={on.fromNow()} />
  }

  return (
    <>
      <PageTitle title={notification.contractNo} status={<NotificationStatusBadge status={contractStatus} />} actions={actions[sendMode]} />
      <div className="pg">
        <SectionTabs items={TAB_ITEMS} active={activeTab} onSelect={(key) => { setActiveTab(key); document.getElementById(key)?.scrollIntoView({ behavior: 'smooth', block: 'start' }) }} />

        <Card id="basic" title="Basic Information">
          <InfoGrid items={[
            { label: 'Customer Code', value: notification.customerCode },
            { label: 'Contract Period', value: notification.contractPeriod },
            { label: 'Contract Title', value: notification.contractTitle },
            { label: 'Mobile Number', value: phoneNumbers.join(', ') },
            { label: 'Email', value: emails.join(', ') },
            { label: 'Email Cc', value: emailCc.join(', ') },
          ]} />
        </Card>

        <Card id="trips" title="Trips in Daily Schedule" extra={`${sentCount}/${trips.length} Sent`}>
          <Table<TripNotification>
            columns={tripColumns}
            dataSource={trips}
            rowKey={(t) => String(trips.indexOf(t))}
            pagination={false}
            showSorterTooltip={false}
            size="small"
            rowSelection={sendMode === 'none' ? undefined : {
              type: sendMode === 'sms' ? 'radio' : 'checkbox',
              selectedRowKeys,
              onChange: setSelectedRowKeys,
              getCheckboxProps: (t) => ({ disabled: !selectable(t) }),
              renderCell: (_checked, t, _index, node) => (selectable(t) ? node : null),
            }}
          />
        </Card>

        <Card id="additional" title="Additional Information">
          <InfoGrid cols={4} items={[
            { label: 'Last Updated On', value: stamp(notification.lastUpdatedOn) },
            { label: 'Last Updated By', value: notification.lastUpdatedBy },
            { label: 'Created On', value: stamp(notification.createdOn) },
            { label: 'Created By', value: notification.createdBy },
          ]} />
        </Card>
      </div>

      <EditRecipientsModal
        open={editRecipientsOpen}
        onClose={() => setEditRecipientsOpen(false)}
        initial={{ phoneNumbers, emails, emailCc }}
        onSave={(payload) => {
          setPhoneNumbers(payload.phoneNumbers)
          setEmails(payload.emails)
          setEmailCc(payload.emailCc)
          Object.assign(notification, payload)
          message.success('Recipients updated')
        }}
      />

      <SendEmailModal
        open={sendEmailOpen}
        onClose={() => setSendEmailOpen(false)}
        contractNo={notification.contractNo}
        selectedTrips={selectedTrips}
        defaultEmails={emails}
        defaultEmailCc={emailCc}
        onSend={handleSendEmail}
      />

      <SendSMSModal
        open={sendSmsOpen}
        onClose={() => setSendSmsOpen(false)}
        selectedTrip={selectedTrips[0] ?? null}
        defaultPhoneNumbers={phoneNumbers}
        onSend={handleSendSMS}
      />

      <SendFeedbackModal
        open={feedbackOpen}
        loading={feedbackLoading}
        failedRecipients={[]}
        onReturn={handleReturnFromFeedback}
      />

      {/* Cancelling the confirm also leaves multi-select mode (PRD §9.5). */}
      <Modal
        open={notRequiredConfirmOpen} width={480} okText="Confirm" onOk={handleConfirmNotRequired}
        onCancel={() => { setNotRequiredConfirmOpen(false); cancelSendMode() }}
        title={<><ExclamationCircleFilled style={{ color: '#faad14', marginRight: 8 }} />Confirm Notification Not Required</>}
      >
        {'{{refer to copy master list}}'}
      </Modal>

      <StatusSwitcher trips={trips} onChangeTripStatus={handleSwitchTripStatus} onBulkSetTrips={setTrips} contractStatus={contractStatus} />
    </>
  )
}
