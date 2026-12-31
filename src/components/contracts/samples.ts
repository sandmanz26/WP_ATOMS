// Extreme contracts for the design panel, see ../detailmix/samples.ts.
import type { Contract } from '@/types/contract'
import { LONG, PEOPLE, SHORT, defineSamples } from '../detailmix/samples'
import type { ContractRecord } from './contractStore'

const TYPES = ['Fixed', 'One-day', 'Shuttle', 'Disposal'] as const
const trips = (long?: boolean): Contract['trips'] => Array.from({ length: 24 }, (_, i) => ({
  id: `st${i}`, tripType: TYPES[i % 4], startTime: `${5 + (i % 7)}:30 AM`, endTime: `${1 + (i % 8)}:45 PM`, capacity: 10 + i * 2, activeDays: i % 4 === 1 ? '' : i % 2 ? 'Every week - Mon to Fri' : 'Every 4 weeks - Week 1 | Mon, Sat · Week 2 | Tue, Fri · Week 4 | Sun',
  tripStatus: i % 4 === 1 ? 'Inactive' : i % 8 === 6 ? 'Cancelled' : i % 5 === 3 ? 'Ending' : 'Active', linkedRoute: `SGC-${String(i + 1).padStart(2, '0')}`, startDate: '14 Jan 2026', endDate: i % 4 === 1 ? '14 Jan 2026' : '31 Dec 2027', tripDescription: long && i % 2 === 0 ? `${LONG.route} ${i + 1}` : `Sample route ${i + 1}`, tripPrice: 1200 + i * 1375.5,
}))
const charges = (long?: boolean): Contract['otherCharges'] => Array.from({ length: 18 }, (_, i) => { const unitPrice = 45 + i * 310; return { id: `sc${i}`, description: long && i % 3 === 0 ? 'Midnight surcharge for trips that start after 11 PM on the eve of a public holiday' : `Charge ${i + 1}`, quantity: 1 + (i % 6), unitPrice, amount: unitPrice * (1 + (i % 6)), itemRemarks: i % 4 ? undefined : LONG.text } })
/** The same trip and the discount changed more than once, so there is a before and an after. */
const again: [string, string, string, string][] = [['25 Sep 2027', 'Trips', '[$ 1,500.00] Sample route 3', 'Larger bus'], ['22 Sep 2027', 'Discount', '10%', 'Renewal'], ['20 Sep 2027', 'Trips', '[$ 1,425.00] Sample route 1', 'Yearly review'], ['1 Oct 2026', 'Trips', '[$ 1,480.00] Sample route 1', 'First price']]
const edits = () => [...again.map(([effectiveDate, editType, editMade, reason], i) => ({ id: `sq${i}`, effectiveDate, editType, editMade, reason, addedBy: PEOPLE[i], ...(editType === 'Discount' && { why: 'Contract renewal discount' }) })), ...Array.from({ length: 12 }, (_, i) => ({ id: `sp${i}`, effectiveDate: `${1 + i} ${['Jan', 'Mar', 'Jun', 'Sep'][i % 4]} 2027`, editType: i % 2 ? 'Discount' : 'Trips', editMade: i % 2 ? '7.5%' : `[$ 1,350.00] Sample route ${i + 1}`, ...(i % 4 === 1 && { why: 'Volume discount' }), reason: i % 3 ? 'Yearly review' : LONG.note, addedBy: PEOPLE[i] }))]

