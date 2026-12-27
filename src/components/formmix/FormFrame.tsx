// The page of a create or edit form in the shared theme: header, sections set out by the mix, errors and the save bar.
// It knows nothing about the module. Every section stays mounted, also when a step or a fold hides it, so an antd
// Form keeps its values and still checks them.
import { createContext, useContext, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { Alert, Button, ConfigProvider } from 'antd'
import { CheckOutlined, DownOutlined } from '@ant-design/icons'
import { Act, Head, Shell } from '../detailmix/blocks'
import { THEME } from '../detailmix/theme'
import type { FormMix } from './mix'
import './formmix.css'

export interface FormError { /** DOM id of the control; the link goes there. */ field?: string; text: string }
export interface FormSection {
  key: string; title: string; icon?: ReactNode; node: ReactNode
  /** Beside the title: Preview, Add. */
  extra?: ReactNode
  /** "Two columns": stands in the narrow column with the basic fields. */
  side?: boolean
  /** Required fields: how many, and how many are filled in. */
  need?: { done: number; total: number }
  errors?: FormError[]
  /** For "With summary": label and value; an empty value is named as such. */
  summary?: [label: string, value: ReactNode][]
}

/** For ConfigProvider: how required and optional fields are marked. Reaches antd Form.Item `required`. */
const markOf = (need: FormMix['need']) => (need === 'optional' ? (label: ReactNode, { required }: { required: boolean }) => <>{label}{!required && <small className="fx-opt">Optional</small>}</> : true)
/** A hint for antd Form.Item: `<Form.Item {...hint(mix, 'text')}>`. */
export const hint = (m: Pick<FormMix, 'hints'>, text: string) => (m.hints === 'text' ? { extra: text } : { tooltip: text })

/** The theme's input fields and the form's marks. It has to stand around the antd `<Form>`, which reads the marks:
 *  `<FormTheme><Form><FormFrame/></Form></FormTheme>`. A dialog uses it without the frame. */
export function FormTheme({ mix, children }: { mix: Pick<FormMix, 'need'>; children: ReactNode }) {
  const { field, fieldSize } = THEME.use().mix
  return <ConfigProvider variant={field === 'outline' ? 'outlined' : field} componentSize={fieldSize} theme={fieldSize === 'large' ? { token: { fontSizeLG: 14 } } : undefined} form={{ requiredMark: markOf(mix.need) }}>{children}</ConfigProvider>
}
/** Fields side by side. `wide` on a child (className "wide") takes the full row. */
export const FieldGrid = ({ children }: { children: ReactNode }) => <div className="fx-grid">{children}</div>

const Go = createContext<(section: string, field?: string) => void>(() => {})
/** A link to a field, from inside a section: opens the step or fold it is in first. */
export const ToField = ({ section, field, children }: { section: string; field: string; children: ReactNode }) => { const go = useContext(Go); return <Act onClick={() => go(section, field)}>{children}</Act> }

const goField = (id?: string) => {
  const el = id ? document.getElementById(id) : null
  if (!el) return
  el.scrollIntoView({ block: 'center', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  el.focus({ preventScroll: true })
}

export function FormFrame({ mix: m, title, status, sections, actions, attempt = 0, note }: {
  /** The module's mix: FORM plus the theme parts of `defineMix`. */
  mix: FormMix & Record<'band' | 'tone' | 'ink' | 'inkat' | 'surface' | 'titles' | 'density' | 'radius' | 'gutter' | 'paint' | 'type' | 'font', string>
  title: ReactNode; status?: ReactNode
  sections: FormSection[]
  /** Cancel and Save. */
  actions: ReactNode
  /** Goes up by one with every Save that was refused, once `errors` are filled: the first wrong field comes into view. */
  attempt?: number
  /** Above the sections. As a function it gets `go`, which opens the step or fold of a field and puts the cursor there. */
  note?: ReactNode | ((go: (section: string, field?: string) => void) => ReactNode)
}) {
  const uid = useId()
  const [at, setAt] = useState(sections[0]?.key)
  const [open, setOpen] = useState<string[]>(() => sections.slice(0, 1).map((s) => s.key))
  const [now, setNow] = useState(sections[0]?.key)
  const i = Math.max(sections.findIndex((s) => s.key === at), 0)
  const box = useRef<HTMLDivElement>(null)
  const id = (k: string) => `${uid}-${k}`
  const steps = m.flow === 'steps', folds = m.flow === 'folds'
  const errs = sections.flatMap((s) => (s.errors ?? []).map((e) => ({ ...e, key: s.key })))
  const total = sections.reduce((n, s) => n + (s.need?.total ?? 0), 0)
  const done = sections.reduce((n, s) => n + (s.need?.done ?? 0), 0)

  const show = (key: string) => { setAt(key); setNow(key); setOpen((l) => (l.includes(key) ? l : [...l, key])) }
  /** Opens the section first: a hidden field cannot take the focus. */
  const go = (key: string, field?: string) => { show(key); setTimeout(() => (field ? goField(field) : document.getElementById(id(key))?.scrollIntoView({ block: 'start', behavior: 'smooth' })), 60) }
  const latest = useRef(errs); latest.current = errs
  const listed = m.errors === 'list'
  useEffect(() => {
    const e = latest.current[0]
    if (!attempt || !e) return
    // The list names every error: it comes into view itself, with the first section open below it.
    if (listed) { show(e.key); setTimeout(() => goField(id('errors')), 60) } else go(e.key, e.field)
  }, [attempt])
  const step = (n: number) => { setAt(sections[n].key); box.current?.scrollIntoView({ block: 'start' }) }

  const count = (s: FormSection) => m.need === 'count' && !!s.need?.total && <small className="fx-count">{s.need.done} of {s.need.total} required</small>
  const badge = (s: FormSection) => (m.errors === 'section' || steps || folds) && !!s.errors?.length && <span className="fx-bad">{s.errors.length}<span className="fx-sr"> {s.errors.length === 1 ? 'error' : 'errors'}</span></span>
  const section = (s: FormSection, n: number) => {
    const on = steps ? n === i : folds ? open.includes(s.key) : true
    const name = <>{s.icon && <span className="dm-ic" aria-hidden>{s.icon}</span>}{s.title}{badge(s)}{count(s)}</>
    return (
      <section key={s.key} id={id(s.key)} className="dz-sec dm-sec dm-box fx-sec" data-k={s.key} hidden={steps && !on}>
        <div className="dz-sec-head">
          <h2>{folds ? <button type="button" aria-expanded={on} aria-controls={id(`${s.key}-b`)} onClick={() => setOpen(on ? open.filter((x) => x !== s.key) : [...open, s.key])}><DownOutlined aria-hidden />{name}</button> : name}</h2>
          {on && s.extra}
        </div>
        <div className="dm-sec-body" id={id(`${s.key}-b`)} hidden={!on}>{s.node}</div>
        {steps && (
          <div className="fx-move">
            <Button disabled={!n} onClick={() => step(n - 1)}>Back</Button>
            {n < sections.length - 1 && <Button type="primary" ghost onClick={() => step(n + 1)}>Next: {sections[n + 1].title}</Button>}
          </div>
        )}
      </section>
    )
  }
  const all = sections.map(section)
  const narrow = (s: FormSection) => !!s.side
  const body = m.flow === 'split' && sections.some(narrow) && !sections.every(narrow)
    ? <div className="fx-split"><div className="fx-col narrow">{sections.map((s, n) => narrow(s) && section(s, n))}</div><div className="fx-col">{sections.map((s, n) => !narrow(s) && section(s, n))}</div></div>
    : m.flow === 'index'
      ? <div className="fx-indexed"><nav aria-label="Sections">{sections.map((s) => <button key={s.key} type="button" aria-current={now === s.key ? 'true' : undefined} onClick={() => go(s.key)}><span>{s.title}{badge(s)}</span>{count(s)}</button>)}</nav><div className="fx-col">{all}</div></div>
      : m.flow === 'review'
        ? <div className="fx-review"><div className="fx-col">{all}</div><aside className="dm-box" aria-label="Summary"><h2>Summary</h2>{sections.filter((s) => s.summary?.length).map((s) => (
          <div key={s.key}><button type="button" onClick={() => go(s.key)}>{s.title}</button><dl>{s.summary!.map(([l, v]) => <div key={l}><dt>{l}</dt>{v === undefined || v === null || v === '' || v === false ? <dd className="none">Not filled in</dd> : <dd>{v}</dd>}</div>)}</dl></div>
        ))}</aside></div>
        : <div className="fx-col">{all}</div>
  const buttons = <div className="fx-acts">{actions}</div>
  return (
    <FormTheme mix={m}><Go.Provider value={go}>
      <Shell mix={{ ...m, layout: 'stack' }} page className="fx" head={<Head title={title} status={status} actions={m.save === 'bottom' ? null : buttons}>{undefined}</Head>}>
        <div ref={box} className="fx-body" data-flow={m.flow} data-cols={m.cols} data-labels={m.labels} style={{ '--n': sections.length } as CSSProperties}>
          {m.need === 'count' && total > 0 && <p className="fx-total" role="status"><span aria-hidden><i style={{ width: `${(done / total) * 100}%` }} /></span>{done === total ? 'All required fields are filled in' : `${done} of ${total} required fields filled in`}</p>}
          {steps && <ol className="fx-steps">{sections.map((s, n) => <li key={s.key} className={n < i ? 'past' : undefined}><button type="button" aria-current={n === i ? 'step' : undefined} onClick={() => step(n)}><i aria-hidden>{n < i && !s.errors?.length ? <CheckOutlined /> : n + 1}</i><span>{s.title}</span>{badge(s)}</button></li>)}</ol>}
          {listed && errs.length > 0 && <div id={id('errors')} tabIndex={-1} className="fx-errbox"><Alert type="error" showIcon className="fx-errors" message={errs.length === 1 ? 'Please check 1 field' : `Please check ${errs.length} fields`} description={<ul>{errs.map((e, n) => <li key={n}><button type="button" onClick={() => go(e.key, e.field)}>{e.text}</button></li>)}</ul>} /></div>}
          {typeof note === 'function' ? note(go) : note}
          {body}
          {m.save !== 'top' && <div className="fx-bar">{buttons}</div>}
        </div>
      </Shell>
    </Go.Provider></FormTheme>
  )
}
