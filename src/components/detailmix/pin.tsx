// What stays in view when the header has scrolled away (theme part `keep`; user, 24 Dec 2026: "tambahkan beberapa variant
// untuk sticky"). Drawn by `Head` into a slot of `Shell` that takes no height, so nothing on the screen moves.
import { useEffect, useLayoutEffect, useRef, useState, type ReactNode, type RefObject } from 'react'
import type { Fact } from './blocks'
import { THEME } from './theme'

/** Height of the bar with only "See full details" and close, as `--slim` in detailmix.css. */
const SLIM = 48
/** What has scrolled away: `ways`, the row with "See full details" and close; `head`, the whole header. Read again
 *  whenever `on` or `look` changes. Without `ways` (a page) only the header counts. */
export function usePinned(frame: RefObject<HTMLElement | null>, on: boolean, ways: boolean, look: string) {
  const [gone, set] = useState({ ways: false, head: false })
  useEffect(() => {
    const head = frame.current?.querySelector<HTMLElement>('.dm-head')
    set({ ways: false, head: false })
    if (!on || !head) return
    const top = parseFloat(getComputedStyle(head).getPropertyValue('--shell-top')) || 0
    const line = top + (ways ? SLIM : 0)
    const see = new IntersectionObserver(([e]) => { const out = !e.isIntersecting && e.boundingClientRect.bottom <= line + 1; set((g) => ({ ...g, head: out })) }, { rootMargin: `-${line}px 0px 0px 0px` })
    see.observe(head)
    // As soon as the two begin to leave, the bar takes their place: there is no moment without a way out.
    const row = ways ? head.querySelector<HTMLElement>('[data-ways]') : null
    const cut = new IntersectionObserver(([e]) => { const out = e.intersectionRatio < 1 && e.boundingClientRect.top < top; set((g) => ({ ...g, ways: out })) }, { rootMargin: `-${top}px 0px 0px 0px`, threshold: [0, 1] })
    if (row) cut.observe(row)
    return () => { see.disconnect(); cut.disconnect() }
  }, [frame, on, ways, look])
  return gone
}

/** Links to the sections on screen, read from their titles so every module has them. */
function Links({ body }: { body: RefObject<HTMLElement | null> }) {
  const [list, setList] = useState<{ el: HTMLElement; text: string }[]>([])
  const [now, setNow] = useState<HTMLElement>()
  useEffect(() => {
    const root = body.current
    if (!root) return
    const found = [...root.querySelectorAll<HTMLElement>('.dm-sec')].flatMap((el) => { const text = el.querySelector('h2')?.textContent?.trim(); return text ? [{ el, text }] : [] })
    setList(found)
    const read = () => {
      let best: HTMLElement | undefined, at = -Infinity
      // A side column stands beside the work and may stay in view itself: it never counts as where the reader is.
      for (const { el } of found) { if (el.closest('.info, [data-stick]')) continue; const y = el.getBoundingClientRect().top; if (y <= (parseFloat(getComputedStyle(el).scrollMarginTop) || 0) + 8 && y > at) { best = el; at = y } }
      setNow(best ?? found[0]?.el)
    }
    read()
    document.addEventListener('scroll', read, { capture: true, passive: true })
    return () => document.removeEventListener('scroll', read, { capture: true })
  }, [body])
  const go = (el: HTMLElement) => el.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  return <nav className="dm-pinlinks" aria-label="Sections">{list.map((s) => <button key={s.text} type="button" aria-current={s.el === now ? 'true' : undefined} onClick={() => go(s.el)}>{s.text}</button>)}</nav>
}

/** The name on one line, the full one on hover. */
const Who = ({ title, status }: { title: ReactNode; status?: ReactNode }) => (
  <div className="who"><b onMouseEnter={(e) => { const b = e.currentTarget; b.title = b.scrollWidth > b.clientWidth ? b.textContent ?? '' : '' }}>{title}</b>{status}</div>
)
/** The bar itself. Theme part `keepPad` lines its two ends up with what is on the screen: that is measured, as sections with
 *  and without a box, titles on the left and the header each start somewhere else. */
function Bar({ className = '', children }: { className?: string; children: ReactNode }) {
  const { keepPad } = THEME.use().mix
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const bar = ref.current, frame = bar?.closest<HTMLElement>('.dm')
    if (!bar || !frame) return
    const inner = (e: HTMLElement) => { const s = getComputedStyle(e); return e.getBoundingClientRect().left + parseFloat(s.borderLeftWidth) + parseFloat(s.paddingLeft) }
    const place = () => {
      bar.style.removeProperty('--px')
      if (keepPad.startsWith('x')) return bar.style.setProperty('--px', `${keepPad.slice(1)}px`)
      if (keepPad === 'now') return
      const found = keepPad === 'head' ? [...frame.querySelectorAll<HTMLElement>('.dm-head .dm-title')].map((e) => e.getBoundingClientRect().left)
        : [...frame.querySelectorAll<HTMLElement>('.dm-body .dm-sec')].filter((e) => e.offsetParent).map(inner)
      const px = Math.min(...found) - bar.getBoundingClientRect().left
      if (Number.isFinite(px) && px >= 0) bar.style.setProperty('--px', `${Math.round(px)}px`)
    }
    place()
    const size = new ResizeObserver(place)
    size.observe(frame)
    return () => size.disconnect()
  }, [keepPad])
  return <div ref={ref} className={`dm-pin ${className}${keepPad === 'card' ? ' as-card' : ''}`}>{children}</div>
}
/** Only the way out: "See full details" and close. `title` is given once the name has scrolled away and the row has room. */
export const PinnedWays = ({ title, children }: { title?: ReactNode; children: ReactNode }) => <Bar className="slim">{title && <Who title={title} />}{children}</Bar>

export function Pinned({ keep, title, status, actions, back, ways, facts, body }: { keep: string; title: ReactNode; status: ReactNode; actions: ReactNode; back?: ReactNode; /** "See full details" and close, in a drawer. */ ways?: ReactNode; facts: Fact[]; body: RefObject<HTMLElement | null> }) {
  return (
    <Bar>
      {keep !== 'tabs' && (
        <div className="dm-pinrow">
          {back}
          <Who title={title} status={status} />
          {actions}
          {ways}
        </div>
      )}
      {keep === 'facts' && facts.length > 0 && <dl className="dm-pinfacts">{facts.map((f) => <div key={f.key}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>}
      {keep === 'links' && <Links body={body} />}
      {keep === 'tabs' && <div className="dm-pintabs"><Links body={body} />{ways}</div>}
    </Bar>
  )
}
