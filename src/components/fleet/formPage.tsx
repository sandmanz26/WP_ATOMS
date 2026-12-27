// Frame of the create, edit and detail pages of Fleet and the sub-contractor modules, sized from
// UAT (UAT_SPEC.md "Form page"): title row, white section cards, side index with 3-column facts.
import { useRef, useState, type ReactNode } from 'react'
import { DetailGrid, DetailSection } from '../uat'
import './formPage.css'

export function FormHead({ title, status, actions }: { title: ReactNode; status?: ReactNode; actions?: ReactNode }) {
  return (
    <header className="fp-head">
      <div><h1>{title}</h1>{status}</div>
      <div>{actions}</div>
    </header>
  )
}

export function FormCard({ id, title, children }: { id?: string; title: ReactNode; children: ReactNode }) {
  return <section id={id} className="fp-card"><h2>{title}</h2>{children}</section>
}

export interface Facts { key: string; title: string; items?: Parameters<typeof DetailGrid>[0]['items']; content?: ReactNode }

/** Detail page body: a side index that jumps to each section. */
export function DetailBody({ sections }: { sections: Facts[] }) {
  const [active, setActive] = useState(sections[0]?.key)
  const box = useRef<HTMLDivElement>(null)
  const jump = (i: number) => {
    setActive(sections[i].key)
    box.current?.children[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
  return (
    <div className="fp-body">
      <nav className="fp-index">
        {sections.map((s, i) => <button key={s.key} type="button" aria-current={active === s.key} onClick={() => jump(i)}>{s.title}</button>)}
      </nav>
      <div ref={box}>
        {sections.map((s) => <DetailSection key={s.key} title={s.title}>{s.items ? <DetailGrid items={s.items} /> : s.content}</DetailSection>)}
      </div>
    </div>
  )
}

/** The last record shown, so a drawer keeps its content while it slides out. */
export function useLast<T>(value: T | null | undefined) {
  const last = useRef(value)
  if (value) last.current = value
  return last.current ?? undefined
}
