// Floating, draggable panel that mixes the Trips table's look. Prototype UI, not part of the design.
// User, 22 Dec 2026: at the bottom, draggable, no tooltip, one click back to the default table, and
// parts that can be mixed (header, radius, ...) instead of whole tables to pick from.
import { createPortal } from 'react-dom'
import { Button, message } from 'antd'
import { CopyOutlined, RetweetOutlined, SlidersOutlined, UndoOutlined, DownOutlined } from '@ant-design/icons'
import { MixRow, MixTabs } from '../mixui'
import { ColorRow } from '../ColorRow'
import { useStored } from './shared'
import { useFloat } from './useFloat'
import { LIST, LIST_KEYS, LIST_PARTS, TRY, type ListMix } from '../../listmix/listMix'
import { useListNow } from '../../listmix/now'
import { GLOBAL, GLOBAL_KEYS, GLOBAL_PARTS, type GlobalMix } from '../../layout/globalMix'
import { NAV_IN_HEAD } from '../../detailmix/parts'
import { useTableMix, useTablesOnPage } from './tableStore'
import { CAN_FREEZE, LAYOUTS, LOCKED, NO_ORIGINAL, ORIGINAL, INK_KEYS, PANEL_KEYS, PARTS, mixText, sameMix, shuffleMix, type LayoutKey, type PartKey, type TableMix } from './mix'

/** The panel outside Trips: the same looks for every table and listing, without the columns, which are the Trips listing's. */
export function AllTables({ main }: { /** A module's first page: it has the tab Global, also without a table. */ main: boolean }) {
  const [mix, onChange] = useTableMix()
  const tables = useTablesOnPage()
  return tables || main ? <TableSwitch all bare={!tables} mix={mix} onChange={onChange} /> : null
}

