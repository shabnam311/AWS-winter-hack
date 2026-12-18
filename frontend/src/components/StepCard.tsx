import { formatDurationVerbose, formatTimestamp } from '../lib/format'
import type { Language, Step } from '../types'
import { AlertIcon, PlayIcon, TimerIcon } from './Icons'

interface StepCardProps {
  step: Step
  index: number
  language: Language
  onSeek: (seconds: number, label: string) => void
}

export function StepCard({ step, index, language, onSeek }: StepCardProps) {
  const stepText = language === 'hi' ? step.text_hi : step.text_en
  const stepLabel = `Step ${index + 1}`

  return (
    <article className="rounded-card border border-rule bg-paper p-5 shadow-card">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-pill bg-ink text-sm font-bold text-cream">
            {index + 1}
          </span>
          <h3 className="font-serif text-lg font-semibold text-ink">
            {stepLabel}
          </h3>
          {step.timer_seconds !== undefined && step.timer_seconds > 0 && (
            <span className="inline-flex items-center gap-1 rounded-pill border border-rule bg-paper-warm px-2.5 py-0.5 text-xs font-medium text-ink-muted">
              <TimerIcon className="h-3.5 w-3.5" />
              <span>{formatDurationVerbose(step.timer_seconds)}</span>
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSeek(step.start, stepLabel)}
          aria-label={`Play ${stepLabel} in video from ${formatTimestamp(step.start)}`}
          className="inline-flex min-h-10 items-center gap-1.5 rounded-pill border border-rule bg-paper-warm px-3 text-xs font-semibold text-ink transition-colors hover:border-gajar hover:bg-gajar-soft"
        >
          <PlayIcon className="h-3.5 w-3.5 text-gajar" />
          <span>
            {formatTimestamp(step.start)} – {formatTimestamp(step.end)}
          </span>
        </button>
      </div>

      {step.needs_review && (
        <div
          role="note"
          className="mt-3 flex flex-wrap items-center justify-between gap-3 rounded-control border border-amber-border bg-amber-surface px-3.5 py-2.5"
        >
          <div className="flex items-center gap-2 text-sm font-medium text-ink">
            <AlertIcon className="h-4 w-4 shrink-0 text-gajar" />
            <span>Double-check this step against the video</span>
          </div>
          <button
            type="button"
            onClick={() => onSeek(step.start, `${stepLabel} clip`)}
            className="inline-flex min-h-9 items-center gap-1.5 rounded-pill bg-ink px-3.5 text-xs font-semibold text-cream hover:opacity-90"
          >
            <PlayIcon className="h-3 w-3" />
            <span>Watch clip</span>
          </button>
        </div>
      )}

      <p
        onClick={() => onSeek(step.start, stepLabel)}
        className={`mt-3 cursor-pointer text-base leading-relaxed text-ink ${
          language === 'hi' ? 'font-hindi' : ''
        }`}
      >
        {stepText}
      </p>

      {step.checks.length > 0 && (
        <ul className="mt-3 space-y-1.5 border-t border-rule/70 pt-3">
          {step.checks.map((check, i) => (
            <li
              key={i}
              className="flex items-start gap-2 text-sm text-ink-muted"
            >
              <span
                aria-hidden="true"
                className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-pill bg-said"
              />
              <span>{check}</span>
            </li>
          ))}
        </ul>
      )}
    </article>
  )
}
