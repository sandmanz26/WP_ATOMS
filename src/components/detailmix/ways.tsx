// "See full details" and the close cross of a drawer (theme part `ways`; user, 28 Dec 2026: "tambahkan varian untuk full
// detail page dan cross nya"). A drawer says what the two do with `DrawerWays`; `Head` and `Shell` in blocks.tsx draw
// them, at the top and in the bar that stays while scrolling. The cross is always the last one on the right.
import { createContext, useContext, type ReactNode } from 'react'
import { Button, Tooltip } from 'antd'
import { ArrowRightOutlined, ArrowsAltOutlined, CloseOutlined } from '@ant-design/icons'
import { THEME } from './theme'

export interface WaysOf { /** Without it there is no details page. */ onFull?: () => void; /** Hidden by the theme when missing. */ onClose?: () => void }
export const DrawerWays = createContext<WaysOf | null>(null)

/** The two as the theme shows them: both, or one alone. */
export function useWays(): WaysOf | null {
  const own = useContext(DrawerWays), { waysShow } = THEME.use().mix
  if (!own || waysShow === 'both') return own
  // Without a details page the cross is all there is.
  return waysShow === 'close' || !own.onFull ? { onClose: own.onClose } : { onFull: own.onFull }
}
/** Given by `Head` to the action buttons that take the two into their group (look "joined"). */
export const Joined = createContext<WaysOf | null>(null)

const FULL = 'See full details'
/** "Link left, cross right": the same row in every drawer (29 Dec 2026: Customer Contract and Incidents had a higher one with
 *  a grey cross, so the theme looked different there). */
export const LinkBar = ({ onFull, onClose }: WaysOf) => (
  <div className="dr-bar" style={{ display: 'flex', justifyContent: 'space-between' }}>
    {onFull ? <Button type="link" size="small" icon={<ArrowsAltOutlined />} style={{ padding: 0 }} onClick={onFull}>{FULL}</Button> : <span />}
    <Button type="text" size="small" aria-label="Close" icon={<CloseOutlined />} onClick={onClose} />
  </div>
)
/** No row of its own: the cross stands at the end of the title row. */
export const inTitle = (look: string) => look === 'title' || WITH_ACTS.includes(look) || ELSEWHERE.includes(look)
/** "See full details" stands somewhere else than beside the cross. */
const ELSEWHERE = ['bottom', 'name', 'under', 'end', 'menu']
/** In the title row, with the action buttons (user, 29 Dec 2026: "kalau dia gabung dengan action button"). */
const WITH_ACTS = ['joined', 'beside', 'same']
/** On the left of its row, the cross alone on the right. */
const APART = ['link', 'outline', 'left', 'tint', 'strip']
/** The row leaves no room for the name once it has scrolled away. */
export const fullRow = (look: string) => APART.includes(look)

/** Buttons with a line, as large as the action buttons they stand with. */
const lined = (look: string) => look === 'outline' || look === 'joined' || look === 'same'
const useSize = (look: string) => (THEME.use().mix.actsAs === 'small' && WITH_ACTS.includes(look) ? 'small' as const : undefined)

