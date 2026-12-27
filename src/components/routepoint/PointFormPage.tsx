// Create (MOVE-735, RPM-02..06) and Edit (MOVE-736) Route Point. Form on the left,
// map on the right in a splitter. Create with no pin on the map only shows the
// toast "Please select a location on the map" (RPM-03).

import { useEffect, useRef, useState, type ReactNode } from 'react'
import { App, AutoComplete, Button, ConfigProvider, Form, Input, Modal, Select, Splitter, Typography, Upload } from 'antd'
import type { RefSelectProps } from 'antd/es/select'
import type { FormItemProps } from 'antd/es/form'
import { UploadOutlined } from '@ant-design/icons'
import RouteMap from './RouteMap'
import {
  ADDRESSES, BUILDING_DETAILS, BUS_STOPS, LANDMARK_TYPES, ROADSIDE_PREFIXES, TAXI_STANDS, buildDescription, createPoint, nameLabel, nearbyPoint, townsFor, updatePoint,
  type FormValues, type LatLng, type RoutePoint,
} from './routePointData'

const { Text, Link } = Typography
const LOCKED = 'Not allowed to change coordinates of point currently in use by route(s)'

export interface FormStoryState {
  values?: Partial<FormValues>
  pin?: LatLng
  /** Open this select (RPM-04). */
  openField?: 'landmarkType'
  /** Focus this select (RPM-05, RPM-06). */
  focusField?: 'landmarkType' | 'town'
}

