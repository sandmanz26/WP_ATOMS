// Inspection details (INS-08, INS-09): Basic Information, Linked Schedules, Additional Information.

import { Button, Dropdown } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import type { ColumnsType } from 'antd/es/table'
import { DownOutlined, EditOutlined, EyeOutlined } from '@ant-design/icons'
import { ago, customerName, fmtDate, fmtStamp, fmtTime, uniq, type Inspection, type LinkedSchedule } from './inspectionData'
import { Card, InfoGrid, PageHead, ProgressTag, StatusTag } from './ui'

export function inspectionTitle(r: Inspection) {
  const types = uniq(r.schedules.map((s) => s.routeType))
  return `${fmtDate(r.date)} ${customerName(r.customer)}${types.length ? ` [${types.join(', ')}]` : ''}`
}

export default function InspectionDetail({ record, onView, onEdit, onReview }: {
  record: Inspection; onView: (sid: string) => void; onEdit: (sid: string) => void; onReview: () => void
}) {
  const canReview = record.status === 'Pending Review'
  const columns: ColumnsType<LinkedSchedule> = [
    { title: 'Route Code', width: 104, dataIndex: 'routeCode' },
    { title: 'Fleet Owner', width: 106, render: (_, s) => s.fleetOwner ?? '-' },
    { title: 'Vehicle', width: 108, render: (_, s) => s.vehicle ?? '-' },
    { title: 'Driver', width: 104, render: (_, s) => s.driver ?? '-' },
    { title: 'Start Time', width: 100, render: (_, s) => fmtTime(s.startTime) },
    { title: 'Bus Label', width: 102, dataIndex: 'busLabel' },
    { title: 'First Point', width: 100, dataIndex: 'firstPoint' },
    { title: 'Last Point', width: 120, dataIndex: 'lastPoint' },
    { title: 'Inspection Progress', width: 132, render: (_, s) => <ProgressTag progress={s.progress} /> },
    {
      title: 'Action', width: 124, render: (_, s) => (
        <span style={{ display: 'inline-flex', gap: 30, paddingLeft: 16 }}>
          <EyeOutlined aria-label="View checklist" style={{ color: '#1677ff', cursor: 'pointer', fontSize: 14 }} onClick={() => onView(s.id)} />
          <EditOutlined aria-label="Edit checklist" style={{ color: '#1677ff', cursor: 'pointer', fontSize: 14 }} onClick={() => onEdit(s.id)} />
        </span>
      ),
    },
  ]

  return (
    <div className="insx">
      <PageHead
        title={inspectionTitle(record)}
        tag={<StatusTag status={record.status} />}
        right={
          <Dropdown
            trigger={['click']} placement="bottomRight"
            menu={{ items: [{ key: 'review', label: 'Mark as Reviewed', disabled: !canReview }], onClick: () => onReview() }}
          >
            <Button>Actions <DownOutlined /></Button>
          </Dropdown>
        }
      />
      <Card title="Basic Information" section="basic">
        <InfoGrid cols={3} rows={[[
          { label: 'Inspection Time', value: fmtTime(record.time) },
          { label: 'Inspector', value: record.inspector },
          { label: 'Remarks', value: record.remarks || '-' },
        ]]} />
      </Card>
      <Card title="Linked Schedules" section="linked">
        <Table<LinkedSchedule>
          className="insx-inner" rowKey="id" tableLayout="fixed" scroll={{ x: 1100 }} pagination={false} columns={columns} dataSource={record.schedules}
        />
      </Card>
      <Card title="Additional Information" section="additional">
        <InfoGrid cols={4} rows={[[
          { label: 'Last Updated On', value: <>{fmtStamp(record.updated.on)}<div className="insx-ago">{ago(record.updated.on)}</div></> },
          { label: 'Last Updated By', value: record.updated.by },
          { label: 'Created On', value: <>{fmtStamp(record.created.on)}<div className="insx-ago">{ago(record.created.on)}</div></> },
          { label: 'Created By', value: record.created.by },
        ]]} />
      </Card>
    </div>
  )
}