function Cross({ look, onClose }: { look: string; onClose?: () => void }) {
  const size = useSize(look)
  if (!onClose) return null
  return <Tooltip title="Close"><Button size={size} type={lined(look) ? 'default' : 'text'} className="dm-cross" aria-label="Close" icon={<CloseOutlined />} onClick={onClose} /></Tooltip>
}
function Full({ look, onFull }: { look: string; onFull?: () => void }) {
  const size = useSize(look)
  if (!onFull || ELSEWHERE.includes(look)) return null
  if (look === 'link') return <Button type="link" className="dm-full" icon={<ArrowsAltOutlined />} onClick={onFull}>{FULL}</Button>
  if (look === 'beside') return <Button size={size} className="dm-full" onClick={onFull}>{FULL}</Button>
  if (look === 'text') return <Button type="link" className="dm-full" onClick={onFull}>{FULL} <ArrowRightOutlined /></Button>
  if (look === 'tint') return <Button className="dm-full tint" icon={<ArrowsAltOutlined />} onClick={onFull}>{FULL}</Button>
  if (look === 'strip') return <Button className="dm-full tint strip" onClick={onFull}>{FULL} <ArrowRightOutlined /></Button>
  if (look === 'outline') return <Button className="dm-full" icon={<ArrowsAltOutlined />} onClick={onFull}>{FULL}</Button>
  return <Tooltip title={FULL}><Button size={size} type={lined(look) ? 'default' : 'text'} className="dm-full" aria-label={FULL} icon={<ArrowsAltOutlined />} onClick={onFull} /></Tooltip>
}
/** Both together, for a row that has something else in it. `small`: the bar that stays, where the name needs the room. */
export function Ways({ look, ways, small }: { look: string; ways: WaysOf; small?: boolean }) {
  const size = useSize(look)
  // Outlined buttons keep their line in the bar, only the text goes.
  const full = small
    ? ways.onFull && <Tooltip title={FULL}><Button size={size} type={lined(look) ? 'default' : 'text'} className="dm-full" aria-label={FULL} icon={<ArrowsAltOutlined />} onClick={ways.onFull} /></Tooltip>
    : <Full look={look} onFull={ways.onFull} />
  if (!ways.onClose && (!ways.onFull || (!small && ELSEWHERE.includes(look)))) return null
  return <div className="dm-ways" data-ways={look}>{full}<Cross look={look} onClose={ways.onClose} /></div>
}
/** In the title row: the action buttons and the two. "Full details beside the actions" stands before them, the cross last. */
export function WithActs({ look, ways, actions }: { look: string; ways: WaysOf; actions?: ReactNode }) {
  if (look === 'joined' && actions) return <Joined.Provider value={ways}>{actions}</Joined.Provider>
  if (look === 'beside') return <div className="dm-withways" data-ways={look}><Full look={look} onFull={ways.onFull} />{actions}<Cross look={look} onClose={ways.onClose} /></div>
  return <div className="dm-withways">{actions}<Ways look={look} ways={ways} /></div>
}
/** The two as the last buttons of the group. */
export const JoinedWays = ({ ways }: { ways: WaysOf }) => <><Full look="joined" onFull={ways.onFull} /><Cross look="joined" onClose={ways.onClose} /></>
/** A row of its own: "See full details" on the left when it is outlined, else beside the cross. `children`: the buttons of
 *  the title, when they stand in this row. */
export const WaysRow = ({ look, ways, children }: { look: string; ways: WaysOf; children?: ReactNode }) => (
  <div className="dm-waysrow">
    {APART.includes(look) && <Full look={look} onFull={ways.onFull} />}
    {!(look === 'strip' && ways.onFull) && <span className="gap" />}
    {children}
    {APART.includes(look) ? <Cross look={look} onClose={ways.onClose} /> : <Ways look={look} ways={ways} />}
  </div>
)
/** "Button at the bottom". */
export const FullAtBottom = ({ onFull }: { onFull: () => void }) => <Button className="dm-fullfoot" onClick={onFull}>{FULL} <ArrowRightOutlined /></Button>
/** "Click the title": the arrow says that it opens something. */
export const FullName = ({ onFull, children }: { onFull: () => void; children: ReactNode }) => <Tooltip title={FULL}><button type="button" className="dm-fullname" onClick={onFull}>{children}<ArrowRightOutlined aria-hidden /></button></Tooltip>
/** "Link below the title" and "Link after the last section". */
export const FullLink = ({ onFull, end }: { onFull: () => void; end?: boolean }) => <Button type="link" className={`dm-full ${end ? 'end' : 'under'}`} onClick={onFull}>{FULL} <ArrowRightOutlined /></Button>
/** First line of the actions menu. Null when "See full details" is not in there. */
export function useFullItem() {
  const { ways } = THEME.use().mix
  const own = useWays()
  return ways === 'menu' && own?.onFull ? { key: 'full-details', label: FULL, onClick: own.onFull } : null
}
