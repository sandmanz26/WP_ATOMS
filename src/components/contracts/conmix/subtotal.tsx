// Sub-total row of Trips and Other Charges on the contract details page (product list, 30 Dec 2026: "Add subtotal rows to
// the trips and other charges tables on the customer contract details page when applicable for lump sum contracts";
// MOVE-2593: "Sub-total = Sum of sub-total trips", "Sub-total = Sum of other charges"). A lump sum contract has no Trip
// Price column, so without this row the amount of the trips is only in Price Summary. A table has it as its last row,
// any other look as a line below. Without amounts there is nothing to add up, and no row.
import { createContext, useContext, type ReactNode } from 'react'
import { chargesTotal, money, tripsTotal, type ContractRecord } from '../contractStore'
import './subtotal.css'

export const SUBTOTAL = { label: 'Sub-total row', options: { lump: 'Lump sum contracts', all: 'Every contract', none: 'Hidden' } } as const
interface Sub { label: string; value: string }
const Page = createContext<{ trips?: Sub; charges?: Sub }>({})
const Foot = createContext<Sub | undefined>(undefined)

/** Around the details page. The drawer has none, so there it stays off. */
export function Subtotals({ c, show, children }: { c: ContractRecord; show: string; children: ReactNode }) {
  const on = show === 'all' || (show === 'lump' && c.priceType === 'Lump Sum')
  const value = !on ? {} : {
    trips: c.trips.some((t) => t.tripPrice != null) ? { label: 'Sub-total (Trips)', value: money(tripsTotal(c)) } : undefined,
    charges: c.otherCharges.some((o) => o.amount != null) ? { label: 'Sub-total (Other Charges)', value: money(chargesTotal(c)) } : undefined,
  }
  return <Page.Provider value={value}>{children}</Page.Provider>
}
/** `table`: the look is one table and draws `SubRow` itself. */
export function WithSubtotal({ of, table, children }: { of: 'trips' | 'charges'; table: boolean; children: ReactNode }) {
  const sub = useContext(Page)[of]
  return <Foot.Provider value={table ? sub : undefined}>{children}{sub && !table && <p className="cmx-subline"><span>{sub.label}</span><b>{sub.value}</b></p>}</Foot.Provider>
}
/** `at`: the column with the amounts; without one the amount ends the row. */
export function SubRow({ cols, at = -1 }: { cols: number; at?: number }) {
  const sub = useContext(Foot)
  if (!sub) return null
  return (
    <tfoot className="cmx-sub"><tr>
      {at < 1 ? <td colSpan={cols}><span className="all"><b>{sub.label}</b><b>{sub.value}</b></span></td>
        : <><th scope="row" colSpan={at}>{sub.label}</th><td className="num">{sub.value}</td>{at < cols - 1 && <td colSpan={cols - at - 1} />}</>}
    </tr></tfoot>
  )
}
