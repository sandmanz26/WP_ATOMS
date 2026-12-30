// The row below the header of a vehicle: none to four items, each to choose. One choice for the drawer and the page.
import { defineHead } from '../../detailmix/headdata'

/** The vehicle drawer and details page; the create and edit forms are not part of the theme. */
export const FLEET_URL = /^fleet$|^fleet\/(?!create)[^/]+$/
export const HEAD_DATA = defineHead({
  store: 'fleet.head', url: FLEET_URL, max: 4,
  data: { owner: 'Fleet Owner', driver: 'Driver', expiry: 'Next to Expire', capacity: 'Passenger Capacity', type: 'Vehicle Type', chassis: 'Chassis Number', registered: 'Registration Date', country: 'Country of Registration' },
})
