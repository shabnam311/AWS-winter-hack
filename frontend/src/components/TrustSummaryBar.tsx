import { DISPLAY_STATUS_META, getDisplayStatus } from '../lib/status'
import type { DisplayStatus, Ingredient } from '../types'

interface TrustSummaryBarProps {
  ingredients: Ingredient[]
  activeFilter: DisplayStatus | null
  onToggleFilter: (status: DisplayStatus | null) => void
}

const ORDER: DisplayStatus[] = ['said', 'shown', 'not_said', 'answered']

export function TrustSummaryBar({
  ingredients,
  activeFilter,
  onToggleFilter,
}: TrustSummaryBarProps) {
  const counts: Record<DisplayStatus, number> = {
    said: 0,
    shown: 0,
    not_said: 0,
    answered: 0,
  }

  for (const ing of ingredients) {
    counts[getDisplayStatus(ing)] += 1
  }

  const total = Math.max(1, ingredients.length)
  const summaryParts = ORDER.filter((status) => counts[status] > 0).map(
    (status) => `${counts[status]} ${DISPLAY_STATUS_META[status].shortLabel}`,
  )
  const summaryText =
    summaryParts.length > 0 ? summaryParts.join(' · ') : '0 ingredients'

  return (
    <section
      aria-label="Recipe trust summary"
      className="rounded-card border border-rule bg-paper p-4 shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-ink">{summaryText}</p>
        {activeFilter !== null && (
          <button
            type="button"
            onClick={() => onToggleFilter(null)}
            className="text-xs font-semibold text-gajar underline underline-offset-2 hover:text-gajar-hover"
          >
            Show all ({ingredients.length})
          </button>
        )}
      </div>

      {/* Segmented interactive 4-way bar */}
      <div
        className="mt-3 flex h-4 w-full overflow-hidden rounded-pill bg-skeleton"
        role="group"
        aria-label="Filter ingredients by proof status"
      >
        {ORDER.map((status) => {
          const count = counts[status]
          if (count === 0) return null
          const meta = DISPLAY_STATUS_META[status]
          const widthPct = (count / total) * 100
          const isSelected = activeFilter === status
          const isDimmed = activeFilter !== null && !isSelected

          return (
            <button
              key={status}
              type="button"
              onClick={() => onToggleFilter(isSelected ? null : status)}
              aria-pressed={isSelected}
              aria-label={`Filter ${count} ${meta.shortLabel} ingredients`}
              style={{ width: `${widthPct}%` }}
              className={`h-full transition-opacity ${meta.barClass} ${
                isDimmed ? 'opacity-35' : 'opacity-100'
              } hover:opacity-90`}
            />
          )
        })}
      </div>

      {/* Clickable legend pills (zero parts omitted) */}
      <div className="mt-3 flex flex-wrap gap-2">
        {ORDER.map((status) => {
          const count = counts[status]
          if (count === 0) return null
          const meta = DISPLAY_STATUS_META[status]
          const isSelected = activeFilter === status

          return (
            <button
              key={status}
              type="button"
              onClick={() => onToggleFilter(isSelected ? null : status)}
              aria-pressed={isSelected}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-pill border px-3 text-xs font-semibold transition-all ${
                isSelected
                  ? `${meta.pillClass} ring-2 ring-ink/30`
                  : 'border-rule bg-cream text-ink-muted hover:bg-paper-warm hover:text-ink'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 rounded-pill ${meta.barClass}`}
              />
              <span>
                {count} {meta.shortLabel}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
