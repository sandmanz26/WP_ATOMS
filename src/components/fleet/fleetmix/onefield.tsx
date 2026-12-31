// A rejection as one field of Additional Information on the details page: who, when and why together (request of the
// product team, 30 Dec 2026: "consolidating the rejected user, date, and reason for rejection, and adjust the layout
// accordingly"). A suspension and a deactivation have the same three values and follow it.
import { CloseCircleFilled, PauseCircleFilled, StopFilled } from '@ant-design/icons'
import type { ReactNode } from 'react'
import { Long } from '../../detailmix/blocks'
import { stamp } from '../../detailmix/wording'
import type { PageMix } from './mix'
import type { Turn } from './view'
import './onefield.css'

const ICONS: Record<string, ReactNode> = { suspended: <PauseCircleFilled />, deactivated: <StopFilled />, rejected: <CloseCircleFilled /> }

export function OneField({ list, look }: { list: Turn[]; look: PageMix['oneWhy'] }) {
  return <dl className={`fx-one ${look}`}>{list.map((t) => {
    const why = <Long>{t.at.reason || '-'}</Long>
    const at = stamp(t.at.on)
    return (
      <div key={t.key} className={t.key}>
        {look === 'icon' && <i aria-hidden>{ICONS[t.key]}</i>}
        <dt>{t.name}</dt>
        {look === 'who' ? <><dd className="nm">{t.at.by}</dd><dd className="sub">{at}</dd><dd className="why">{why}</dd></>
          : look === 'pair' ? <dd className="two"><span>{why}</span><span><b>{t.at.by}</b><span className="sub">{at}</span></span></dd>
            : look === 'sentence' ? <dd>By <b>{t.at.by}</b> on {at}: {t.at.reason || '-'}</dd>
              : <><dd>{why}</dd><dd className="sub">{t.at.by}, {at}</dd></>}
      </div>
    )
  })}</dl>
}
