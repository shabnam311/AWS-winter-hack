import { useState } from 'react'
import { LANGUAGES } from '../lib/i18n'
import type { Language } from '../types'

interface LanguageToggleProps {
  language: Language
  onChange: (lang: Language) => void
  large?: boolean
  ariaLabel?: string
}

export function LanguageToggle({
  language,
  onChange,
  large = false,
  ariaLabel = 'Site language',
}: LanguageToggleProps) {
  const [expanded, setExpanded] = useState(false)

  const current = LANGUAGES.find((item) => item.code === language) ?? LANGUAGES[0]
  const btnSize = large ? 'h-12 w-12 text-base' : 'h-9 w-9 text-sm'
  const collapsedWidth = large ? 'w-[3.5rem]' : 'w-[2.75rem]'
  const expandedWidth = large ? 'w-[16.5rem]' : 'w-[12.75rem]'

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
      onFocus={() => setExpanded(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setExpanded(false)
        }
      }}
      className={`relative inline-flex items-center rounded-pill border border-rule bg-paper p-1 shadow-card transition-[width] duration-300 ease-out ${
        expanded ? expandedWidth : collapsedWidth
      }`}
    >
      {/* Collapsed state: single round box showing selected language letter */}
      {!expanded && (
        <button
          type="button"
          onClick={() => setExpanded(true)}
          aria-label={`${current.nativeLabel} (${current.englishName}) — hover or click to change language`}
          title={`${current.nativeLabel} · ${current.englishName}`}
          className={`inline-flex shrink-0 items-center justify-center rounded-pill bg-gajar font-bold text-white transition-transform ${btnSize}`}
        >
          <span>{current.shortLabel}</span>
        </button>
      )}

      {/* Expanded state: all 5 single-letter buttons with hover full-name tooltips */}
      {expanded && (
        <div className="flex w-full items-center justify-between gap-0.5">
          {LANGUAGES.map((item) => {
            const isSelected = language === item.code
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => {
                  onChange(item.code)
                  setExpanded(false)
                }}
                aria-label={`${item.nativeLabel} (${item.englishName})`}
                aria-pressed={isSelected}
                className={`group relative inline-flex shrink-0 items-center justify-center rounded-pill font-bold transition-colors ${btnSize} ${
                  isSelected
                    ? 'bg-gajar text-white'
                    : 'text-ink-muted hover:bg-paper-warm hover:text-ink'
                }`}
              >
                <span>{item.shortLabel}</span>
                <span
                  role="tooltip"
                  className="pointer-events-none absolute top-full left-1/2 z-50 mt-2 -translate-x-1/2 whitespace-nowrap rounded-control bg-ink px-2.5 py-1 text-xs font-medium text-cream opacity-0 shadow-sticky transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                >
                  {item.nativeLabel === item.englishName
                    ? item.englishName
                    : `${item.nativeLabel} (${item.englishName})`}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </div>
  )
}
