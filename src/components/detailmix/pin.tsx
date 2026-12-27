// What stays in view when the header has scrolled away (theme part `keep`; user, 24 Dec 2026: "tambahkan beberapa variant
// untuk sticky"). Drawn by `Head` into a slot of `Shell` that takes no height, so nothing on the screen moves.
import { useEffect, useState, type ReactNode, type RefObject } from 'react'
import type { Fact } from './blocks'

/** The header is out of view. Read again whenever `on` changes. */
export function usePinned(frame: RefObject<HTMLElement | null>, on: boolean) {
  const [pinned, set] = useState(false)
  useEffect(() => {
    const head = frame.current?.querySelector<HTMLElement>('.dm-head')
    if (!on || !head) return set(false)
    const top = parseFloat(getComputedStyle(head).getPropertyValue('--shell-top')) || 0
    const see = new IntersectionObserver(([e]) => set(!e.isIntersecting && e.boundingClientRect.bottom <= top + 1), { rootMargin: `-${top}px 0px 0px 0px` })
    see.observe(head)
    return () => see.disconnect()
  }, [frame, on])
  return pinned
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

export function Pinned({ keep, title, status, actions, back, facts, body }: { keep: string; title: ReactNode; status: ReactNode; actions: ReactNode; back?: ReactNode; facts: Fact[]; body: RefObject<HTMLElement | null> }) {
  return (
    <div className="dm-pin">
      {keep !== 'tabs' && (
        <div className="dm-pinrow">
          {back}
          <div className="who"><b>{title}</b>{status}</div>
          {actions}
        </div>
      )}
      {keep === 'facts' && facts.length > 0 && <dl className="dm-pinfacts">{facts.map((f) => <div key={f.key}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>}
      {(keep === 'links' || keep === 'tabs') && <Links body={body} />}
    </div>
  )
}
