// The size of the design panels, one for all of them (user, 29 Dec 2026: "saya mau box varian switcher itu bisa di resize
// ... max width nya 700"). Drag a side or the top edge, or use the arrow keys on it; a double click gives the usual size
// back. The width is a variable on the page (`--mix-w`), as a form's dialog moves aside for it.
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject } from 'react'
import { useStored } from './tables/shared'

export const MAX_W = 700
const MIN_W = 360, MIN_H = 200, EDGE = 8
interface Size { w?: number; h?: number }
type Side = 'left' | 'right' | 'top'

export function usePanelSize(panel: RefObject<HTMLDivElement | null>) {
  const [saved, save] = useStored<Size>('mix.panel.size', {})
  const [size, setSize] = useState(saved)
  /** The edge that stays while the width changes; a panel in the middle of the window has none. */
  const [held, setHeld] = useState<'left' | 'right' | 'none'>('none')
  const drag = useRef<{ side: Side; x: number; y: number; w: number; h: number; maxW: number; maxH: number; twice: boolean; last: Size } | null>(null)
  const root = document.documentElement.style
  const show = (w?: number) => { if (w) root.setProperty('--mix-w', `${Math.min(w, MAX_W)}px`); else root.removeProperty('--mix-w') }
  useLayoutEffect(() => show(size.w))

  const shell = () => panel.current?.parentElement
  /** Tried out, not known: docks, dialogs and a dragged panel each have their own place. */
  const look = () => {
    const el = shell()
    if (!el || drag.current) return held
    const a = el.getBoundingClientRect(), was = el.style.width
    el.style.width = `${a.width - 20}px`
    const b = el.getBoundingClientRect()
    el.style.width = was
    const now = Math.abs(a.left - b.left) < 1 ? 'left' : Math.abs(a.right - b.right) < 1 ? 'right' : 'none'
    setHeld(now)
    return now
  }
  useEffect(() => { look() }, []) // eslint-disable-line react-hooks/exhaustive-deps
  // A panel that was dragged somewhere keeps inside the window at its new size (./tables/useFloat listens).
  useEffect(() => { window.dispatchEvent(new Event('resize')) }, [saved])
  const measure = (side: Side) => {
    const now = look(), r = shell()!.getBoundingClientRect(), h = panel.current!.offsetHeight
    const room = now === 'left' ? window.innerWidth - r.left - EDGE : now === 'right' ? r.right - EDGE : window.innerWidth - 2 * EDGE
    return { side, w: r.width, h, maxW: Math.min(MAX_W, room), maxH: r.bottom - EDGE - (r.height - h), twice: now === 'none' }
  }
  const sized = (m: ReturnType<typeof measure>, by: number): Size => (m.side === 'top'
    ? { ...size, h: Math.round(Math.max(MIN_H, Math.min(m.h + by, m.maxH))) }
    : { ...size, w: Math.round(Math.max(MIN_W, Math.min(m.w + by * (m.twice ? 2 : 1), m.maxW))) })

  const reset = () => { setSize({}); save({}) }
  const edge = (side: Side, label: string) => (
    <div
      className={`tt-edge ${side}`} role="separator" tabIndex={0} aria-label={label} aria-orientation={side === 'top' ? 'horizontal' : 'vertical'}
      aria-valuenow={side === 'top' ? size.h : size.w} aria-valuemin={side === 'top' ? MIN_H : MIN_W} aria-valuemax={side === 'top' ? undefined : MAX_W}
      title="Drag to resize, double click for the usual size" onDoubleClick={reset}
      onPointerDown={(e: PointerEvent<HTMLDivElement>) => { if (e.button !== 0) return; e.preventDefault(); drag.current = { ...measure(side), x: e.clientX, y: e.clientY, last: size }; e.currentTarget.setPointerCapture(e.pointerId) }}
      onPointerMove={(e: PointerEvent<HTMLDivElement>) => {
        const d = drag.current
        if (!d) return
        d.last = sized(d, side === 'top' ? d.y - e.clientY : side === 'left' ? d.x - e.clientX : e.clientX - d.x)
        setSize(d.last)
      }}
      onPointerUp={() => { if (drag.current) { const { last } = drag.current; drag.current = null; save(last) } }}
      onPointerCancel={() => { drag.current = null; setSize(saved) }}
      onKeyDown={(e: KeyboardEvent) => {
        const by = side === 'top' ? { ArrowUp: 20, ArrowDown: -20 }[e.key] : { ArrowLeft: side === 'left' ? 20 : -20, ArrowRight: side === 'left' ? -20 : 20 }[e.key]
        if (!by) return
        e.preventDefault()
        const next = sized(measure(side), by)
        setSize(next); save(next)
      }}
    />
  )
  return {
    look,
    style: (size.h ? { height: size.h, maxHeight: 'calc(100vh - 124px)' } : undefined) as CSSProperties | undefined,
    edges: <>{edge('top', 'Panel height')}{held !== 'left' && edge('left', 'Panel width')}{held !== 'right' && edge('right', 'Panel width')}</>,
  }
}
