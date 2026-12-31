// The last line of a drawer: what the details page has more. Theme part `also`, the same in every module (user, 30 and
// 31 Dec 2026). Links and the button go where "See full details" goes; without a details page to go to they are text.
import { useState } from 'react'
import { Button } from 'antd'
import { ArrowRightOutlined, DownOutlined } from '@ant-design/icons'
import { THEME } from './theme'
import { useWays } from './ways'
import './also.css'

const LEAD = 'Also on the details page'
export function AlsoOnPage({ what }: { what: string }) {
  const { also } = THEME.use().mix
  const go = useWays()?.onFull
  const [open, setOpen] = useState(false)
  if (!what || also === 'hide') return null
  const list = what.split(', ')
  if (also === 'links' && go) return <div className="dm-also links"><span className="l">{LEAD}</span><p>{list.map((x) => <button key={x} type="button" onClick={go}>{x}</button>)}</p></div>
  if (also === 'chips') return <div className="dm-also chips"><span className="l">{LEAD}</span><ul>{list.map((x) => <li key={x}>{x}</li>)}</ul></div>
  if (also === 'list' || also === 'cols' || also === 'card') return <div className={`dm-also ${also}`}><span className="l">{LEAD}</span><ul>{list.map((x) => <li key={x}>{x}</li>)}</ul></div>
  if (also === 'count') return (
    <div className="dm-also count">
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)}>{list.length} more {list.length === 1 ? 'section' : 'sections'} on the details page <DownOutlined aria-hidden rotate={open ? 180 : 0} /></button>
      {open && <ul>{list.map((x) => <li key={x}>{x}</li>)}</ul>}
    </div>
  )
  if (also === 'button' && go) return <div className="dm-also button"><Button block onClick={go}>{list.length} more {list.length === 1 ? 'section' : 'sections'} on the details page <ArrowRightOutlined /></Button></div>
  return <p className="dm-sub">{LEAD}: {what}</p>
}
