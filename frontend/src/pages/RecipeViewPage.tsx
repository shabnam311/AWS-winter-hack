import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  USE_MOCK,
  deleteRecipe,
  publishRecipeToHomepage,
  submitAnswer,
} from '../api/client'
import { formatDurationVerbose, formatTimestamp } from '../lib/format'
import { useI18n } from '../lib/i18n'
import { scaleIngredient } from '../lib/scale'
import { getDisplayStatus } from '../lib/status'
import {
  getEditKey,
  getIngredientTicks,
  isRecipeSavedToHomepage,
  saveIngredientTicks,
} from '../lib/storage'
import type { DisplayStatus, Recipe } from '../types'
import { ConfirmModal } from '../components/ConfirmModal'
import { ArrowLeftIcon, PlayIcon, PotIcon } from '../components/Icons'
import { IngredientCard } from '../components/IngredientCard'
import { Layout } from '../components/Layout'
import { QuestionsSection } from '../components/QuestionsSection'
import { StepCard } from '../components/StepCard'
import { TrustSummaryBar } from '../components/TrustSummaryBar'
import { VideoPlayer, type VideoPlayerHandle } from '../components/VideoPlayer'

interface RecipeViewPageProps {
  recipe: Recipe
  onRecipeUpdated: () => Promise<void>
}

const SCALE_OPTIONS = [1, 2, 3] as const

