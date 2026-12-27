// Instructions to Driver and Customer Requests, the ways to show them (mix part `notes`). Written text is never bold,
// and a long one opens on click. A note that is not filled in takes no space.
import { useState, type ReactNode } from 'react'
import { Button, Modal, Typography } from 'antd'
import { DownOutlined, InfoCircleFilled, MessageOutlined, UserOutlined } from '@ant-design/icons'
import type { Trip } from '../tripsData'
import { NOTE_BOXES } from './mix'
import { Act, Long } from '../../detailmix/blocks'

export const NOTE_LABELS = ['Instructions to Driver', 'Customer Requests'] as const
export interface Note { label: string; text: string; icon: ReactNode }
export const notesOf = (t: Trip, hidden: string[] = []): Note[] => [
  { label: NOTE_LABELS[0] as string, text: t.instructions ?? '', icon: <MessageOutlined /> }, { label: NOTE_LABELS[1] as string, text: t.customerRequests ?? '', icon: <UserOutlined /> },
].filter((n) => n.text.trim() && !hidden.includes(n.label))

/** One step per line or sentence. An abbreviation or a time ("8.30 am") does not end one. */
export const stepsOf = (text: string) => text.split(/\n+|(?<=[a-z)\]]{2}[.;!])\s+(?=[A-Z(])/).map((s) => s.replace(/^\s*(\d+[.)]|[-•*])\s*/, '').replace(/;$/, '').trim()).filter(Boolean)

const Short = ({ text }: { text: string }) => <Typography.Paragraph className="dm-long" ellipsis={{ rows: 1, expandable: 'collapsible', symbol: (open: boolean) => (open ? 'Show less' : 'Show more') }}>{text}</Typography.Paragraph>

function Steps({ text }: { text: string }) {
  const [open, setOpen] = useState(false)
  const all = stepsOf(text)
  if (all.length < 2) return <Long>{text}</Long>
  const some = open || all.length <= 5 ? all : all.slice(0, 4)
  return <><ol>{some.map((s, i) => <li key={i}>{s}</li>)}</ol>{all.length > 5 && <Button type="link" className="dm-cap-more" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? 'Show less' : `Show ${all.length - 4} more`}</Button>}</>
}

/** The first sentence says what to do; the rest explains. */
function Lead({ text }: { text: string }) {
  const [first, ...rest] = stepsOf(text)
  return <><p className="first">{first}</p>{rest.length > 0 && <div className="rest"><Long rows={3}>{rest.join(' ')}</Long></div>}</>
}

/** A row per note; its first words are readable without opening it. */
function Fold({ list }: { list: Note[] }) {
  const [open, setOpen] = useState<string[]>([])
  return (
    <ul className="dm-notes fold">{list.map((n) => {
      const on = open.includes(n.label)
      return <li key={n.label}><button type="button" aria-expanded={on} onClick={() => setOpen(on ? open.filter((x) => x !== n.label) : [...open, n.label])}><span className="dm-lab">{n.label}</span><span className={on ? 'txt' : 'one'}>{n.text}</span><DownOutlined className="chev" aria-hidden /></button></li>
    })}</ul>
  )
}

function InDialog({ list }: { list: Note[] }) {
  const [open, setOpen] = useState(false)
  return (
    <>
      <ul className="dm-notes dialog">{list.map((n) => <li key={n.label}><span className="dm-lab">{n.label}</span><span className="one">{n.text}</span></li>)}</ul>
      <Act className="dm-readall" onClick={() => setOpen(true)}>Read in full</Act>
      <Modal open={open} onCancel={() => setOpen(false)} footer={null} title="Notes for the driver" width={560}>
        <div className="dm-notes-full">{list.map((n) => <div key={n.label}><h3>{n.label}</h3><p>{n.text}</p></div>)}</div>
      </Modal>
    </>
  )
}

/** `bare`: the section is titled with the one label there is, so it is not said again.
 *  `layout`: the drawer's part "Notes layout"; without it the space decides. */
export function Notes({ list, look, layout, bare }: { list: Note[]; look: string; layout?: string; bare?: boolean }) {
  if (look === 'dialog') return <InDialog list={list} />
  if (look === 'fold') return <Fold list={list} />
  const kind = look === 'driver' || look === 'in' || look in NOTE_BOXES ? 'own' : look
  const cls = `${kind} n${list.length}${layout ? ` l-${layout}` : ''}`
  const body = (n: Note) => (kind === 'short' ? <Short text={n.text} /> : kind === 'steps' || kind === 'bullets' ? <Steps text={n.text} /> : kind === 'lead' ? <Lead text={n.text} /> : <Long rows={3}>{n.text}</Long>)
  if (kind === 'quote') return <div className={`dm-notes ${cls}`}>{list.map((n) => <figure key={n.label}><span className="mark" aria-hidden>“</span><blockquote>{body(n)}</blockquote>{!bare && <figcaption className="dm-sub">{n.label}</figcaption>}</figure>)}</div>
  if (kind === 'banner') return <div className="dm-notebanner"><InfoCircleFilled aria-hidden /><ul className={`dm-notes ${cls}`}>{list.map((n) => <li key={n.label}><div>{!bare && <span className="dm-lab">{n.label}</span>}<div className="txt">{body(n)}</div></div></li>)}</ul></div>
  return <ul className={`dm-notes ${cls}`}>{list.map((n) => <li key={n.label}>{(kind === 'icons' || kind === 'message') && <i aria-hidden>{n.icon}</i>}<div>{!bare && <span className="dm-lab">{n.label}</span>}<div className="txt">{body(n)}</div></div></li>)}</ul>
}
