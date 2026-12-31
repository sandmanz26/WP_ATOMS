// MOVE-4137 — Leave Balance Details drawer.
//
// Opened by clicking a row in the leave balances table (MOVE-3494 biz req 2).
// It is also where Edit Leave Entitlement and the change history now live:
// the 17 Sep 2026 revision of MOVE-3494 struck both out of the page-level
// actions dropdown, because a page-level "edit entitlement" has no row context
// and so no answer to *which* leave type it edits. Here it does.

import { Button, Empty, Space, Tag, Tooltip, Typography } from 'antd'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import type { LeaveApplication, LeaveEmployee } from './leaveData'
import {
  applicationsForType,
  deductionInYear,
  entitlementAudit,
  entitlementBreakdown,
  formatDays,
  formatEntitlement,
  formatValidity,
  monthlyUsage,
  yearsSpanned,
  type BalanceRow,
  type MonthUsage,
} from './leaveLogic'
import { DrawerTable, useHeadRow } from '../detailmix/Quick'
import { THEME, useNoSub } from '../detailmix/theme'
import { DetailDrawer, DetailGrid, DetailSection } from '../uat'
import { StatusTag } from './LeaveApplicationDrawers'
import { Mark } from './WhatsNew'

const { Text } = Typography

const stamp = (on: string | null) => (on ? dayjs(on).format('D MMM YYYY, h:mm A') : '-')

