import type { Ingredient, Source } from '../types'

interface TrustSummaryBarProps {
  ingredients: Ingredient[]
  activeFilter: Source | null
  onToggleFilter: (source: Source | null) => void
}

const SEGMENTS: {
  source: Source
  label: string
  barClass: string
  pillClass: string
}[] = [
  {
    source: 'said',
    label: 'said',
    barClass: 'bg-said',
    pillClass: 'border-said/40 bg-said-soft text-ink',
  },
  {
    source: 'shown',
    label: 'shown',
    barClass: 'bg-shown',
    pillClass: 'border-shown/40 bg-shown-soft text-ink',
  },
  {
    source: 'unknown',
    label: 'not said',
    barClass: 'bg-unknown',
    pillClass: 'border-unknown/40 bg-unknown-soft text-ink',
  },
]

export function TrustSummaryBar({
  ingredients,
  activeFilter,
  onToggleFilter,
}: TrustSummaryBarProps) {
  const counts: Record<Source, number> = {
    said: ingredients.filter((i) => i.source === 'said').length,
    shown: ingredients.filter((i) => i.source === 'shown').length,
    unknown: ingredients.filter((i) => i.source === 'unknown').length,
  }
  const total = Math.max(1, ingredients.length)

  return (
    <section
      aria-label="Recipe trust summary"
      className="rounded-card border border-rule bg-paper p-4 shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-ink">
          {counts.said} said · {counts.shown} shown · {counts.unknown} not said
        </p>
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

      {/* Segmented interactive bar */}
      <div
        className="mt-3 flex h-4 w-full overflow-hidden rounded-pill bg-skeleton"
        role="group"
        aria-label="Filter ingredients by proof source"
      >
        {SEGMENTS.map((seg) => {
          const count = counts[seg.source]
          if (count === 0) return null
          const widthPct = (count / total) * 100
          const isSelected = activeFilter === seg.source
          const isDimmed = activeFilter !== null && !isSelected

          return (
            <button
              key={seg.source}
              type="button"
              onClick={() =>
                onToggleFilter(isSelected ? null : seg.source)
              }
              aria-pressed={isSelected}
              aria-label={`Filter ${count} ${seg.label} ingredients`}
              style={{ width: `${widthPct}%` }}
              className={`h-full transition-opacity ${seg.barClass} ${
                isDimmed ? 'opacity-35' : 'opacity-100'
              } hover:opacity-90`}
            />
          )
        })}
      </div>

      {/* Accessible clickable legend pills */}
      <div className="mt-3 flex flex-wrap gap-2">
        {SEGMENTS.map((seg) => {
          const count = counts[seg.source]
          const isSelected = activeFilter === seg.source
          return (
            <button
              key={seg.source}
              type="button"
              onClick={() =>
                onToggleFilter(isSelected ? null : seg.source)
              }
              aria-pressed={isSelected}
              className={`inline-flex min-h-9 items-center gap-1.5 rounded-pill border px-3 text-xs font-semibold transition-all ${
                isSelected
                  ? `${seg.pillClass} ring-2 ring-ink/30`
                  : 'border-rule bg-cream text-ink-muted hover:bg-paper-warm hover:text-ink'
              }`}
            >
              <span
                aria-hidden="true"
                className={`h-2.5 w-2.5 rounded-pill ${seg.barClass}`}
              />
              <span>
                {count} {seg.label}
              </span>
            </button>
          )
        })}
      </div>
    </section>
  )
}
