// The pill tab bar and scroll-following behaviour shared by the vehicle
// details page and the create form (MOVE-2554). Mark each section with
// `data-section={key}` inside the element that carries `scroller`.

import { useRef, useState, type ReactNode } from 'react'
import { ConfigProvider, Segmented } from 'antd'

export function PillTabs({ items, active, onSelect }: { items: { key: string; title: ReactNode }[]; active: string; onSelect: (key: string) => void }) {
  return (
    <ConfigProvider theme={{ components: { Segmented: { trackBg: '#fff', trackPadding: 3, itemSelectedBg: '#1677ff', itemSelectedColor: '#fff' } } }}>
      <Segmented
        block
        value={active}
        onChange={onSelect}
        options={items.map((i) => ({ value: i.key, label: i.title }))}
        style={{ border: '1px solid #f0f0f0', fontWeight: 600, flexShrink: 0 }}
      />
    </ConfigProvider>
  )
}

/** `gap` is the space kept above a section after jumping to it. */
export function useSectionScroll(first: string, gap = 0) {
  const [active, setActive] = useState(first)
  const scroller = useRef<HTMLDivElement>(null)
  const blocks = () => Array.from(scroller.current?.querySelectorAll<HTMLElement>('[data-section]') ?? [])

  /** The entry just clicked. A short last section can't reach the top, so at the end of the scroll this wins. */
  const target = useRef<string | null>(null)

  const follow = () => {
    const el = scroller.current
    if (!el) return
    const all = blocks()
    const atEnd = el.scrollTop > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 2
    const passed = all.filter((b) => b.offsetTop <= el.scrollTop + 40)
    const current = atEnd ? target.current ?? all[all.length - 1]?.dataset.section : passed[passed.length - 1]?.dataset.section
    setActive(current ?? first)
  }
  const jumpTo = (key: string) => {
    target.current = key
    setActive(key)
    const block = blocks().find((b) => b.dataset.section === key)
    if (block) scroller.current?.scrollTo({ top: key === first ? 0 : block.offsetTop - gap, behavior: 'smooth' })
  }
  /** Scrolling by hand: stop favouring the last click. */
  const release = () => { target.current = null }
  return { scroller, release, active, setActive, follow, jumpTo }
}
