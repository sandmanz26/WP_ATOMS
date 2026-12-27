// Floating, draggable panel that mixes the Trips table's look. Prototype UI, not part of the design.
// User, 22 Dec 2026: at the bottom, draggable, no tooltip, one click back to the default table, and
// parts that can be mixed (header, radius, ...) instead of whole tables to pick from.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import type { PointerEvent } from 'react'
import { createPortal } from 'react-dom'
import { Button, Segmented, message } from 'antd'
import { CopyOutlined, HolderOutlined, RetweetOutlined, SlidersOutlined, UndoOutlined, DownOutlined } from '@ant-design/icons'
import { MixRow } from '../mixui'
import { useStored } from './shared'
import { LIST, LIST_KEYS, LIST_PARTS, TRY, type ListMix } from '../list/listMix'
import { useTableMix, useTablesOnPage } from './tableStore'
import { CAN_FREEZE, LAYOUTS, ORIGINAL, PARTS, PART_KEYS, PRESETS, mixText, sameMix, shuffleMix, type LayoutKey, type PartKey, type TableMix } from './mix'

interface Pos { x: number; y: number }
const EDGE = 8

/** The panel outside Trips: the same look for every table, without what only the Trips listing has. */
export function AllTables() {
  const [mix, onChange] = useTableMix()
  return useTablesOnPage() ? <TableSwitch all mix={mix} onChange={onChange} /> : null
}

export function TableSwitch({ mix, onChange, all }: { mix: TableMix; onChange: (m: TableMix) => void; all?: boolean }) {
  const box = useRef<HTMLDivElement>(null)
  const grab = useRef<Pos | null>(null)
  const [saved, save] = useStored<Pos | null>('trips.table.switch.pos', null)
  const [open, setOpen] = useStored('trips.table.panel', false)
  const [tab, setTab] = useStored<'table' | 'page'>('trips.table.panel.tab', 'table')
  const onPage = !all && tab === 'page'
  /** Bottom-left corner of the bar, so opening the panel grows it upwards and the bar stays put. */
  const [pos, setPos] = useState<Pos | null>(saved)

  /** Keeps the whole panel inside the window. */
  const clamp = (p: Pos): Pos => {
    const el = box.current
    if (!el) return p
    return {
      x: Math.max(EDGE, Math.min(p.x, window.innerWidth - el.offsetWidth - EDGE)),
      y: Math.max(EDGE, Math.min(p.y, window.innerHeight - el.offsetHeight - EDGE)),
    }
  }
  const refit = () => setPos((p) => (p ? clamp(p) : p))
  useLayoutEffect(refit, [open, mix, tab])
  useEffect(() => { window.addEventListener('resize', refit); return () => window.removeEventListener('resize', refit) }, [])

  const down = (e: PointerEvent<HTMLSpanElement>) => {
    const r = box.current!.getBoundingClientRect()
    grab.current = { x: e.clientX - r.left, y: r.bottom - e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }
  const move = (e: PointerEvent<HTMLSpanElement>) => {
    if (grab.current) setPos(clamp({ x: e.clientX - grab.current.x, y: window.innerHeight - e.clientY - grab.current.y }))
  }
  const up = () => { if (grab.current) { grab.current = null; save(pos) } }

  // The Trips listing also mixes what stands around its table.
  const list = LIST.use()
  const own = !all
  const isDefault = sameMix(mix, ORIGINAL)
  const listSame = !own || LIST.same(list)
  const preset = PRESETS.find((p) => sameMix(p.mix, mix))
  const set = (k: PartKey, v?: string) => onChange({ ...mix, [k]: v })
  const copy = () => navigator.clipboard.writeText([mixText(mix), own && LIST.text(list)].filter(Boolean).join('\n')).then(() => message.success('Style copied'), () => message.error('Could not copy the style'))

  return createPortal(
    <div ref={box} className={`tt-float${all ? ' tt-all' : ''}${pos ? '' : ' is-home'}`} style={pos ? { left: pos.x, bottom: pos.y } : undefined} role="region" aria-label="Table style">
      {open && (
        <div className="tt-panel">
          {own && <Segmented block value={tab} onChange={(v) => setTab(v as 'table' | 'page')} options={[{ value: 'table', label: 'Table' }, { value: 'page', label: 'Around the table' }]} />}
          {onPage ? (
            <>
              <p className="dmx-note">Cards, toolbar, row actions and pages. Trips only for now.</p>
              <MixRow label={TRY.label} name="tl-try" off="All trips" value={list.try} options={TRY.options} onChange={(v) => LIST.set({ try: v })} />
              {LIST_KEYS.map((k) => <MixRow key={k} off="Original" label={LIST_PARTS[k].label} name={`tl-${k}`} value={list[k] as string | undefined} options={LIST_PARTS[k].options} onChange={(v) => LIST.set({ [k]: v } as ListMix)} barred={k === 'actions' && !CAN_FREEZE.includes(mix.layout) ? () => true : undefined} />)}
              {!CAN_FREEZE.includes(mix.layout) && <p className="dmx-note">Row actions and No results show with the columns Original or Clean.</p>}
            </>
          ) : (<>
          <div className="tt-presets" role="group" aria-label="Ready-made styles">
            {PRESETS.map((p) => <button key={p.name} type="button" aria-pressed={preset === p} onClick={() => onChange(p.mix)}>{p.name}</button>)}
          </div>
          <p className="dmx-note">Applies to the tables of every module.</p>
          {!all && <MixRow label="Columns" name="tt-layout" value={mix.layout} options={LAYOUTS} onChange={(v) => onChange({ ...mix, layout: v as LayoutKey })} />}
          {PART_KEYS.filter((k) => (all ? k !== 'status' : k !== 'freeze' || CAN_FREEZE.includes(mix.layout))).map((k) => <MixRow key={k} off="Original" label={PARTS[k].label} name={`tt-${k}`} value={mix[k]} options={PARTS[k].options} onChange={(v) => set(k, v)} mark={k === 'head' ? (o) => <i className={`tt-sw ${o}`} aria-hidden /> : k === 'radius' ? (o) => <i className="tt-corner" style={{ borderTopLeftRadius: Number(o) * 0.6 }} aria-hidden /> : undefined} />)}
          </>)}
        </div>
      )}
      <div className="tt-bar">
        <span className="tt-grip" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}><HolderOutlined /></span>
        <Button type="text" icon={<SlidersOutlined />} aria-expanded={open} onClick={() => setOpen(!open)}>
          Table style: {isDefault ? 'Original' : preset?.name ?? 'My mix'}{!listSame && ' + page'} <DownOutlined className={`tt-caret${open ? '' : ' up'}`} />
        </Button>
        {open && <Button size="small" icon={<RetweetOutlined />} onClick={() => (onPage ? LIST.shuffle() : onChange(shuffleMix(mix)))}>Shuffle</Button>}
        {open && <Button size="small" icon={<CopyOutlined />} onClick={copy}>Copy</Button>}
        <Button size="small" icon={<UndoOutlined />} disabled={isDefault && listSame} onClick={() => { onChange(ORIGINAL); if (own) LIST.reset() }}>Default</Button>
      </div>
    </div>,
    document.body,
  )
}