export const CONTRACT_SAMPLES = defineSamples<ContractRecord>({
  url: /^customer-contract/,
  cases: {
    trips: { label: '24 trips', group: 'many', make: (c, on) => ({ ...c, trips: trips(on('names')) }) },
    charges: { label: '18 charges', group: 'many', make: (c, on) => ({ ...c, otherCharges: charges(on('names')) }) },
    edits: { label: '16 price changes', group: 'many', make: (c) => ({ ...c, priceEdits: edits() }) },
    names: {
      label: 'Names', group: 'long',
      make: (c) => ({ ...c, customerCode: LONG.customer, companyName: LONG.customer, contractTitle: `Cross-Border Customs Brokerage and Passenger Transport Agreement for ${LONG.customer}, 2026 to 2028`, contractGroup: 'Westpoint Group Regional Transport Framework 2026', picName: LONG.person, picEmail: 'accounts.payable.regional.transport@sample-international-holdings.example', address: LONG.place, createdBy: LONG.person, lastUpdatedBy: LONG.person }),
    },
    short: { label: 'Short remark', group: 'also', not: ['notes', 'noNotes'], make: (c) => ({ ...c, contractRemark: c.contractRemark || SHORT.remark }) },
    notes: { label: 'Remarks', group: 'long', off: 'short', make: (c) => ({ ...c, contractRemark: LONG.remark }) },
    big: { label: '$12 million', group: 'also', make: (c) => ({ ...c, price: 12345678.9 }) },
    discount: { label: 'Discount and surcharge', group: 'also', make: (c) => ({ ...c, discount: 12.5, discountType: '%', discountReason: 'Contract renewed for a second year with two more trips per day, as agreed with the customer in the yearly review', surcharge: 45000, surchargeType: '$', surchargeReason: 'Fuel price adjustment and midnight trips' }) },
    noPrice: { label: 'Price', group: 'none', not: ['big', 'discount'], make: (c) => ({ ...c, price: null, priceType: undefined, discount: undefined, surcharge: undefined }) },
    years: { label: '5-year contract', group: 'also', not: ['noEnd', 'ending'], make: (c) => ({ ...c, status: 'Active', contractPeriodStart: '18 Aug 2025', contractPeriodEnd: '17 Aug 2030' }) },
    ending: { label: 'Ends in 5 days', group: 'also', not: ['noEnd', 'years'], make: (c) => ({ ...c, status: 'Ending', contractPeriodStart: '30 Apr 2026', contractPeriodEnd: '29 Apr 2027' }) },
    lump: { label: 'Lump sum', group: 'also', not: ['noPrice'], make: (c) => ({ ...c, bookingType: 'Ad-hoc', priceType: 'Lump Sum' }) },
    noEnd: { label: 'End date', group: 'none', make: (c) => ({ ...c, contractPeriodEnd: null }) },
    noTrips: { label: 'Trips', group: 'none', not: ['trips'], make: (c) => ({ ...c, trips: [] }) },
    noCharges: { label: 'Charges', group: 'none', not: ['charges'], make: (c) => ({ ...c, otherCharges: [] }) },
    noEdits: { label: 'Price changes', group: 'none', not: ['edits'], make: (c) => ({ ...c, priceEdits: [] }) },
    noContact: { label: 'Customer details', group: 'none', make: (c) => ({ ...c, companyName: undefined, address: undefined, unitNo: undefined, buildingName: undefined, picName: undefined, picContact: undefined, picEmail: undefined }) },
    noPayment: { label: 'Payment details', group: 'none', make: (c) => ({ ...c, billingCompany: undefined, accountPayable: undefined, invoiceGenerationDate: undefined, invoiceDate: undefined, paymentTerms: undefined, terminationNotice: undefined }) },
    noNotes: { label: 'Group and remarks', group: 'none', not: ['notes'], off: 'short', make: (c) => ({ ...c, contractGroup: '', contractRemark: '' }) },
  },
  sets: {
    many: { cases: ['trips', 'charges', 'edits'] },
    empty: { label: 'Almost empty', cases: ['noPrice', 'noEnd', 'noTrips', 'noCharges', 'noEdits', 'noContact', 'noPayment', 'noNotes'] },
    all: { label: 'Everything at once', cases: ['trips', 'charges', 'edits', 'names', 'notes', 'big', 'discount'] },
  },
})
