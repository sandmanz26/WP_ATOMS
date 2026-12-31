// Service & Maintenance drawer from a listing row (31 Dec 2026). UAT has none: there a row opens the details page, and with
// "UAT" in the design panel it still does. This drawer then only shows the same fields without a design.
import { Button } from 'antd'
import { DetailDrawer, DetailGrid, DetailSection } from '../uat'
import { ActionsMenu, StatusTag } from './ui'
import { ago, fmtDate, fmtStamp, fmtTime, type SmRecord } from './smData'
import { DrawerPanel, SmMixDrawer } from './smmix/SmMix'
import { drawerMix } from './smmix/mix'
import { SM_SAMPLES } from './smSamples'
import { useSmActions } from './useSmActions'

export default function SmDrawer({ record, open, onClose, onFull, onEdit, onStatus, onDelete, onHistory }: {
  record: SmRecord; open: boolean; onClose: () => void; onFull: () => void; onEdit: () => void
  onStatus: (status: 'Reviewed' | 'Draft') => void; onDelete: () => void; onHistory: () => void
}) {
  const r = SM_SAMPLES.useShown(record)
  const { on } = drawerMix.use()
  const acts = useSmActions(r, { status: onStatus, remove: onDelete, history: onHistory })
  const stamp = (at: string) => <>{fmtStamp(at)}<div className="smx-ago">{ago(at)}</div></>
  return (
    <>
      <DetailDrawer
        titleGap={0} titleSize={24} open={open} onClose={onClose} onFull={onFull} title={`${r.jobType} - ${r.vehicle}`} status={<StatusTag status={r.status} />}
        extra={<><ActionsMenu items={acts.items} open={acts.menuOpen} onOpenChange={acts.setMenuOpen} /><Button type="primary" onClick={onEdit}>Edit</Button></>}
        dock={<DrawerPanel r={r} />}
        body={on ? (bar) => <SmMixDrawer r={r} acts={acts} onEdit={onEdit} bar={bar} /> : undefined}
      >
        <DetailSection title="Basic Information">
          <DetailGrid items={[
            { label: 'S/No', value: r.sno }, { label: 'Driver', value: r.driver }, { label: 'Start Date', value: fmtDate(r.startDate) }, { label: 'Start Time', value: fmtTime(r.startTime) },
            { label: 'End Date', value: fmtDate(r.endDate) }, { label: 'End Time', value: fmtTime(r.endTime) }, { label: 'Location', value: r.location }, { label: 'Vehicle', value: r.vehicle },
            { label: 'Job Type', value: r.jobType }, { label: 'Attachment', value: r.attachment ?? '-' }, { label: 'Remarks', value: r.remarks || '-', span: 2 },
          ]} />
        </DetailSection>
        <DetailSection title="Additional Information">
          <DetailGrid items={[
            { label: 'Last Updated On', value: stamp(r.updated.on) }, { label: 'Last Updated By', value: r.updated.by }, { label: 'Created On', value: stamp(r.created.on) }, { label: 'Created By', value: r.created.by },
            ...(r.reviewed ? [{ label: 'Reviewed On', value: stamp(r.reviewed.on) }, { label: 'Reviewed By', value: r.reviewed.by }] : []),
          ]} />
        </DetailSection>
      </DetailDrawer>
      {acts.modals}
    </>
  )
}
