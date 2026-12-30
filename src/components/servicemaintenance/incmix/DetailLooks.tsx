// "Incident Details" on the details page: how its blocks are set out (user, 28 Dec 2026: the section had one
// arrangement only). A block comes in finished, in the look picked for it; here it only gets its place.
import { useId, useState, type ReactNode } from 'react'
import { DownOutlined } from '@ant-design/icons'
import { More, TabBar } from '../../detailmix/blocks'
import './detaillooks.css'

/** `split` is the first arrangement and stays with the caller (IncMix, Details). */
export const DETAILS = { label: 'Incident Details', options: { split: 'Timeline beside the rest', stack: 'One below another', left: 'Title on the left', tabs: 'Tabs', folds: 'Open one at a time', strip: 'Conditions on top', boxes: 'Boxes', aside: 'Soft side panel', first: 'Response first', columns: 'Columns', index: 'List beside content', brief: 'Summary first', frame: 'One frame' } } as const

export interface DetailBlock {
  key: 'timeline' | 'env' | 'response' | 'files'; title: string; count?: number; node: ReactNode
  /** One line for a closed row of "Open one at a time" and for "Summary first". */
  summary?: string
}
type Blocks = { blocks: DetailBlock[] }

const Block = ({ b, className = '' }: { b: DetailBlock; className?: string }) => <section className={`idl-block ${className}`}><h3>{b.title}</h3><div className="idl-node">{b.node}</div></section>

function InTabs({ blocks }: Blocks) {
  const [picked, pick] = useState('')
  const b = blocks.find((x) => x.key === picked) ?? blocks[0]
  return (
    <div className="idl-tabs">
      <TabBar look="line" label="Incident Details" active={b.key} onChange={pick} items={blocks.map((x) => ({ key: x.key, label: x.title, count: x.count }))} />
      <div className="idl-node" key={b.key} role="region" aria-label={b.title}>{b.node}</div>
    </div>
  )
}

function Folds({ blocks }: Blocks) {
  const id = useId()
  // Undefined until the user picks: then the first is open. Empty: the user closed the open one.
  const [picked, pick] = useState<string>()
  const open = picked === '' || blocks.some((b) => b.key === picked) ? picked : blocks[0].key
  return (
    <div className="idl-folds">
      {blocks.map((b) => {
        const on = b.key === open
        return (
          <section key={b.key}>
            <h3><button type="button" aria-expanded={on} aria-controls={on ? id + b.key : undefined} onClick={() => pick(on ? '' : b.key)}>
              <span className="idl-t">{b.title}{b.count !== undefined && <span className="dm-count">{b.count}</span>}</span>
              {!on && b.summary && <span className="idl-sum">{b.summary}</span>}
              <DownOutlined aria-hidden className={on ? 'up' : ''} />
            </button></h3>
            {on && <div className="idl-node" id={id + b.key}>{b.node}</div>}
          </section>
        )
      })}
    </div>
  )
}

/** The conditions set the scene in a slim strip, the timeline has the full width, the rest stands side by side. */
function Strip({ blocks }: Blocks) {
  const env = blocks.find((b) => b.key === 'env')
  const story = blocks.find((b) => b.key === 'timeline')
  const rest = blocks.filter((b) => b !== env && b !== story)
  return (
    <div className="idl-stack">
      {env && <Block b={env} className="idl-strip" />}
      {story && <Block b={story} />}
      {rest.length > 0 && <div className="idl-pair">{rest.map((b) => <Block key={b.key} b={b} />)}</div>}
    </div>
  )
}

/** Each block in its own box. The timeline is the long one: full width, so no box beside it is half empty. */
function Boxes({ blocks }: Blocks) {
  const story = blocks.find((b) => b.key === 'timeline')
  // Response first: the longest text of the rest gets the full row when three do not fit.
  const rest = blocks.filter((b) => b !== story).sort((a, b) => Number(b.key === 'response') - Number(a.key === 'response'))
  return (
    <div className="idl-boxes">
      {story && <Block b={story} />}
      <div className="idl-boxes" data-n={rest.length}>{rest.map((b) => <Block key={b.key} b={b} />)}</div>
    </div>
  )
}

/** Six more (user, 28 Dec 2026: "tambahkan beberapa variasi untuk incident detail"). */
const split = (blocks: DetailBlock[], key: DetailBlock['key']) => [blocks.find((b) => b.key === key), blocks.filter((b) => b.key !== key)] as const

/** The work wide, everything around it in one soft panel beside it. */
function Aside({ blocks, frame }: Blocks & { frame?: boolean }) {
  const [story, rest] = split(blocks, 'timeline')
  const side = rest.map((b) => <Block key={b.key} b={b} />)
  if (!story) return <div className={frame ? 'idl-frame flat' : 'idl-lines'}>{side}</div>
  return <div className={frame ? 'idl-frame' : 'idl-aside'}><Block b={story} /><div className="idl-side">{side}</div></div>
}
/** What was done about it, then how it went. */
function First({ blocks }: Blocks) {
  const [answer, rest] = split(blocks, 'response')
  const [story, more] = split(rest, 'timeline')
  return (
    <div className="idl-stack">
      {answer && <Block b={answer} className="idl-answer" />}
      {more.length > 0 && <div className="idl-pair">{more.map((b) => <Block key={b.key} b={b} />)}</div>}
      {story && <Block b={story} />}
    </div>
  )
}
function Index({ blocks }: Blocks) {
  const [picked, pick] = useState('')
  const b = blocks.find((x) => x.key === picked) ?? blocks[0]
  return (
    <div className="idl-index">
      <ul>{blocks.map((x) => <li key={x.key}><button type="button" aria-pressed={x === b} onClick={() => pick(x.key)}><span>{x.title}</span>{x.count !== undefined && <span className="dm-count">{x.count}</span>}</button></li>)}</ul>
      <div className="idl-node" key={b.key} role="region" aria-label={b.title}>{b.node}</div>
    </div>
  )
}
/** One line per block; the full story on a click. */
function Brief({ blocks }: Blocks) {
  return (
    <>
      <dl className="idl-brief">{blocks.map((b) => <div key={b.key}><dt>{b.title}{b.count !== undefined && <span className="dm-count">{b.count}</span>}</dt><dd>{b.summary || '-'}</dd></div>)}</dl>
      <More label="Show all details"><div className="idl-lines idl-all">{blocks.map((b) => <Block key={b.key} b={b} />)}</div></More>
    </>
  )
}

function draw(look: string, blocks: DetailBlock[]) {
  // One block needs no tabs, rows or boxes.
  if (blocks.length === 1) return <Block b={blocks[0]} />
  if (look === 'tabs') return <InTabs blocks={blocks} />
  if (look === 'folds') return <Folds blocks={blocks} />
  if (look === 'strip') return <Strip blocks={blocks} />
  if (look === 'boxes') return <Boxes blocks={blocks} />
  if (look === 'aside' || look === 'frame') return <Aside blocks={blocks} frame={look === 'frame'} />
  if (look === 'first') return <First blocks={blocks} />
  if (look === 'columns') return <div className="idl-cols" data-n={blocks.length}>{blocks.map((b) => <Block key={b.key} b={b} />)}</div>
  if (look === 'index') return <Index blocks={blocks} />
  if (look === 'brief') return <Brief blocks={blocks} />
  return <div className={look === 'left' ? 'idl-left' : 'idl-lines'}>{blocks.map((b) => <Block key={b.key} b={b} />)}</div>
}
export function DetailLook({ look, blocks }: { look: string; blocks: DetailBlock[] }) {
  return blocks.length ? <div className="idl">{draw(look, blocks)}</div> : null
}
