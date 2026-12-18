import { Link, useParams } from 'react-router'
import { resetMockSample } from '../api/mock'
import { USE_MOCK } from '../api/client'
import { useRecipePolling } from '../lib/useRecipePolling'
import { Layout } from '../components/Layout'
import { RecipeSkeleton } from '../components/RecipeSkeleton'
import { ProcessingPage } from './ProcessingPage'
import { RecipeViewPage } from './RecipeViewPage'

export function RecipeRoutePage() {
  const { id } = useParams<{ id: string }>()
  const { recipe, loading, error, refresh } = useRecipePolling(id)

  if (loading && !recipe) {
    return (
      <Layout>
        <RecipeSkeleton />
      </Layout>
    )
  }

  if (error && !recipe) {
    const isSample = id === 'sample' || id === 'gajar-halwa'
    return (
      <Layout>
        <div className="mx-auto max-w-lg px-4 py-12">
          <div className="rounded-card border border-rule bg-paper p-6 shadow-card">
            <h1 className="font-serif text-2xl font-bold text-ink">
              We couldn’t find that recipe
            </h1>
            <p className="mt-2 text-base text-ink-muted">{error}</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/"
                className="inline-flex min-h-12 items-center rounded-pill bg-gajar px-6 text-base font-semibold text-ink hover:bg-gajar-hover"
              >
                Go home
              </Link>
              {USE_MOCK && isSample && (
                <button
                  type="button"
                  onClick={() => {
                    resetMockSample()
                    void refresh()
                  }}
                  className="inline-flex min-h-12 items-center rounded-pill border border-rule bg-cream px-5 text-base font-semibold text-ink hover:bg-paper-warm"
                >
                  Restore sample recipe
                </button>
              )}
            </div>
          </div>
        </div>
      </Layout>
    )
  }

  if (!recipe) return null

  if (recipe.status === 'READY') {
    return <RecipeViewPage recipe={recipe} onRecipeUpdated={refresh} />
  }

  return <ProcessingPage recipe={recipe} onRetryStarted={refresh} />
}
