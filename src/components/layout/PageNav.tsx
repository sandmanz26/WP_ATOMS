// The way back and the breadcrumb of a themed details page (user, 24 Dec 2026: "perbaiki bagian breadcrumb dan juga return
// to listing, saya merasa tidak sebaiknya ada disana"). One small group instead of a row of its own; the theme part
// `nav` says where it stands. UAT and Product keep the row.
import { createContext, Fragment } from 'react'
import { Button, Tooltip } from 'antd'
import { ArrowLeftOutlined } from '@ant-design/icons'

export interface PageNavProps { back: { label: string; onClick: () => void }; crumbs: string[]; onFirst?: () => void }

export const BackArrow = ({ back }: Pick<PageNavProps, 'back'>) => <Tooltip title={back.label}><Button className="shell-back" type="text" size="small" aria-label={back.label} icon={<ArrowLeftOutlined />} onClick={back.onClick} /></Tooltip>
export const PageNav = ({ back, crumbs, onFirst }: PageNavProps) => (
  <nav className="shell-nav" aria-label="Breadcrumb">
    <BackArrow back={back} />
    {crumbs.map((c, i) => <Fragment key={i}>{i > 0 && <i>/</i>}{i === 0 && onFirst ? <button type="button" onClick={onFirst}>{c}</button> : <span aria-current={i === crumbs.length - 1 ? 'page' : undefined}>{c}</span>}</Fragment>)}
  </nav>
)
/** Filled when the page's own header shows it: `head` above the title, `arrow` beside it. */
export const NavInHead = createContext<{ at: 'head' | 'arrow'; nav: PageNavProps } | null>(null)
