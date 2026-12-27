// Country picker used by the Customer module (Contact Number): flag + ISO code in a borderless Select addon.
import { Select } from 'antd'

/** Country picker used by the Customer module: flag + ISO code in a borderless Select, as an addon. */
export const CountryAddon = () => (
  <Select
    variant="borderless"
    value="SG"
    style={{ width: 103 }}
    options={[{ value: 'SG', label: <span><span className="cc02-flag-sg" />SG</span> }]}
  />
)
export const flagCss = `.cc02-flag-sg{display:inline-block;width:20px;height:13px;margin:0 9px 0 -10px;vertical-align:-1px;border:1px solid #bdbdbd;border-top-color:#ef3340;background:linear-gradient(#ef3340 50%,#fff 50%);box-sizing:border-box}`

