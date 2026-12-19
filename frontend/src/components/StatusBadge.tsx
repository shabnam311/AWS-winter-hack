import { DISPLAY_STATUS_META } from '../lib/status'
import type { DisplayStatus } from '../types'

interface StatusBadgeProps {
  status: DisplayStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const meta = DISPLAY_STATUS_META[status]
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-pill px-3 py-1 text-sm font-semibold tracking-wide ${meta.badgeClass}`}
    >
      <span aria-hidden="true">{meta.icon}</span>
      <span>{meta.label}</span>
    </span>
  )
}
