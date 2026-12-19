import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { USE_MOCK, listGalleryRecipes } from '../api/client'
import { resetMockSample } from '../api/mock'
import type { GalleryRecipeSummary } from '../types'
import { GalleryCard } from '../components/GalleryCard'
import {
  ArrowRightIcon,
  CameraIcon,
  NotebookIcon,
  PotIcon,
  SpoonIcon,
} from '../components/Icons'
import { Layout } from '../components/Layout'
import { StatusBadge } from '../components/StatusBadge'

export function HomePage() {
  const navigate = useNavigate()
  const [gallery, setGallery] = useState<GalleryRecipeSummary[]>([])

  useEffect(() => {
    let active = true
    void listGalleryRecipes().then((items) => {
      if (active) setGallery(items)
    })
    return () => {
      active = false
    }
  }, [])

  const handleTrySample = () => {
    if (gallery.length > 0) {
      navigate(`/r/${encodeURIComponent(gallery[0].slug)}`)
      return
    }
    if (USE_MOCK) {
      resetMockSample()
    }
    navigate('/r/sample')
  }

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
        {/* Hero */}
        <section className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <p className="inline-flex items-center gap-1.5 rounded-pill border border-rule bg-paper px-3 py-1 text-xs font-semibold uppercase tracking-wider text-gajar">
              <SpoonIcon className="h-3.5 w-3.5" />
              <span>For recipes that say “andaaz se”</span>
            </p>

            <h1 className="mt-4 font-serif text-4xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">
              Turn “thoda sa” into a recipe you can follow.
            </h1>

            <p className="mt-4 text-lg leading-relaxed text-ink-muted">
              Upload a video of someone cooking. We write the recipe using only
              what they said. Anything vague stays marked{' '}
              <strong className="text-ink">Not said</strong>, and we ask the
              cook.
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              {(USE_MOCK || gallery.length > 0) && (
                <button
                  type="button"
                  onClick={handleTrySample}
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-pill bg-gajar px-7 text-lg font-bold text-ink shadow-card transition-colors hover:bg-gajar-hover"
                >
                  <span>See an example recipe</span>
                  <ArrowRightIcon className="h-5 w-5" />
                </button>
              )}

              <Link
                to="/new"
                className={`inline-flex min-h-14 items-center justify-center rounded-pill px-7 text-base font-semibold transition-colors ${
                  USE_MOCK || gallery.length > 0
                    ? 'border-2 border-ink/25 bg-paper text-ink hover:border-ink/50 hover:bg-paper-warm'
                    : 'bg-gajar text-lg font-bold text-ink shadow-card hover:bg-gajar-hover'
                }`}
              >
                Make a recipe from a video
              </Link>
            </div>
          </div>

          {/* Before / After Proof Preview Card */}
          <div className="lg:col-span-6">
            <div
              aria-label="Example showing how vague phrases are handled"
              className="rounded-card border border-rule bg-paper p-5 shadow-sticky sm:p-6"
            >
              <div className="flex items-center justify-between gap-2 border-b border-rule pb-3">
                <span className="font-serif text-base font-semibold text-ink">
                  Example: a vague amount
                </span>
                <span className="text-sm font-medium text-ink-muted">
                  Gajar Halwa · 01:18
                </span>
              </div>

              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {/* Before (honest label) */}
                <div className="rounded-control border border-rule bg-cream p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                      The cook says
                    </span>
                    <StatusBadge status="not_said" />
                  </div>
                  <p className="mt-3 font-serif text-lg font-semibold italic text-ink">
                    “thoda sa ghee”
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    Never guessed as 1 tsp. Marked <strong className="text-ink">Not said</strong>{' '}
                    and queued as a question for the cook.
                  </p>
                </div>

                {/* After (cook answered / shown) */}
                <div className="rounded-control border border-said/35 bg-said-soft/60 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-said">
                      After the cook answers
                    </span>
                    <span className="rounded-pill bg-gajar-soft px-2 py-0.5 text-xs font-semibold text-ink">
                      Added later · Cook
                    </span>
                  </div>

                  <div className="mt-2.5 flex items-center gap-3">
                    <img
                      src="/frames/ghee-spoon.svg"
                      alt="Video frame of two brass spoons of melted ghee"
                      className="h-14 w-20 shrink-0 rounded-control border border-rule object-cover"
                    />
                    <div>
                      <p className="font-serif text-base font-bold text-ink">
                        2 spoons. Added later by the cook.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Recipes from real kitchens (only rendered when gallery is non-empty) */}
        {gallery.length > 0 && (
          <section
            aria-labelledby="gallery-heading"
            className="mt-12 sm:mt-16"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-3">
              <h2
                id="gallery-heading"
                className="font-serif text-2xl font-bold text-ink sm:text-3xl"
              >
                Recipes from real kitchens
              </h2>
              <Link
                to="/recipes"
                className="text-sm font-semibold text-gajar underline underline-offset-4 hover:text-gajar-hover"
              >
                Browse all recipes
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-5 lg:grid-cols-3">
              {gallery.slice(0, 6).map((item) => (
                <GalleryCard key={item.slug} item={item} />
              ))}
            </div>
          </section>
        )}

        {/* 3-Step Strip */}
        <section aria-label="How Andaaz Se works" className="mt-12 sm:mt-16">
          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-card border border-rule bg-paper p-5 shadow-card">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-control bg-gajar-soft text-gajar">
                <CameraIcon className="h-6 w-6" />
              </div>
              <h2 className="mt-3 font-serif text-xl font-semibold text-ink">
                1. Record
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                Film hands and pan on your phone while the cook talks naturally
                in Hindi or Hinglish.
              </p>
            </div>

            <div className="rounded-card border border-rule bg-paper p-5 shadow-card">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-control bg-shown-soft text-shown">
                <NotebookIcon className="h-6 w-6" />
              </div>
              <h2 className="mt-3 font-serif text-xl font-semibold text-ink">
                2. Check
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                Tap any ingredient to watch the moment the cook said it. Each
                amount is labelled <strong className="text-ink">Cook said</strong>,{' '}
                <strong className="text-ink">Shown on video</strong> or{' '}
                <strong className="text-ink">Not said</strong>.
              </p>
            </div>

            <div className="rounded-card border border-rule bg-paper p-5 shadow-card">
              <div className="inline-flex h-11 w-11 items-center justify-center rounded-control bg-said-soft text-said">
                <PotIcon className="h-6 w-6" />
              </div>
              <h2 className="mt-3 font-serif text-xl font-semibold text-ink">
                3. Cook
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                One big step per screen, Hindi/English toggle, persistent
                timers, and replay of the cook’s own voice.
              </p>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  )
}
