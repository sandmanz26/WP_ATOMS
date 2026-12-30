// Other Parties Involved in Basic Information (user, 28 Dec 2026: "better bold secara contentnya, atau buatkan varian if
// content multiple data"). Names are looked up, so they are bold like the other values. One name is one line in every look.
import { Tag, Typography } from 'antd'
import type { ReactNode } from 'react'
import { useCap } from '../../detailmix/blocks'
import { PARTIES } from '../incData'
import './parties.css'

export const PARTY_LOOKS = { label: 'Other parties', options: { text: 'One text', lines: 'One per line', columns: 'Two columns', short: 'First two, show more', tags: 'Tags', people: 'With initials', types: 'By type' } } as const

const typeOf = (name: string) => Object.keys(PARTIES).find((k) => PARTIES[k].includes(name)) ?? 'Other'
const letters = (name: string) => name.split(/\s+/).filter((w) => /^[a-z]/i.test(w)).slice(0, 2).map((w) => w[0]).join('').toUpperCase()

export function Parties({ list, look }: { list: string[]; look: string }) {
  const [some, more] = useCap(list, look === 'short' ? 2 : 6, 'parties')
  if (list.length === 1) return <>{list[0]}</>
  if (look === 'text') return <Typography.Paragraph className="ip-text" ellipsis={{ rows: 4, expandable: 'collapsible', symbol: (open: boolean) => (open ? 'Show less' : 'Show more') }}>{list.join(', ')}</Typography.Paragraph>
  const items = (names: string[], item: (n: string) => ReactNode = (n) => n) => <ul className={`ip ip-${look}`}>{names.map((n) => <li key={n}>{item(n)}</li>)}</ul>
  if (look === 'types') {
    const types = [...new Set(list.map(typeOf))].sort((a, b) => Object.keys(PARTIES).indexOf(a) - Object.keys(PARTIES).indexOf(b))
    return <div className="ip-groups">{types.map((t) => { const l = list.filter((n) => typeOf(n) === t); return <div key={t}><span className="dm-sub">{t}{l.length > 1 && ` (${l.length})`}</span>{items(l)}</div> })}</div>
  }
  return <>{items(some, look === 'tags' ? (n) => <Tag>{n}</Tag> : look === 'people' ? (n) => <><i aria-hidden>{letters(n)}</i><span>{n}</span></> : undefined)}{more}</>
}
