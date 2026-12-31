// How many fields stand next to each other in a section, like "Schedules per row" of Trips (user, 31 Dec 2026: "pasang di
// semua"). Automatic: by the width of the box. In a box too narrow for the number, as many as fit. The options are
// `PER_ROW` in ./parts; `when` is false while the section has a look without fields.
import type { ReactNode } from 'react'
import './perrow.css'

export const PerRow = ({ n, when = true, children }: { n: string; when?: boolean; children: ReactNode }) => (n === 'auto' || !when ? <>{children}</> : <div className={`dm-per p${n}`}>{children}</div>)
