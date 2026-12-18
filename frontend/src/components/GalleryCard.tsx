import { Link } from 'react-router'
import { formatDurationVerbose } from '../lib/format'
import { DISPLAY_STATUS_META } from '../lib/status'
import type { DisplayStatus, GalleryRecipeSummary } from '../types'
import { PotIcon } from './Icons'

interface GalleryCardProps {
  item: GalleryRecipeSummary
}

const ORDER: DisplayStatus[] = ['said', 'shown', 'not_said', 'answered']

export function GalleryCard({ item }: GalleryCardProps) {
  const thumbUrl =
    item.thumb ??
    (item.video.kind === 'youtube'
      ? `https://i.ytimg.com/vi/${encodeURIComponent(item.video.id)}/hqdefault.jpg`
      : null)

  const total = Math.max(
    1,
    item.counts.said +
      item.counts.shown +
      item.counts.not_said +
      item.counts.answered,
  )

  return (
    <Link
      to={`/r/${encodeURIComponent(item.slug)}`}
      className="group flex flex-col overflow-hidden rounded-card border border-rule bg-paper shadow-card transition-colors hover:border-gajar"
    >
      <div className="aspect-video w-full overflow-hidden bg-paper-warm">
        {thumbUrl ? (
          <img
            src={thumbUrl}
            alt={`Cooking preview for ${item.title}`}
            className="h-full w-full object-cover transition-transform group-hover:scale-[1.02]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center text-ink-muted">
            <PotIcon className="h-10 w-10" />
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between p-4">
        <div>
          {item.verified && (
            <p className="text-xs font-semibold uppercase tracking-wider text-said">
              Checked by {item.verified.by}
            </p>
          )}
          <h3 className="mt-1 font-serif text-lg font-semibold text-ink group-hover:text-gajar-hover">
            {item.title}
          </h3>
          <p className="mt-1 text-xs text-ink-muted">
            {item.cook.name}
            {item.cook.relation ? ` (${item.cook.relation})` : ''} ·{' '}
            {formatDurationVerbose(item.duration_sec)}
          </p>
        </div>

        <div className="mt-3">
          {/* Mini 4-colour trust bar */}
          <div
            aria-hidden="true"
            className="flex h-2.5 w-full overflow-hidden rounded-pill bg-skeleton"
          >
            {ORDER.map((status) => {
              const count = item.counts[status]
              if (count <= 0) return null
              const widthPct = (count / total) * 100
              return (
                <div
                  key={status}
                  style={{ width: `${widthPct}%` }}
                  className={`h-full ${DISPLAY_STATUS_META[status].barClass}`}
                />
              )
            })}
          </div>
          <p className="mt-1.5 text-xs text-ink-muted">
            {ORDER.filter((s) => item.counts[s] > 0)
              .map((s) => `${item.counts[s]} ${DISPLAY_STATUS_META[s].shortLabel}`)
              .join(' · ')}
          </p>
        </div>
      </div>
    </Link>
  )
}
