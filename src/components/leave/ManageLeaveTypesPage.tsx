// MOVE-1977 — Manage Leave Types.
//
// Two tables on one page: custom types (sortable, paginated at 10) and system
// types (fixed order, no pagination, no sort). Both open the same details
// drawer on a row click.

import { useMemo, useState } from 'react'
import { Button, Empty, Space, message } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import type { ColumnsType } from 'antd/es/table'
import dayjs from 'dayjs'
import { ArrowLeftOutlined, PlusOutlined } from '@ant-design/icons'
import { LEAVE_TYPES, ELIGIBILITY_LABEL, type LeaveType } from './leaveData'
import {
  CreateLeaveTypeDrawer,
  EditLeaveTypeDrawer,
  LeaveTypeDetailsDrawer,
  entitlementLabel,
  validityLabelOf,
} from './LeaveTypeDrawers'
import { ListPage, ListTable, TwoLine } from '../uat'
import { Mark, WhatsNewBanner } from './WhatsNew'
import type { AppPage } from '@/App'

export default function ManageLeaveTypesPage({ onNavigate }: { onNavigate: (page: AppPage) => void }) {
  const [messageApi, contextHolder] = message.useMessage()
  // Bumped after every mutation: LEAVE_TYPES is a module-level array, so React
  // needs telling that something inside it moved.
  const [revision, setRevision] = useState(0)
  const [createOpen, setCreateOpen] = useState(false)
  const [detailsOf, setDetailsOf] = useState<LeaveType | null>(null)
  const [editingOf, setEditingOf] = useState<LeaveType | null>(null)

  const { custom, system } = useMemo(() => {
    void revision
    return {
      // Biz req 2 — custom types default to last updated, newest first.
      custom: LEAVE_TYPES.filter((t) => !t.system).sort((a, b) => b.lastUpdatedOn.localeCompare(a.lastUpdatedOn)),
      // Biz req 1.2 / 2 — the system table keeps the ticket's fixed order.
      system: LEAVE_TYPES.filter((t) => t.system),
    }
  }, [revision])

  const baseColumns = (sortable: boolean): ColumnsType<LeaveType> => [
    {
      title: 'Leave Type',
      dataIndex: 'name',
      // Biz req 2 — only the custom table sorts, and only by name.
      width: 306,
      sorter: sortable ? (a, b) => a.name.localeCompare(b.name) : undefined,
      render: (v: string, t: LeaveType) => (
        <Space size={6}>
          {v}
          {/* The two annual leave types are the ones MOVE-3900 rewrote. */}
          {(t.id === 'lt-al' || t.id === 'lt-al-drv') && <Mark id="annual-leave-drivers" />}
        </Space>
      ),
    },
    {
      title: 'Entitlement',
      key: 'entitlement',
      width: 160,
      render: (_, t) => entitlementLabel(t),
    },
    {
      title: 'Validity Period',
      key: 'validity',
      width: 292,
      render: (_, t) => validityLabelOf(t),
    },
    {
      title: 'Employee Eligibility',
      key: 'eligibility',
      width: 200,
      render: (_, t) => ELIGIBILITY_LABEL[t.eligibility],
    },
    {
      title: 'Last Updated On',
      key: 'lastUpdatedOn',
      width: 200,
      render: (_, t) => <TwoLine main={dayjs(t.lastUpdatedOn).format('D MMM YYYY')} sub={dayjs(t.lastUpdatedOn).format('h:mm A')} />,
    },
  ]

  const heading = (title: string, subtitle: string) => (
    <div style={{ marginBottom: 16 }}>
      <h4 style={{ margin: 0, fontSize: 20, lineHeight: '28px', fontWeight: 600 }}>{title}</h4>
      <span className="u-sub">{subtitle}</span>
    </div>
  )

  return (
    <ListPage>
      {contextHolder}
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24 }}>
        <Button icon={<ArrowLeftOutlined />} onClick={() => onNavigate({ type: 'leave' })}>Return to Leave</Button>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => setCreateOpen(true)}>Create Leave Type</Button>
      </div>

      {heading('Custom Leave Types', 'Created by your team. Sorted by last updated, newest first.')}
      <ListTable<LeaveType>
        noun="leave types"
        rowKey="id"
        columns={baseColumns(true)}
        dataSource={custom}
        // Biz req 3 — a row in either table opens the details drawer.
        onRowClick={setDetailsOf}
        locale={{
          emptyText: (
            <Empty
              image={Empty.PRESENTED_IMAGE_SIMPLE}
              description="No custom leave types yet. Use Create Leave Type to add one."
            />
          ),
        }}
      />

      <div style={{ height: 16 }} />
      {heading(
        'System Leave Types',
        'Pre-created by the system in a fixed order, following Singapore employment law. Their entitlement, supporting document and encashment can still be edited.',
      )}
      {/* Biz req 2 — fixed order, no pagination, so not the kit's ListTable. */}
      <Table<LeaveType>
        className="u-table"
        tableLayout="fixed"
        rowKey="id"
        columns={baseColumns(false)}
        dataSource={system}
        pagination={false}
        onRow={(rec) => ({ onClick: () => setDetailsOf(rec), style: { cursor: 'pointer' } })}
      />
      <div style={{ height: 24 }} />
      <WhatsNewBanner />

      <CreateLeaveTypeDrawer
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={(_, msg) => {
          setCreateOpen(false)
          setRevision((r) => r + 1)
          messageApi.success(msg)
        }}
      />

      <LeaveTypeDetailsDrawer
        leaveType={detailsOf}
        onClose={() => setDetailsOf(null)}
        onEdit={(t) => { setDetailsOf(null); setEditingOf(t) }}
      />

      <EditLeaveTypeDrawer
        leaveType={editingOf}
        onClose={() => setEditingOf(null)}
        onSaved={(_, msg) => {
          setEditingOf(null)
          setRevision((r) => r + 1)
          messageApi.success(msg)
        }}
      />
    </ListPage>
  )
}
