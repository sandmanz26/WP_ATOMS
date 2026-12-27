// Passenger Announcements and Driver Announcements (App Management), rebuilt from production
// screenshots APM-01…14 and DAN-01…04 (Figma Screen Compare 144:179, 164:2).
// One root serves both module keys; see knowledge/modules/ANNOUNCEMENTS_CODE.md.

import { useState } from 'react'
import { useUrlPage } from '@/url'
import { Button, message } from 'antd'
import { RollbackOutlined } from '@ant-design/icons'
import AppLayout from '@/components/layout/AppLayout'
import type { AppPage } from '@/App'
import type { ModuleKey } from '@/components/modules'
import { SEED, type Announcement, type AnnKind } from './announcementsData'
import { CONFIG } from './config'
import ListingPage, { INITIAL_LIST, type ListState } from './ListingPage'
import FormPage from './FormPage'
import TemplatesPage from './TemplatesPage'
import './announcements.css'

type Page = { type: 'list' } | { type: 'create' } | { type: 'view'; id: string } | { type: 'templates' }

export default function ModuleRoot({ module, onNavigate }: { module: ModuleKey; onNavigate: (page: AppPage) => void }) {
  const kind: AnnKind = module === 'driver-announcements' ? 'driver' : 'passenger'
  // key: the two menu items get separate state even though App renders the same component.
  return <AnnouncementsModule key={kind} kind={kind} module={module} onNavigate={onNavigate} />
}

function AnnouncementsModule({ kind, module, onNavigate }: { kind: AnnKind; module: ModuleKey; onNavigate: (page: AppPage) => void }) {
  const cfg = CONFIG[kind]
  const [rows, setRows] = useState<Announcement[]>(() => SEED.filter((a) => a.kind === kind))
  const [page, setPage] = useUrlPage<Page>({ type: 'list' }, (p) => !('id' in p) || rows.some((r) => r.id === p.id))
  const [list, setList] = useState<ListState>(INITIAL_LIST)
  const [msg, holder] = message.useMessage()
  const toList = () => setPage({ type: 'list' })
  const back = <Button icon={<RollbackOutlined />} onClick={toList}>Return to Listing</Button>

  if (page.type === 'templates') {
    return (
      <AppLayout activeKey="" breadcrumbItems={['Announcement Templates']} topBarRight={back} onNavigate={onNavigate}>
        {holder}
        <TemplatesPage cfg={cfg} />
      </AppLayout>
    )
  }

  if (page.type === 'create' || page.type === 'view') {
    const record = page.type === 'view' ? rows.find((r) => r.id === page.id) : undefined
    return (
      <AppLayout
        activeKey={module}
        breadcrumbItems={[cfg.listTitle, record ? `View ${cfg.noun} Announcement` : `Create ${cfg.noun} Announcements`]}
        topBarRight={back}
        onNavigate={onNavigate}
      >
        {holder}
        <FormPage
          key={page.type === 'view' ? page.id : 'create'}
          cfg={cfg}
          record={record}
          onCancel={toList}
          onError={(text) => msg.error(text)}
          onCreated={(a) => {
            setRows((r) => [a, ...r])
            toList()
            msg.success('Announcement created successfully')
          }}
        />
      </AppLayout>
    )
  }

  return (
    <AppLayout activeKey={module} breadcrumbLabel={cfg.listTitle} pageTitle={cfg.listTitle} onNavigate={onNavigate}>
      {holder}
      <ListingPage
        cfg={cfg}
        rows={rows}
        state={list}
        setState={setList}
        onOpen={(a) => setPage({ type: 'view', id: a.id })}
        onCreate={() => setPage({ type: 'create' })}
        onTemplates={() => setPage({ type: 'templates' })}
      />
    </AppLayout>
  )
}
