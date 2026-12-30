// The body of the mix-and-match panels (table, drawer, page): tabs, search, and one row per choice. Prototype UI.
import { createContext, useContext, useId, useRef, useState, type ReactNode } from 'react'
import { Button, Input, Segmented } from 'antd'
import { DownOutlined, SearchOutlined } from '@ant-design/icons'
import { usePanelSize } from './panelsize'
import './mixui.css'

const words = (s: string) => s.toLowerCase().replace(/colour/g, 'color').replace(/gray/g, 'grey').split(/\s+/).filter(Boolean)
const holds = (text: string, q: string[]) => { const t = words(text).join(' '); return q.every((w) => t.includes(w)) }
/** The words searched for; empty when nobody searches. */
const Find = createContext<string[]>([])
/** Search shows all tabs at once; a row that stands in two of them needs two names for its radios. */
const Tab = createContext('')
/** Says whether a text belongs to the search; everything does when nobody searches. */
export function useHit() {
  const q = useContext(Find)
  return (...text: string[]) => holds(text.join(' '), q)
}
/** Something in a panel that is no row of options: `text` is what it is found by; without it, search leaves it out. */
export function Findable({ text, children }: { text?: string; children: ReactNode }) {
  const q = useContext(Find)
  return !q.length || (text !== undefined && holds(text, q)) ? <div className="tt-hit">{children}</div> : null
}

export interface MixTab { value: string; label: string; body: ReactNode }
/** The tabs, with a search over all of them (user, 28 Dec 2026: "tambahkan search di switcher itu agar lebih cepat"). */
export function MixTabs({ tabs, value, onTab, head }: { tabs: MixTab[]; value: string; onTab: (v: string) => void; /** Above the open tab, whichever it is. */ head?: ReactNode }) {
  const [text, setText] = useState('')
  const [height, setHeight] = useState<number>()
  const box = useRef<HTMLDivElement>(null)
  const size = usePanelSize(box)
  const q = words(text)
  const find = (next: string) => {
    // The panel stands on its bottom edge: with fewer rows the search field would jump down while typing.
    if (!q.length) setHeight(box.current?.offsetHeight)
    setText(next)
  }
  return (
    <>
    {size.edges}
    <div className="tt-panel" ref={box} onPointerEnter={size.look} style={{ ...size.style, ...(q.length > 0 && { minHeight: height }) }}>
      <div className="tt-search">
        <Input
          allowClear prefix={<SearchOutlined />} placeholder="Search options" aria-label="Search options" value={text} onChange={(e) => find(e.target.value)}
          // Escape empties the search first; only the next one closes the drawer.
          onKeyDown={(e) => { if (e.key === 'Escape' && text) { e.stopPropagation(); e.nativeEvent.stopImmediatePropagation(); setText('') } }}
        />
      </div>
      <Find.Provider value={q}>
        {q.length ? (
          <div className="tt-found">
            {head}
            {tabs.map((t) => <section key={t.value}><h3>{t.label}</h3><Tab.Provider value={`${t.value}-`}>{t.body}</Tab.Provider></section>)}
            <p className="tt-none" role="status">Nothing found for "{text.trim()}" on this screen.</p>
          </div>
        ) : (
          <>
            <Segmented block value={value} onChange={onTab} options={tabs.map((t) => ({ value: t.value, label: t.label }))} />
            {head}
            {tabs.find((t) => t.value === value)?.body}
          </>
        )}
      </Find.Provider>
    </div>
    </>
  )
}

/** One group of rows. `info` says in short what is chosen, `changed` how many rows differ from what is suggested. */
export interface Fold { id: string; label: string; info?: string; changed?: number; body: ReactNode; /** No heading, always open. */ plain?: boolean }
/** Groups of rows under headings that open and close (user, 28 Dec 2026: "lebih baik bisa di grouping agar lebih nyaman
 *  membacanya"). While somebody searches all are open, and a group found by its own name shows all its rows. */
export function Folds({ list, open, onOpen, lead }: { list: Fold[]; /** Undefined: the first one. */ open?: string[]; onOpen: (l: string[]) => void; /** Beside "Open all". */ lead?: string }) {
  const q = useContext(Find)
  const uid = useId()
  const heads = list.filter((f) => !f.plain)
  const now = open ?? heads.slice(0, list[0]?.plain ? 0 : 1).map((f) => f.id)
  const all = heads.every((f) => now.includes(f.id))
  return (
    <>
      {!q.length && heads.length > 2 && (
        <div className="tt-foldbar">
          {lead && <span>{lead}</span>}
          <Button type="link" size="small" disabled={all} onClick={() => onOpen(heads.map((f) => f.id))}>Open all</Button>
          <Button type="link" size="small" disabled={!heads.some((f) => now.includes(f.id))} onClick={() => onOpen([])}>Close all</Button>
        </div>
      )}
      {list.map((f) => {
        if (f.plain) return <div key={f.id}>{f.body}</div>
        const on = now.includes(f.id)
        if (q.length) return <section key={f.id} className="tt-fold"><h4>{f.label}</h4><div className="body"><Find.Provider value={holds(f.label, q) ? [] : q}>{f.body}</Find.Provider></div></section>
        return (
          <section key={f.id} className="tt-fold">
            <h4>
              <button type="button" aria-expanded={on} aria-controls={`${uid}-${f.id}`} onClick={() => onOpen(on ? now.filter((x) => x !== f.id) : [...now, f.id])}>
                <DownOutlined aria-hidden /><span className="name">{f.label}</span>
                <span className="info" title={on ? undefined : f.info}>{!on && f.info}</span>
                {!!f.changed && <span className="changed">{f.changed} changed</span>}
              </button>
            </h4>
            {/* Stays in the page while closed, so nothing typed or dragged there is lost. */}
            <div className="body" id={`${uid}-${f.id}`} hidden={!on}>{f.body}</div>
          </section>
        )
      })}
    </>
  )
}

/** One row of options. Real radios, so arrows and Tab work. */
export function MixRow<K extends string>({ label, name, value, options, onChange, off, mark, barred }: {
  label: string; name: string; value?: K; options: Record<string, string>; onChange: (v?: K) => void
  /** Text of the "leave as it is" choice; without it one option is always on. */
  off?: string
  /** Small picture before an option. */
  mark?: (k: string) => ReactNode
  /** Options that do not go with the rest of the mix. */
  barred?: (k: string) => boolean
}) {
  const q = useContext(Find)
  const tab = useContext(Tab)
  const all: [string | undefined, string][] = [...(off ? [[undefined, off] as [undefined, string]] : []), ...Object.entries(options)]
  const named = holds(label, q)
  // The whole row stays, so what is chosen now can be seen; the option that was found is marked.
  if (!named && !all.some(([, text]) => holds(`${label} ${text}`, q))) return null
  return (
    <fieldset className={`tt-row${all.length >= 10 ? ` many${all.some(([, text]) => text.length > 15) ? ' wide' : ''}` : ''}`}>
      <legend>{label}</legend>
      <div>
        {all.map(([k, text]) => { const out = k !== undefined && k !== value && !!barred?.(k); return (
          <label key={text} className={`tt-opt${k === undefined ? ' off' : ''}${out ? ' barred' : ''}`} title={out ? 'Does not go with the other choices' : undefined}>
            <input type="radio" name={tab + name} checked={value === k} disabled={out} onChange={() => onChange(k as K | undefined)} />
            <span>{k !== undefined && mark?.(k)}{q.length > 0 && !named && holds(`${label} ${text}`, q) ? <mark>{text}</mark> : text}</span>
          </label>
        ) })}
      </div>
    </fieldset>
  )
}
