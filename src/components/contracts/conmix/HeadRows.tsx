// "Below the header" and "Extra chips" in the design panel of Customer Contract.
import { Checkbox } from 'antd'
import { UnderRows } from '../../detailmix/UnderRows'
import { THEME } from '../../detailmix/theme'
import type { ContractRecord } from '../contractStore'
import { CHIPS, DATA, HEAD_DATA, type DataKey } from './headstore'
import { tellsOf, underOf, type HeadMix } from './parts'

const KEYS = Object.keys(DATA) as DataKey[]

export function HeadRows({ c, mix: m, page }: { c: ContractRecord; mix: HeadMix; page?: boolean }) {
  const s = HEAD_DATA.use()
  const t = THEME.use()
  const said = tellsOf(c, m, page)
  return (
    <UnderRows
      def={HEAD_DATA} said={said} shown={underOf(c, m, page).under.length} row={t.mix.under !== 'none' || m.below !== 'none'} inside={m.facts === 'details'} record="this contract"
      // The page has its total in Price Summary, so there the price type takes the place of the price.
      keys={KEYS.filter((x) => !(page && x === 'ptype'))} label={(k) => (page && k === 'price' ? 'Price Type' : DATA[k])}
    >
      <h4>Extra chips</h4>
      <p className="dmx-note">Beside the status. A chip is not repeated below.</p>
      <div className="ticks" role="group" aria-label="Extra chips">
        {CHIPS.map((k) => <Checkbox key={k} checked={s.chips.includes(k)} disabled={said.includes(k) && !s.chips.includes(k)} onChange={() => HEAD_DATA.chip(k)}>{DATA[k]}{said.includes(k) && <small> (already in the header)</small>}</Checkbox>)}
      </div>
    </UnderRows>
  )
}