export function TableSwitch({ mix, onChange, all, bare }: { mix: TableMix; onChange: (m: TableMix) => void; all?: boolean; /** No table here: only the tab Global. */ bare?: boolean }) {
  const { box, home, style, grip, back } = useFloat('trips.table.switch.pos')
  const [open, setOpen] = useStored('trips.table.panel', false)
  // The Trips listing has both panels, one hidden: radio groups with the same name would clear each other.
  const id = all ? 'all-' : ''
  const [tab, setTab] = useStored<'table' | 'page' | 'global'>('trips.table.panel.tab', 'table')
  // A page with a table but no listing (a details page) has nothing around it.
  const now = useListNow()
  const own = now.listing
  const onPage = own && tab === 'page'
  const list = LIST.use()
  const shown = LIST_KEYS.filter((k) => (k === 'cards' || k === 'hover' ? now.cards : k === 'actions' ? now.acts : k === 'confirm' ? now.deletes : true))
  const shared = GLOBAL.use()
  const onGlobal = bare || tab === 'global'
  const noFreeze = !all && !CAN_FREEZE.includes(mix.layout)
  const isDefault = (bare || sameMix(mix, LOCKED)) && (!own || LIST.isLocked(list)) && GLOBAL.isLocked(shared)
  const isUat = (bare || sameMix(mix, ORIGINAL)) && (!own || LIST.isUat(list)) && GLOBAL.isUat(shared)
  const set = (k: PartKey, v?: string) => onChange({ ...mix, [k]: v })
  const copy = () => navigator.clipboard.writeText([!bare && mixText(mix), own && LIST.text(list), GLOBAL.text(shared)].filter(Boolean).join('\n')).then(() => message.success('Style copied'), () => message.error('Could not copy the style'))

  return createPortal(
    <div ref={box} className={`tt-float${all ? ' tt-all' : ''}${home ? ' is-home' : ''}`} style={style} role="region" aria-label="Table style">
      {open && (
        <MixTabs
          value={onGlobal ? 'global' : onPage ? 'page' : 'table'} onTab={(v) => setTab(v as typeof tab)}
          tabs={[
            ...(bare ? [] : [{ value: 'table', label: 'Table', body: (
              <>
              <p className="dmx-note">Applies to the tables of every module.</p>
              {!all && <MixRow label="Columns" name={`${id}tt-layout`} value={mix.layout} options={LAYOUTS} onChange={(v) => onChange({ ...mix, layout: v as LayoutKey })} />}
              {PANEL_KEYS.filter((k) => (all ? k !== 'status' : k !== 'freeze' || CAN_FREEZE.includes(mix.layout))).map((k) => INK_KEYS.includes(k) ? <ColorRow key={k} off="Original" label={PARTS[k].label} name={`${id}tt-${k}`} value={mix[k]} onChange={(v) => set(k, v)} /> : <MixRow key={k} off={NO_ORIGINAL.includes(k) ? undefined : 'Original'} label={PARTS[k].label} name={`${id}tt-${k}`} value={mix[k]} options={PARTS[k].options} onChange={(v) => set(k, v)} mark={k === 'head' ? (o) => <i className={`tt-sw ${o}`} aria-hidden /> : k === 'radius' ? (o) => <i className="tt-corner" style={{ borderTopLeftRadius: Number(o) * 0.6 }} aria-hidden /> : undefined} />)}
              </>
            ) }]),
            ...(own ? [{ value: 'page', label: 'Around the table', body: (
              <>
                <p className="dmx-note">Applies to the listing of every module. What this listing does not have is left out here.</p>
                <MixRow label={TRY.label} name={`${id}tl-try`} off="All records" value={list.try} options={TRY.options} onChange={(v) => LIST.set({ try: v })} />
                {shown.map((k) => <MixRow key={k} off="Original" label={LIST_PARTS[k].label} name={`${id}tl-${k}`} value={list[k] as string | undefined} options={LIST_PARTS[k].options} onChange={(v) => LIST.set({ [k]: v } as ListMix)} barred={k === 'actions' && noFreeze ? () => true : k === 'cards' && !now.first ? (o) => o === 'peek' : undefined} />)}
                {noFreeze && <p className="dmx-note">Row actions and No results show with the columns Original or Clean.</p>}
              </>
            ) }] : []),
            { value: 'global', label: 'Global', body: (
              <>
                <p className="dmx-note">The navbar and the breadcrumb of every page.</p>
                {GLOBAL_KEYS.map((k) => <MixRow key={k} off={k === 'crumb' ? undefined : 'Original'} label={GLOBAL_PARTS[k].label} name={`${id}gl-${k}`} value={shared[k] as string | undefined} options={GLOBAL_PARTS[k].options} onChange={(v) => GLOBAL.set({ [k]: v } as Partial<GlobalMix>)} />)}
                {[...NAV_IN_HEAD, 'name'].includes(shared.crumb) && <p className="dmx-note">This place shows on the details pages of Trips, Incidents, Customer Contract, Fleet and Service & Maintenance. Elsewhere the breadcrumb is in the navbar.</p>}
              </>
            ) },
          ]}
        />
      )}
      <div className="tt-bar">
        {grip}
        <Button type="text" icon={<SlidersOutlined />} aria-expanded={open} onClick={() => setOpen(!open)}>
          {bare ? 'Page style' : 'Table style'}: {isDefault ? 'Default' : isUat ? 'UAT' : 'My mix'} <DownOutlined className={`tt-caret${open ? '' : ' up'}`} />
        </Button>
        {open && <Button size="small" icon={<RetweetOutlined />} onClick={() => (onGlobal ? GLOBAL.shuffle() : onPage ? LIST.shuffle() : onChange(shuffleMix(mix)))}>Shuffle</Button>}
        {open && <Button size="small" icon={<CopyOutlined />} onClick={copy}>Copy</Button>}
        <Button size="small" disabled={isUat} onClick={() => { if (!bare) onChange(ORIGINAL); if (own) LIST.uat(); GLOBAL.uat() }}>UAT</Button>
        <Button size="small" icon={<UndoOutlined />} disabled={isDefault} onClick={() => { if (!bare) onChange(LOCKED); if (own) LIST.reset(); GLOBAL.reset() }}>Default</Button>
        {back}
      </div>
    </div>,
    document.body,
  )
}
