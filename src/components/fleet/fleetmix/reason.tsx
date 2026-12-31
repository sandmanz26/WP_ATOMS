// Why a vehicle is suspended, deactivated or rejected, under the title (user, 30 Dec 2026: "harus ada variasi karena sekarang too plain").
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { Button } from 'antd'
import { CloseCircleFilled, PauseCircleFilled, StopFilled } from '@ant-design/icons'
import { stamp } from '../../detailmix/wording'
import type { Shared } from './mix'
import type { Turn } from './view'

const ICONS: Record<string, ReactNode> = { suspended: <PauseCircleFilled />, deactivated: <StopFilled />, rejected: <CloseCircleFilled /> }

/** The text itself: cut after three lines, opened on click, or whole. */
function Text({ text, long }: { text: string; long: Shared['whyLong'] }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [open, setOpen] = useState(false)
  const [over, setOver] = useState(false)
  const cut = long !== 'full' && !open
  useLayoutEffect(() => {
    const el = ref.current
    if (!el || !cut) return
    const look = () => setOver(el.scrollHeight > el.clientHeight + 1)
    look()
    const watch = new ResizeObserver(look)
    watch.observe(el)
    return () => watch.disconnect()
  }, [cut, text])
  return <span className="tx"><span ref={ref} className={cut ? `cut ${long}` : ''} title={cut && over && long === 'cut' ? text : undefined}>{text}</span>{long === 'more' && (over || open) && <Button type="link" size="small" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show less' : 'Show more'}</Button>}</span>
}

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase()
const when = (t: Turn) => stamp(t.at.on)

/** Looks that do not repeat the status the chip above already says (user, 30 Dec 2026: "butuh variant lebih lagi untuk
 *  rejected yang sekarang kurang bagus" and "variant 2 column"). With more than one reason each still says which it is. */
const MORE: Partial<Record<Shared['whyLook'], (p: { t: Turn; tx: ReactNode; many: boolean }) => ReactNode>> = {
  halves: ({ t, tx }) => <><span className="a"><span className="lb">{t.whyLabel}</span>{tx}</span><span className="b"><span className="lb">{t.name} by</span><span>{t.at.by}</span><span className="lb">{when(t)}</span></span></>,
  panel: ({ t, tx }) => <><span className="a"><i className="ic" aria-hidden>{ICONS[t.key]}</i><span><span className="lb">{t.whyLabel}</span>{tx}</span></span><span className="b"><span className="lb">{t.name} by</span><span>{t.at.by}</span><span className="lb">{when(t)}</span></span></>,
  beside: ({ t, tx, many }) => <>{many && <span className="lb">{t.whyLabel}</span>}{tx}</>,
  bare: ({ t, tx, many }) => <>{many && <span className="lb">{t.whyLabel}</span>}{tx}</>,
  first: ({ t, tx }) => <>{tx}<span className="lb">{t.name} by {t.at.by}, {when(t)}</span></>,
  line: ({ t, tx, many }) => <>{tx}<span className="lb">{many && `${t.name} by `}{t.at.by}, {when(t)}</span></>,
  comment: ({ t, tx }) => <><i className="av" aria-hidden>{initials(t.at.by)}</i><span><span className="hd"><b>{t.at.by}</b> <span className="lb">{t.name}, {when(t)}</span></span>{tx}</span></>,
}

export function Reasons({ list, look, long }: { list: Turn[]; look: Shared['whyLook']; long: Shared['whyLong'] }) {
  const New = MORE[look]
  if (New) return <span className={`fx-reasons nu ${look}`}>{list.map((t) => <span key={t.key} className={`one ${t.key}`}><New t={t} many={list.length > 1} tx={<Text text={t.at.reason!} long={long} />} /></span>)}</span>
  if (look === 'table') return (
    <span className="fx-reasons nu table" role="table" aria-label="Reasons">
      <span className="one head" role="row">{['Status', 'Reason', 'By', 'Date'].map((h) => <span key={h} role="columnheader">{h}</span>)}</span>
      {list.map((t) => <span key={t.key} className="one" role="row"><span role="cell">{t.name}</span><span role="cell"><Text text={t.at.reason!} long={long} /></span><span role="cell">{t.at.by}</span><span role="cell">{when(t)}</span></span>)}
    </span>
  )
  return <Old list={list} look={look} long={long} />
}

function Old({ list, look, long }: { list: Turn[]; look: Shared['whyLook']; long: Shared['whyLong'] }) {
  const icon = look === 'icon' || look === 'soft' || look === 'outline'
  return <span className={`fx-reasons ${look}`}>{list.map((t) => (
    <span key={t.key} className={`one ${t.key}`}>
      {icon && <i className="ic" aria-hidden>{ICONS[t.key]}</i>}
      {look !== 'text' && <span className="nm">{look === 'label' || look === 'above' || look === 'cols' || look === 'when' ? t.whyLabel : t.name}</span>}
      <Text text={look === 'text' ? `${t.name}: ${t.at.reason}` : t.at.reason!} long={long} />
      {look === 'when' && <span className="by">{[t.at.by, stamp(t.at.on)].filter(Boolean).join(', ')}</span>}
    </span>
  ))}</span>
}
