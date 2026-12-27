// Log Payment page (SPY-09): the month's open vouchers with checkboxes; Cancel / Proceed
// (Proceed disabled until a row is ticked).

import { Button } from 'antd'
import type { Dayjs } from 'dayjs'
import { ListPage, ListTable } from '../uat'
import type { Voucher } from './paymentsData'
import { VOUCHER_COLUMNS } from './ui'

export default function LogPaymentPage({ month, rows, selected, onSelect, onCancel, onProceed }: {
  month: Dayjs
  rows: Voucher[]
  selected: string[]
  onSelect: (ids: string[]) => void
  onCancel: () => void
  onProceed: () => void
}) {
  return (
    <ListPage>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', margin: '-12px 0 16px' }}>
        <span style={{ alignSelf: 'flex-start' }}>{month.format('MMMM YYYY')}</span>
        <div style={{ display: 'flex', gap: 4, marginTop: 16 }}>
          <Button onClick={onCancel}>Cancel</Button>
          <Button type="primary" disabled={!selected.length} onClick={onProceed}>Proceed</Button>
        </div>
      </div>
      <ListTable<Voucher>
        noun="records"
        rowKey="id"
        columns={VOUCHER_COLUMNS}
        dataSource={rows}
        rowSelection={{ selectedRowKeys: selected, onChange: (keys) => onSelect(keys as string[]), columnWidth: 49 }}
        onRowClick={(v) => onSelect(selected.includes(v.id) ? selected.filter((x) => x !== v.id) : [...selected, v.id])}
      />
    </ListPage>
  )
}
