// The Actions menu of a service and maintenance record (SM-ACT-01/02) with its dialogs and change history, shared by the
// drawer and the details page.
import { useState, type ReactNode } from 'react'
import type { MenuProps } from 'antd'
import { ConfirmDialog } from './SmParts'
import { HistoryDrawer } from './ui'
import type { SmRecord } from './smData'

export type SmDialog = 'delete' | 'review' | 'revert'
export interface SmActions { items: MenuProps['items']; ask: (d: SmDialog) => void; menuOpen: boolean; setMenuOpen: (o: boolean) => void; modals: ReactNode }

/** `onHistory` replaces the built-in history (the listing closes its drawer first). */
export function useSmActions(r: SmRecord, on: { status: (s: 'Reviewed' | 'Draft') => void; remove: () => void; history?: () => void }, initial?: { actionsOpen?: boolean; dialog?: SmDialog; historyOpen?: boolean }): SmActions {
  const [menuOpen, setMenuOpen] = useState(!!initial?.actionsOpen)
  const [dialog, setDialog] = useState(initial?.dialog)
  const [historyOpen, setHistoryOpen] = useState(!!initial?.historyOpen)
  const pending = r.status === 'Pending Review'
  const items: MenuProps['items'] = [
    { key: 'review', label: 'Mark as Reviewed', disabled: !pending, onClick: () => setDialog('review') },
    { key: 'revert', label: 'Revert to Draft', disabled: !pending, onClick: () => setDialog('revert') },
    { key: 'delete', label: 'Delete', danger: r.status === 'Draft', disabled: r.status !== 'Draft', onClick: () => setDialog('delete') },
    { type: 'divider' },
    { key: 'history', label: 'View Change History', onClick: () => (on.history ? on.history() : setHistoryOpen(true)) },
  ]
  const close = () => setDialog(undefined)
  const modals = (
    <>
      <ConfirmDialog
        open={dialog === 'delete'} danger title={`Delete ${r.sno}`}
        text={`This action cannot be undone. Please confirm if you would like to delete ${r.sno}.`}
        onCancel={close} onConfirm={() => { close(); on.remove() }}
      />
      <ConfirmDialog
        open={dialog === 'review'} title={`Mark ${r.sno} as Reviewed`}
        text={`Please confirm if you would like to mark ${r.sno} as reviewed.`}
        onCancel={close} onConfirm={() => { close(); on.status('Reviewed') }}
      />
      <ConfirmDialog
        open={dialog === 'revert'} title={`Revert ${r.sno} to Draft`}
        text={`Please confirm if you would like to revert ${r.sno} to draft.`}
        onCancel={close} onConfirm={() => { close(); on.status('Draft') }}
      />
      {!on.history && <HistoryDrawer open={historyOpen} width={640} title={`${r.jobType} - ${r.vehicle} Change History`} items={r.history} onClose={() => setHistoryOpen(false)} />}
    </>
  )
  return { items, ask: setDialog, menuOpen, setMenuOpen, modals }
}
