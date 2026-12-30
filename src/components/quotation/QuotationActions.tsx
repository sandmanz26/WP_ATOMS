// Actions menu of a quotation (QUO-04 confirmed, QUO-25 draft) with its
// confirmation dialogs (QUO-29 duplicate, QUO-31 delete) and the Change History drawer.

import { useState } from 'react'
import { Button, Dropdown, type MenuProps } from 'antd'
import { DownOutlined } from '@ant-design/icons'
import { HeadActs, type ActSet } from '../detailmix/acts'
import { ConfirmModal } from './QuoParts'
import ChangeHistoryDrawer from './ChangeHistoryDrawer'
import type { Quotation } from './quotationData'

export type ConfirmKind = 'confirm' | 'duplicate' | 'delete'

/** Assumption: a draft can be confirmed once it has its sent and expiry dates (QUO-25 shows Confirm greyed out on a draft without them). */
export const canConfirm = (q: Quotation) => q.status === 'Draft' && !!q.sentDate && !!q.expiryDate

export interface ActionsInitial {
  menuOpen?: boolean
  confirm?: ConfirmKind
  historyOpen?: boolean
}

export default function QuotationActions({ quotation, initial, onConfirm, onDuplicate, onDelete, onDownload, edit }: {
  /** With it, Edit and the menu stand together as the theme has them. */
  edit?: ActSet['edit']
  quotation: Quotation
  initial?: ActionsInitial
  onConfirm: () => void
  onDuplicate: () => void
  onDelete: () => void
  onDownload: () => void
}) {
  const [menuOpen, setMenuOpen] = useState(!!initial?.menuOpen)
  const [confirm, setConfirm] = useState<ConfirmKind | null>(initial?.confirm ?? null)
  const [historyOpen, setHistoryOpen] = useState(!!initial?.historyOpen)
  const id = quotation.id
  const draft = quotation.status === 'Draft'

  const run = (key: string) => {
    setMenuOpen(false)
    if (key === 'download') onDownload()
    else if (key === 'history') setHistoryOpen(true)
    else setConfirm(key as ConfirmKind)
  }

  const copy: Record<ConfirmKind, { title: string; body: string; tone: 'info' | 'warning'; go: () => void }> = {
    confirm: {
      title: `Confirm ${id}`, tone: 'info', go: onConfirm,
      body: `Once confirmed, this quotation can no longer be edited and its trips will be created in the trips module. Please confirm if you would like to confirm ${id}.`,
    },
    duplicate: {
      title: `Duplicate ${id}`, tone: 'info', go: onDuplicate,
      body: `This action cannot be undone. A new draft quotation with the exact same details will be auto-created. Please confirm if you would like to duplicate ${id}.`,
    },
    delete: {
      title: `Delete ${id}`, tone: 'warning', go: onDelete,
      body: `This action cannot be undone. Please confirm if you would like to delete ${id}.`,
    },
  }
  const c = confirm ? copy[confirm] : null

  const menu: MenuProps = {
    onClick: ({ key }) => run(key),
    items: [
      { key: 'confirm', label: 'Confirm', disabled: !canConfirm(quotation) },
      { key: 'duplicate', label: 'Duplicate' },
      { key: 'download', label: 'Download' },
      { key: 'delete', label: 'Delete', disabled: !draft, danger: draft },
      { type: 'divider' },
      { key: 'history', label: 'Change History' },
    ],
  }

  return (
    <>
      {edit ? <HeadActs menu={menu} edit={edit} /> : <Dropdown
        trigger={['click']}
        placement="bottomLeft"
        autoAdjustOverflow={false}
        open={menuOpen}
        onOpenChange={setMenuOpen}
        overlayStyle={{ minWidth: 130 }}
        menu={menu}
      >
        <Button>Actions <DownOutlined /></Button>
      </Dropdown>}
      {c && (
        <ConfirmModal
          open
          tone={c.tone}
          title={c.title}
          onCancel={() => setConfirm(null)}
          onConfirm={() => { setConfirm(null); c.go() }}
        >
          {c.body}
        </ConfirmModal>
      )}
      <ChangeHistoryDrawer quotation={quotation} open={historyOpen} onClose={() => setHistoryOpen(false)} />
    </>
  )
}
