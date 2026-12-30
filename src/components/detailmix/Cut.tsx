// A long name on one line, cut with an ellipsis; the full name shows on hover, only when it is cut
// (user, 28 Dec 2026: "long name kita by default gunakan truncate … kalau di hover nanti ada full name nya").
import { useState } from 'react'
import { Tooltip } from 'antd'

export function Cut({ name, bold }: { name: string; bold?: boolean }) {
  const [cut, setCut] = useState(false)
  const Tag = bold ? 'b' : 'span'
  return (
    <Tooltip title={cut ? name : undefined} placement="topLeft">
      <Tag className="dm-cut" onMouseEnter={(e) => setCut(e.currentTarget.scrollWidth > e.currentTarget.clientWidth)}>{name}</Tag>
    </Tooltip>
  )
}
