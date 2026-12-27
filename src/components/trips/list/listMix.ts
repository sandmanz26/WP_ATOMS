// Everything around the Trips table that can be mixed, next to the table's own look (../tables/mix.ts). From the
// "Component Compare" page of the Figma file Screen Compare (user, 24 Dec 2026: "buatkan beberapa varian … gabung saja
// dengan table"). Input fields are left out on purpose. A part that is not set stays as it was. Trips only.
import { store } from '../../detailmix/theme'
import { styleParam } from '@/url'

export const LIST_PARTS = {
  cards: { label: 'Highlight cards', options: { uat: 'Small, as UAT', row: 'Number beside label', icon: 'With icon', strip: 'One strip', slim: 'Slim buttons', bar: 'In the toolbar', share: 'With share of all trips', peek: 'With the first trip', lead: 'First one large', tabs: 'As tabs, with All', line: 'One line of text' } },
  hover: { label: 'Card hover', options: { shadow: 'Shadow', line: 'Blue outline', tint: 'Light blue', lift: 'Lifts up', arrow: 'Arrow appears', grey: 'Light grey' } },
  bar: { label: 'Toolbar', options: { split: 'Search left, buttons right', card: 'In a card', joined: 'Joined to the table', two: 'Two rows', search: 'Large search first', count: 'With number of trips', compact: 'Icons that open', sticky: 'Stays while scrolling' } },
  filter: { label: 'Filter', options: { drawer: 'Side drawer', panel: 'Opens above the table', row: 'Always visible', pills: 'A button per filter', add: 'Add one by one', groups: 'Popover in groups', dialog: 'In a dialog' } },
  buttons: { label: 'Page buttons', options: { menu: 'Create and a menu', joined: 'Create with arrow', text: 'Second as link', icons: 'Others as icons', group: 'Others grouped', float: 'Create floats at the corner' } },
  actions: { label: 'Row actions', options: { icons: 'Icons', menu: 'Three dots', both: 'Edit and three dots', hover: 'Icons on row hover', text: 'Text links', button: 'Edit button', front: 'Three dots in front', float: 'Bar over the row' } },
  pager: { label: 'Pagination', options: { right: 'On the right, as UAT', inside: 'Inside the table', center: 'Centered', simple: 'Previous and next', more: 'Load more', sticky: 'Stays at the bottom', top: 'Above the table', jump: 'With go to page', pick: 'Page as a list' } },
  empty: { label: 'No results', options: { text: 'Text only', icon: 'Icon and button', help: 'Active filters, each removable', picture: 'Picture', left: 'Short, on the left', rows: 'Faint rows behind' } },
  confirm: { label: 'Delete question', options: { facts: 'With the trip', small: 'Small, at the button', center: 'Centered' } },
} as const
/** Not a look: what the list holds, so "No results" and a short list can be seen. */
export const TRY = { label: 'Try with', options: { none: 'No trips', few: '3 trips' } } as const

export type ListKey = keyof typeof LIST_PARTS
export type ListMix = { [K in ListKey]?: keyof (typeof LIST_PARTS)[K]['options'] } & { try?: keyof typeof TRY.options }
export const LIST_KEYS = Object.keys(LIST_PARTS) as ListKey[]
const ALL = [...LIST_KEYS, 'try'] as const
const optionsOf = (k: (typeof ALL)[number]) => (k === 'try' ? TRY : LIST_PARTS[k]).options as Record<string, string>
const clean = (m: Record<string, unknown>): ListMix => Object.fromEntries(ALL.flatMap((k) => (typeof m[k] === 'string' && (m[k] as string) in optionsOf(k) ? [[k, m[k]]] : [])))

const list = store<ListMix>('trips.list.mix', (raw) => clean((raw ?? {}) as Record<string, unknown>))
export const LIST = {
  use: list.use, get: list.get,
  set: (m: ListMix) => list.put(clean({ ...list.get(), ...m })),
  reset: () => list.put({}),
  shuffle: () => list.put(clean({ ...Object.fromEntries(LIST_KEYS.map((k) => { const o = Object.keys(optionsOf(k)); return [k, o[Math.floor(Math.random() * o.length)]] })), try: list.get().try })),
  same: (m: ListMix) => LIST_KEYS.every((k) => !m[k]) && !m.try,
  text: (m: ListMix) => LIST_KEYS.filter((k) => m[k]).map((k) => `${LIST_PARTS[k].label} ${optionsOf(k)[m[k]!]}`).join(' \u00b7 '),
}
// `list=cards:strip.pager:inside`: only what differs, by name, so new parts never break a link.
styleParam({
  name: 'list', on: /^trips$/,
  get: () => { const m = list.get(); return ALL.filter((k) => m[k]).map((k) => `${k}:${m[k]}`).join('.') || null },
  set: (v) => list.put(clean(Object.fromEntries(v.split('.').map((x) => x.split(':'))))),
  // A link that names a design but no list means the original one.
  missing: () => list.put({}),
})
