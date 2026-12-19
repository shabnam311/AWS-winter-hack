import { Link } from 'react-router'
import { useI18n } from '../lib/i18n'
import type { GalleryRecipeSummary } from '../types'
import { PotIcon, TimerIcon } from './Icons'

interface GalleryCardProps {
  item: GalleryRecipeSummary
}

export function GalleryCard({ item }: GalleryCardProps) {
  const { t } = useI18n()

  const thumbUrl =
    item.thumb ??
    (item.video.kind === 'youtube'
      ? `https://i.ytimg.com/vi/${encodeURIComponent(item.video.id)}/hqdefault.jpg`
      : null)

  const displayTitle = t.dishTitles[item.slug] ?? item.title
  const minutes = Math.max(1, Math.round(item.duration_sec / 60))

  return (
    <Link
      to={`/r/${encodeURIComponent(item.slug)}`}
      className="group flex h-72 flex-col overflow-hidden rounded-card border border-rule bg-paper shadow-card transition-all hover:border-gajar hover:shadow-sticky"
    >
      {/* Top half: juicy food image */}
      <div className="h-1/2 w-full shrink-0 overflow-hidden bg-paper-warm">
        {thumbUrl ? (
          <img
            src={thumbUrl}
            alt={displayTitle}
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-ink-muted">
            <PotIcon className="h-10 w-10" />
          </div>
        )}
      </div>

      {/* Bottom half (cut horizontally): dish name and time to complete */}
      <div className="flex h-1/2 flex-col justify-between border-t border-rule bg-paper p-4">
        <div>
          {item.verified && (
            <p className="text-[11px] font-semibold uppercase tracking-wider text-said">
              {t.checkedBy} {item.verified.by}
            </p>
          )}
          <h3 className="mt-0.5 line-clamp-2 font-serif text-lg font-bold leading-snug text-ink group-hover:text-gajar-hover">
            {displayTitle}
          </h3>
        </div>

        <div className="flex items-center justify-between gap-2 text-sm text-ink-muted">
          <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
            <TimerIcon className="h-4 w-4 shrink-0 text-gajar" />
            <span>
              {minutes} {t.minsUnit}
            </span>
          </span>
          <span className="truncate text-xs">{item.cook.name}</span>
        </div>
      </div>
    </Link>
  )
}
