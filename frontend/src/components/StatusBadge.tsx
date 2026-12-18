import { DISPLAY_STATUS_META } from '../lib/status'
import type { DisplayStatus } from '../types'

interface StatusBadgeProps {
  status: DisplayStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const meta = DISPLAY_STATUS_META[status]
  return (
    <span
      className={`inline-flex items-center rounded-pill px-2.5 py-0.5 text-xs font-semibold tracking-wide ${meta.badgeClass}`}
    >
      {meta.label}
    </span>
  )
}
