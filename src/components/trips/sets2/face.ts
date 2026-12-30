// How a driver is pictured beside or instead of the name (user, 28 Dec 2026: "harusnya ada varian apakah mau memakai
// thumbnail nama itu ... di apply ke driver card juga tidak"). Parts `face` and `faceOn` of the Trips mix; `Ava` in ./kit
// reads them. Without a provider (forms, listing) it is the round color one, as it always was.
import { createContext } from 'react'

export const FACE = {
  color: 'Round, color', soft: 'Round, soft color', blue: 'Round, light blue', grey: 'Round, grey', line: 'Round, outline', square: 'Square, color', tile: 'Square, soft color', icon: 'Person icon', dot: 'Color dot', none: 'None',
} as const
export const FACE_ON = { both: 'Schedule and driver rows', head: 'Schedule only', rows: 'Driver rows only' } as const
export interface FaceMix { face: keyof typeof FACE; faceOn: keyof typeof FACE_ON }
export const FaceLook = createContext<FaceMix>({ face: 'color', faceOn: 'both' })

/** The look in this place. `head`: the head of a schedule, where the pictures stand for the names. */
export const faceIn = (m: FaceMix, head?: boolean) => (m.faceOn === (head ? 'rows' : 'head') ? 'none' : m.face)
/** Pictures that say nothing without a name beside them: the head of a schedule tells the number of drivers instead. */
export const mute = (m: FaceMix) => ['icon', 'dot', 'none'].includes(faceIn(m, true))
