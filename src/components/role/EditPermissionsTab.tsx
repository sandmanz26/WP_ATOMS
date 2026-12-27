// Edit Permissions tab: roles list on the left, overview (ROL-01) or the permission editor (ROL-05) on the right.

import { useMemo, useState } from 'react'
import { Button, Checkbox, Dropdown, Input, Modal, Segmented, Select } from 'antd'
import {
  AppstoreOutlined, CopyOutlined, DownOutlined, MinusOutlined, MoreOutlined, PlusOutlined, RightOutlined, SearchOutlined,
} from '@ant-design/icons'
import {
  ALL_PERMISSIONS, MODULES, PERMISSION_BY_ID, ROLE_GROUPS, isDestructiveRole, modulesTouched, type Role,
} from './roleData'

type Order = 'grouped' | 'az' | 'most'

export default function EditPermissionsTab({ roles, selectedId, onSelect, onChangeGrants, onDelete }: {
  roles: Role[]
  selectedId: string | null
  onSelect: (id: string | null) => void
  onChangeGrants: (id: string, granted: string[]) => void
  onDelete: (id: string) => void
}) {
  const selected = roles.find((r) => r.id === selectedId) ?? null
  return (
    <div className="rol-layout">
      <RolesList roles={roles} selectedId={selected?.id ?? null} onSelect={onSelect} onDelete={onDelete} />
      <div>
        {selected
          ? <RoleEditor key={selected.id} role={selected} roles={roles} onChangeGrants={(g) => onChangeGrants(selected.id, g)} />
          : <Overview roles={roles} />}
      </div>
    </div>
  )
}

function RolesList({ roles, selectedId, onSelect, onDelete }: {
  roles: Role[]; selectedId: string | null; onSelect: (id: string | null) => void; onDelete: (id: string) => void
}) {
  const [q, setQ] = useState('')
  const [order, setOrder] = useState<Order>('grouped')
  const [collapsed, setCollapsed] = useState<Record<string, boolean>>({})
  const empty = roles.filter((r) => r.granted.length === 0).length
  const shown = roles.filter((r) => r.title.toLowerCase().includes(q.trim().toLowerCase()))

  const item = (r: Role) => (
    <div key={r.id} className={`rol-item${r.id === selectedId ? ' is-active' : ''}`} onClick={() => onSelect(r.id)} role="button" aria-label={r.title}>
      <span className="rol-item-name">{r.title}</span>
      <span className={`rol-item-count${r.granted.length === 0 ? ' is-zero' : ''}`}>{r.granted.length}</span>
      <span className="rol-item-more" onClick={(e) => e.stopPropagation()}>
        {r.id === selectedId && (
          <Dropdown trigger={['click']} placement="bottomRight" menu={{
            items: [{ key: 'delete', danger: true, label: 'Delete role' }],
            onClick: () => Modal.confirm({
              title: `Delete ${r.title}?`, content: 'This role will be removed. This cannot be undone.',
              okText: 'Delete', okButtonProps: { danger: true }, onOk: () => onDelete(r.id),
            }),
          }}>
            <MoreOutlined style={{ cursor: 'pointer' }} />
          </Dropdown>
        )}
      </span>
    </div>
  )

  let body: React.ReactNode
  if (order === 'grouped') {
    body = ROLE_GROUPS.map((g) => {
      const inGroup = shown.filter((r) => r.group === g)
      if (!inGroup.length) return null
      const open = !collapsed[g]
      return (
        <div key={g}>
          <div className="rol-group" onClick={() => setCollapsed((c) => ({ ...c, [g]: open }))}>
            {open ? <DownOutlined /> : <RightOutlined />}
            <span className="rol-group-name">{g.toUpperCase()}</span>
            <span className="rol-group-count">{inGroup.length}</span>
          </div>
          {open && inGroup.map(item)}
        </div>
      )
    })
  } else {
    const sorted = [...shown].sort((a, b) => order === 'az' ? a.title.localeCompare(b.title) : b.granted.length - a.granted.length)
    body = <div style={{ paddingTop: 4 }}>{sorted.map((r) => item(r))}</div>
  }

  return (
    <div className="rol-card">
      <div className="rol-list-head">
        <div className="rol-list-title">
          <h3>Roles</h3>
          <span className="rol-list-total">{roles.length} total · <span className="rol-empty">{empty} empty</span></span>
        </div>
        <Input prefix={<SearchOutlined style={{ color: 'rgba(0,0,0,0.45)' }} />} placeholder="Search roles" allowClear value={q} onChange={(e) => setQ(e.target.value)} />
        <Select
          className="rol-order" variant="borderless" value={order} onChange={setOrder}
          options={[{ value: 'grouped', label: 'Grouped order' }, { value: 'az', label: 'A to Z' }, { value: 'most', label: 'Most permissions' }]}
        />
      </div>
      <div className={`rol-overview${selectedId ? '' : ' is-active'}`} onClick={() => onSelect(null)} role="button">
        <AppstoreOutlined /> All roles overview
      </div>
      <div className="rol-colhead"><span>ROLE</span><span>PERMISSIONS</span></div>
      <div className="rol-list-body">{body}</div>
    </div>
  )
}

