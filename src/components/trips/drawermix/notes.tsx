// Instructions to Driver and Customer Requests, the ways to show them (mix part `notes`). Written text is never bold,
// and a long one opens on click. A note that is not filled in takes no space.
import { useState, type ReactNode } from 'react'
import { Button, Modal, Typography } from 'antd'
import { MessageOutlined, UserOutlined } from '@ant-design/icons'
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
  const kind = look === 'driver' || look === 'in' || look in NOTE_BOXES ? 'own' : look
  const cls = `${kind} n${list.length}${layout ? ` l-${layout}` : ''}`
  const body = (n: Note) => (kind === 'short' ? <Short text={n.text} /> : kind === 'steps' ? <Steps text={n.text} /> : <Long rows={3}>{n.text}</Long>)
  if (kind === 'quote') return <div className={`dm-notes ${cls}`}>{list.map((n) => <figure key={n.label}><span className="mark" aria-hidden>“</span><blockquote>{body(n)}</blockquote>{!bare && <figcaption className="dm-sub">{n.label}</figcaption>}</figure>)}</div>
  return <ul className={`dm-notes ${cls}`}>{list.map((n) => <li key={n.label}>{kind === 'icons' && <i aria-hidden>{n.icon}</i>}<div>{!bare && <span className="dm-lab">{n.label}</span>}<div className="txt">{body(n)}</div></div></li>)}</ul>
}