export function RecipeViewPage({
  recipe,
  onRecipeUpdated,
}: RecipeViewPageProps) {
  const navigate = useNavigate()
  const { lang: language, t } = useI18n()
  const videoPlayerRef = useRef<VideoPlayerHandle | null>(null)

  const [sourceFilter, setSourceFilter] = useState<DisplayStatus | null>(null)
  const [scale, setScale] = useState<number>(1)
  const [ticks, setTicks] = useState<Record<string, boolean>>(() =>
    getIngredientTicks(recipe.id),
  )
  const [shareStatus, setShareStatus] = useState<string | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)
  const [savedToHome, setSavedToHome] = useState(() =>
    isRecipeSavedToHomepage(recipe.id),
  )
  const [savingToHome, setSavingToHome] = useState(false)
  const [dismissSavePrompt, setDismissSavePrompt] = useState(false)
  const [saveHomeError, setSaveHomeError] = useState<string | null>(null)

  const editKey = getEditKey(recipe.id)
  const canEdit = Boolean(editKey)

  const questionByIngredient = useMemo(() => {
    const map = new Map<string, (typeof recipe.questions)[number]>()
    for (const q of recipe.questions) {
      if (q.ingredient_id) {
        map.set(q.ingredient_id, q)
      }
    }
    return map
  }, [recipe.questions])

  const filteredIngredients = useMemo(() => {
    if (!sourceFilter) return recipe.ingredients
    return recipe.ingredients.filter(
      (item) => getDisplayStatus(item) === sourceFilter,
    )
  }, [recipe.ingredients, sourceFilter])

  const scaleStats = useMemo(() => {
    let scaled = 0
    for (const ing of recipe.ingredients) {
      if (scaleIngredient(ing, scale).wasScaled) {
        scaled += 1
      }
    }
    return { scaled, total: recipe.ingredients.length }
  }, [recipe.ingredients, scale])

  const videoDurationSec = useMemo(() => {
    if (recipe.duration_sec !== undefined && recipe.duration_sec > 0) {
      return recipe.duration_sec
    }
    if (recipe.steps.length === 0) return null
    const maxEnd = Math.max(...recipe.steps.map((s) => s.end))
    return maxEnd > 0 ? maxEnd : null
  }, [recipe.duration_sec, recipe.steps])

  const handleToggleTick = (ingredientId: string) => {
    setTicks((prev) => {
      const next = { ...prev, [ingredientId]: !prev[ingredientId] }
      saveIngredientTicks(recipe.id, next)
      return next
    })
  }

  const handleSeek = (seconds: number, _label: string) => {
    videoPlayerRef.current?.seekTo(seconds)
  }

  const handleShare = async () => {
    const shareUrl = window.location.href
    try {
      if (navigator.share) {
        await navigator.share({
          title: recipe.title,
          url: shareUrl,
        })
        return
      }
    } catch {
      // Fall through to clipboard copy if user dismissed or share unavailable
    }

    try {
      await navigator.clipboard.writeText(shareUrl)
      setShareStatus('Link copied')
      window.setTimeout(() => setShareStatus(null), 2400)
    } catch {
      setShareStatus('Copy the address bar URL to share')
      window.setTimeout(() => setShareStatus(null), 3000)
    }
  }

  const handleSubmitAnswer = async (questionId: string, value: string) => {
    await submitAnswer(recipe.id, { question_id: questionId, value })
    await onRecipeUpdated()
  }

  const handleConfirmDelete = async () => {
    setDeleting(true)
    setDeleteError(null)
    try {
      await deleteRecipe(recipe.id)
      setDeleteOpen(false)
      navigate('/')
    } catch (err) {
      setDeleteError(
        err instanceof Error ? err.message : 'Failed to delete recipe.',
      )
      setDeleting(false)
    }
  }

  const handleSaveToHomepage = async () => {
    setSavingToHome(true)
    setSaveHomeError(null)
    try {
      await publishRecipeToHomepage(recipe, null)
      setSavedToHome(true)
    } catch (err) {
      setSaveHomeError(
        err instanceof Error ? err.message : 'Could not save recipe to homepage.',
      )
    } finally {
      setSavingToHome(false)
    }
  }

  const showSampleBanner =
    recipe.is_sample === true || (USE_MOCK && recipe.is_sample !== false)

  return (
    <Layout>
      {showSampleBanner && (
        <div
          role="note"
          className="no-print border-b border-amber-border bg-amber-surface px-4 py-2 text-center text-xs font-semibold text-ink"
        >
          Sample data, not from a real video
        </div>
      )}

      <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        <div className="no-print mb-4">
          <Link
            to="/"
            className="inline-flex min-h-11 items-center gap-2 rounded-pill border border-rule bg-paper px-4 text-sm font-semibold text-ink hover:bg-paper-warm"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            <span>{t.backToHome}</span>
          </Link>
        </div>
        {/* Save to Homepage Prompt (after upload / AI result) */}
        {canEdit && recipe.status === 'READY' && !dismissSavePrompt && (
          <div
            role="region"
            aria-label={t.savePromptTitle}
            className="no-print mb-6 flex flex-wrap items-center justify-between gap-4 rounded-card border border-gajar/40 bg-gajar-soft/45 p-4 shadow-card"
          >
            {savedToHome ? (
              <div className="flex w-full flex-wrap items-center justify-between gap-3">
                <p className="font-semibold text-said">{t.savePromptSaved}</p>
                <Link
                  to="/"
                  className="inline-flex min-h-11 items-center rounded-pill bg-gajar px-5 text-sm font-bold text-ink hover:bg-gajar-hover"
                >
                  {t.savePromptViewHome}
                </Link>
              </div>
            ) : (
              <>
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-lg font-bold text-ink">
                    {t.savePromptTitle}
                  </p>
                  <p className="mt-0.5 text-sm text-ink-muted">
                    {t.savePromptDesc}
                  </p>
                  {saveHomeError && (
                    <p className="mt-1 text-xs font-semibold text-danger">
                      {saveHomeError}
                    </p>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <button
                    type="button"
                    disabled={savingToHome}
                    onClick={() => void handleSaveToHomepage()}
                    className="inline-flex min-h-11 items-center rounded-pill bg-gajar px-5 text-sm font-bold text-ink shadow-card transition-colors hover:bg-gajar-hover disabled:opacity-60"
                  >
                    {savingToHome ? t.savePromptSaving : t.savePromptYes}
                  </button>
                  <button
                    type="button"
                    disabled={savingToHome}
                    onClick={() => setDismissSavePrompt(true)}
                    className="inline-flex min-h-11 items-center rounded-pill border border-rule bg-paper px-4 text-sm font-semibold text-ink hover:bg-paper-warm"
                  >
                    {t.savePromptNo}
                  </button>
                </div>
              </>
            )}
          </div>
        )}

        {/* Title & top action bar */}
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            {recipe.verified && (
              <p className="text-xs font-semibold uppercase tracking-widest text-said">
                {t.checkedBy} {recipe.verified.by}
              </p>
            )}
            <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {t.dishTitles[recipe.id] ?? recipe.title}
            </h1>
          </div>

          <div className="no-print flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => void handleShare()}
              className="inline-flex min-h-12 items-center rounded-pill border border-rule bg-paper px-4 text-sm font-semibold text-ink hover:bg-paper-warm"
            >
              {shareStatus ?? t.shareBtn}
            </button>
            <Link
              to={`/r/${recipe.id}/cook`}
              className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-gajar px-5 text-base font-semibold text-ink shadow-card transition-colors hover:bg-gajar-hover"
            >
              <PotIcon className="h-5 w-5" />
              <span>{t.startCookMode}</span>
            </Link>
          </div>
        </div>

        {/* Header Info Strip */}
        <section
          aria-label="Recipe details"
          className="mb-6 flex flex-wrap items-center gap-x-5 gap-y-2 rounded-card border border-rule bg-paper-warm px-4 py-3 text-sm text-ink"
        >
          {recipe.cook && (
            <span>
              <strong className="font-semibold">{t.cookLabel}:</strong> {recipe.cook.name}
              {recipe.cook.relation ? ` (${recipe.cook.relation})` : ''}
            </span>
          )}
          {videoDurationSec !== null && (
            <span>
              <strong className="font-semibold">{t.videoLabel}:</strong>{' '}
              {formatDurationVerbose(videoDurationSec)}
            </span>
          )}
          <span>
            <strong className="font-semibold">{t.ingredientsLabel}:</strong>{' '}
            {recipe.ingredients.length}
          </span>
          {recipe.prep_minutes !== undefined && (
            <span>
              <strong className="font-semibold">{t.prepLabel}:</strong>{' '}
              {recipe.prep_minutes} {t.minsUnit}
            </span>
          )}
          {recipe.cook_minutes !== undefined && (
            <span>
              <strong className="font-semibold">{t.cookingTimeLabel}:</strong>{' '}
              {recipe.cook_minutes} {t.minsUnit}
            </span>
          )}
          {recipe.servings !== undefined && (
            <span>
              <strong className="font-semibold">{t.servingsLabel}:</strong>{' '}
              {recipe.servings}
            </span>
          )}
        </section>

        {/* Two-column layout on desktop, sticky top video on mobile */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left / Top Sticky Video Column */}
          <div className="no-print sticky top-0 z-20 -mx-4 bg-cream/95 px-4 pb-3 pt-2 lg:static lg:col-span-5 lg:mx-0 lg:bg-transparent lg:p-0">
            <div className="lg:sticky lg:top-6">
              <VideoPlayer
                ref={videoPlayerRef}
                video={recipe.video}
                title={t.dishTitles[recipe.id] ?? recipe.title}
              />
              {recipe.video.credit && (
                <p className="mt-2 text-xs font-semibold text-ink-muted">
                  {t.creditsLabel}: {recipe.video.credit}
                </p>
              )}
              <p className="mt-2 text-sm text-ink-muted">
                {t.tapTimestampHint}
              </p>
            </div>
          </div>

          {/* Right Column: Warnings, Trust Bar, Ingredients, Steps, Notes, Questions */}
          <div className="space-y-8 lg:col-span-7">
            {recipe.warnings && recipe.warnings.length > 0 && (
              <div
                role="note"
                className="rounded-card border border-amber-border bg-amber-surface p-4 text-sm text-ink"
              >
                <p className="font-semibold">
                  We could not check some parts of the video.
                </p>
                <ul className="mt-1 list-disc pl-5">
                  {recipe.warnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
                <p className="mt-1">
                  Those amounts stay as the cook said them, or Not said.
                </p>
              </div>
            )}

            <TrustSummaryBar
              ingredients={recipe.ingredients}
              activeFilter={sourceFilter}
              onToggleFilter={setSourceFilter}
            />

            {/* Ingredients */}
            <section aria-labelledby="ingredients-heading" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2
                    id="ingredients-heading"
                    className="font-serif text-2xl font-semibold text-ink"
                  >
                    {t.ingredientsLabel} ({filteredIngredients.length})
                  </h2>
                  <p className="text-sm text-ink-muted">
                    {t.ingredientsSubtitle}
                  </p>
                </div>

                {/* Honest 1x / 2x / 3x Scaler */}
                <div
                  role="group"
                  aria-label="Scale recipe amounts"
                  className="no-print inline-flex items-center rounded-pill border border-rule bg-paper p-1 shadow-card"
                >
                  {SCALE_OPTIONS.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setScale(opt)}
                      aria-pressed={scale === opt}
                      className={`min-h-12 rounded-pill px-3.5 text-sm font-semibold transition-colors ${
                        scale === opt
                          ? 'bg-ink text-cream'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      {opt}x
                    </button>
                  ))}
                </div>
              </div>

              {scale > 1 && (
                <p
                  role="status"
                  className="rounded-control border border-rule bg-paper-warm px-3.5 py-2 text-xs font-medium text-ink"
                >
                  Scaled {scaleStats.scaled} of {scaleStats.total} amounts; the
                  rest stay as the cook gave them.
                </p>
              )}

              {filteredIngredients.length === 0 ? (
                <div className="rounded-card border border-rule bg-paper p-6 text-center text-sm text-ink-muted">
                  No ingredients match this filter.{' '}
                  <button
                    type="button"
                    onClick={() => setSourceFilter(null)}
                    className="font-semibold text-gajar underline"
                  >
                    Show all
                  </button>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
                  {filteredIngredients.map((ingredient) => (
                    <IngredientCard
                      key={ingredient.id}
                      ingredient={ingredient}
                      linkedQuestion={questionByIngredient.get(ingredient.id)}
                      canEdit={canEdit}
                      checked={Boolean(ticks[ingredient.id])}
                      scale={scale}
                      onToggleChecked={handleToggleTick}
                      onSeek={handleSeek}
                      onSubmitAnswer={handleSubmitAnswer}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Steps */}
            <section
              aria-labelledby="steps-heading"
              className="space-y-4"
            >
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="steps-heading"
                  className="font-serif text-2xl font-semibold text-ink"
                >
                  {t.stepsLabel} ({recipe.steps.length})
                </h2>
                <span className="text-xs text-ink-muted">
                  {t.stepsSubtitle}
                </span>
              </div>

              {recipe.steps.length === 0 ? (
                <div className="rounded-card border border-rule bg-paper p-6 text-center text-sm text-ink-muted">
                  No steps were found in this recipe yet.
                </div>
              ) : (
                <div className="space-y-4">
                  {recipe.steps.map((step, index) => (
                    <StepCard
                      key={step.id}
                      step={step}
                      index={index}
                      language={language}
                      ingredients={recipe.ingredients}
                      video={recipe.video}
                      scale={scale}
                      onSeek={handleSeek}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Optional Cook's notes */}
            {recipe.notes && recipe.notes.length > 0 && (
              <section aria-labelledby="notes-heading" className="space-y-3">
                <h2
                  id="notes-heading"
                  className="font-serif text-2xl font-semibold text-ink"
                >
                  Cook’s notes
                </h2>
                <ul className="space-y-2.5">
                  {recipe.notes.map((note, idx) => (
                    <li
                      key={idx}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-rule bg-paper p-4 shadow-card"
                    >
                      <p className="flex-1 text-sm leading-relaxed text-ink">
                        {note.text}
                      </p>
                      {note.at !== undefined && (
                        <button
                          type="button"
                          onClick={() => handleSeek(note.at!, 'Cook note')}
                          className="no-print inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-pill border border-rule bg-paper-warm px-3 text-xs font-semibold text-ink hover:border-gajar hover:bg-gajar-soft"
                        >
                          <PlayIcon className="h-3.5 w-3.5 text-gajar" />
                          <span>{formatTimestamp(note.at)}</span>
                        </button>
                      )}
                    </li>
                  ))}
                </ul>
              </section>
            )}

            {/* Questions */}
            <div className="no-print">
              <QuestionsSection
                questions={recipe.questions}
                canEdit={canEdit}
                onSubmitAnswer={handleSubmitAnswer}
              />
            </div>

            {/* Edit-access footer */}
            {canEdit && (
              <footer className="no-print rounded-card border border-rule bg-paper-warm p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-xs leading-relaxed text-ink-muted">
                    <p className="font-semibold text-ink">
                      This browser can edit or delete this recipe
                    </p>
                    <p>
                      Anyone with the link can view it. Clearing browser data
                      removes edit access. AI can mishear. Check ingredients
                      for allergies.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setDeleteOpen(true)}
                    className="min-h-11 shrink-0 rounded-pill border border-danger/40 bg-danger-soft px-4 text-sm font-semibold text-danger hover:bg-danger hover:text-white"
                  >
                    Delete Recipe
                  </button>
                </div>
                {deleteError && (
                  <p className="mt-2 text-xs font-medium text-danger">
                    {deleteError}
                  </p>
                )}
              </footer>
            )}
          </div>
        </div>
      </div>

      <ConfirmModal
        open={deleteOpen}
        title="Delete this recipe?"
        description="This permanently removes the recipe, steps, and uploaded video link. This cannot be undone."
        confirmLabel="Delete Recipe"
        destructive
        busy={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteOpen(false)}
      />
    </Layout>
  )
}