export default function PointFormPage({ point, onCancel, onCreated, onSaved, onOpenPoint, story, offlineMap }: {
  /** Edit when set, create otherwise. */
  point?: RoutePoint
  onCancel: () => void
  onCreated: (p: RoutePoint) => void
  onSaved: (p: RoutePoint) => void
  onOpenPoint: (p: RoutePoint) => void
  story?: FormStoryState
  offlineMap?: boolean
}) {
  const editing = !!point
  const { message } = App.useApp()
  const [form] = Form.useForm<FormValues>()
  const [pin, setPin] = useState<LatLng | undefined>(point?.pos ?? story?.pin)
  const [postal, setPostal] = useState<string | undefined>(point?.postal)
  const [image, setImage] = useState<string | undefined>(point?.image)
  const [lockedField, setLockedField] = useState<string | null>(null)
  const [duplicate, setDuplicate] = useState<RoutePoint | null>(null)
  const type = Form.useWatch('landmarkType', form)
  const refs = { landmarkType: useRef<RefSelectProps>(null), town: useRef<RefSelectProps>(null) }

  const inUse = !!point && point.routes.length > 0
  // MOVE-736: a point used by routes keeps its address and coordinates; bus stops and taxi stands also keep their type and name.
  const lockStop = inUse && (point.landmarkType === 'Bus Stop' || point.landmarkType === 'Taxi Stand')
  const locked = { address: inUse, map: inUse, landmarkType: lockStop, name: lockStop }

  useEffect(() => {
    if (story?.focusField) window.setTimeout(() => refs[story.focusField!].current?.focus(), 50)
  }, [])

  const initial: Partial<FormValues> = point
    ? { address: point.address, landmarkType: point.landmarkType, name: point.name, buildingDetail: point.buildingDetail, roadsidePrefix: point.roadsidePrefix, roadsideSuffix: point.roadsideSuffix, town: point.town, description: point.description }
    : story?.values ?? {}

  const rebuild = () => form.setFieldValue('description', buildDescription(form.getFieldsValue()))

  const onAddress = (label: string) => {
    const a = ADDRESSES.find((x) => x.label === label)
    if (!a) return
    setPin(a.pos)
    setPostal(a.postal)
    const towns = townsFor(a.postal)
    form.setFieldValue('town', towns.length === 1 ? towns[0] : undefined)
    rebuild()
  }
  const onStop = (name: string) => {
    const stop = (type === 'Taxi Stand' ? TAXI_STANDS : BUS_STOPS).find((s) => s.name === name)
    if (stop) { form.setFieldValue('address', stop.road); setPin(stop.pos) }
    rebuild()
  }
  const onPick = (pos: LatLng) => (locked.map ? message.error(LOCKED) : setPin(pos))

  const submit = async () => {
    if (!pin) { message.error('Please select a location on the map'); return }
    let values: FormValues
    try { values = await form.validateFields() } catch { return }
    const near = nearbyPoint(pin, point?.id)
    if (near) { setDuplicate(near); return }
    if (point) {
      updatePoint(point.id, values, pin, image)
      message.success('Route point updated successfully')
      onSaved(point)
    } else {
      const p = createPoint(values, pin, image)
      message.success('Route point created successfully')
      onCreated(p)
    }
  }

  /** A locked field: disabled, and clicking it explains why (MOVE-736). */
  const lockable = (field: 'address' | 'landmarkType' | 'name', isLocked: boolean, item: FormItemProps<FormValues>, control: ReactNode) => (isLocked
    ? (
      <Form.Item label={item.label} required validateStatus={lockedField === field ? 'error' : undefined} help={lockedField === field ? LOCKED : undefined}>
        <div style={{ position: 'relative' }}>
          <Form.Item name={item.name} noStyle>{control}</Form.Item>
          <div aria-hidden onClick={() => setLockedField(field)} style={{ position: 'absolute', inset: 0, cursor: 'not-allowed' }} />
        </div>
      </Form.Item>
    )
    : <Form.Item {...item}>{control}</Form.Item>)

  const nameField = () => {
    if (type === 'Bus Stop' || type === 'Taxi Stand') {
      const list = type === 'Bus Stop' ? BUS_STOPS : TAXI_STANDS
      return (
        lockable('name', locked.name, { name: 'name', label: nameLabel(type), rules: [{ required: true, message: `Please select ${nameLabel(type)}` }] },
          <Select showSearch disabled={locked.name} options={list.map((s) => ({ value: s.name, label: s.name }))} onChange={onStop} />)
      )
    }
    if (type === 'Building') return (
      <>
        <Form.Item name="name" label="Building Name" rules={[{ required: true, whitespace: true, message: 'Please enter Building Name' }]}><Input onChange={rebuild} /></Form.Item>
        <Form.Item name="buildingDetail" label="Additional Details" rules={[{ required: true, message: 'Please select Additional Details' }]}>
          <Select options={BUILDING_DETAILS.map((v) => ({ value: v, label: v }))} onChange={rebuild} />
        </Form.Item>
      </>
    )
    if (type === 'Bus Bay') return <Form.Item name="name" label="Bus Bay Name" rules={[{ required: true, whitespace: true, message: 'Please enter Bus Bay Name' }]}><Input onChange={rebuild} /></Form.Item>
    if (type === 'Roadside') return (
      <Form.Item label="Roadside Details" required style={{ marginBottom: 0 }}>
        <div style={{ display: 'flex', gap: 8 }}>
          <Form.Item name="roadsidePrefix" rules={[{ required: true, message: 'Please select a prefix' }]} style={{ width: 160 }}>
            <Select options={ROADSIDE_PREFIXES.map((v) => ({ value: v, label: v }))} onChange={rebuild} />
          </Form.Item>
          <Form.Item name="roadsideSuffix" rules={[{ required: true, whitespace: true, message: 'Please enter Roadside Details' }]} style={{ flex: 1 }}>
            <Input onChange={rebuild} />
          </Form.Item>
        </div>
      </Form.Item>
    )
    return null
  }

  return (
    <div className="rp-page">
      <div className="rp-head">
        <h1>{editing ? 'Edit Route Point' : 'Create Route Point'}</h1>
        <div>
          <Button onClick={onCancel}>Cancel</Button>
          <Button type="primary" onClick={submit}>{editing ? 'Save' : 'Create'}</Button>
        </div>
      </div>
      <section className="rp-card">
      <h2>Basic Information</h2>
      <Splitter style={{ height: 'auto' }}>
        <Splitter.Panel min={360} style={{ paddingRight: 13 }}>
          <ConfigProvider theme={{ components: { Form: { itemMarginBottom: 16 } } }}>
          <Form<FormValues> form={form} layout="vertical" initialValues={initial} requiredMark className="rp-form">
            {lockable('address', locked.address, { name: 'address', label: 'Address', rules: [{ required: true, whitespace: true, message: 'Please enter Address' }] }, (
                <AutoComplete
                  disabled={locked.address} onSelect={onAddress} onChange={rebuild}
                  options={ADDRESSES.map((a) => ({ value: a.label }))}
                  filterOption={(q, o) => !!o?.value && String(o.value).toLowerCase().includes(q.toLowerCase())}
                >
                  <Input placeholder="Enter a location" style={{ paddingLeft: 16, fontWeight: 500 }} />
                </AutoComplete>
              ))}
            {lockable('landmarkType', locked.landmarkType, { name: 'landmarkType', label: 'Landmark Type', rules: [{ required: true, message: 'Please select Landmark Type' }] }, (
                <Select
                  ref={refs.landmarkType} showSearch allowClear disabled={locked.landmarkType} open={story?.openField === 'landmarkType' ? true : undefined}
                  options={LANDMARK_TYPES.map((t) => ({ value: t, label: t }))}
                  onChange={() => { form.setFieldsValue({ name: undefined, buildingDetail: undefined, roadsidePrefix: undefined, roadsideSuffix: undefined }); rebuild() }}
                />
              ))}
            {nameField()}
            <Form.Item name="town" label="Town" rules={[{ required: true, message: 'Please select Town' }]}>
              <Select ref={refs.town} showSearch options={townsFor(postal).map((t) => ({ value: t, label: t }))} />
            </Form.Item>
            <Form.Item name="description" label="Point Description" rules={[{ required: true, whitespace: true, message: 'Please enter Point Description' }]}>
              <Input allowClear />
            </Form.Item>
            <Form.Item label="Point Image" style={{ marginBottom: 0 }}>
              <Upload
                accept="image/png,image/jpg,image/jpeg" maxCount={1} showUploadList={false}
                beforeUpload={(file) => {
                  if (!['image/png', 'image/jpg', 'image/jpeg'].includes(file.type)) { message.error('Accepted file types: image/png, image/jpg, image/jpeg'); return Upload.LIST_IGNORE }
                  if (file.size > 2 * 1024 * 1024) { message.error('Maximum image file size: 2MB'); return Upload.LIST_IGNORE }
                  const r = new FileReader(); r.onload = () => setImage(String(r.result)); r.readAsDataURL(file)
                  return false
                }}
              >
                <Button icon={<UploadOutlined />}>Upload</Button>
              </Upload>
              {image && (
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginTop: 8 }}>
                  <img src={image} alt="Point" style={{ width: 64, height: 64, objectFit: 'cover', borderRadius: 6 }} />
                  <Link onClick={() => setImage(undefined)}>Remove</Link>
                </div>
              )}
              <Text style={{ display: 'block', fontSize: 12, lineHeight: '17px', color: 'rgba(0,0,0,0.45)', marginTop: 11 }}>Maximum image file size: 2MB<br />Accepted file types: image/png, image/jpg, image/jpeg</Text>
            </Form.Item>
          </Form>
          </ConfigProvider>
        </Splitter.Panel>
        <Splitter.Panel min={360} style={{ paddingLeft: 13 }}>
          <RouteMap pin={pin} onPick={onPick} draggable={!locked.map} height={546} offline={offlineMap} style={{ marginTop: 2 }} />
        </Splitter.Panel>
      </Splitter>
      </section>

      <Modal
        open={!!duplicate} title="Unable to save point" onCancel={() => setDuplicate(null)}
        footer={<Button onClick={() => setDuplicate(null)}>Close</Button>}
      >
        An existing point has similar point coordinates. Please edit the existing point{' '}
        <Link onClick={() => { const d = duplicate; setDuplicate(null); if (d) onOpenPoint(d) }}>here</Link>, or edit this point's coordinates.
      </Modal>
    </div>
  )
}
