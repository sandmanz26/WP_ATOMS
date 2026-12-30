// A panel the user can drag out of the way: the table style panel and, since 28 Dec 2026, the design panel of a details
// page (user: "buat agar dragable untuk variant switcher di detail page"). A double click on the grip puts it back.
import { useEffect, useLayoutEffect, useRef, useState, type PointerEvent } from 'react'
import { Button } from 'antd'
import { HolderOutlined, PushpinOutlined } from '@ant-design/icons'
import { useStored } from './shared'

/** Bottom-left corner of the bar, so opening the panel grows it upwards and the bar stays put. */
interface Pos { x: number; y: number }
const EDGE = 8

export function useFloat(store: string) {
  const box = useRef<HTMLDivElement>(null)
  const grab = useRef<Pos | null>(null)
  const [saved, save] = useStored<Pos | null>(store, null)
  /** Where the user put it. On screen it is kept inside the window at the panel's present size. */
  const [pos, setPos] = useState(saved)
  const clamp = (p: Pos): Pos => {
    const el = box.current
    if (!el) return p
    return { x: Math.max(EDGE, Math.min(p.x, window.innerWidth - el.offsetWidth - EDGE)), y: Math.max(EDGE, Math.min(p.y, window.innerHeight - el.offsetHeight - EDGE)) }
  }
  // Straight to the element: as state, a panel whose size follows its place would measure and move without end.
  const refit = () => {
    const el = box.current
    if (!el) return
    const p = pos && clamp(pos)
    el.style.left = p ? `${p.x}px` : ''; el.style.bottom = p ? `${p.y}px` : ''
  }
  useLayoutEffect(refit)
  useEffect(() => { window.addEventListener('resize', refit); return () => window.removeEventListener('resize', refit) })

  const down = (e: PointerEvent<HTMLSpanElement>) => {
    if (e.button !== 0) return
    const r = box.current!.getBoundingClientRect()
    grab.current = { x: e.clientX - r.left, y: r.bottom - e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent<HTMLSpanElement>) => { if (grab.current) setPos(clamp({ x: e.clientX - grab.current.x, y: window.innerHeight - e.clientY - grab.current.y })) }
  const up = () => { if (grab.current) { grab.current = null; save(pos) } }
  const home = () => { setPos(null); save(null) }
  return {
    box, home: !pos, /** Its own width, or it would shrink near the edge and move again. */
    style: pos ? { right: 'auto' } : undefined,
    grip: <span className="tt-grip" title="Drag to move, double click to put back" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up} onDoubleClick={home}><HolderOutlined /></span>,
    /** Only when it was moved (user, 28 Dec 2026: "harus ada opsi untuk memindahkan ke posisi default"). */
    back: pos && <Button size="small" icon={<PushpinOutlined />} onClick={home} aria-label="Reset position" title="Back to its usual place">Reset position</Button>,
  }
}
