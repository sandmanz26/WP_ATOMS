// Small helpers of the P1 and P5 listing tables. The drawers and pages of sets P1–P5
// were removed at the user's request (22 Dec 2026).
import type { Trip } from '../tripsData'

export { Ava } from '../sets1/kit'
export const uniq = (v: string[]) => [...new Set(v)]
export const short = (l: string[]) => (l.length > 2 ? `${l.slice(0, 2).join(', ')}, +${l.length - 2} more` : l.join(', '))
export const firstPoint = (t: Trip) => t.route?.points[0]
export const lastPoint = (t: Trip) => t.route?.points[t.route.points.length - 1]