function Overview({ roles }: { roles: Role[] }) {
  // Names are listed in the roles list's grouped order (ROL-01).
  const ordered = ROLE_GROUPS.flatMap((g) => roles.filter((r) => r.group === g))
  const nothing = ordered.filter((r) => r.granted.length === 0)
  const destructive = ordered.filter(isDestructiveRole)
  const groups = new Set(roles.map((r) => r.group)).size
  const names = roles.map((r) => r.title.trim().toLowerCase())
  const duplicated = roles.filter((r, i) => names.indexOf(r.title.trim().toLowerCase()) !== i).length
  return (
    <>
      <div className="rol-stats">
        <Stat value={roles.length} label="Roles" />
        <Stat value={groups} label="Role Groups" />
        <Stat value={nothing.length} label="Granting Nothing" />
        <Stat value={duplicated} label="Duplicated Names" />
      </div>
      {(nothing.length > 0 || destructive.length > 0) && (
        <div className="rol-attn">
          <div className="rol-attn-head">Needs attention</div>
          <div className="rol-attn-body">
            {nothing.length > 0 && <>
              <div className="rol-attn-title">{nothing.length} {nothing.length === 1 ? 'role grants' : 'roles grant'} nothing</div>
              <div className="rol-attn-names">{nothing.map((r) => r.title).join(', ')}</div>
            </>}
            {destructive.length > 0 && <>
              <div className="rol-attn-title">{destructive.length} {destructive.length === 1 ? 'role grants' : 'roles grant'} destructive permissions</div>
              <div className="rol-attn-names">{destructive.map((r) => r.title).join(', ')}</div>
            </>}
          </div>
        </div>
      )}
      <div className="rol-empty-state">
        <h4>Select a role to edit its permissions</h4>
        <p>Pick a role from the list to view and edit what it grants, then add other roles to compare against.</p>
        <span className="rol-hint">Your last opened role is remembered on this device</span>
      </div>
    </>
  )
}

const Stat = ({ value, label }: { value: React.ReactNode; label: string }) => (
  <div className="u-stat"><span>{value}</span><p>{label}</p></div>
)

type View = 'all' | 'granted' | 'untouched'

