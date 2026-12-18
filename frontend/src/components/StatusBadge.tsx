import type { Source } from '../types'

interface StatusBadgeProps {
  source: Source
}

const SOURCE_META: Record<Source, { label: string; className: string }> = {
  said: {
    label: 'Said',
    className: 'bg-said text-white',
  },
  shown: {
    label: 'Shown on video',
    className: 'bg-shown text-white',
  },
  unknown: {
    label: 'Not said',
    className: 'bg-unknown text-white',
  },
}

export function StatusBadge({ source }: StatusBadgeProps) {
  const meta = SOURCE_META[source]
  return (
    <span
      className={`inline-flex items-center rounded-pill px-2.5 py-0.5 text-xs font-semibold tracking-wide ${meta.className}`}
    >
      {meta.label}
    </span>
  )
}
