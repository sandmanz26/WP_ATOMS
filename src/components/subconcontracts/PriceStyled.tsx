// The price dialogs in the shared theme: a dialog, a wide dialog or a panel on the right, set out by ./priceMix.ts.
import { useId, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Alert, Button, Form, InputNumber, Modal, Radio, Select } from 'antd'
import { ArrowRightOutlined, DollarOutlined, FileTextOutlined, MergeCellsOutlined } from '@ant-design/icons'
import { finish } from '../detailmix/blocks'
import { DesignPanel } from '../detailmix/MixPanel'
import { SPLITS } from '../detailmix/parts'
import { THEME, spaceOf } from '../detailmix/theme'
import { FormTheme } from '../formmix/FormFrame'
import { fmtDate, money } from '../subconpayments/paymentsData'
import { TripLines } from '../subconpayments/ui'
import { PRICE_TYPES, UNIT, mergeOf, priceText, type PriceType, type SubconContract } from './contractsData'
import { PRICE, priceAudit, type PriceMix } from './priceMix'
import { RULES, TITLES, suffixOf, type Price, type PriceDialog, type PriceKind, type PriceState } from './usePrice'
import './price.css'

/** The design panel, on the page, beside the drawer or with the dialog (UAT too: it is the way back to the styles). */
export function PriceSwitch({ at, kind, can, onShow, onPick }: { at: 'page' | 'drawer' | 'dialog'; /** The open dialog. */ kind?: PriceKind; can: (k: PriceKind) => boolean; onShow: (k: PriceKind) => void; onPick?: () => void }) {
  const { mix } = PRICE.use()
  const top = (
    <div className="cp-show">
      <span>Show</span>
      {(Object.keys(TITLES) as PriceKind[]).map((k) => <Button key={k} size="small" aria-pressed={kind === k} disabled={kind === k || !can(k)} onClick={() => onShow(k)}>{TITLES[k]}</Button>)}
    </div>
  )
  const panel = <div className={`cp-dock ${at}`}><DesignPanel def={PRICE} floating what="Contract price" audit={priceAudit(mix)} top={top} onPick={onPick} store="subcon.price.panel" /></div>
  // Over the dialog but outside it, so it does not move with its opening animation.
  return at === 'dialog' ? createPortal(panel, document.body) : panel
}

/** Esc closes an open dropdown first, not the whole dialog with what was filled in. */
const keepOnEsc = (e: KeyboardEvent) => { if (e.key === 'Escape' && document.querySelector('.ant-select-dropdown:not(.ant-select-dropdown-hidden)')) e.stopPropagation() }
const dates = (c: SubconContract) => `${fmtDate(c.startDate)} - ${fmtDate(c.endDate)}`
const tripCount = (c: SubconContract) => `${c.trips.length} ${c.trips.length === 1 ? 'trip' : 'trips'}`

function Section({ title, icon, className = '', children }: { title?: string; icon?: ReactNode; className?: string; children: ReactNode }) {
  const id = useId()
  return <section className={`cp-sec ${className}`} aria-labelledby={title ? id : undefined}>{title && <h3 id={id}><i aria-hidden>{icon}</i>{title}</h3>}{children}</section>
}

/* ── The contract being priced ── */

function About({ c, trips }: { c: SubconContract; trips: boolean }) {
  const facts: [string, ReactNode][] = [['Sub-contractor', c.subcon], ['Contract ID', c.contractId], ['Customer Code', c.customerCode], ['Contract Type', c.contractType], ['Start Date', fmtDate(c.startDate)], ['End Date', fmtDate(c.endDate)]]
  return <dl className="cp-facts">{facts.map(([l, v]) => <div key={l}><dt>{l}</dt><dd>{v}</dd></div>)}{trips && <div className="wide"><dt>Trip</dt><dd className="cp-scroll"><TripLines trips={c.trips} /></dd></div>}</dl>
}

/* ── Old and new price ── */

/** The price as typed so far. */
function useTyped(state: PriceState): Partial<Price> {
  const price = Form.useWatch('price', state.form) ?? undefined
  const priceType = Form.useWatch('priceType', state.form)
  return { price, priceType }
}
const OldNew = ({ c, now }: { c: SubconContract; now: Partial<Price> }) => (
  <dl className="cp-oldnew">
    <div><dt>Current price</dt><dd>{priceText(c)}</dd></div>
    <ArrowRightOutlined aria-hidden />
    <div className="new"><dt>New price</dt><dd>{now.priceType ? priceText(now) : '-'}</dd></div>
  </dl>
)
function difference(c: SubconContract, now: Partial<Price>) {
  if (c.price === undefined || now.price === undefined) return ''
  if (c.priceType !== now.priceType) return `Price Type changes from ${c.priceType} to ${now.priceType}`
  const d = now.price - c.price
  if (Math.abs(d) < 0.005) return 'No change'
  const part = Math.round(Math.abs(d / c.price) * 100)
  return `${money(Math.abs(d))} ${d > 0 ? 'more' : 'less'}${part ? ` (${part}%)` : ''}`
}

