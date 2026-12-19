import { useState } from 'react'
import { formatTimestamp } from '../lib/format'
import { getIngredientName, useI18n } from '../lib/i18n'
import { scaleIngredient } from '../lib/scale'
import { getDisplayStatus } from '../lib/status'
import type { Ingredient, Question } from '../types'
import { PlayIcon } from './Icons'
import { QuickPicks } from './QuickPicks'
import { StatusBadge } from './StatusBadge'

interface IngredientCardProps {
  ingredient: Ingredient
  linkedQuestion?: Question
  canEdit: boolean
  checked: boolean
  scale: number
  onToggleChecked: (ingredientId: string) => void
  onSeek: (seconds: number, label: string) => void
  onSubmitAnswer: (questionId: string, value: string) => Promise<void>
}

export function IngredientCard({
  ingredient,
  linkedQuestion,
  canEdit,
  checked,
  scale,
  onToggleChecked,
  onSeek,
  onSubmitAnswer,
}: IngredientCardProps) {
  const { lang, t } = useI18n()
  const displayName = getIngredientName(ingredient, lang)
  const [askOpen, setAskOpen] = useState(false)
  const [answerText, setAnswerText] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState<string | null>(null)

  const displayStatus = getDisplayStatus(ingredient)
  const { scaledText, originalText } = scaleIngredient(ingredient, scale)
  const hasTimestamp =
    typeof ingredient.at === 'number' && Number.isFinite(ingredient.at)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!linkedQuestion || !answerText.trim()) return
    setSaving(true)
    setSaveError(null)
    try {
      await onSubmitAnswer(linkedQuestion.id, answerText.trim())
      setAnswerText('')
      setAskOpen(false)
    } catch (err) {
      setSaveError(
        err instanceof Error ? err.message : 'Could not save answer.',
      )
    } finally {
      setSaving(false)
    }
  }

  return (
    <article
      className={`rounded-card border p-4 shadow-card transition-colors ${
        checked
          ? 'border-said/50 bg-said-soft/45'
          : 'border-rule bg-paper hover:border-ink/25'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-1 items-start gap-2">
          <label className="no-print inline-flex min-h-12 min-w-12 shrink-0 cursor-pointer items-center justify-center -ml-2 -mt-2">
            <input
              type="checkbox"
              checked={checked}
              onChange={() => onToggleChecked(ingredient.id)}
              aria-label={`Mark ${ingredient.name} as ready`}
              className="h-7 w-7 cursor-pointer accent-said"
            />
          </label>

          <div className="min-w-0 flex-1">
            <h3
              className={`font-serif text-lg font-semibold text-ink ${
                checked ? 'line-through opacity-75' : ''
              }`}
            >
              {displayName}
            </h3>

            {/* Amount */}
            <div className="mt-1.5 flex flex-wrap items-baseline gap-2.5">
              {ingredient.corrected ? (
                <>
                  <span className="text-sm text-ink-muted line-through">
                    {originalText ?? 'Not said'}
                  </span>
                  <span className="text-lg font-bold text-ink">
                    {scaledText ?? ingredient.corrected.value}
                  </span>
                </>
              ) : displayStatus === 'shown' && scaledText === null ? (
                <span className="text-base font-semibold text-shown">
                  {t.statusLabels.shown.label}
                </span>
              ) : displayStatus === 'not_said' || scaledText === null ? (
                <div className="mt-1 w-full rounded-control border-2 border-dashed border-unknown/60 bg-unknown-soft px-4 py-3">
                  <p className="text-lg font-bold text-ink">
                    {t.howMuchMissing} <span aria-hidden="true">❓</span>
                  </p>
                  <p className="text-sm text-ink-muted">{t.cookDidNotTell}</p>
                  {linkedQuestion && !linkedQuestion.answered && (
                    <button
                      type="button"
                      onClick={() => setAskOpen((open) => !open)}
                      className="no-print mt-2.5 inline-flex min-h-12 items-center rounded-pill border border-gajar bg-gajar-soft px-4 text-sm font-semibold text-ink hover:bg-gajar"
                    >
                      {askOpen ? t.closeBtn : t.askTheCookBtn}
                    </button>
                  )}
                </div>
              ) : (
                <span className="text-lg font-bold text-ink">{scaledText}</span>
              )}
            </div>

            {/* Label badge */}
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <StatusBadge status={displayStatus} />
              {ingredient.corrected && (
                <span className="inline-flex items-center rounded-pill border border-gajar/40 bg-gajar-soft px-2.5 py-0.5 text-xs font-semibold text-ink">
                  Added later by the cook
                </span>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Exact cook words */}
      {ingredient.her_words && (
        <blockquote className="mt-2.5 ml-10 border-l-2 border-rule pl-3 text-sm italic leading-relaxed text-ink-muted">
          “{ingredient.her_words}”
        </blockquote>
      )}

      {hasTimestamp && ingredient.at !== undefined && (
        <div className="mt-3 ml-10">
          <button
            type="button"
            onClick={() => onSeek(ingredient.at!, ingredient.name)}
            aria-label={`Watch ${ingredient.name} in video at ${formatTimestamp(ingredient.at)}`}
            className="no-print inline-flex min-h-12 items-center gap-1.5 rounded-pill border border-rule bg-paper-warm px-3.5 text-sm font-semibold text-ink transition-colors hover:border-gajar hover:bg-gajar-soft"
          >
            <PlayIcon className="h-3.5 w-3.5 text-gajar" />
            <span>Watch {formatTimestamp(ingredient.at)}</span>
          </button>
        </div>
      )}

      {/* Shown on video gesture frame */}
      {displayStatus === 'shown' && ingredient.gesture && (
        <div className="mt-3 ml-10 flex items-center gap-3 rounded-control border border-shown/25 bg-shown-soft p-2.5">
          {hasTimestamp && ingredient.at !== undefined ? (
            <button
              type="button"
              onClick={() => onSeek(ingredient.at!, ingredient.name)}
              className="shrink-0 overflow-hidden rounded-control border border-shown/30 bg-paper"
              aria-label={`Play video proof for ${ingredient.name} at ${formatTimestamp(ingredient.at)}`}
            >
              <img
                src={ingredient.gesture.url}
                alt={ingredient.gesture.note}
                className="h-16 w-24 object-cover"
              />
            </button>
          ) : (
            <div className="shrink-0 overflow-hidden rounded-control border border-shown/30 bg-paper">
              <img
                src={ingredient.gesture.url}
                alt={ingredient.gesture.note}
                className="h-16 w-24 object-cover"
              />
            </div>
          )}
          <p className="text-sm leading-relaxed text-ink">
            {ingredient.gesture.note}
          </p>
        </div>
      )}

      {/* Inline Ask-the-cook form */}
      {askOpen && linkedQuestion && (
        <form
          onSubmit={handleSave}
          className="no-print mt-3 ml-10 rounded-control border border-rule bg-cream p-3"
        >
          <p className="text-base font-medium text-ink">{linkedQuestion.text}</p>
          {canEdit ? (
            <>
              <QuickPicks onPick={setAnswerText} />
              <div className="mt-3 flex flex-col gap-3 sm:flex-row">
                <label htmlFor={`ask-${ingredient.id}`} className="sr-only">
                  Cook’s answer for {ingredient.name}
                </label>
                <input
                  id={`ask-${ingredient.id}`}
                  type="text"
                  value={answerText}
                  onChange={(e) => setAnswerText(e.target.value)}
                  placeholder="e.g. 2 spoons, 1/4 tsp"
                  className="min-h-14 flex-1 rounded-control border border-rule bg-paper px-3.5 text-lg text-ink placeholder:text-ink-muted/70"
                  required
                />
                <button
                  type="submit"
                  disabled={saving || !answerText.trim()}
                  className="min-h-14 rounded-pill bg-gajar px-5 text-base font-semibold text-ink hover:bg-gajar-hover disabled:opacity-55"
                >
                  {saving ? 'Saving…' : 'Save answer'}
                </button>
              </div>
            </>
          ) : (
            <p className="mt-2 text-sm text-ink-muted">
              Only the browser that uploaded this recipe can add answers.
            </p>
          )}
          {saveError && (
            <p className="mt-2 text-sm font-medium text-danger">{saveError}</p>
          )}
        </form>
      )}
    </article>
  )
}
