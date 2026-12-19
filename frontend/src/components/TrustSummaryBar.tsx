import { useI18n } from '../lib/i18n'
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
  const { t } = useI18n()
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
    (status) => `${counts[status]} ${t.statusLabels[status].shortLabel}`,
  )
  const summaryText =
    summaryParts.length > 0 ? summaryParts.join(' · ') : `0 ${t.ingredientsLabel}`

  return (
    <section
      aria-label="Recipe trust summary"
      className="rounded-card border border-rule bg-paper p-4 shadow-card"
    >
      <p className="text-base font-semibold text-ink">
        {counts.not_said > 0 ? (
          <>
            {counts.not_said} {t.trustNotSaidSummary}{' '}
            <a
              href="#questions-heading"
              className="text-gajar underline underline-offset-2 hover:text-gajar-hover"
            >
              {t.trustSeeQuestions}
            </a>
          </>
        ) : (
          t.trustEveryAmount
        )}
      </p>

      <details className="mt-2 text-sm text-ink-muted">
        <summary className="cursor-pointer font-semibold text-ink">
          {t.trustWhatMean}
        </summary>
        <ul className="mt-2 space-y-1.5">
          {ORDER.map((s) => (
            <li key={s} className="flex items-start gap-2">
              <span
                aria-hidden="true"
                className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${DISPLAY_STATUS_META[s].barClass}`}
              />
              <span>
                <strong className="text-ink">
                  {t.statusLabels[s].label}:
                </strong>{' '}
                {t.statusLabels[s].explain}
              </span>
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
            {t.trustShowAll} ({ingredients.length})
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
          const loc = t.statusLabels[status]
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
              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 shrink-0 rounded-full ${meta.barClass}`}
              />
              <span>
                {count} {loc.shortLabel}
              </span>
            </button>
          )
        })}
      </div>
      <p className="mt-2.5 text-sm text-ink-muted">
        {t.trustTapColour}
      </p>
    </section>
  )
}
