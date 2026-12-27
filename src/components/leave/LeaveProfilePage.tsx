// MOVE-3494 — Employee Leave Profile Details, with the profile MOVE-3890
// auto-creates. Two tables: leave balances by year, and leave applications.
//
// The year toggle drives everything — MOVE-3494 biz req 1 is emphatic that
// entitlement, used, pending and balance are all specific to the viewing year,
// and that an application spanning a year boundary shows in both years.

import { useMemo, useState } from 'react'
import {
  Button, DatePicker, Empty, Segmented, Space, Tag, Tooltip, Typography, message,
} from 'antd'
import { LookTable as Table } from '../common/LookTable'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { ArrowLeftOutlined, PlusOutlined } from '@ant-design/icons'
import {
  LEAVE_APPLICATIONS,
  LEAVE_EMPLOYEES,
  fullName,
  type LeaveApplication,
  type LeaveStatus,
} from './leaveData'
import {
  balancesFor,
  deductionInYear,
  formatDays,
  formatEntitlement,
  formatValidity,
  leaveTypeById,
  selectableYears,
  type BalanceRow,
} from './leaveLogic'
import { AddEntitlementModal, ChangeHistoryDrawer, EditEntitlementModal } from './EntitlementModals'
import { ApplyLeaveDrawer, LeaveApplicationDrawer, StatusTag } from './LeaveApplicationDrawers'
import LeaveBalanceDrawer from './LeaveBalanceDrawer'
import { FilterButton, FilterField, ListTable, TwoLine, type DateRange } from '../uat'
import FilterPanel, { MultiFilter } from '../employees/FilterPanel'
import { Mark, WhatsNewBanner } from './WhatsNew'
import type { AppPage } from '@/App'

const { Title } = Typography

const CARD: React.CSSProperties = { marginBottom: 32, padding: 24, border: '1px solid #f0f0f0', borderRadius: 8, background: '#fff' }
const H4: React.CSSProperties = { margin: 0, fontSize: 20, lineHeight: '28px', fontWeight: 600 }

const STATUS_OPTIONS: { value: LeaveStatus; label: string }[] = [
  { value: 'Pending Approval', label: 'Pending Approval' },
  { value: 'Approved', label: 'Approved' },
  { value: 'Rejected', label: 'Rejected' },
  { value: 'Cancelled', label: 'Cancelled' },
]

/** MOVE-3494 biz req 1 — an application shows in every year it touches. */
function touchesYear(app: LeaveApplication, year: number): boolean {
  return dayjs(app.startDate).year() <= year && dayjs(app.endDate).year() >= year
}

