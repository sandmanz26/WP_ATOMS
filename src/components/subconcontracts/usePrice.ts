// State, rules and save of the price dialogs, shared by the UAT dialog and the styles.
// MOVE-2570: Price Type has no default selection.
import { useState } from 'react'
import { Form, type FormRule } from 'antd'
import type { PriceType, SubconContract } from './contractsData'

export interface Price { price: number; priceType: PriceType }
export type PriceKind = 'add' | 'edit' | 'merge'
/** What is being priced: one contract, or the ones being merged. */
export interface PriceDialog { kind: PriceKind; list: SubconContract[] }
export interface PriceError { field: keyof Price; text: string }

export const TITLES: Record<PriceKind, string> = { add: 'Add Price', edit: 'Edit Price', merge: 'Merge Contract' }
export const suffixOf = (kind: PriceKind) => (kind === 'merge' ? ' and Merge' : '')
export const RULES: Record<keyof Price, FormRule[]> = {
  priceType: [{ required: true, message: 'Please select a price type' }],
  price: [{ required: true, message: 'Please enter the contract price' }, { type: 'number', min: 0.01, message: 'Contract Price must be greater than 0' }],
}

export function usePrice(dialog: PriceDialog | undefined, onSave: (p: Price, confirm: boolean) => void) {
  const [form] = Form.useForm<Price>()
  /** Errors of the last Save, kept up to date while typing. */
  const [errors, setErrors] = useState<PriceError[]>([])
  const read = (l: { name: (string | number)[]; errors?: string[] }[]) => l.filter((f) => f.errors?.length).map((f) => ({ field: f.name[0] as keyof Price, text: f.errors![0] }))
  const save = async (confirm: boolean): Promise<keyof Price | undefined> => {
    try {
      onSave(await form.validateFields(), confirm)
    } catch (e) {
      const wrong = read((e as { errorFields?: { name: (string | number)[]; errors: string[] }[] }).errorFields ?? [])
      setErrors(wrong)
      return wrong[0]?.field
    }
  }
  const c = dialog?.kind === 'edit' ? dialog.list[0] : undefined
  return { form, save, errors, refresh: () => setErrors(read(form.getFieldsError())), initial: c && { price: c.price, priceType: c.priceType } }
}
export type PriceState = ReturnType<typeof usePrice>
