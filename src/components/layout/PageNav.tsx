// The way back and the breadcrumb of a themed page (user, 24 Dec 2026: "perbaiki bagian breadcrumb dan juga return
// to listing, saya merasa tidak sebaiknya ada disana"). One small group instead of a row of its own; ./globalMix
// `crumb` says where it stands and how it looks, on every page.
import { createContext, Fragment } from 'react'
import { Button, Tooltip } from 'antd'
import { ArrowLeftOutlined, HomeOutlined, RightOutlined } from '@ant-design/icons'

export interface PageNavProps {
  /** A listing has none: it is where the way back ends. */
  back?: { label: string; onClick: () => void }
  crumbs: string[]; onFirst?: () => void
  /** The group of the page in the menu, for "with menu group". */
  group?: string
}

export const BackArrow = ({ back, text }: { back: PageNavProps['back']; /** With its words, as a button beside others. */ text?: boolean }) => back && (text
  ? <Button icon={<ArrowLeftOutlined />} onClick={back.onClick}>Back</Button>
  : <Tooltip title={back.label}><Button className="shell-back" type="text" size="small" aria-label={back.label} icon={<ArrowLeftOutlined />} onClick={back.onClick} /></Tooltip>)
/** `slot` takes the name of the record instead of the last crumb ("Trip Details"); the page's header fills it. */
export const PageNav = ({ look = 'bar', slot, back, crumbs, onFirst, group }: PageNavProps & { look?: string; slot?: (el: HTMLElement | null) => void }) => {
  if (look === 'button' && back) return <nav className="shell-nav" aria-label="Breadcrumb"><Button className="shell-backto" icon={<ArrowLeftOutlined />} onClick={back.onClick}>{crumbs.length > 1 ? crumbs[0] : 'Back'}</Button></nav>
  const chev = look === 'chev' || look === 'path' || look === 'name'
  const sep = <i>{chev ? <RightOutlined /> : '/'}</i>
  return (
    <nav className={`shell-nav${chev ? ' chev' : ''}`} aria-label="Breadcrumb">
      {look === 'chev' ? <HomeOutlined /> : look !== 'path' && <BackArrow back={back} />}
      {look === 'chev' && sep}
      {look === 'path' && group && <><span className="group">{group}</span>{sep}</>}
      {crumbs.map((c, i) => {
        const last = i === crumbs.length - 1
        return <Fragment key={i}>{i > 0 && sep}{i === 0 && onFirst ? <button type="button" onClick={onFirst}>{c}</button> : last && slot ? <span aria-current="page" ref={slot} /> : <span aria-current={last ? 'page' : undefined}>{c}</span>}</Fragment>
      })}
    </nav>
  )
}
/** Everything before the page itself, in front of its title: "Trips / QATEST-R3". */
export const Parents = ({ crumbs, back, onFirst }: PageNavProps) => {
  const list = crumbs.length > 1 ? crumbs.slice(0, -1) : []
  return <nav className="shell-nav shell-parents" aria-label="Breadcrumb">{list.length ? list.map((c, i) => <Fragment key={i}>{i === 0 && (onFirst ?? back) ? <button type="button" onClick={onFirst ?? back?.onClick}>{c}</button> : <span>{c}</span>}<i>/</i></Fragment>) : <BackArrow back={back} />}</nav>
}
/** Filled when the page's own header shows it, see NAV_IN_HEAD; `name`: the header sends its title to `slot` in the top bar. */
export const NavInHead = createContext<{ at: string; nav: PageNavProps; slot?: HTMLElement | null } | null>(null)
