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
      <p className="text-base font-semibold text-ink">
        {counts.not_said > 0 ? (
          <>
            {counts.not_said} amount{counts.not_said > 1 ? 's were' : ' was'} not
            said. We did not guess.{' '}
            <a
              href="#questions-heading"
              className="text-gajar underline underline-offset-2 hover:text-gajar-hover"
            >
              See the questions ↓
            </a>
          </>
        ) : (
          'Every amount in this recipe comes from the cook.'
        )}
      </p>

      <details className="mt-2 text-sm text-ink-muted">
        <summary className="cursor-pointer font-semibold text-ink">
          What do these labels mean?
        </summary>
        <ul className="mt-2 space-y-1.5">
          {ORDER.map((s) => (
            <li key={s}>
              <strong className="text-ink">
                <span aria-hidden="true">{DISPLAY_STATUS_META[s].icon}</span>{' '}
                {DISPLAY_STATUS_META[s].label}:
              </strong>{' '}
              {DISPLAY_STATUS_META[s].explain}
            </li>
          ))}
        </ul>
      </details>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-ink">{summaryText}</p>
        {activeFilter !== null && (
          <button
            type="button"
            onClick={() => onToggleFilter(null)}
            className="min-h-12 px-2 text-sm font-semibold text-gajar underline underline-offset-2 hover:text-gajar-hover"
          >
            Show all ({ingredients.length})
          </button>
        )}
      </div>

      {/* Segmented interactive 4-way bar */}
      <div
        className="mt-3 flex h-4 w-full overflow-hidden rounded-pill bg-skeleton"
        role="group"
        aria-label="Filter ingredients by where the amount came from"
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
      <div className="mt-3 flex flex-wrap gap-3">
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
              className={`inline-flex min-h-12 items-center gap-1.5 rounded-pill border px-3.5 text-sm font-semibold transition-all ${
                isSelected
                  ? `${meta.pillClass} ring-2 ring-ink/30`
                  : 'border-rule bg-cream text-ink-muted hover:bg-paper-warm hover:text-ink'
              }`}
            >
              <span aria-hidden="true">{meta.icon}</span>
              <span>
                {count} {meta.shortLabel}
              </span>
            </button>
          )
        })}
      </div>
      <p className="mt-2.5 text-sm text-ink-muted">
        Tap a colour to show only those ingredients.
      </p>
    </section>
  )
}