export default function LeaveProfilePage({
  employeeId,
  onNavigate,
}: {
  employeeId: string
  onNavigate: (page: AppPage) => void
}) {
  const [messageApi, contextHolder] = message.useMessage()
  const employee = LEAVE_EMPLOYEES.find((e) => e.id === employeeId)
  const [revision, setRevision] = useState(0)
  const [year, setYear] = useState(dayjs().year())
  const [addOpen, setAddOpen] = useState(false)
  const [applyOpen, setApplyOpen] = useState(false)
  const [historyOpen, setHistoryOpen] = useState(false)
  const [editingRow, setEditingRow] = useState<BalanceRow | null>(null)
  // MOVE-4137 — the leave type whose details drawer is open. Held as an id
  // rather than the row itself so the drawer re-reads the row after an edit or
  // a year change instead of showing the figures it captured on open.
  const [detailTypeId, setDetailTypeId] = useState<string | null>(null)
  const [openAppId, setOpenAppId] = useState<string | null>(null)

  // MOVE-3494 biz req 3.2 — the applications table needs its own filters.
  const [filterTypes, setFilterTypes] = useState<string[]>([])
  const [filterStatuses, setFilterStatuses] = useState<LeaveStatus[]>([])
  const [periodRange, setPeriodRange] = useState<DateRange>(null)
  const [appliedRange, setAppliedRange] = useState<DateRange>(null)

  if (!employee) {
    return (
      <div className="u-page">
        <Empty description="Employee not found." />
      </div>
    )
  }

  const years = useMemo(() => selectableYears(employee), [employee])
  const balances = useMemo(() => {
    void revision
    return balancesFor(employee, year)
  }, [employee, year, revision])

  const applications = useMemo(() => {
    void revision
    return LEAVE_APPLICATIONS
      .filter((a) => a.employeeId === employee.id && touchesYear(a, year))
      .filter((a) => (filterTypes.length ? filterTypes.includes(a.leaveTypeId) : true))
      .filter((a) => (filterStatuses.length ? filterStatuses.includes(a.status) : true))
      .filter((a) => !periodRange
        || ((!periodRange[0] || !dayjs(a.endDate).isBefore(periodRange[0], 'day')) && (!periodRange[1] || !dayjs(a.startDate).isAfter(periodRange[1], 'day'))))
      .filter((a) => !appliedRange
        || ((!appliedRange[0] || !dayjs(a.appliedOn).isBefore(appliedRange[0], 'day')) && (!appliedRange[1] || !dayjs(a.appliedOn).isAfter(appliedRange[1], 'day'))))
      // Biz req 3 — default sort is applied on, newest first.
      .sort((a, b) => b.appliedOn.localeCompare(a.appliedOn))
  }, [employee, year, revision, filterTypes, filterStatuses, periodRange, appliedRange])

  const detailRow = detailTypeId ? balances.find((r) => r.leaveType.id === detailTypeId) ?? null : null

  const openApp = applications.find((a) => a.id === openAppId)
    ?? LEAVE_APPLICATIONS.find((a) => a.id === openAppId)
    ?? null

  const refresh = (msg: string) => {
    setRevision((r) => r + 1)
    messageApi.success(msg)
  }

  const balanceColumns: ColumnsType<BalanceRow> = [
    {
      title: 'Leave Type',
      key: 'type',
      width: 328,
      render: (_, r) => (
        <Space size={6}>
          {r.leaveType.name}
          {/* Manually added rows are worth marking: they are the ones an HR
              user put there, and the only ones that can be missing next year. */}
          {r.manual && <Tag>Added</Tag>}
        </Space>
      ),
    },
    {
      title: <Space size={6}>Validity Period <Mark id="validity-period" /></Space>,
      key: 'validity',
      width: 220,
      render: (_, r) => formatValidity(r.validity),
    },
    {
      title: <Space size={6}>Entitlement <Mark id="entitlement-total" /></Space>,
      key: 'entitlement',
      width: 200,
      render: (_, r) => (
        <Tooltip title={r.carriedForward > 0 ? `Includes ${r.carriedForward} days carried forward from ${year - 1}` : undefined}>
          <span>{formatEntitlement(r, employee)}</span>
        </Tooltip>
      ),
    },
    { title: 'Used', key: 'used', width: 100, render: (_, r) => formatDays(r.usedDays) },
    {
      title: 'Pending Approval',
      key: 'pending',
      width: 140,
      render: (_, r) => formatDays(r.pendingDays),
    },
    {
      title: 'Balance',
      key: 'balance',
      width: 120,
      render: (_, r) => (
        <b style={{ fontWeight: 600, color: r.balance !== null && r.balance < 0 ? '#cf1322' : undefined }}>
          {r.balance === null ? '-' : formatDays(r.balance)}
        </b>
      ),
    },
    // MOVE-3775 biz req 1, as rewritten on 18 Sep 2026 — the actions column is
    // gone from this table. Edit Leave Entitlement is now reached only from the
    // balance details drawer's Edit CTA, which is also the only place that
    // knows which leave type is being edited.
  ]

  const applicationColumns: ColumnsType<LeaveApplication> = [
    {
      title: 'Leave Type',
      key: 'type',
      width: 350,
      render: (_, a) => leaveTypeById(a.leaveTypeId)?.name ?? '-',
    },
    {
      title: 'Dates',
      key: 'dates',
      width: 240,
      render: (_, a) => (
        <TwoLine
          main={`${dayjs(a.startDate).format('D MMM YYYY')} - ${dayjs(a.endDate).format('D MMM YYYY')}`}
          sub={a.startTime ? `${dayjs(a.startTime, 'HH:mm').format('h:mm A')} - ${dayjs(a.endTime, 'HH:mm').format('h:mm A')}` : undefined}
        />
      ),
    },
    {
      // MOVE-3494 (29 Sep 2026 revision) — "Days Used" renamed to "Used", and
      // a Time Off row now shows its hours used instead of a dash.
      title: <Space size={6}>Used <Mark id="applications-days-used-label" /></Space>,
      key: 'days',
      width: 130,
      // Biz req 3 — the figure is the application's own deduction, so a
      // cross-year application shows the same total in both years. That reads
      // as a contradiction next to the balances table, which counts only this
      // year's share — so when the two differ, the share is named underneath.
      render: (_, a) => {
        if (a.leaveTypeId === 'lt-timeoff') {
          const hours = a.startTime && a.endTime
            ? dayjs(a.endTime, 'HH:mm').diff(dayjs(a.startTime, 'HH:mm'), 'minute') / 60
            : 0
          return `${hours} hr`
        }
        const inYear = deductionInYear(employee, a.startDate, a.endDate, a.startHalf, a.endHalf, year)
        return <TwoLine main={formatDays(a.days)} sub={inYear !== a.days ? `${formatDays(inYear)} in ${year}` : undefined} />
      },
    },
    {
      title: 'Applied On',
      key: 'appliedOn',
      width: 160,
      render: (_, a) => <TwoLine main={dayjs(a.appliedOn).format('D MMM YYYY')} sub={dayjs(a.appliedOn).format('h:mm A')} />,
    },
    { title: 'Status', key: 'status', width: 228, render: (_, a) => <StatusTag status={a.status} /> },
  ]

  return (
    // Title at y 121 like every UAT detail page (UAT_SPEC.md "Form page").
    <div className="u-page" style={{ paddingTop: 26 }}>
      {contextHolder}

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 16 }}>
        <div>
          <Title level={2} style={{ margin: 0, fontSize: 30, lineHeight: '38px', fontWeight: 700, letterSpacing: 1.5 }}>{fullName(employee)}</Title>
          <span className="u-sub">
            {employee.department} · {employee.hiringCompanies[0]} · {employee.workingDaysPerWeek} working days per week
            {employee.leaveApprover
              ? ` · Approver: ${employee.leaveApprover}`
              : ' · No leave approver — applications are auto-approved'}
          </span>
        </div>
        {/* MOVE-3494 biz req 4 — two CTAs and nothing else. Add Leave Entitlement
            is the primary, Apply Leave the secondary, and the Actions dropdown
            that used to sit beside them is struck out of the ticket: both of the
            entries it held now open from the balance details drawer instead. */}
        <Space size={4} style={{ paddingTop: 3 }}>
          <Mark id="page-actions-removed" label="ACTIONS MOVED" />
          <Button icon={<ArrowLeftOutlined />} onClick={() => onNavigate({ type: 'leave' })}>Return to Leave</Button>
          <Button onClick={() => setApplyOpen(true)}>Apply Leave</Button>
          <Button type="primary" icon={<PlusOutlined />} onClick={() => setAddOpen(true)}>
            Add Leave Entitlement
          </Button>
        </Space>
      </div>

      {/* Biz req 1 — the year toggle. Everything below reads from it. */}
      <div style={{ margin: '16px 0' }}>
        <Segmented
          value={year}
          onChange={(v) => setYear(v as number)}
          options={years.map((y) => ({ value: y, label: String(y) }))}
        />
      </div>

      <div style={CARD}>
        <div style={{ marginBottom: 24 }}>
          <Space size={6}>
            <h4 style={H4}>Leave Balances</h4>
            <Mark id="balance-row-click" />
            <Mark id="edit-from-drawer" label="NO ACTIONS COL" />
            <Mark id="balances-sort" label="SORT" />
          </Space>
          <div className="u-sub">
            Every leave type {employee.givenName} is eligible for in {year}. Balance = entitlement − used − pending approval.
            Click a row for its full details.
          </div>
        </div>
        <Table<BalanceRow>
          className="u-table"
          tableLayout="fixed"
          columns={balanceColumns}
          dataSource={balances}
          rowKey={(r) => r.leaveType.id}
          pagination={false}
          // MOVE-4137 biz req 1 — the row is the way into the details drawer.
          onRow={(rec) => ({ onClick: () => setDetailTypeId(rec.leaveType.id), style: { cursor: 'pointer' } })}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={`No leave types are valid for ${employee.givenName} in ${year}.`}
              />
            ),
          }}
        />
      </div>

      <div style={CARD}>
        <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', gap: 12, marginBottom: 24 }}>
          <div>
            <Space size={6}>
              <h4 style={H4}>Leave Applications</h4>
              <Mark id="applications-pagination" label="PAGED" />
            </Space>
            <div className="u-sub">
              Sorted by applied on, newest first. An application spanning two years appears in both.
            </div>
          </div>
          {/* MOVE-3494 biz req 3.2 — the applications table has its own filters. */}
          <FilterButton count={[filterTypes.length, filterStatuses.length, periodRange, appliedRange].filter(Boolean).length}>
            <FilterPanel onClear={() => { setFilterTypes([]); setFilterStatuses([]); setPeriodRange(null); setAppliedRange(null) }}>
              <MultiFilter label="Leave Type" value={filterTypes} options={balances.map((r) => ({ value: r.leaveType.id, label: r.leaveType.name }))} onChange={setFilterTypes} />
              <MultiFilter label="Status" value={filterStatuses} options={STATUS_OPTIONS} onChange={setFilterStatuses} />
              <FilterField label="Leave Period"><DatePicker.RangePicker format="DD MMM YYYY" value={periodRange} onChange={setPeriodRange} /></FilterField>
              <FilterField label="Applied On"><DatePicker.RangePicker format="DD MMM YYYY" value={appliedRange} onChange={setAppliedRange} /></FilterField>
            </FilterPanel>
          </FilterButton>
        </div>
        <ListTable<LeaveApplication>
          // Biz req 3 — paginated at 10. The key sends the reader back to page 1 when what is listed
          // changes, so they never land on an empty page.
          key={JSON.stringify([year, filterTypes, filterStatuses, periodRange, appliedRange])}
          noun="applications"
          columns={applicationColumns}
          dataSource={applications}
          rowKey="id"
          onRowClick={(rec) => setOpenAppId(rec.id)}
          locale={{
            emptyText: (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={`No leave applications in ${year}.`} />
            ),
          }}
        />
      </div>

      <WhatsNewBanner />

      <AddEntitlementModal
        open={addOpen}
        employee={employee}
        onClose={() => setAddOpen(false)}
        onSaved={(msg) => { setAddOpen(false); refresh(msg) }}
      />
      <EditEntitlementModal
        row={editingRow}
        employee={employee}
        year={year}
        onClose={() => setEditingRow(null)}
        onSaved={(msg) => { setEditingRow(null); refresh(msg) }}
      />
      <ApplyLeaveDrawer
        open={applyOpen}
        employee={employee}
        year={year}
        onClose={() => setApplyOpen(false)}
        onSaved={(msg) => { setApplyOpen(false); refresh(msg) }}
      />
      <LeaveApplicationDrawer
        application={openApp}
        employee={employee}
        onClose={() => setOpenAppId(null)}
        onChanged={refresh}
      />
      <ChangeHistoryDrawer
        open={historyOpen}
        employee={employee}
        onClose={() => setHistoryOpen(false)}
      />
      {/* MOVE-4137 — opened from a balance row, and the only route to Edit
          Leave Entitlement and the change history now that MOVE-3494 has struck
          them out of the page's actions. */}
      <LeaveBalanceDrawer
        row={detailRow}
        employee={employee}
        year={year}
        onClose={() => setDetailTypeId(null)}
        // Biz req 2 of MOVE-3775 — saving the edit leaves the user on the
        // balance details drawer, so the drawer stays mounted underneath.
        onEdit={setEditingRow}
        onHistory={() => setHistoryOpen(true)}
      />
    </div>
  )
}
