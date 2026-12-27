
import { LookTable as Table } from '../common/LookTable'// Announcement Templates (APM-14 passenger: Category + Message; DAN-04 driver: Category, Message,
// Attachment, Last Updated On, empty in production). Messages stay on one line and run past the edge.


import type { ColumnsType } from 'antd/es/table'
import { PageTitle } from '../customer/pageParts'
import { fmtDate } from './announcementsData'
import type { KindConfig } from './config'

type Row = KindConfig['templates'][number]

export default function TemplatesPage({ cfg }: { cfg: KindConfig }) {
  const columns: ColumnsType<Row> = cfg.templateExtraColumns
    ? [
        { title: 'Category', width: 245, dataIndex: 'category' },
        { title: 'Message', width: 244, ellipsis: true, render: (_, t) => t.message || '-' },
        { title: 'Attachment', width: 287, render: (_, t) => t.attachment ?? '-' },
        { title: 'Last Updated On', render: (_, t) => (t.lastUpdated ? fmtDate(t.lastUpdated) : '-') },
      ]
    : [
        { title: 'Category', width: 175, dataIndex: 'category' },
        { title: 'Message', className: 'an-clip', render: (_, t) => t.message || '-' },
      ]
  return (
    <>
      <PageTitle title={cfg.templatesTitle} />
      <div className="pg"><Table<Row> className="u-table" rowKey="category" tableLayout="fixed" columns={columns} dataSource={cfg.templates} pagination={false} /></div>
    </>
  )
}
