// Looks of the popup Manage Taxi Claims (user, 31 Dec 2026). "As now" is in ../IncActions. The mix: ./claimsmix.
// What may be changed is as it was: every field of every claim, paid or not; a voucher number makes a claim paid.
import { useRef, useState, type ReactNode } from 'react'
import { Button, DatePicker, Drawer, Input, InputNumber, Modal, TimePicker, Upload, message } from 'antd'
import { CopyOutlined, DeleteOutlined, DownOutlined, PaperClipOutlined, PlusOutlined, UploadOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { DesignPanel } from '../../detailmix/MixPanel'
import { claimStatusOf } from '../incData'
import { fmtDate } from '../smData'
import { count, money } from './view'
import { CLAIMS_MIX, boxOf, claimsAudit, type ClaimsMix } from './claimsmix'
import { LABEL, copyOf, dateOf, hasFile, missing, newClaim, timeOf, totalOf, withDate, withTime, type Draft, type Need } from './claimsdata'
import './claims.css'

type Key = keyof typeof LABEL
const NEEDED: Key[] = ['claimDate', 'receiptDate', 'receiptTime', 'amount', 'attachment']
const idOf = (i: number, k: Key) => `tc-${i}-${k}`

export function ClaimsPanel() {
  const { on, mix } = CLAIMS_MIX.use()
  return <DesignPanel def={CLAIMS_MIX} alone floating drag="incidents.claims.pos" what="Taxi claims" audit={claimsAudit(on ? mix : { ...mix, look: 'now' })} store="incidents.claims.panel" />
}

/** One control. `said`: nothing above it names the field, so a screen reader hears it here. */
function Control({ c, i, k, bad, said, set }: { c: Draft; i: number; k: Key; bad: boolean; said: boolean; set: (p: Partial<Draft>) => void }) {
  const id = idOf(i, k)
  const base = { id, status: bad ? 'error' as const : undefined, 'aria-invalid': bad || undefined, 'aria-label': said ? `${LABEL[k]}, claim ${i + 1}` : undefined }
  if (k === 'claimDate') return <DatePicker {...base} format="DD MMM YYYY" value={c.claimDate ? dayjs(c.claimDate) : null} allowClear={false} onChange={(d) => d && set({ claimDate: d.format('YYYY-MM-DD') })} />
  if (k === 'receiptDate') return <DatePicker {...base} format="DD MMM YYYY" value={dateOf(c)} allowClear={false} onChange={(d) => d && set(withDate(c, d))} />
  if (k === 'receiptTime') return <TimePicker {...base} format="h:mm A" use12Hours needConfirm={false} value={timeOf(c)} allowClear={false} onChange={(d) => d && set(withTime(c, d))} />
  if (k === 'amount') return <InputNumber {...base} prefix="$" min={0} precision={2} value={c.amount} onChange={(n) => set({ amount: n === null ? null : Number(n) })} />
  if (k === 'remarks') return <Input {...base} maxLength={120} title={c.remarks} value={c.remarks} onChange={(e) => set({ remarks: e.target.value })} />
  if (k === 'voucher') return <Input {...base} value={c.voucher === '-' ? '' : c.voucher} onChange={(e) => set({ voucher: e.target.value || '-', status: claimStatusOf(e.target.value) })} />
  const file = hasFile(c)
  return (
    <Upload className="tc-up" accept=".jpg,.jpeg,.png,.pdf" showUploadList={false} beforeUpload={(f) => { if (f.size > 2 * 1024 * 1024) message.error('File size exceeds 2MB'); else set({ attachment: f.name }); return false }}>
      <Button id={id} danger={bad} icon={file ? <PaperClipOutlined /> : <UploadOutlined />} title={file ? `${c.attachment}, click to replace` : 'JPG, PNG or PDF, up to 2MB'} aria-label={`${LABEL.attachment}, claim ${i + 1}: ${file ? `${c.attachment}, replace` : 'Upload'}`}><span>{file ? c.attachment : 'Upload'}</span></Button>
    </Upload>
  )
}

export function ClaimsDialog({ mix: m, claims, setClaims, onCancel, onSave }: { mix: ClaimsMix; claims: Draft[]; setClaims: (l: Draft[]) => void; onCancel: () => void; onSave: () => void }) {
  const [tried, setTried] = useState(false)
  // The open claim, in the looks that show one at a time. -1: all closed.
  const [at, setAt] = useState(0)
  /** Paid claims opened to change, in "Paid ones closed"; a claim that gets its voucher here stays open. */
  const [shown, setShown] = useState<number[]>(() => claims.flatMap((c, i) => (c.status === 'Paid' ? [] : [i])))
  const root = useRef<HTMLDivElement>(null)
  const one = Math.min(at, claims.length - 1)
  const set = (i: number) => (p: Partial<Draft>) => setClaims(claims.map((c, j) => (j === i ? { ...c, ...p } : c)))
  const go = (i: number, k: Key) => { setAt(i); setShown((l) => (l.includes(i) ? l : [...l, i])); setTimeout(() => { const e = document.getElementById(idOf(i, k)); (e?.closest('.tc-item') ?? e)?.scrollIntoView({ block: 'nearest' }); e?.focus({ preventScroll: false }) }, 60) }
  const put = (c: Draft) => { setClaims([...claims, c]); go(claims.length, 'claimDate') }
  const add = () => put(newClaim(m.start, claims[claims.length - 1]))
  const drop = (i: number) => {
    setClaims(claims.filter((_, j) => j !== i))
    setAt(one > i || one === claims.length - 1 ? Math.max(0, one - 1) : one)
    setShown((l) => l.filter((x) => x !== i).map((x) => (x > i ? x - 1 : x)))
    root.current?.focus({ preventScroll: true })
  }
  const gaps = claims.map(missing)
  const save = () => { const i = gaps.findIndex((l) => l.length); if (i < 0) return onSave(); setTried(true); go(i, gaps[i][0]) }

  const bad = (i: number, k: Key) => tried && gaps[i].includes(k as Need)
  const cell = (i: number, k: Key, said = true) => <><Control c={claims[i]} i={i} k={k} bad={bad(i, k)} said={said} set={set(i)} />{bad(i, k) && <small className="tc-bad">Required</small>}</>
  const labelled = (i: number, k: Key) => <div key={k} className={`f ${k}`}><label htmlFor={idOf(i, k)}>{LABEL[k]}{NEEDED.includes(k) && <i aria-hidden> *</i>}</label>{cell(i, k, false)}</div>
  const status = (c: Draft) => <span className={c.status === 'Unpaid' ? 'tc-open' : 'tc-sub'}>{c.status}</span>
  const acts = (i: number) => (
    <span className="tc-acts">
      {m.again === 'on' && <Button type="text" aria-label={`Duplicate claim ${i + 1}`} title="Duplicate, without receipt and voucher" icon={<CopyOutlined />} onClick={() => put(copyOf(claims[i]))} />}
      <Button type="text" aria-label={`Remove claim ${i + 1}`} title="Remove claim" icon={<DeleteOutlined />} onClick={() => drop(i)} />
    </span>
  )
  const form = (i: number, title = true) => (
    <div className="tc-form">
      {title && <div className="hd"><b>Claim {i + 1}</b>{status(claims[i])}{acts(i)}</div>}
      <div className="tc-grid">{(['receiptDate', 'receiptTime', 'amount', 'attachment', 'claimDate', 'voucher', 'remarks'] as Key[]).map((k) => labelled(i, k))}</div>
    </div>
  )
  const when = (c: Draft) => [dateOf(c) ? fmtDate(c.receipt.slice(0, 10)) : 'No date', timeOf(c)?.format('h:mm A')].filter(Boolean).join(', ')
  const gap = (i: number) => tried && gaps[i].length > 0 && <span className="tc-bad">{count(gaps[i].length, 'field')} missing</span>
  const line = (i: number, on: boolean, onClick: () => void, caret = true) => {
    const c = claims[i]
    return (
      <button key={i} type="button" className="tc-line" {...(caret ? { 'aria-expanded': on } : { 'aria-pressed': on })} onClick={onClick}>
        <span className="n">{i + 1}</span><span className="w"><b>{when(c)}</b><small className="tc-sub" title={c.remarks}>{gap(i) || [hasFile(c) ? c.attachment : 'No attachment', c.remarks].filter(Boolean).join(' · ')}</small></span>
        <b className="a">{c.amount === null ? '-' : money(c.amount)}</b><span className="s">{status(c)}</span>{caret && <DownOutlined aria-hidden className={on ? 'up' : undefined} />}
      </button>
    )
  }
  const all = claims.map((_, i) => i)
  const head = (l: Key[]) => l.map((k) => <th key={k} className={k}>{LABEL[k]}{NEEDED.includes(k) && <i aria-hidden> *</i>}</th>)
  const FIRST: Key[] = ['receiptDate', 'receiptTime', 'amount', 'attachment', 'claimDate', 'remarks', 'voucher']

  const looks: Record<Exclude<ClaimsMix['look'], 'now'>, () => ReactNode> = {
    receipt: () => (
      <div className="tc-frame"><table className="tc-table"><thead><tr>{head(FIRST)}<th className="st">Payment Status</th><th className={`ac${m.again === 'on' ? ' two' : ''}`}>Action</th></tr></thead>
        <tbody>{all.map((i) => <tr key={i} className="tc-item">{FIRST.map((k) => <td key={k}>{cell(i, k)}</td>)}<td className="st">{status(claims[i])}</td><td className="ac">{acts(i)}</td></tr>)}</tbody></table></div>
    ),
    pairs: () => <div className="tc-frame tc-pairs">{all.map((i) => (
      <div key={i} className="tc-item" role="group" aria-label={`Claim ${i + 1}`}><span className="n">{i + 1}</span>
        <div className="tc-row">{(['receiptDate', 'receiptTime', 'amount', 'attachment', 'claimDate'] as Key[]).map((k) => labelled(i, k))}</div>
        <div className="tc-row b">{(['remarks', 'voucher'] as Key[]).map((k) => labelled(i, k))}<div className="f"><span className="lb">Payment Status</span><span className="v">{status(claims[i])}</span></div></div>
        {acts(i)}
      </div>
    ))}</div>,
    cards: () => <div className="tc-list">{all.map((i) => <section key={i} className="tc-item tc-card" aria-label={`Claim ${i + 1}`}>{form(i)}</section>)}</div>,
    folds: () => <div className="tc-list">{all.map((i) => <section key={i} className="tc-item tc-card fold" aria-label={`Claim ${i + 1}`}><div className="top">{line(i, i === one && at >= 0, () => setAt(i === one && at >= 0 ? -1 : i))}{acts(i)}</div>{i === one && at >= 0 && form(i, false)}</section>)}</div>,
    unpaid: () => <div className="tc-list">{[...all.filter((i) => shown.includes(i)), ...all.filter((i) => !shown.includes(i))].map((i) => (shown.includes(i)
      ? <section key={i} className="tc-item tc-card" aria-label={`Claim ${i + 1}`}>{form(i)}</section>
      : <section key={i} className="tc-item tc-card fold" aria-label={`Claim ${i + 1}`}><div className="top">{line(i, false, () => setShown([...shown, i]))}{acts(i)}</div></section>))}</div>,
    split: () => <div className="tc-split"><div className="tc-frame side" role="group" aria-label="Claims">{all.map((i) => line(i, i === one, () => setAt(i), false))}</div><div className="tc-item tc-card">{form(one)}</div></div>,
    top: () => (
      <><div className="tc-item tc-card stay">{form(one)}</div>
        <div className="tc-frame"><table className="tc-table read"><thead><tr><th className="no">No.</th><th>Receipt Date</th><th>Receipt Time</th><th className="num">Amount</th><th>Attachment</th><th>Claim Date</th><th className="rm">Remarks</th><th>Payment Voucher No</th><th>Payment Status</th></tr></thead>
          <tbody>{claims.map((c, i) => <tr key={i} className={i === one ? 'on' : undefined} onClick={() => setAt(i)}>
            <td><button type="button" aria-pressed={i === one} aria-label={`Change claim ${i + 1}`} onClick={() => setAt(i)}>{i + 1}</button></td><td>{dateOf(c) ? fmtDate(c.receipt.slice(0, 10)) : '-'}</td><td>{timeOf(c)?.format('h:mm A') ?? '-'}</td><td className="num">{c.amount === null ? '-' : money(c.amount)}</td>
            <td className="cut" title={c.attachment}>{gap(i) || c.attachment}</td><td>{c.claimDate ? fmtDate(c.claimDate) : '-'}</td><td className="cut" title={c.remarks}>{c.remarks || '-'}</td><td>{c.voucher}</td><td>{status(c)}</td></tr>)}</tbody></table></div></>
    ),
  }

  const button = <Button type="dashed" block={m.add !== 'foot'} icon={<PlusOutlined />} onClick={add}>Add Taxi Claim</Button>
  const sum = <span className="tc-sum">Total Claims: <b>{money(totalOf(claims))}</b> <span className="tc-sub">{count(claims.length, 'claim')}</span></span>
  const wrong = gaps.flatMap((l, i) => (l.length ? [{ i, l }] : []))
  const body = (
    <div className={`tc look-${m.look} in-${boxOf(m)}`} ref={root} tabIndex={-1}>
      {tried && m.errors === 'list' && wrong.length > 0 && <div className="tc-wrong" role="alert"><b>{count(wrong.length, 'claim')} not complete</b><ul>{wrong.map(({ i, l }) => <li key={i}><button type="button" onClick={() => go(i, l[0])}>Claim {i + 1}</button>: {l.map((k) => LABEL[k]).join(', ')}</li>)}</ul></div>}
      {m.add === 'top' && button}
      {claims.length ? looks[m.look as Exclude<ClaimsMix['look'], 'now'>]() : <p className="tc-none">No taxi claims</p>}
      {m.add === 'bottom' && button}
    </div>
  )
  const foot = <div className="tc-foot">{m.total === 'foot' && sum}<span className="tc-btns">{m.add === 'foot' && button}<Button onClick={onCancel}>Cancel</Button><Button type="primary" onClick={save}>Save</Button></span></div>
  const title = <>Manage Taxi Claims{m.total === 'title' && <div className="tc-under">{sum}</div>}</>
  const box = boxOf(m)
  return box === 'side'
    ? <Drawer open width={760} title={title} footer={foot} onClose={onCancel} rootClassName="tc-root tc-side">{body}</Drawer>
    : <Modal open width={box === 'wide' ? 1240 : 920} title={title} footer={foot} onCancel={onCancel} rootClassName="tc-root tc-dialog" style={{ top: 24 }}>{body}</Modal>
}
