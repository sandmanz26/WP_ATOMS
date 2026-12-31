// What the parts around a listing get. Each part draws every option of its key in ./listMix; undefined is the original
// look, which Trips takes from here and the other modules from ../uat.
import type { ReactNode } from 'react'
import type { Dayjs } from 'dayjs'
import type { ListMix } from './listMix'

export type DateRange = [Dayjs | null, Dayjs | null] | null
export interface CardItem { key: string; label: ReactNode; count: ReactNode; icon?: ReactNode; /** Name of the first record in it. */ first?: string }
export interface CardsProps { look: ListMix['cards']; hover: ListMix['hover']; items: CardItem[]; active: string | null; /** Every record. */ total?: number; onPick: (k: string) => void }

/** One filter: its label and its control, ready to place. `date`: a date range, twice as wide as the others. */
export interface FilterField {
  key: string; label: ReactNode; control: ReactNode; date?: boolean; on: boolean
  /** Values picked. */ picked?: number
  /** Draws the control with other props; without it the control itself takes them. */ render?: (props: object) => ReactNode
  clear?: () => void
}
export interface FilterTag { text: string; clear: () => void }
export interface FiltersProps {
  filter: ListMix['filter']; fields: FilterField[]; /** Filters set. */ count: number; onClearFields: () => void
  /** The four that "Always visible" shows; the first ones by default. */ always?: readonly string[]
  /** Sections of "Popover in groups"; dates apart from the rest by default. */ groups?: readonly (readonly [string, readonly string[]])[]
  /** The module's own filter button. */ original: ReactNode
}
/** A page button next to the main one. `quiet`: it has only an icon. */
export interface PageAction { key: string; label: string; icon?: ReactNode; quiet?: boolean; disabled?: boolean; onClick?: () => void }
export interface ToolbarProps {
  look: ListMix['bar']; filter: { button: ReactNode; below: ReactNode }
  /** The highlight cards as small buttons, when they stand in the toolbar. */
  lead?: ReactNode; /** Controls before the search box. */ before?: ReactNode
  dates?: { label: string; value: DateRange; onChange: (r: DateRange) => void; placeholder?: [string, string]; format?: string }
  search?: { value?: string; onChange: (s: string) => void; placeholder?: string }
  /** "122 trips" */ title: string; /** The page buttons. */ children?: ReactNode
  tags: FilterTag[]; /** Shows only the records of a batch change: Clear Filter without a tag. */ only?: boolean; onClearAll?: () => void
}
export interface PagerProps { /** Only the range, for a table inside a drawer or page. */ short?: boolean; look: ListMix['pager']; page: number; pageSize: number; total: number; sizes?: number[]; /** "Trip 1 – 10 of 122" */ viewing: (range: string) => string; onPage: (p: number) => void; onPageSize: (n: number) => void }
/** `tags` holds the search and the date range as well. Without filters there are no records at all. */
export interface EmptyProps { look: ListMix['empty']; noun: string; tags: FilterTag[]; onClearAll?: () => void; /** The page's main button, when it makes a record. */ create?: ReactNode }
/** The actions of one row, the most used first. */
export interface RowActs { name: string; items: { key: string; label: string; icon: ReactNode; onClick: () => void }[]; /** Only in the menu. */ more?: { key: string; label: string; onClick: () => void }[]; remove?: { gone: string; run: () => void; facts?: [string, ReactNode][] } }
