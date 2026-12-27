// Payment Terms as UAT has it: a fixed list per booking type, and a number of days after "Others".
import { InputNumber, Select } from 'antd'
import type { BookingType } from '@/types/contract'
import { PAYMENT_TERMS } from './contractStore'

const OTHERS = 'Others'
/** "Others" was picked and the days are not filled in yet. */
export const termsMissing = (v?: string) => !v || v === OTHERS

export default function PaymentTerms({ booking, value, onChange, disabled }: { booking: BookingType; value?: string; onChange?: (v: string) => void; disabled?: boolean }) {
  const list = PAYMENT_TERMS[booking]
  const other = !!value && (value === OTHERS || !list.includes(value))
  return (
    <>
      <Select aria-label="Payment Terms" style={{ width: '100%' }} disabled={disabled} placeholder="Select" value={other ? OTHERS : value || undefined} onChange={onChange} options={list.map((v) => ({ value: v, label: v }))} />
      {other && !disabled && (
        <InputNumber aria-label="Payment Terms (days)" placeholder="Payment Terms (days)" min={1} precision={0} style={{ width: '100%', marginTop: 8 }} value={parseInt(value, 10) || null} onChange={(n) => onChange?.(n ? `${n} days` : OTHERS)} />
      )}
    </>
  )
}