export default function LeaveBalanceDrawer({
  row,
  employee,
  year,
  onClose,
  onEdit,
  onHistory,
  showMarks = true,
}: {
  row: BalanceRow | null
  employee: LeaveEmployee
  year: number
  onClose: () => void
  /** Omitted on the Personal Dashboard (MOVE-4351): it only offers View Change History. */
  onEdit?: (row: BalanceRow) => void
  onHistory: () => void
  /** The Leave module's What's-new pins; the Personal Dashboard reuses this drawer without them. */
  showMarks?: boolean
}) {
  if (!row) return null
  const M = (props: React.ComponentProps<typeof Mark>) => (showMarks ? <Mark {...props} /> : null)

  const type = row.leaveType
  const breakdown = entitlementBreakdown(row)
  const months = monthlyUsage(employee, type.id, year)
  const applications = applicationsForType(employee, type.id, year)
  const audit = entitlementAudit(employee, row, year)
  const isTimeOff = type.id === 'lt-timeoff'

  const monthColumns: ColumnsType<MonthUsage> = [
    {
      title: 'Month',
      key: 'month',
      render: (_, m) => <Text style={{ fontSize: 12 }}>{m.month.format('MMM YYYY')}</Text>,
    },
    {
      title: 'Days Used',
      key: 'days',
      width: 110,
      align: 'right',
      render: (_, m) => <Text style={{ fontSize: 12 }}>{formatDays(m.days)}</Text>,
    },
  ]

  const applicationColumns: ColumnsType<LeaveApplication> = [
    {
      title: 'Dates',
      key: 'dates',
      // Option 2 — the application's own period, never clipped to the viewing
      // year, so a cross-year application reads identically in both years.
      render: (_, a) => (
        <div>
          <Text style={{ fontSize: 12, display: 'block' }}>
            {dayjs(a.startDate).format('D MMM YYYY')} - {dayjs(a.endDate).format('D MMM YYYY')}
          </Text>
          {/* Not in the ticket's two columns, but a list of applications with
              no status would be misleading: a rejected row shows days that
              never left the balance. */}
          <div style={{ marginTop: 2 }}><StatusTag status={a.status} /></div>
        </div>
      ),
    },
    {
      title: 'Days Used',
      key: 'days',
      width: 150,
      align: 'right',
      // Option 2 — time off costs nothing, and a cross-year application shows
      // one figure per year it touches rather than only the viewing year's
      // share. The ticket's example reads "8 days (2026) / 2 days (2027)" in
      // both 2026 and 2027.
      render: (_, a) => {
        if (isTimeOff) return <Text style={{ fontSize: 12 }}>-</Text>
        const years = yearsSpanned(a.startDate, a.endDate)
        if (years.length === 1) return <Text style={{ fontSize: 12 }}>{formatDays(a.days)}</Text>
        return (
          <div>
            {years.map((y) => (
              <Text key={y} style={{ fontSize: 12, display: 'block' }}>
                {formatDays(deductionInYear(employee, a.startDate, a.endDate, a.startHalf, a.endHalf, y))}{' '}
                <Text type="secondary" style={{ fontSize: 11 }}>({y})</Text>
              </Text>
            ))}
          </div>
        )
      },
    },
  ]

  const { on } = THEME.use()
  const headRow = useHeadRow()
  const noSub = useNoSub()
  return (
    <DetailDrawer
      open
      onClose={onClose}
      title={type.name}
      subtitle={on && formatValidity(row.validity)}
      facts={[{ label: 'Entitlement', value: formatEntitlement(row, employee) }, { label: 'Used', value: formatDays(row.usedDays) }, { label: 'Pending Approval', value: formatDays(row.pendingDays) }, { label: 'Balance', value: row.balance === null ? undefined : <span style={row.balance < 0 ? { color: '#cf1322' } : undefined}>{formatDays(row.balance)}</span> }]}
      actions={on ? { items: [{ key: 'history', label: 'View Change History' }], onClick: onHistory } : undefined}
      status={<M id="balance-drawer" />}
      extra={(
        <>
          {/* Biz req 2 — Edit is the primary CTA, change history the secondary.
              Both moved here from the page's actions dropdown. */}
          <M id="drawer-actions" label="MOVED HERE" />
          <Button onClick={onHistory}>View Change History</Button>
        </>
      )}
      onEdit={onEdit && (() => onEdit(row))}
    >
      {!on && <div style={{ margin: '-8px 0 24px' }}>{formatValidity(row.validity)}</div>}
      {noSub && <DetailSection title="Basic Information"><DetailGrid items={[{ label: 'Validity', value: formatValidity(row.validity) }]} /></DetailSection>}
      {/* The header row has these four. */}
      {!headRow && <DetailSection title={`Balance in ${year}`}>
        <DetailGrid items={[
          { label: 'Entitlement', value: formatEntitlement(row, employee) },
          { label: 'Used', value: formatDays(row.usedDays) },
          { label: 'Pending Approval', value: formatDays(row.pendingDays) },
          {
            label: 'Balance',
            value: <span style={row.balance !== null && row.balance < 0 ? { color: '#cf1322' } : undefined}>{row.balance === null ? '-' : formatDays(row.balance)}</span>,
          },
        ]} />
      </DetailSection>}

      {/* Biz req 1.2 — this section exists only for the two annual leave types. */}
      {breakdown && (
        <DetailSection title="Entitlement" extra={<M id="carry-forward" />}>
          <DetailGrid items={[
            { label: `Carried Forward from ${year - 1}`, value: formatDays(breakdown.carriedForward) },
            { label: 'Entitlement This Year', value: formatDays(breakdown.thisYear) },
            { label: 'Total Entitlement This Year', value: formatDays(breakdown.total), span: 2 },
          ]} />
        </DetailSection>
      )}

      {/* Biz req 1.3 offers two shapes for the usage list and asks for one or
          the other "depending on dev effort". Both are built, and labelled, so
          the choice can be made by looking rather than by imagining. */}
      <DetailSection
        title="Option 1 — Days Used by Month"
        extra={<M id="usage-options" label="PICK ONE" />}
      >
        <DrawerTable<MonthUsage>
          noun="months" max={6}
          columns={monthColumns}
          dataSource={months}
          rowKey={(m) => m.month.format('YYYY-MM')}
          className="u-table"
          pagination={false}
          locale={{
            emptyText: (
              <Empty
                image={Empty.PRESENTED_IMAGE_SIMPLE}
                description={`No approved ${type.name.toLowerCase()} in ${year}.`}
              />
            ),
          }}
        />
      </DetailSection>

      <DetailSection
        title="Option 2 — Leave Applications"
        extra={
          <Space size={6}>
            <M id="cross-year-days" label="PER YEAR" />
            {applications.length > 0 && <Tag style={{ fontSize: 10, margin: 0 }}>{applications.length}</Tag>}
          </Space>
        }
      >
        <DrawerTable<LeaveApplication>
          noun="applications" max={5}
          columns={applicationColumns}
          dataSource={applications}
          rowKey="id"
          className="u-table"
          pagination={false}
          locale={{
            emptyText: (
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={`No applications in ${year}.`} />
            ),
          }}
        />
      </DetailSection>

      <DetailSection title="Record">
        <DetailGrid items={[
          { label: 'Last Updated On', value: stamp(audit.lastUpdatedOn) },
          { label: 'Last Updated By', value: audit.lastUpdatedBy },
          { label: 'Added On', value: stamp(audit.addedOn) },
          {
            label: 'Added By',
            value: (
              <Space size={6}>
                {audit.addedBy}
                {audit.addedBy === 'System' && (
                  <Tooltip title="Auto-added to this profile from the leave type's employee eligibility, so no user added it.">
                    <Tag style={{ margin: 0 }}>auto</Tag>
                  </Tooltip>
                )}
              </Space>
            ),
          },
        ]} />
      </DetailSection>
    </DetailDrawer>
  )
}
