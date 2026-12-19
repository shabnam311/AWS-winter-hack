import { useEffect, useState } from 'react'
import { captureFrameAt } from '../lib/extractFrames'
import { formatDurationVerbose, formatTimestamp } from '../lib/format'
import { getStepChecks, getStepText, useI18n } from '../lib/i18n'
import { scaleIngredient } from '../lib/scale'
import { DISPLAY_STATUS_META, getDisplayStatus } from '../lib/status'
import type { Ingredient, Language, RecipeVideo, Step } from '../types'
import { AlertIcon, PlayIcon, TimerIcon } from './Icons'

interface StepCardProps {
  step: Step
  index: number
  language: Language
  ingredients: Ingredient[]
  video: RecipeVideo
  scale: number
  onSeek: (seconds: number, label: string) => void
}

function formatIngredientAmount(ing: Ingredient, scale: number): string {
  const { scaledText } = scaleIngredient(ing, scale)
  return scaledText ?? 'Not said'
}

export function StepCard({
  step,
  index,
  language,
  ingredients,
  video,
  scale,
  onSeek,
}: StepCardProps) {
  const { t } = useI18n()
  const stepText = getStepText(step, language)
  const stepLabel = `Step ${index + 1}`
  const checksList = getStepChecks(step, language)

  const [capturedFrame, setCapturedFrame] = useState<string | null>(null)

  useEffect(() => {
    if (step.frame_url || video.kind !== 'file' || !video.url) {
      return
    }
    let cancelled = false
    void captureFrameAt(video.url, step.end).then((dataUrl) => {
      if (!cancelled && dataUrl) {
        setCapturedFrame(dataUrl)
      }
    })
    return () => {
      cancelled = true
    }
  }, [step.frame_url, step.end, video])

  const photoUrl = step.frame_url ?? (video.kind === 'file' ? capturedFrame : null)

  const stepIngredients = (step.ingredient_ids ?? [])
    .map((id) => ingredients.find((ing) => ing.id === id))
    .filter((ing): ing is Ingredient => Boolean(ing))

  const hasNotSaidAmount = stepIngredients.some(
    (ing) => getDisplayStatus(ing) === 'not_said',
  )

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
          aria-label={`Watch ${stepLabel} in video from ${formatTimestamp(step.start)}`}
          className="no-print inline-flex min-h-12 items-center gap-1.5 rounded-pill border border-rule bg-paper-warm px-3.5 text-sm font-semibold text-ink transition-colors hover:border-gajar hover:bg-gajar-soft"
        >
          <PlayIcon className="h-3.5 w-3.5 text-gajar" />
          <span>
            Watch {formatTimestamp(step.start)}–{formatTimestamp(step.end)}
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
            className="no-print inline-flex min-h-9 items-center gap-1.5 rounded-pill bg-ink px-3.5 text-xs font-semibold text-cream hover:opacity-90"
          >
            <PlayIcon className="h-3 w-3" />
            <span>Watch clip</span>
          </button>
        </div>
      )}

      {hasNotSaidAmount && stepIngredients.length === 0 && (
        <p className="mt-3 inline-flex items-center rounded-pill bg-unknown-soft px-3 py-1 text-xs font-semibold text-unknown">
          {t.stepOneAmountMissing}
        </p>
      )}

      <div className="mt-3 flex flex-col gap-4 sm:flex-row sm:items-start">
        <p
          onClick={() => onSeek(step.start, stepLabel)}
          className={`flex-1 cursor-pointer text-base leading-relaxed text-ink ${
            language === 'hi' ? 'font-hindi' : ''
          }`}
        >
          {stepText}
        </p>

        {photoUrl && (
          <button
            type="button"
            onClick={() => onSeek(step.start, stepLabel)}
            aria-label={`Watch ${stepLabel} from ${formatTimestamp(step.start)}`}
            className="shrink-0 overflow-hidden rounded-control border border-rule bg-paper-warm transition-colors hover:border-gajar"
          >
            <img
              src={photoUrl}
              alt={`${stepLabel} at ${formatTimestamp(step.end)}`}
              className="h-24 w-40 object-cover sm:h-20 sm:w-32"
            />
          </button>
        )}
      </div>

      {stepIngredients.length > 0 && (
        <div className="mt-3.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
            Amounts in this step
          </p>
          <div className="mt-1.5 flex flex-wrap gap-1.5">
            {stepIngredients.map((ing) => {
              const st = getDisplayStatus(ing)
              const meta = DISPLAY_STATUS_META[st]
              return (
                <span
                  key={ing.id}
                  title={meta.label}
                  className={`inline-flex items-center gap-1.5 rounded-pill border px-2.5 py-1 text-xs font-medium ${meta.chipClass}`}
                >
                  <span
                    aria-hidden="true"
                    className={`h-2 w-2 rounded-pill ${meta.barClass}`}
                  />
                  <span>{ing.name}:</span>
                  <strong className="font-semibold">
                    {formatIngredientAmount(ing, scale)}
                  </strong>
                </span>
              )
            })}
          </div>
        </div>
      )}

      {checksList.length > 0 && (
        <div className="mt-3.5 rounded-control border border-said/35 bg-said-soft/45 p-3.5">
          <p className="text-xs font-bold uppercase tracking-wider text-said">
            {t.lookForThis}
          </p>
          <ul className="mt-2 space-y-1.5">
            {checksList.map((check, i) => (
              <li
                key={i}
                className={`flex items-start gap-2 text-sm font-medium text-ink ${
                  language === 'hi' && step.checks_hi?.length ? 'font-hindi' : ''
                }`}
              >
                <span
                  aria-hidden="true"
                  className="mt-1.5 h-2 w-2 shrink-0 rounded-pill bg-said"
                />
                <span>{check}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  )
}
