import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { listGalleryRecipes } from '../api/client'
import type { GalleryRecipeSummary } from '../types'
import { GalleryCard } from '../components/GalleryCard'
import {
  CameraIcon,
  NotebookIcon,
  PotIcon,
  SpoonIcon,
} from '../components/Icons'
import { Layout } from '../components/Layout'
import { useI18n } from '../lib/i18n'

export function HomePage() {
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
              <Link
                to="/new"
                className="inline-flex min-h-14 items-center justify-center rounded-pill bg-gajar px-7 text-lg font-bold text-ink shadow-card transition-colors hover:bg-gajar-hover"
              >
                {t.makeRecipeFromVideo}
              </Link>
            </div>
          </div>

          {/* Cook with Dadi Hero Image */}
          <div className="lg:col-span-6">
            <div className="overflow-hidden rounded-card border border-rule bg-paper shadow-sticky">
              <img
                src="/cook-with-dadi.jpg"
                alt="Cook with Dadi"
                className="h-full w-full object-cover"
              />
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
        <section aria-label="How Cook with Dadi works" className="mt-12 sm:mt-16">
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
