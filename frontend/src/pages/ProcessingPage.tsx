import { useEffect, useState } from 'react'
import { startProcessing } from '../api/client'
import { formatTimestamp } from '../lib/format'
import type { Recipe, Status } from '../types'
import { AlertIcon, CheckIcon } from '../components/Icons'
import { Layout } from '../components/Layout'

interface ProcessingPageProps {
  recipe: Recipe
  onRetryStarted: () => Promise<void>
}

interface StepStage {
  status: Exclude<Status, 'READY' | 'FAILED' | 'PROCESSING'>
  label: string
  detail: string
}

const STAGES: StepStage[] = [
  {
    status: 'UPLOADING',
    label: 'Uploading',
    detail: 'Sending your video.',
  },
  {
    status: 'LISTENING',
    label: 'Listening',
    detail: 'Reading what the cook said.',
  },
  {
    status: 'WRITING',
    label: 'Writing',
    detail: 'Writing the recipe. Missing amounts stay empty.',
  },
  {
    status: 'LOOKING',
    label: 'Watching the hands',
    detail: 'Checking the video for amounts shown by hand.',
  },
]

const STAGE_INDEX: Record<Status, number> = {
  UPLOADING: 0,
  LISTENING: 1,
  WRITING: 2,
  LOOKING: 3,
  PROCESSING: -1,
  READY: 4,
  FAILED: -1,
}

export function ProcessingPage({
  recipe,
  onRetryStarted,
}: ProcessingPageProps) {
  const [elapsedSec, setElapsedSec] = useState(0)
  const [retrying, setRetrying] = useState(false)
  const [retryError, setRetryError] = useState<string | null>(null)

  useEffect(() => {
    if (recipe.status === 'FAILED' || recipe.status === 'READY') return
    const timer = window.setInterval(() => {
      setElapsedSec((prev) => prev + 1)
    }, 1000)
    return () => window.clearInterval(timer)
  }, [recipe.status])

  const handleRetry = async () => {
    setRetrying(true)
    setRetryError(null)
    try {
      await startProcessing(recipe.id)
      setElapsedSec(0)
      await onRetryStarted()
    } catch (err) {
      setRetryError(
        err instanceof Error ? err.message : 'Could not restart processing.',
      )
    } finally {
      setRetrying(false)
    }
  }

  const currentIdx = STAGE_INDEX[recipe.status]

  return (
    <Layout>
      <div className="mx-auto max-w-xl px-4 py-10 sm:py-14">
        <div className="rounded-card border border-rule bg-paper p-6 shadow-card sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-widest text-gajar">
              Your recipe is being made
            </span>
            {recipe.status !== 'FAILED' && (
              <span className="rounded-pill border border-rule bg-paper-warm px-3 py-1 font-mono text-xs font-semibold text-ink-muted">
                Elapsed {formatTimestamp(elapsedSec)}
              </span>
            )}
          </div>

          <h1 className="mt-2 font-serif text-2xl font-bold text-ink sm:text-3xl">
            {recipe.title}
          </h1>

          {recipe.status === 'FAILED' ? (
            <div
              role="alert"
              className="mt-6 rounded-card border border-danger/35 bg-danger-soft p-5"
            >
              <div className="flex items-start gap-3">
                <AlertIcon className="mt-0.5 h-6 w-6 shrink-0 text-danger" />
                <div>
                  <h2 className="font-serif text-lg font-semibold text-ink">
                    We hit a snag reading this video
                  </h2>
                  <p className="mt-1.5 text-base leading-relaxed text-ink">
                    {recipe.error ??
                      'Something went wrong while processing this recording.'}
                  </p>
                </div>
              </div>

              {retryError && (
                <p className="mt-3 text-sm font-medium text-danger">
                  {retryError}
                </p>
              )}

              <button
                type="button"
                disabled={retrying}
                onClick={handleRetry}
                className="mt-5 inline-flex min-h-12 items-center justify-center rounded-pill bg-gajar px-6 text-base font-semibold text-ink shadow-card hover:bg-gajar-hover disabled:opacity-60"
              >
                {retrying ? 'Starting again…' : 'Try Again'}
              </button>
            </div>
          ) : recipe.status === 'PROCESSING' ? (
            <div className="mt-6 rounded-card border border-rule bg-paper-warm p-5">
              <div className="flex items-center gap-3">
                <span
                  aria-hidden="true"
                  className="h-3.5 w-3.5 shrink-0 rounded-pill bg-gajar animate-pulse"
                />
                <p className="font-serif text-xl font-semibold text-ink">
                  Working on it
                </p>
              </div>
              <p className="mt-2 text-sm text-ink-muted">
                {elapsedSec >= 240
                  ? 'Still working. Longer videos take longer. You can leave this page open.'
                  : 'Usually takes 1–2 minutes. Checking the video and building your recipe now. Keep this tab open, or bookmark this page. You can come back to this link.'}
              </p>
            </div>
          ) : (
            <>
              <p className="mt-2 text-sm text-ink-muted">
                {elapsedSec >= 240
                  ? 'Still working. Longer videos take longer. You can leave this page open.'
                  : 'Usually takes 1–2 minutes. We never guess missing quantities—any vague moment is kept honest for the cook. Keep this tab open, or bookmark this page. You can come back to this link.'}
              </p>

              <ol className="mt-7 space-y-5" aria-label="Processing stages">
                {STAGES.map((stage, idx) => {
                  const isDone = idx < currentIdx
                  const isActive = idx === currentIdx
                  return (
                    <li key={stage.status} className="flex items-start gap-4">
                      <div
                        aria-hidden="true"
                        className={`mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-pill border-2 font-semibold transition-colors ${
                          isDone
                            ? 'border-said bg-said text-white'
                            : isActive
                              ? 'border-gajar bg-gajar-soft text-ink animate-pulse'
                              : 'border-rule bg-cream text-ink-muted'
                        }`}
                      >
                        {isDone ? (
                          <CheckIcon className="h-4 w-4" />
                        ) : (
                          <span className="text-sm">{idx + 1}</span>
                        )}
                      </div>

                      <div className="min-w-0 flex-1 pt-0.5">
                        <div className="flex items-center gap-2">
                          <p
                            className={`font-serif text-lg font-semibold ${
                              isActive || isDone ? 'text-ink' : 'text-ink-muted'
                            }`}
                          >
                            {stage.label}
                          </p>
                          {isActive && (
                            <span className="rounded-pill bg-gajar-soft px-2.5 py-0.5 text-xs font-semibold text-ink">
                              In progress
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-sm text-ink-muted">
                          {stage.detail}
                        </p>
                      </div>
                    </li>
                  )
                })}
              </ol>
            </>
          )}
        </div>
      </div>
    </Layout>
  )
}
