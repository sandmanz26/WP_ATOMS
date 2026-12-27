// Add / edit a contract's price, also used when contracts are merged. The UAT dialog, or a style (./PriceStyled.tsx).
// The rules are in ./usePrice.ts.

import { useState } from 'react'
import { Button, Form, InputNumber, Modal, Radio } from 'antd'
import { PRICE_TYPES } from './contractsData'
import { PRICE } from './priceMix'
import { PriceStyled } from './PriceStyled'
import { RULES, TITLES, suffixOf, usePrice, type Price, type PriceDialog } from './usePrice'

interface Props {
  open: boolean
  dialog?: PriceDialog
  onCancel: () => void
  onSave: (p: Price, confirm: boolean) => void
}

/** A new form every time the dialog opens; a change of style in between keeps what was typed. */
export default function PriceModal(props: Props) {
  const [round, setRound] = useState(0)
  const { dialog } = props
  return <Filled key={[round, dialog?.kind, ...(dialog?.list.map((c) => c.id) ?? [])].join()} {...props} afterClose={() => setRound(round + 1)} />
}

function Filled({ open, dialog, onCancel, onSave, afterClose }: Props & { afterClose: () => void }) {
  const s = usePrice(dialog, onSave)
  const { on, mix } = PRICE.use()
  if (!dialog) return null
  if (on) return <PriceStyled open={open} dialog={dialog} state={s} mix={mix} onCancel={onCancel} afterClose={afterClose} />
  const suffix = suffixOf(dialog.kind)
  return (
    <Modal
      open={open} title={TITLES[dialog.kind]} zIndex={1100} destroyOnHidden onCancel={onCancel} afterClose={afterClose}
      footer={[
        <Button key="cancel" onClick={onCancel}>Cancel</Button>,
        <Button key="save" onClick={() => s.save(false)}>Save Price{suffix}</Button>,
        <Button key="confirm" type="primary" onClick={() => s.save(true)}>Confirm Price{suffix}</Button>,
      ]}
    >
      <Form form={s.form} layout="vertical" initialValues={s.initial}>
        <Form.Item name="priceType" label="Price Type" rules={RULES.priceType}>
          <Radio.Group options={PRICE_TYPES} />
        </Form.Item>
        <Form.Item name="price" label="Contract Price" rules={RULES.price}>
          <InputNumber prefix="$" min={0} precision={2} controls={false} style={{ width: '100%' }} />
        </Form.Item>
      </Form>
    </Modal>
  )
}
