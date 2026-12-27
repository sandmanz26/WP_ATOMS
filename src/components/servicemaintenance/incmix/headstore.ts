// The row below the header of an incident: none to three items, each to choose (user, 24 Dec 2026: "jumlah item dibawah
// header sama seperti contract bisa 1 / 2 / 3 / 0"). One choice for the drawer and the page.
import { defineHead } from '../../detailmix/headdata'

export const HEAD_DATA = defineHead({
  store: 'incidents.head', url: /^incident$/, max: 3, start: { 'Sky cards': 2 },
  data: { incident: 'Incident Date', reported: 'Reported Date', by: 'Reported By', liable: 'Liable Party', others: 'Other Parties Involved', claims: 'Taxi Claims' },
})