function RoleEditor({ role, roles, onChangeGrants }: { role: Role; roles: Role[]; onChangeGrants: (g: string[]) => void }) {
  const [compare, setCompare] = useState<string[]>([])
  const [q, setQ] = useState('')
  const [view, setView] = useState<View>('all')
  const [open, setOpen] = useState<Record<string, boolean>>({})
  const granted = useMemo(() => new Set(role.granted), [role.granted])
  const touched = modulesTouched(role.granted)
  const destructive = role.granted.filter((id) => PERMISSION_BY_ID.get(id)?.destructive).length
  const compareRoles = compare.map((id) => roles.find((r) => r.id === id)).filter(Boolean) as Role[]

  const query = q.trim().toLowerCase()
  const rows = MODULES
    .map((m) => {
      const nameHit = m.name.toLowerCase().includes(query)
      const perms = query && !nameHit ? m.permissions.filter((p) => p.name.toLowerCase().includes(query)) : m.permissions
      return { m, perms, n: m.permissions.filter((p) => granted.has(p.id)).length }
    })
    .filter((r) => r.perms.length > 0)
    .filter((r) => view === 'all' || (view === 'granted' ? r.n > 0 : r.n === 0))

  const set = (ids: string[], on: boolean) => {
    const next = new Set(granted)
    ids.forEach((id) => (on ? next.add(id) : next.delete(id)))
    onChangeGrants(ALL_PERMISSIONS.map((p) => p.id).filter((id) => next.has(id)))
  }

  const moduleTag = (n: number, total: number) =>
    n === 0 ? <span className="rol-tag">Nothing granted</span>
      : <span className={`rol-tag ${n === total ? 'is-full' : 'is-partial'}`}>{n} of {total}</span>

  return (
    <>
      <div className="rol-stats is-editor">
        <Stat value={`${role.granted.length} / ${ALL_PERMISSIONS.length}`} label="Permissions Granted" />
        <Stat value={`${touched} / ${MODULES.length}`} label="Modules Touched" />
        <Stat value={destructive} label="Destructive Permissions" />
      </div>

      <div className="rol-ed-head">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div className="rol-ed-title"><h3>{role.title}</h3><span className="rol-tag">{role.group}</span></div>
          <Dropdown trigger={['click']} placement="bottomRight" menu={{
            items: roles.filter((r) => r.id !== role.id).map((r) => ({ key: r.id, label: `${r.title} (${r.granted.length})` })),
            onClick: ({ key }) => {
              const src = roles.find((r) => r.id === key)
              if (src) onChangeGrants([...src.granted])
            },
          }}>
            <Button icon={<CopyOutlined />}>Copy from role</Button>
          </Dropdown>
        </div>
        <Select
          mode="multiple" maxCount={3} allowClear placeholder="Compare with up to 3 roles" style={{ width: 280, marginTop: 10 }}
          value={compare} onChange={setCompare} maxTagCount="responsive"
          options={roles.filter((r) => r.id !== role.id).map((r) => ({ value: r.id, label: r.title }))}
        />
      </div>

      <div className="rol-ed-body">
        <div className="rol-ed-tools">
          <Input prefix={<SearchOutlined style={{ color: 'rgba(0,0,0,0.45)' }} />} placeholder="Search permissions" allowClear style={{ width: 256 }} value={q} onChange={(e) => setQ(e.target.value)} />
          <Segmented<View>
            className="rol-seg" value={view} onChange={setView}
            options={[
              { value: 'all', label: `All ${MODULES.length}` },
              { value: 'granted', label: `Granted ${touched}` },
              { value: 'untouched', label: `Untouched ${MODULES.length - touched}` },
            ]}
          />
        </div>

        <div className="rol-ed-grid">
        <div className="rol-grid-row rol-grid-head">
          <div className="rol-cell-name">Permission</div>
          <div className="rol-cell-col is-editing">
            <span className="rol-col-kicker">EDITING</span>
            <span className="rol-col-name">{role.title}</span>
            <span className="rol-col-count">{role.granted.length} / {ALL_PERMISSIONS.length}</span>
          </div>
          {compareRoles.map((r) => (
            <div key={r.id} className="rol-cell-col">
              <span className="rol-col-kicker is-compare">COMPARE</span>
              <span className="rol-col-name">{r.title}</span>
              <span className="rol-col-count">{r.granted.length} / {ALL_PERMISSIONS.length}</span>
            </div>
          ))}
        </div>

        {rows.length === 0 && <div className="rol-grid-empty">No permissions found</div>}
        {rows.map(({ m, perms, n }) => {
          const expanded = open[m.id] || !!query
          const ids = m.permissions.map((p) => p.id)
          return (
            <div key={m.id}>
              <div className="rol-grid-row rol-mod-row">
                <div className="rol-cell-name" onClick={() => setOpen((o) => ({ ...o, [m.id]: !o[m.id] }))} role="button" aria-label={m.name}>
                  <span className="rol-mod-toggle">{expanded ? <MinusOutlined /> : <PlusOutlined />}</span>
                  <span className="rol-mod-name">{m.name}</span>
                  {moduleTag(n, m.permissions.length)}
                </div>
                <div className="rol-cell-col">
                  <Checkbox aria-label={`Grant all ${m.name}`} checked={n === ids.length} indeterminate={n > 0 && n < ids.length} onChange={(e) => set(ids, e.target.checked)} />
                </div>
                {compareRoles.map((r) => {
                  const c = ids.filter((id) => r.granted.includes(id)).length
                  return <div key={r.id} className="rol-cell-col"><Checkbox disabled checked={c === ids.length} indeterminate={c > 0 && c < ids.length} /></div>
                })}
              </div>
              {expanded && perms.map((p) => (
                <div key={p.id} className="rol-grid-row rol-perm-row">
                  <div className="rol-cell-name">
                    {p.name}
                    {p.destructive && <span className="rol-tag is-danger">Destructive</span>}
                  </div>
                  <div className="rol-cell-col">
                    <Checkbox aria-label={p.name} checked={granted.has(p.id)} onChange={(e) => set([p.id], e.target.checked)} />
                  </div>
                  {compareRoles.map((r) => (
                    <div key={r.id} className="rol-cell-col"><Checkbox disabled checked={r.granted.includes(p.id)} /></div>
                  ))}
                </div>
              ))}
            </div>
          )
        })}
        </div>
      </div>
    </>
  )
}
