// Round event-type badge (coloured circle + outline icon) used by the legend chips,
// the event chips in the month grid and the event popover (OPC-01, OPC-06).

import {
  ClockCircleOutlined, CoffeeOutlined, ContainerOutlined, FlagOutlined, InfoCircleOutlined,
  ReadOutlined, SolutionOutlined, StarOutlined, ToolOutlined,
} from '@ant-design/icons'
import { typeDef, type EventTypeKey } from './opsCalendarData'

const ICONS: Record<EventTypeKey, React.ComponentType<{ style?: React.CSSProperties }>> = {
  'public-holiday': FlagOutlined,
  leave: CoffeeOutlined,
  service: ToolOutlined,
  training: ReadOutlined,
  company: StarOutlined,
  weekend: ClockCircleOutlined,
  subcon: ContainerOutlined,
  customer: SolutionOutlined,
  others: InfoCircleOutlined,
}

export default function EventTypeBadge({ type, size = 26 }: { type: EventTypeKey; size?: number }) {
  const Icon = ICONS[type]
  return (
    <span
      className="opc-badge"
      style={{ width: size, height: size, background: typeDef(type).color }}
      aria-hidden
    >
      <Icon style={{ fontSize: Math.round(size * 0.5) }} />
    </span>
  )
}
