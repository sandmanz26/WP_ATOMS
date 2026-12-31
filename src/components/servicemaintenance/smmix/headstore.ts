// The row below the header of a service and maintenance record: none to four items, each to choose. One choice for the
// drawer and the page.
import { defineHead } from '../../detailmix/headdata'

export const SM_URL = /^service-maintenance$/
export const HEAD_DATA = defineHead({
  store: 'service.head', url: SM_URL, max: 4,
  data: { start: 'Start Date', end: 'End Date', location: 'Location', driver: 'Driver', vehicle: 'Vehicle', job: 'Job Type', sno: 'S/No' },
})
