import { useI18n } from '../lib/i18n'
import { DISPLAY_STATUS_META } from '../lib/status'
import type { DisplayStatus } from '../types'

interface StatusBadgeProps {
  status: DisplayStatus
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const { t } = useI18n()
  const meta = DISPLAY_STATUS_META[status]
  const label = t.statusLabels[status]?.label ?? meta.label
  return (
    <span
      className={`inline-flex items-center rounded-pill px-3 py-1 text-sm font-semibold tracking-wide ${meta.badgeClass}`}
    >
      <span>{label}</span>
    </span>
  )
}
