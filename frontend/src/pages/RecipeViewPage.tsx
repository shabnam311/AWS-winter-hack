import { useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router'
import { deleteRecipe, submitAnswer } from '../api/client'
import { getEditKey, getStoredLanguage, saveLanguage } from '../lib/storage'
import type { Language, Recipe, Source } from '../types'
import { ConfirmModal } from '../components/ConfirmModal'
import { PotIcon } from '../components/Icons'
import { IngredientCard } from '../components/IngredientCard'
import { LanguageToggle } from '../components/LanguageToggle'
import { Layout } from '../components/Layout'
import { QuestionsSection } from '../components/QuestionsSection'
import { StepCard } from '../components/StepCard'
import { TrustSummaryBar } from '../components/TrustSummaryBar'
import { VideoPlayer, type VideoPlayerHandle } from '../components/VideoPlayer'

interface RecipeViewPageProps {
  recipe: Recipe
  onRecipeUpdated: () => Promise<void>
}

export function RecipeViewPage({
  recipe,
  onRecipeUpdated,
}: RecipeViewPageProps) {
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const videoPlayerRef = useRef<VideoPlayerHandle | null>(null)

  const [storedLanguage, setStoredLanguage] = useState<Language>(() =>
    getStoredLanguage(),
  )
  const [sourceFilter, setSourceFilter] = useState<Source | null>(null)
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [deleteError, setDeleteError] = useState<string | null>(null)

  const urlLang = searchParams.get('lang')
  const language: Language =
    urlLang === 'hi' || urlLang === 'en' ? urlLang : storedLanguage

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
    return recipe.ingredients.filter((item) => item.source === sourceFilter)
  }, [recipe.ingredients, sourceFilter])

  const handleLanguageChange = (next: Language) => {
    setStoredLanguage(next)
    saveLanguage(next)
    if (searchParams.has('lang')) {
      const updated = new URLSearchParams(searchParams)
      updated.set('lang', next)
      setSearchParams(updated, { replace: true })
    }
  }

  const handleSeek = (seconds: number, _label: string) => {
    videoPlayerRef.current?.seekTo(seconds)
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

  return (
    <Layout>
      <div className="mx-auto max-w-6xl px-4 py-6 sm:py-8">
        {/* Title & top action bar */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gajar">
              Verified Kitchen Recipe
            </p>
            <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              {recipe.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <LanguageToggle
              language={language}
              onChange={handleLanguageChange}
            />
            <Link
              to={`/r/${recipe.id}/cook`}
              className="inline-flex min-h-12 items-center gap-2 rounded-pill bg-gajar px-5 text-base font-semibold text-ink shadow-card transition-colors hover:bg-gajar-hover"
            >
              <PotIcon className="h-5 w-5" />
              <span>Start Cook Mode</span>
            </Link>
          </div>
        </div>

        {/* Two-column layout on desktop, sticky top video on mobile */}
        <div className="grid gap-8 lg:grid-cols-12">
          {/* Left / Top Sticky Video Column */}
          <div className="sticky top-0 z-20 -mx-4 bg-cream/95 px-4 pb-3 pt-2 lg:static lg:col-span-5 lg:mx-0 lg:bg-transparent lg:p-0">
            <div className="lg:sticky lg:top-6">
              <VideoPlayer
                ref={videoPlayerRef}
                src={recipe.video_url}
                title={recipe.title}
              />
              <p className="mt-2.5 hidden text-xs text-ink-muted lg:block">
                Tap any ingredient or step timestamp to jump straight to that
                moment in the cook’s video.
              </p>
            </div>
          </div>

          {/* Right Column: Trust Bar, Ingredients, Steps, Questions */}
          <div className="space-y-8 lg:col-span-7">
            <TrustSummaryBar
              ingredients={recipe.ingredients}
              activeFilter={sourceFilter}
              onToggleFilter={setSourceFilter}
            />

            {/* Ingredients */}
            <section aria-labelledby="ingredients-heading" className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="ingredients-heading"
                  className="font-serif text-2xl font-semibold text-ink"
                >
                  Ingredients ({filteredIngredients.length})
                </h2>
                <span className="text-xs text-ink-muted">
                  Exact words preserved · tap timestamp to verify
                </span>
              </div>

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
                      onSeek={handleSeek}
                      onSubmitAnswer={handleSubmitAnswer}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Steps */}
            <section aria-labelledby="steps-heading" className="space-y-4">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2
                  id="steps-heading"
                  className="font-serif text-2xl font-semibold text-ink"
                >
                  Steps ({recipe.steps.length})
                </h2>
                <span className="text-xs text-ink-muted">
                  Tap any step to watch the clip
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
                      onSeek={handleSeek}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Questions */}
            <QuestionsSection
              questions={recipe.questions}
              canEdit={canEdit}
              onSubmitAnswer={handleSubmitAnswer}
            />

            {/* Edit-access footer */}
            {canEdit && (
              <footer className="rounded-card border border-rule bg-paper-warm p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="text-xs leading-relaxed text-ink-muted">
                    <p className="font-semibold text-ink">
                      This browser can edit or delete this recipe
                    </p>
                    <p>
                      Anyone with the link can view it. Clearing browser data
                      removes edit access.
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
