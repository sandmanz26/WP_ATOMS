import { useState } from 'react'
import { Button, DatePicker, Dropdown, Input, Select, message } from 'antd'
import { LookTable as Table } from '../../common/LookTable'
import { MoreOutlined } from '@ant-design/icons'
import type { AppPage } from '@/App'
import { Card, Field } from '../../customer/pageParts'
import ContractPage from '../ContractPage'
import { ContractStatusTag } from '../ContractParts'
import PaymentTerms, { termsMissing } from '../PaymentTerms'
import { INVOICE_DAYS, parse, period, updateContracts, useContract, useContracts, type ContractRecord } from '../contractStore'

/** A day of the month for a recurring invoice, a full date for a once-off one. */
const InvoiceDate = ({ term, value, onChange }: { term: boolean; value?: string; onChange: (v?: string) => void }) => (term
  ? <Select value={value} onChange={onChange} placeholder="Select" options={INVOICE_DAYS} />
  : <DatePicker value={value ? parse(value) : null} onChange={(d) => onChange(d?.format('D MMM YYYY'))} format="DD MMM YYYY" placeholder="Select date" style={{ width: '100%' }} />)

// Sample contracts that left the group earlier.
const UNGROUPED = [
  { id: 'ug1', contractNo: 'CC-2023-100000001', contractTitle: 'Legacy Service Agreement', period: '01 Jan 2023 - 31 Dec 2023', ungroupDate: '15 Dec 2023' },
  { id: 'ug2', contractNo: 'CC-2023-100000002', contractTitle: 'Annual Freight Contract', period: '01 Mar 2023 - 28 Feb 2024', ungroupDate: '20 Jan 2024' },
  { id: 'ug3', contractNo: 'CC-2024-100000003', contractTitle: 'Pilot Shuttle Program', period: '01 Jun 2024 - 31 May 2025', ungroupDate: '10 May 2025' },
]

export default function EditGroupPage({ contractId, onNavigate, onBack }: { contractId: string; onNavigate: (page: AppPage) => void; onBack: () => void }) {
  const c = useContract(contractId)
  const members = useContracts().filter((x) => x.contractGroup && x.contractGroup === c.contractGroup)

  const [name, setName] = useState(c.contractGroup)
  const [genDate, setGenDate] = useState(c.invoiceGenerationDate)
  const [invoiceDate, setInvoiceDate] = useState(c.invoiceDate)
  const [terms, setTerms] = useState(c.paymentTerms)
  const [removed, setRemoved] = useState<string[]>([])

  const save = () => {
    if (!name.trim() || !genDate || !invoiceDate || termsMissing(terms)) return void message.error('Please fill in all required fields')
    const kept = members.filter((m) => !removed.includes(m.id)).map((m) => m.id)
    updateContracts(kept, { contractGroup: name.trim(), invoiceGenerationDate: genDate, invoiceDate, paymentTerms: terms })
    if (removed.length) updateContracts(removed, { contractGroup: '' })
    message.success('Group saved successfully')
    onBack()
  }

  return (
    <ContractPage
      crumb="Edit Customer Contract" title={`Edit ${c.contractGroup || 'Group'}`} onBack={onBack} onNavigate={onNavigate}
      actions={<><Button onClick={onBack}>Cancel</Button><Button type="primary" onClick={save}>Save</Button></>}
    >
      <Card title="Basic Information">
        <div className="pg-grid">
          <Field label="Group Name" required><Input value={name} onChange={(e) => setName(e.target.value)} maxLength={50} showCount status={name.trim() ? undefined : 'error'} /></Field>
          <Field label="Customer Code"><Input value={c.customerCode} disabled /></Field>
          <Field label="Invoice Generation Schedule"><Input value={c.bookingType === 'Term' ? 'Recurring Monthly' : 'Once-off'} disabled /></Field>
          <Field label="Invoice Generation Date" required><InvoiceDate term={c.bookingType === 'Term'} value={genDate} onChange={setGenDate} /></Field>
          <Field label="Invoice Date" required><InvoiceDate term={c.bookingType === 'Term'} value={invoiceDate} onChange={setInvoiceDate} /></Field>
          <Field label="Payment Terms" required><PaymentTerms booking={c.bookingType} value={terms} onChange={setTerms} /></Field>
        </div>
      </Card>

      <Card title="Grouped Customer Contracts">
        <Table<ContractRecord>
          size="small" rowKey="id" dataSource={members} pagination={{ pageSize: 5, size: 'small' }} scroll={{ x: 960 }}
          rowClassName={(r) => (removed.includes(r.id) ? 'con-out' : '')}
          columns={[
            { title: 'Contract No.', dataIndex: 'contractNo', width: 170 },
            { title: 'Contract Title', dataIndex: 'contractTitle' },
            { title: 'Contract Period', width: 210, render: (_, r) => period(r) },
            { title: 'Status', width: 130, render: (_, r) => (removed.includes(r.id) ? 'To be removed' : <ContractStatusTag status={r.status} />) },
            { title: 'Effective Month', dataIndex: 'effectiveMonth', width: 140, render: (v?: string) => v || '-' },
            {
              title: 'Action', width: 80,
              render: (_, r) => {
                const out = removed.includes(r.id)
                return (
                  <Dropdown trigger={['click']} menu={{
                    items: [{ key: 'view', label: 'View' }, { key: 'remove', label: out ? 'Undo Remove' : 'Remove', danger: !out }],
                    onClick: ({ key }) => (key === 'view' ? onNavigate({ type: 'detail', contractId: r.id }) : setRemoved((l) => (out ? l.filter((x) => x !== r.id) : [...l, r.id]))),
                  }}>
                    <Button type="text" icon={<MoreOutlined />} aria-label="Row actions" />
                  </Dropdown>
                )
              },
            },
          ]}
        />
      </Card>

      <Card title="Ungrouped Customer Contracts">
        <Table
          size="small" rowKey="id" dataSource={UNGROUPED} pagination={false} scroll={{ x: 880 }}
          columns={[
            { title: 'Contract No.', dataIndex: 'contractNo', width: 170 },
            { title: 'Contract Title', dataIndex: 'contractTitle' },
            { title: 'Contract Period', dataIndex: 'period', width: 210 },
            { title: 'Status', width: 130, render: () => <ContractStatusTag status="Ended" /> },
            { title: 'Ungroup Date', dataIndex: 'ungroupDate', width: 140 },
          ]}
        />
      </Card>
    </ContractPage>
  )
}
