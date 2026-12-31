// Quotation drawer opened from a listing row (QUO-03 confirmed, QUO-05 lower part,
// QUO-24 draft). Actions and Edit sit beside the number; Edit is off once confirmed.

import { Button, Tooltip } from 'antd'
import { QuestionCircleOutlined } from '@ant-design/icons'
import { DrawerTable } from '../detailmix/Quick'
import { THEME, useNoSub } from '../detailmix/theme'
import { DetailDrawer, DetailGrid, DetailSection, TwoLine } from '../uat'
import { StatusTag } from './QuoParts'
import QuotationActions from './QuotationActions'
import { agoLabel, contractPeriod, fmtDate, fmtStamp, money, tripTime, type Quotation } from './quotationData'

export const PRICE_HINT = 'Actual total for the 1st full month of service, including GST.'

export interface DrawerProps {
  quotation: Quotation | null
  open: boolean
  onClose: () => void
  onFullDetails: () => void
  onEdit: () => void
  onConfirm: () => void
  onDuplicate: () => void
  onDelete: () => void
  onDownload: () => void
}

const stamp = (on: string) => <TwoLine main={fmtStamp(on)} sub={agoLabel(on)} />

export default function QuotationDrawer(p: DrawerProps) {
  const q = p.quotation
  const { on } = THEME.use()
  const noSub = useNoSub()
  const acts = q && { quotation: q, onConfirm: p.onConfirm, onDuplicate: p.onDuplicate, onDelete: p.onDelete, onDownload: p.onDownload }
  return (
    <DetailDrawer
      open={p.open} onClose={p.onClose} onFull={p.onFullDetails}
      title={q?.id} status={q && <StatusTag status={q.status} />}
      subtitle={on && q?.title}
      facts={q ? [{ label: 'Contract Period', value: contractPeriod(q) }, { label: 'Price', value: money(q.price) }] : undefined}
      also={q?.otherCharges.length ? `Other Charges (${q.otherCharges.length})` : undefined}
      acts={acts && <QuotationActions {...acts} edit={{ onClick: p.onEdit, disabled: acts.quotation.status === 'Confirmed' }} />}
      extra={q && (
        <>
          <QuotationActions quotation={q} onConfirm={p.onConfirm} onDuplicate={p.onDuplicate} onDelete={p.onDelete} onDownload={p.onDownload} />
          <Button type="primary" disabled={q.status === 'Confirmed'} onClick={p.onEdit}>Edit</Button>
        </>
      )}
    >
      {q && (
        <>
          <DetailSection title="Basic Information">
            {(!on || noSub) && <><DetailGrid items={[{ label: 'Quotation Title', value: q.title, span: 2 }]} /><div style={{ height: 24 }} /></>}
            <DetailGrid items={[
              { label: 'Customer Code', value: q.customerCode },
              { label: 'Booking Type', value: q.bookingType ?? '-' },
              { label: <>Price <Tooltip title={PRICE_HINT}><QuestionCircleOutlined /></Tooltip></>, value: money(q.price) },
              { label: 'Contract Period', value: contractPeriod(q) },
              { label: 'Quotation Sent Date', value: fmtDate(q.sentDate) },
              { label: 'Quotation Expiry Date', value: fmtDate(q.expiryDate) },
              { label: 'Quotation Remarks', value: q.remarks || '-', span: 2 },
            ]} />
          </DetailSection>

          {q.bookingType !== null && (
            <DetailSection title="Trips">
              <DrawerTable
                noun="trips" size="small" rowKey="id" dataSource={q.trips} pagination={{ pageSize: 5, size: 'small' }}
                columns={[
                  { title: 'Trip Type', dataIndex: 'tripType' },
                  { title: 'Time', key: 'time', render: (_, t) => tripTime(t) },
                  { title: 'Capacity', dataIndex: 'capacity' },
                  { title: 'Trip Description', dataIndex: 'description' },
                ]}
              />
            </DetailSection>
          )}

          {!on && q.otherCharges.length > 0 && (
            <DetailSection title="Other Charges">
              <DrawerTable
                noun="charges" size="small" rowKey="id" dataSource={q.otherCharges} pagination={{ pageSize: 5, size: 'small' }}
                columns={[{ title: 'Item Description', dataIndex: 'description' }, { title: 'Quantity', dataIndex: 'quantity' }]}
              />
            </DetailSection>
          )}

          <DetailSection title="Additional Information">
            <DetailGrid items={[
              { label: 'Last Updated On', value: stamp(q.updatedOn) },
              { label: 'Last Updated By', value: q.updatedBy },
              { label: 'Created On', value: stamp(q.createdOn) },
              { label: 'Created By', value: q.createdBy },
              ...(q.confirmedOn ? [{ label: 'Confirmed On', value: stamp(q.confirmedOn) }, { label: 'Confirmed By', value: q.confirmedBy }] : []),
            ]} />
          </DetailSection>
        </>
      )}
    </DetailDrawer>
  )
}
