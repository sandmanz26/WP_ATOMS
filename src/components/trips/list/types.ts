// What the parts of the Trips listing get from TripsPage. Each part draws every option of its key in ./listMix;
// undefined is the original look.
import type { ReactNode } from 'react'
import type { Dayjs } from 'dayjs'
import type { HighlightKey } from '../tripsData'
import type { ListMix } from './listMix'

export type DateRange = [Dayjs, Dayjs] | null
export interface CardItem { key: HighlightKey; label: string; count: number; /** Name of the first trip in it. */ first?: string }
export interface CardsProps { look: ListMix['cards']; hover: ListMix['hover']; items: CardItem[]; active: HighlightKey | null; /** Every trip. */ total: number; onPick: (k: HighlightKey) => void }

/** One filter: its label and its control, ready to place. `date`: a date range, twice as wide as the others. */
export interface FilterField { key: string; label: string; control: ReactNode; date?: boolean; on: boolean }
export interface FilterTag { text: string; clear: () => void }
export interface ToolbarProps {
  look: ListMix['bar']; filter: ListMix['filter']; buttons: ListMix['buttons']
  /** The highlight cards as small buttons, when they stand in the toolbar. */
  lead?: ReactNode
  updated: DateRange; onUpdated: (r: DateRange) => void
  /** Trips in the table now. */ total: number
  search: string; onSearch: (s: string) => void
  fields: FilterField[]; onClearFields: () => void
  tags: FilterTag[]; /** Shows only the trips of a batch change: Clear Filter without a tag. */ only: boolean; onClearAll: () => void
  canDownload: boolean; onDownload: () => void; onBlackout: () => void; onCreate: () => void
}
export interface PagerProps { look: ListMix['pager']; page: number; pageSize: number; total: number; onPage: (p: number) => void; onPageSize: (n: number) => void }
/** `tags` holds the search and the date range as well. Without filters there are no trips at all. */
export interface EmptyProps { look: ListMix['empty']; tags: FilterTag[]; onClearAll?: () => void; onCreate: () => void }
