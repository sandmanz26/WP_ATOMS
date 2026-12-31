// Words and formats every module shares in its drawer and details page (user, 31 Dec 2026: "Samakan"). The UAT look keeps its own.
import dayjs, { type Dayjs } from 'dayjs'

/** "14 Dec 2026, 6:45 AM" */
export const stamp = (at: string | Dayjs) => dayjs(at).format('DD MMM YYYY, h:mm A')
/** The line at the end: lists that have nothing ("No trips or other charges."), then fields without a value ("Not filled in: Price"). */
export function nothing(lists: string[], fields: string[] = []) {
  const l = lists.map((x) => x.toLowerCase())
  const none = l.length ? `No ${l.length > 1 ? `${l.slice(0, -1).join(', ')} or ${l[l.length - 1]}` : l[0]}` : ''
  const open = fields.length ? `Not filled in: ${fields.join(', ')}` : ''
  return none && open ? `${none}. ${open}` : none || open
}
/** "4 files", "1 file" */
export const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`
