// Create Passenger / Driver Announcement (APM-06 … APM-13, DAN-02, DAN-03) and the read-only view
// a listing row opens (not in the screenshots; same cards with every control disabled).

import { useState } from 'react'
import { Button, DatePicker, Form, Select, TimePicker, Upload, type UploadFile } from 'antd'
import { LookTable as Table } from '../common/LookTable'
import { UploadOutlined } from '@ant-design/icons'
import dayjs, { type Dayjs } from 'dayjs'
import { ANN_TYPES, CATEGORIES, NOW, nextId, type Announcement, type AnnType, type ScheduleTrip } from './announcementsData'
import type { KindConfig } from './config'
import { Card, PageTitle } from '../customer/pageParts'
import MessageEditor from './MessageEditor'
import SelectScheduleModal, { SCHEDULE_COLUMNS } from './SelectScheduleModal'

interface Values {
  type?: AnnType
  category?: string
  date?: Dayjs
  time?: Dayjs
  targets?: string[]
  subTargets?: string[]
  message?: string
}

const ALL = '__all__'
const req = (label: string) => [{ required: true, message: `${label} is required to save announcement` }]
const textOf = (html: string) => html.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, ' ').trim()

export default function FormPage({ cfg, record, onCancel, onCreated, onError }: {
  cfg: KindConfig
  /** Set: read-only view of an existing announcement. */
  record?: Announcement
  onCancel: () => void
  onCreated: (a: Announcement) => void
  onError: (text: string) => void
}) {
  const view = !!record
  const [form] = Form.useForm<Values>()
  const type = Form.useWatch('type', form)
  const targets = Form.useWatch('targets', form) ?? []
  const [schedule, setSchedule] = useState<ScheduleTrip | undefined>(record?.schedule)
  const [pickOpen, setPickOpen] = useState(false)
  const [files, setFiles] = useState<UploadFile[]>(record?.attachment ? [{ uid: '1', name: record.attachment, status: 'done' }] : [])

  const initial: Values | undefined = record && {
    type: record.type,
    category: record.category,
    date: record.scheduledAt ? dayjs(record.scheduledAt) : undefined,
    time: record.scheduledAt ? dayjs(record.scheduledAt) : undefined,
    targets: record.targets,
    subTargets: record.subTargets,
    message: record.message,
  }

  const subOptions = cfg.subTargetOptions(targets)

  const create = async () => {
    try {
      const v = await form.validateFields()
      const scheduledAt = v.type === 'Scheduled' && v.date && v.time
        ? v.date.hour(v.time.hour()).minute(v.time.minute()).second(0).format('YYYY-MM-DDTHH:mm:ss')
        : undefined
      onCreated({
        id: nextId(),
        kind: cfg.kind,
        type: v.type!,
        category: v.category!,
        targets: v.targets ?? [],
        subTargets: v.subTargets ?? [],
        scheduledAt,
        schedule,
        message: v.message ?? '',
        attachment: files[0]?.name,
        updatedAt: NOW,
        viewCount: 0,
        status: v.type === 'Scheduled' ? 'Scheduled' : 'Sent',
      })
    } catch (e) {
      const first = (e as { errorFields?: { errors: string[] }[] }).errorFields?.[0]?.errors[0]
      if (first) onError(first)
    }
  }

  const title = view ? `View ${cfg.noun} Announcement` : `Create ${cfg.noun} Announcement`

  return (
    <>
      <PageTitle title={title} actions={!view && <><Button onClick={onCancel}>Cancel</Button><Button type="primary" onClick={create}>Create</Button></>} />

      <Form<Values> form={form} layout="vertical" className="pg pg-form" requiredMark disabled={view} initialValues={initial}
        onValuesChange={(changed) => {
          // Changing the target list drops sub-targets that no longer belong to it.
          if ('targets' in changed) {
            const allowed = cfg.subTargetOptions(changed.targets ?? [])
            const cur = form.getFieldValue('subTargets') as string[] | undefined
            if (cur?.length) form.setFieldValue('subTargets', cur.filter((s) => allowed.includes(s)))
          }
          // Picking a category loads its template when the message is still empty.
          if ('category' in changed) {
            const tpl = cfg.templates.find((t) => t.category === changed.category)?.message
            if (tpl && !textOf(form.getFieldValue('message') ?? '')) form.setFieldValue('message', tpl)
          }
        }}
      >
        <Card title="Basic Information">
          <div className="pg-grid" style={{ gridTemplateColumns: 'repeat(2, minmax(0, 1fr))' }}>
            <Form.Item name="type" label="Announcement Type" rules={req('Announcement Type')}>
              <Select aria-label="Announcement Type" options={ANN_TYPES.map((t) => ({ value: t, label: t }))} />
            </Form.Item>
            <Form.Item name="category" label="Category" rules={req('Category')}>
              <Select aria-label="Category" options={CATEGORIES.map((c) => ({ value: c, label: c }))} listHeight={256} />
            </Form.Item>
            {type === 'Scheduled' && (
              <>
                <Form.Item name="date" label="Scheduled Date" rules={req('Scheduled Date')}>
                  <DatePicker placeholder="Select date" style={{ width: '100%' }} format="DD MMM YYYY"
                    disabledDate={(d) => d.isBefore(dayjs(NOW), 'day')} />
                </Form.Item>
                <Form.Item name="time" label="Scheduled Time" rules={req('Scheduled Time')}>
                  <TimePicker placeholder="Select time" style={{ width: '100%' }} format="hh:mm A" use12Hours minuteStep={5} />
                </Form.Item>
              </>
            )}
            <Form.Item name="targets" label={cfg.targetLabel} rules={req(cfg.targetLabel)}>
              <Select
                aria-label={cfg.targetLabel}
                mode="multiple"
                showSearch
                maxTagCount="responsive"
                options={[{ value: ALL, label: 'Select all' }, ...cfg.targetOptions.map((o) => ({ value: o, label: o }))]}
                onChange={(v: string[]) => {
                  if (v.includes(ALL)) form.setFieldValue('targets', cfg.targetOptions)
                }}
              />
            </Form.Item>
            <Form.Item name="subTargets" label={cfg.subTargetLabel}>
              <Select aria-label={cfg.subTargetLabel} mode="multiple" maxTagCount="responsive" placeholder={cfg.subTargetPlaceholder}
                disabled={view || !targets.length} options={subOptions.map((o) => ({ value: o, label: o }))} />
            </Form.Item>
          </div>
        </Card>

        <Card title="Linked Schedule">
          {schedule && (
            <Table<ScheduleTrip>
              rowKey="id"
              size="small"
              style={{ marginBottom: 16 }}
              pagination={false}
              dataSource={[schedule]}
              columns={view ? SCHEDULE_COLUMNS : [...SCHEDULE_COLUMNS, { title: '', key: 'x', width: 80, render: () => <Button type="link" size="small" onClick={() => setSchedule(undefined)}>Remove</Button> }]}
            />
          )}
          {!view && <Button type="primary" onClick={() => setPickOpen(true)}>Select Schedule</Button>}
          {view && !schedule && '-'}
        </Card>

        <Card title="Message">
          {/* Not required: APM-13 shows no Message error after a failed Create. */}
          <Form.Item name="message">
            <MessageEditor disabled={view} />
          </Form.Item>
          <div className="an-attach-label">Attachment</div>
          <Upload
            fileList={files}
            maxCount={1}
            disabled={view}
            beforeUpload={(f) => {
              if (f.size > 5 * 1024 * 1024) { onError('Maximum file size: 5MB'); return Upload.LIST_IGNORE }
              setFiles([{ uid: f.uid, name: f.name, status: 'done' }])
              return false
            }}
            onRemove={() => setFiles([])}
          >
            <Button icon={<UploadOutlined />}>Upload</Button>
          </Upload>
          <div className="an-help">Maximum file size: 5MB</div>
        </Card>
      </Form>

      <SelectScheduleModal open={pickOpen} onCancel={() => setPickOpen(false)} onSelect={(t) => { setSchedule(t); setPickOpen(false) }} />
    </>
  )
}
