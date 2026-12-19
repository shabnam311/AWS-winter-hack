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
import { useI18n } from '../lib/i18n'

export function HomePage() {
  const navigate = useNavigate()
  const { t } = useI18n()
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
              <span>{t.heroBadge}</span>
            </p>

            <h1 className="mt-4 font-serif text-4xl font-bold leading-tight tracking-tight text-ink sm:text-5xl">
              {t.heroTitle}
            </h1>

            <p className="mt-4 text-lg leading-relaxed text-ink-muted">
              {t.heroSubtitle}
            </p>

            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              {(USE_MOCK || gallery.length > 0) && (
                <button
                  type="button"
                  onClick={handleTrySample}
                  className="inline-flex min-h-14 items-center justify-center gap-2 rounded-pill bg-gajar px-7 text-lg font-bold text-ink shadow-card transition-colors hover:bg-gajar-hover"
                >
                  <span>{t.seeExample}</span>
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
                {t.makeRecipeFromVideo}
              </Link>
            </div>
          </div>

          {/* Before / After Proof Preview Card */}
          <div className="lg:col-span-6">
            <div
              aria-label={t.exampleCardTitle}
              className="rounded-card border border-rule bg-paper p-5 shadow-sticky sm:p-6"
            >
              <div className="flex items-center justify-between gap-2 border-b border-rule pb-3">
                <span className="font-serif text-base font-semibold text-ink">
                  {t.exampleCardTitle}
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
                      {t.cookSays}
                    </span>
                    <StatusBadge status="not_said" />
                  </div>
                  <p className="mt-3 font-serif text-lg font-semibold italic text-ink">
                    {t.vaguePhraseQuote}
                  </p>
                  <p className="mt-2 text-sm leading-relaxed text-ink-muted">
                    {t.vaguePhraseDesc}
                  </p>
                </div>

                {/* After (cook answered / shown) */}
                <div className="rounded-control border border-said/35 bg-said-soft/60 p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-said">
                      {t.afterCookAnswers}
                    </span>
                    <span className="rounded-pill bg-gajar-soft px-2 py-0.5 text-xs font-semibold text-ink">
                      {t.addedLaterCook}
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
                        {t.vagueAnswerDesc}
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
                {t.galleryHeading}
              </h2>
              <Link
                to="/recipes"
                className="text-sm font-semibold text-gajar underline underline-offset-4 hover:text-gajar-hover"
              >
                {t.browseAll}
              </Link>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {gallery.slice(0, 6).map((item) => (
                <GalleryCard key={item.slug} item={item} />
              ))}
            </div>
          </section>
        )}

        {/* 3-Step Strip */}
        <section aria-label="How Andaaz Se works" className="mt-12 sm:mt-16">
          <div className="grid items-stretch gap-4 sm:grid-cols-3">
            <div className="flex h-full min-w-0 flex-col rounded-card border border-rule bg-paper p-5 shadow-card">
              <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-gajar-soft text-gajar">
                <CameraIcon className="h-6 w-6" />
              </div>
              <h2 className="mt-3 font-serif text-xl font-semibold leading-snug text-ink">
                {t.step1Title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                {t.step1Desc}
              </p>
            </div>

            <div className="flex h-full min-w-0 flex-col rounded-card border border-rule bg-paper p-5 shadow-card">
              <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-shown-soft text-shown">
                <NotebookIcon className="h-6 w-6" />
              </div>
              <h2 className="mt-3 font-serif text-xl font-semibold leading-snug text-ink">
                {t.step2Title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                {t.step2Desc}
              </p>
            </div>

            <div className="flex h-full min-w-0 flex-col rounded-card border border-rule bg-paper p-5 shadow-card">
              <div className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-said-soft text-said">
                <PotIcon className="h-6 w-6" />
              </div>
              <h2 className="mt-3 font-serif text-xl font-semibold leading-snug text-ink">
                {t.step3Title}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                {t.step3Desc}
              </p>
            </div>
          </div>
        </section>
      </div>
    </Layout>
  )
}
