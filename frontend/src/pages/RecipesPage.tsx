import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router'
import { listGalleryRecipes } from '../api/client'
import type { GalleryRecipeSummary } from '../types'
import { GalleryCard } from '../components/GalleryCard'
import { Layout } from '../components/Layout'
import { useI18n } from '../lib/i18n'

export function RecipesPage() {
  const { t } = useI18n()
  const [gallery, setGallery] = useState<GalleryRecipeSummary[]>([])
  const [loaded, setLoaded] = useState(false)
  const [selectedTag, setSelectedTag] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    void listGalleryRecipes().then((items) => {
      if (!active) return
      setGallery(items)
      setLoaded(true)
    })
    return () => {
      active = false
    }
  }, [])

  const allTags = useMemo(() => {
    const tagSet = new Set<string>()
    for (const item of gallery) {
      for (const tag of item.tags) {
        tagSet.add(tag)
      }
    }
    return Array.from(tagSet)
  }, [gallery])

  const filtered = useMemo(() => {
    if (!selectedTag) return gallery
    return gallery.filter((item) => item.tags.includes(selectedTag))
  }, [gallery, selectedTag])

  return (
    <Layout>
      <div className="mx-auto max-w-5xl px-4 py-8 sm:py-12">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-widest text-gajar">
              {t.kitchenArchive}
            </p>
            <h1 className="mt-1 font-serif text-3xl font-bold text-ink sm:text-4xl">
              {t.galleryHeading}
            </h1>
          </div>
          <Link
            to="/"
            className="inline-flex min-h-11 items-center rounded-pill border border-rule bg-paper px-4 text-sm font-semibold text-ink hover:bg-paper-warm"
          >
            {t.backHome}
          </Link>
        </div>

        {allTags.length > 0 && (
          <div
            role="group"
            aria-label="Filter recipes by tag"
            className="mt-6 flex flex-wrap gap-2"
          >
            <button
              type="button"
              onClick={() => setSelectedTag(null)}
              aria-pressed={selectedTag === null}
              className={`min-h-10 rounded-pill border px-4 text-xs font-semibold transition-colors ${
                selectedTag === null
                  ? 'border-ink bg-ink text-cream'
                  : 'border-rule bg-paper text-ink hover:bg-paper-warm'
              }`}
            >
              {t.allTag} ({gallery.length})
            </button>
            {allTags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() =>
                  setSelectedTag(selectedTag === tag ? null : tag)
                }
                aria-pressed={selectedTag === tag}
                className={`min-h-10 rounded-pill border px-4 text-xs font-semibold transition-colors ${
                  selectedTag === tag
                    ? 'border-gajar bg-gajar-soft text-ink'
                    : 'border-rule bg-paper text-ink-muted hover:bg-paper-warm hover:text-ink'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        )}

        {loaded && filtered.length > 0 && (
          <div className="mt-8 grid grid-cols-1 gap-5 lg:grid-cols-3">
            {filtered.map((item) => (
              <GalleryCard key={item.slug} item={item} />
            ))}
          </div>
        )}
      </div>
    </Layout>
  )
}
