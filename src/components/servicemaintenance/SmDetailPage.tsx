// Service & Maintenance details (SM-DTL-01..04, SM-ACT-01/02, SM-DEL-01, SM-HIS-01/02).
// Title, actions and tabs stay put; the cards scroll below and the tabs follow the scroll.

import { useState } from 'react'
import dayjs from 'dayjs'
import { Button, Checkbox, Empty, Modal } from 'antd'
import { ActionsMenu, BarCard, InfoGrid, PageTitle, PillTabs, StatusTag } from './ui'
import { ChecklistCard, TyreCard, subHeading, useSections } from './SmParts'
import { CHECKLIST, CHECKLIST_ITEMS, TYRES, ago, fmtDate, fmtStamp, fmtTime, type SmRecord } from './smData'
import { PagePanel, SmMixPage } from './smmix/SmMix'
import { drawerMix } from './smmix/mix'
import { SM_SAMPLES } from './smSamples'
import { useSmActions } from './useSmActions'

export type SmSection = 'basic' | 'preventive' | 'damage'
export interface SmDetailInitial { section?: SmSection; actionsOpen?: boolean; dialog?: 'delete' | 'review' | 'revert'; historyOpen?: boolean }

const TABS = [
  { key: 'basic', label: 'Basic Information' },
  { key: 'preventive', label: 'Preventive & Inspection' },
  { key: 'damage', label: 'Damage & Replacement' },
]

export const smTitle = (r: SmRecord) => `${r.jobType} - ${r.vehicle}`

export default function SmDetailPage({ record, onEdit, onStatus, onDelete, initial }: {
  record: SmRecord
  onEdit: () => void
  onStatus: (status: 'Reviewed' | 'Draft') => void
  onDelete: () => void
  initial?: SmDetailInitial
}) {
  const { active, scroller, jump, follow, release } = useSections(TABS.map((t) => t.key), initial?.section)
  const [viewing, setViewing] = useState<string | null>(null)
  const r = SM_SAMPLES.useShown(record)
  const acts = useSmActions(r, { status: onStatus, remove: onDelete }, initial)
  const mixed = drawerMix.use().on

  if (mixed) return <><SmMixPage r={r} acts={acts} onEdit={onEdit} /><PagePanel r={r} />{acts.modals}</>
  return (
    <div className="smx-page">
      <header>
        <PageTitle tag={<StatusTag status={r.status} />}>{smTitle(r)}</PageTitle>
        <div>
          <ActionsMenu items={acts.items} open={acts.menuOpen} onOpenChange={acts.setMenuOpen} />
          <Button type="primary" onClick={onEdit}>Edit</Button>
        </div>
      </header>
      <PillTabs items={TABS} active={active} onSelect={(k) => jump(k)} />

      <div className="smx-scroll" ref={scroller} onScroll={follow} onWheel={release}>
        <BarCard section="basic" title="Basic Information">
          <InfoGrid cols={3} rows={[
            [{ label: 'S/No', value: r.sno }, { label: 'Start Date', value: fmtDate(r.startDate) }, { label: 'Start Time', value: fmtTime(r.startTime) }],
            [{ label: 'End Date', value: fmtDate(r.endDate) }, { label: 'End Time', value: fmtTime(r.endTime) }, { label: 'Driver', value: r.driver }],
            [{ label: 'Location', value: r.location }, { label: 'Vehicle', value: r.vehicle }, { label: 'Job Type', value: r.jobType }],
            [{ label: 'Remarks', value: r.remarks || '-' }, { label: 'Attachment', value: r.attachment ?? '-' }, { label: '', value: null }],
          ]} />
        </BarCard>

        <BarCard section="preventive" title="Preventive & Inspection">
          {subHeading('Preventive Maintenance Checklist')}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0, 1fr))', gap: 12 }}>
            {CHECKLIST.map((c) => <ChecklistCard key={c} name={c} count={r.checklist[c]?.length ?? 0} mode="view" onClick={() => setViewing(c)} />)}
          </div>
          {subHeading('Tyre Check')}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0, 1fr))', gap: 12 }}>
            {TYRES.map((t) => <TyreCard key={t} name={t} />)}
          </div>
        </BarCard>

        <BarCard section="damage" title="Damage & Replacement">
          {subHeading('Damage')}
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No data" style={{ margin: '28px 0 32px' }} />
          {subHeading('Replacement')}
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No data" style={{ margin: '28px 0 30px' }} />
        </BarCard>

        <BarCard title="Additional Information">
          <InfoGrid cols={4} rows={[
            [
              { label: 'Last Updated On', value: <>{fmtStamp(r.updated.on)}<div className="smx-ago">{ago(r.updated.on)}</div></> },
              { label: 'Last Updated By', value: r.updated.by },
              { label: 'Created On', value: <>{fmtStamp(r.created.on)}<div className="smx-ago">{ago(r.created.on)}</div></> },
              { label: 'Created By', value: r.created.by },
            ],
            ...(r.reviewed ? [[
              { label: 'Reviewed On', value: dayjs(r.reviewed.on).format('DD MMM YYYY h:mm A') },
              { label: 'Reviewed By', value: r.reviewed.by }, { label: ' ', value: null }, { label: '  ', value: null },
            ]] : []),
          ]} />
        </BarCard>
        {/* Lets the last tab's section still reach the top, as in SM-DTL-03. */}
        <div style={{ height: 56 }} />
      </div>

      {acts.modals}
      <PagePanel r={r} />
      <Modal open={!!viewing} title={viewing} footer={null} onCancel={() => setViewing(null)}>
        {CHECKLIST_ITEMS.map((i) => (
          <div key={i}><Checkbox checked={!!viewing && !!r.checklist[viewing]?.includes(i)} disabled>{i}</Checkbox></div>
        ))}
      </Modal>
    </div>
  )
}
