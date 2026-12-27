// The row below the header of a trip: none to four items, each to choose (user, 24 Dec 2026: a trip has three there,
// sometimes two). One choice for the drawer and the page, kept apart for every design.
import { defineHead } from '../../detailmix/headdata'

export const HEAD_DATA = defineHead({
  store: 'trips.head', url: /^trips/, max: 4,
  data: { time: 'Start Time \u2013 End Time', dates: 'Start Date \u2013 End Date', pax: 'Capacity', customer: 'Customer Code', booking: 'Booking Type' },
})
export type HeadKey = keyof typeof HEAD_DATA.data
