// A taxi claim while it is being filled in: every field can still be empty.
import dayjs, { type Dayjs } from 'dayjs'
import type { TaxiClaim } from '../incData'

export type Draft = Omit<TaxiClaim, 'amount'> & { amount: number | null }
export type Need = 'claimDate' | 'receiptDate' | 'receiptTime' | 'amount' | 'attachment'
export const LABEL = { claimDate: 'Claim Date', receiptDate: 'Receipt Date', receiptTime: 'Receipt Time', amount: 'Amount', attachment: 'Attachment', remarks: 'Remarks', voucher: 'Payment Voucher No' } as const

const TODAY = '2026-12-07'
/** `receipt` is "date T time"; either side can be empty. */
const parts = (c: Draft) => { const [d = '', t = ''] = c.receipt.split('T'); return { d, t } }
export const dateOf = (c: Draft): Dayjs | null => { const { d } = parts(c); return d ? dayjs(d) : null }
export const timeOf = (c: Draft): Dayjs | null => { const { t } = parts(c); return t ? dayjs(`${TODAY}T${t}`) : null }
export const withDate = (c: Draft, d: Dayjs | null) => ({ receipt: `${d ? d.format('YYYY-MM-DD') : ''}T${parts(c).t}` })
export const withTime = (c: Draft, t: Dayjs | null) => ({ receipt: `${parts(c).d}T${t ? `${t.format('HH:mm')}:00` : ''}` })
export const hasFile = (c: Draft) => !!c.attachment && c.attachment !== '-'

export const newClaim = (start: string, last?: Draft): Draft => ({
  ...(start === 'blank' ? { claimDate: '', receipt: 'T', amount: null }
    : start === 'last' && last ? { claimDate: last.claimDate, receipt: `${parts(last).d}T`, amount: null }
    : { claimDate: TODAY, receipt: `${TODAY}T08:00:00`, amount: 0 }),
  attachment: '-', remarks: '', voucher: '-', status: 'Unpaid',
})
/** The next claim with the same trip and fare; its receipt and payment are its own. */
export const copyOf = (c: Draft): Draft => ({ ...c, attachment: '-', voucher: '-', status: 'Unpaid' })
/** Required in UAT. */
export const missing = (c: Draft): Need[] => [
  ...(c.claimDate ? [] : ['claimDate' as const]), ...(parts(c).d ? [] : ['receiptDate' as const]), ...(parts(c).t ? [] : ['receiptTime' as const]),
  ...(c.amount === null ? ['amount' as const] : []), ...(hasFile(c) ? [] : ['attachment' as const]),
]
/** What goes into the record, also when the list as it was is saved with an empty field. */
export const saved = (c: Draft): TaxiClaim => { const { d, t } = parts(c); return { ...c, claimDate: c.claimDate || TODAY, receipt: `${d || TODAY}T${t || '08:00:00'}`, amount: c.amount ?? 0 } }
export const totalOf = (l: Draft[]) => l.reduce((n, c) => n + (c.amount ?? 0), 0)
