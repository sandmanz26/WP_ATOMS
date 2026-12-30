// Reads what a module put in its toolbar, so the other filter ways and button ways can place it again. Modules keep
// writing plain fields and buttons; nothing has to be described twice.
import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from 'react'
import { Button, DatePicker, Tooltip } from 'antd'
import dayjs, { type Dayjs } from 'dayjs'
import { CalendarOutlined, CarOutlined, CheckCircleOutlined, ClockCircleOutlined, DollarOutlined, FileSearchOutlined, FileTextOutlined, UserAddOutlined, WarningOutlined } from '@ant-design/icons'
import type { FilterField, PageAction } from './types'

interface Any { children?: ReactNode; [k: string]: unknown }
const isEl = (n: ReactNode): n is ReactElement<Any> => isValidElement(n)

const optionText = (options: unknown, v: unknown) => {
  const o = Array.isArray(options) ? options.find((x) => (x as { value?: unknown })?.value === v) : undefined
  return typeof o?.label === 'string' ? o.label : String(v)
}
const isDate = (el: ReactElement) => el.type === DatePicker || el.type === DatePicker.RangePicker
const day = (d: Dayjs | null) => (d ? dayjs(d).format('DD MMM YYYY') : '')

/** Every element with a `label` is a field: a FilterField around its control, or a component that draws one. */
export function readFields(children: ReactNode, wrap: (el: ReactElement, props: object) => ReactNode) {
  const fields: (FilterField & { text: string })[] = []
  let clear: (() => void) | undefined
  const walk = (nodes: ReactNode) => Children.forEach(nodes, (el) => {
    if (!isEl(el)) return
    if (!('label' in el.props)) {
      if (typeof el.props.onClear === 'function') clear = el.props.onClear as () => void
      walk(el.props.children)
      return
    }
    const inner = isEl(el.props.children) ? el.props.children : el
    const { value, onChange, options } = inner.props as { value?: unknown; onChange?: (v: unknown) => void; options?: unknown }
    const date = isDate(inner)
    const on = typeof el.props.on === 'boolean' ? el.props.on : Array.isArray(value) ? value.some((v) => v !== null && v !== undefined) : value !== undefined && value !== null && value !== ''
    const list = !date && Array.isArray(value)
    fields.push({
      key: String(fields.length), label: el.props.label as ReactNode, control: wrap(el, {}), render: (p) => wrap(el, p), on,
      date: date || typeof inner.type === 'string', picked: !on ? 0 : list ? value.length : 1,
      clear: (el.props.clear as (() => void) | undefined) ?? (onChange && (() => onChange(list ? [] : date ? null : undefined))),
      text: !on ? '' : date ? (Array.isArray(value) ? value.map(day).join(' - ') : day(value as Dayjs)) : list ? value.map((v) => optionText(options, v)).join(', ') : value === undefined ? 'set' : optionText(options, value),
    })
  })
  walk(children)
  return { fields, clear }
}

const textOf = (n: ReactNode): string => Children.toArray(n).map((c) => (typeof c === 'string' || typeof c === 'number' ? String(c) : isEl(c) ? textOf(c.props.children) : '')).join('').trim()
const flat = (nodes: ReactNode): ReactNode[] => Children.toArray(nodes).flatMap((n) => (isEl(n) && n.type === Fragment ? flat(n.props.children) : [n]))
const buttonIn = (n: ReactNode): ReactElement<Any> | undefined => (!isEl(n) ? undefined : n.type === Button ? n : Children.toArray(n.props.children).map(buttonIn).find(Boolean))

/** The toolbar's children: its filter button, the main button, the other buttons, and what is no button (`odd`). */
export function readRest<P>(children: ReactNode, filterType: (p: P) => ReactNode) {
  const all = flat(children)
  const filter = all.find((n): n is ReactElement<P> => isEl(n) && n.type === filterType)
  const rest = all.filter((n) => n !== filter)
  let primary: { node: ReactNode; label: string } | undefined
  const actions: PageAction[] = []
  const odd: ReactNode[] = []
  for (const n of rest) {
    const b = buttonIn(n)
    if (!b) { odd.push(n); continue }
    const label = textOf(b.props.children)
    if (b.props.type === 'primary') primary = { node: n, label }
    else if (isEl(n) && (n.type === Button || n.type === Tooltip)) actions.push({ key: String(actions.length), label: label || String(b.props['aria-label'] ?? ''), icon: b.props.icon as ReactNode, quiet: !label, disabled: !!b.props.disabled, onClick: b.props.onClick as () => void })
    else odd.push(n)
  }
  return { filter, rest, primary, actions, odd }
}

const ICONS: [RegExp, ReactNode][] = [
  [/unassigned|assignment/i, <UserAddOutlined />], [/approval|review/i, <FileSearchOutlined />], [/paid|payment|claims/i, <DollarOutlined />],
  [/resolved \(|recently|to send/i, <CheckCircleOutlined />], [/unresolved|accident|expired|overdue|fire/i, <WarningOutlined />],
  [/draft/i, <FileTextOutlined />], [/ongoing|probation/i, <ClockCircleOutlined />], [/vehicle|odometer|fleet/i, <CarOutlined />],
  [/ending|expir|upcoming|month|days|scheduled/i, <CalendarOutlined />],
]
/** By the words on the card; the Cards part has a plain one for the rest. */
export const cardIcon = (label: ReactNode) => ICONS.find(([re]) => typeof label === 'string' && re.test(label))?.[1]