/* ── The contracts being merged ── */

function Merging({ list, look }: { list: SubconContract[]; look: PriceMix['merge'] }) {
  if (look === 'table') return (
    <div className="cp-scroll x">
      <table className="cp-table">
        <thead><tr>{['Contract ID', 'Start Date', 'End Date', 'Trips', 'Contract Price'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{list.map((c) => <tr key={c.id}><td>{c.contractId}</td><td>{fmtDate(c.startDate)}</td><td>{fmtDate(c.endDate)}</td><td>{c.trips.length}</td><td>{priceText(c)}</td></tr>)}</tbody>
      </table>
    </div>
  )
  const rows = <ul className="cp-list cp-scroll">{list.map((c) => <li key={c.id}><b>{c.contractId}</b><span>{dates(c)}</span><small>{tripCount(c)}{c.price !== undefined && ` · ${priceText(c)}`}</small></li>)}</ul>
  if (look !== 'after') return rows
  const m = mergeOf(list)
  return (
    <div className="cp-after">
      <div><h4>Before</h4>{rows}</div>
      <ArrowRightOutlined aria-hidden />
      <div className="to"><h4>After</h4><b>{m.contractId}</b><span>{dates(m)}</span><span>{tripCount(m)}</span><small>The other {list.length === 2 ? 'contract is' : `${list.length - 1} contracts are`} removed from the list.</small></div>
    </div>
  )
}

/* ── The two fields ── */

const SAYS: Record<PriceType, string> = { 'Per Trip': 'The price is for one trip', 'Per Month': 'The price is for one month' }
/** Nothing is chosen for the user (MOVE-2570). antd gives value, onChange and id. */
function TypeField({ look, value, onChange, id }: { look: PriceMix['kind']; value?: PriceType; onChange?: (v: PriceType) => void; id?: string }) {
  if (look === 'select') return <Select<PriceType> id={id} value={value} onChange={onChange} placeholder="Select a price type" options={PRICE_TYPES.map((t) => ({ value: t, label: t }))} />
  const group = { id, value, onChange: (e: { target: { value?: PriceType } }) => onChange?.(e.target.value!) }
  if (look === 'buttons') return <Radio.Group {...group} className="cp-buttons" optionType="button" buttonStyle="solid" options={PRICE_TYPES} />
  if (look === 'cards') return <Radio.Group {...group} className="cp-cards">{PRICE_TYPES.map((t) => <Radio key={t} value={t}><b>{t}</b><small>{SAYS[t]}</small></Radio>)}</Radio.Group>
  return <Radio.Group {...group} options={PRICE_TYPES} />
}

function Fields({ m, now, was }: { m: PriceMix; now: Partial<Price>; /** The contract whose price changes, for "Difference". */ was?: SubconContract }) {
  const unit = m.price !== 'plain' && m.price !== 'echo' && now.priceType ? <span className="cp-unit">{UNIT[now.priceType]}</span> : undefined
  const words = m.price === 'echo' && (now.price && now.priceType ? `${money(now.price)} for each ${now.priceType === 'Per Trip' ? 'trip' : 'month'}` : 'Fill in both fields to read the price here')
  const diff = was && difference(was, now)
  return (
    <div className="cp-fields">
      <Form.Item name="priceType" label="Price Type" rules={RULES.priceType}><TypeField look={m.kind} /></Form.Item>
      <Form.Item
        name="price" label="Contract Price" rules={RULES.price}
        extra={(words || was) && <>{words && <span className="cp-words">{words}</span>}{was && <span className="cp-words">Current price {priceText(was)}{diff && <> · <b>{diff}</b></>}</span>}</>}
      >
        <InputNumber className={m.price === 'big' ? 'cp-big' : undefined} prefix="$" suffix={unit} min={0} precision={2} controls={false} style={{ width: '100%' }} />
      </Form.Item>
    </div>
  )
}

/* ── Save or confirm ── */

/** What each button does; MOVE-2570 for the payment voucher. */
const effect = (d: PriceDialog) => ({
  save: d.kind === 'edit' && d.list[0].priceStatus === 'Confirmed' ? 'The price is no longer confirmed until you confirm it again.' : 'The price is saved. You can confirm it later.',
  confirm: 'The contract is confirmed and its monthly payment voucher is created.',
})

const TITLE_ICON: Record<PriceKind, ReactNode> = { add: <DollarOutlined />, edit: <DollarOutlined />, merge: <MergeCellsOutlined /> }

export function PriceStyled({ open, dialog: d, state, mix: m, onCancel, afterClose }: { open: boolean; dialog: PriceDialog; state: PriceState; mix: PriceMix; onCancel: () => void; afterClose: () => void }) {
  const theme = THEME.use().mix
  /** "As a choice": the one that is easy to undo comes first. */
  const [confirm, setConfirm] = useState(false)
  const now = useTyped(state)
  const says = effect(d), suffix = suffixOf(d.kind)
  const c = d.list[0], merging = d.kind === 'merge', editing = d.kind === 'edit'
  const look = finish(m), space = spaceOf(theme)
  const aside = !merging && m.about === 'aside'
  const table = merging && m.merge === 'table'
  const line = merging ? m.merge === 'count' && `${d.list.length} contracts · ${c.subcon} · ${c.customerCode}` : m.about === 'line' && `${c.contractId} · ${c.subcon} · ${dates(c)}`
  const done = Number(!!now.priceType) + Number(!!now.price)

  /** The first wrong field takes the focus; a group of radios gives it to its first one. */
  const focus = (field?: keyof Price) => setTimeout(() => { const el = field && document.getElementById(field); if (el) (el.matches('input') ? el : el.querySelector('input') ?? el).focus() }, 0)
  const save = async (yes: boolean) => focus(await state.save(yes))

  const act = (text: string, yes: boolean, primary: boolean) => (
    <div key={text} className="cp-act"><Button type={primary ? 'primary' : 'default'} onClick={() => save(yes)}>{text}{suffix}</Button>{m.explain === 'each' && <small>{yes ? says.confirm : says.save}</small>}</div>
  )
  const acts = m.explain === 'choice' ? [act(confirm ? 'Confirm Price' : 'Save Price', confirm, true)] : [act('Save Price', false, false), act('Confirm Price', true, true)]
  const cancel = <div key="cancel" className="cp-act cancel"><Button onClick={onCancel}>Cancel</Button></div>
  const buttons = m.order === 'first' || m.order === 'stack' ? [...acts].reverse().concat(cancel) : [cancel, ...acts]

  return (
    <FormTheme mix={m}>
      <Modal
        open={open} zIndex={1100} destroyOnHidden onCancel={onCancel} afterClose={afterClose} className={`cp ${m.box}`}
        width={m.box === 'wide' ? 800 : m.box === 'side' ? (table ? 640 : 520) : table ? 680 : 520}
        modalRender={(node) => <div className="cp-root" {...look} style={{ ...look.style, ...space.style } as CSSProperties} data-split={SPLITS.includes(m.surface) ? m.surface : undefined}>{node}</div>}
        title={<div className="cp-title"><i aria-hidden>{TITLE_ICON[d.kind]}</i><span><b>{TITLES[d.kind]}</b>{line && <small>{line}</small>}</span></div>}
        footer={(
          <>
            {m.explain === 'line' && <p className="cp-explain"><span><b>Save Price{suffix}</b> {says.save}</span><span><b>Confirm Price{suffix}</b> {says.confirm}</span></p>}
            <div className="cp-foot" data-order={m.order}>{buttons}</div>
          </>
        )}
      >
        <Form form={state.form} layout="vertical" initialValues={state.initial} className={`cp-body${aside ? ' aside' : ''}`} data-labels={m.labels} onFieldsChange={() => { if (state.errors.length) state.refresh() }} onKeyDown={keepOnEsc}>
          <div className="cp-main">
            {m.need === 'count' && <p className="cp-count" role="status"><span aria-hidden><i style={{ width: `${done * 50}%` }} /></span>{done === 2 ? 'All required fields are filled in' : `${done} of 2 required fields filled in`}</p>}
            {m.errors === 'list' && state.errors.length > 0 && <Alert type="error" showIcon message={state.errors.length === 1 ? 'Please check 1 field' : `Please check ${state.errors.length} fields`} description={<ul>{state.errors.map((e) => <li key={e.field}><button type="button" onClick={() => focus(e.field)}>{e.text}</button></li>)}</ul>} />}
            {!merging && (m.about === 'facts' || m.about === 'trips') && <Section title="Contract" icon={<FileTextOutlined />}><About c={c} trips={m.about === 'trips'} /></Section>}
            {merging && m.merge !== 'none' && m.merge !== 'count' && <Section title={`${d.list.length} contracts to merge`} icon={<FileTextOutlined />}><Merging list={d.list} look={m.merge} /></Section>}
            <Section>
              {editing && m.was === 'line' && <p className="cp-was">Current price <b>{priceText(c)}</b></p>}
              {editing && m.was === 'side' && <OldNew c={c} now={now} />}
              <Fields m={m} now={now} was={editing && m.was === 'diff' ? c : undefined} />
            </Section>
            {m.explain === 'choice' && (
              <Section title="Save or confirm" icon={<DollarOutlined />}>
                <Radio.Group className="cp-cards one" aria-label="Save or confirm" value={confirm} onChange={(e) => setConfirm(e.target.value)}>
                  <Radio value={false}><b>Save Price{suffix}</b><small>{says.save}</small></Radio>
                  <Radio value><b>Confirm Price{suffix}</b><small>{says.confirm}</small></Radio>
                </Radio.Group>
              </Section>
            )}
          </div>
          {aside && <Section title="Contract" icon={<FileTextOutlined />} className="cp-aside"><About c={c} trips /></Section>}
        </Form>
      </Modal>
    </FormTheme>
  )
}
