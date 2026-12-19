import { LANGUAGES } from '../lib/i18n'
import type { Language } from '../types'

interface LanguageToggleProps {
  language: Language
  onChange: (lang: Language) => void
  large?: boolean
}

export function LanguageToggle({
  language,
  onChange,
  large = false,
}: LanguageToggleProps) {
  const btnSize = large ? 'h-12 w-12 text-base' : 'h-9 w-9 text-sm'

  return (
    <div
      role="group"
      aria-label="Recipe language"
      className="inline-flex flex-wrap items-center rounded-pill border border-rule bg-paper p-1 shadow-card"
    >
      {LANGUAGES.map((item) => (
        <button
          key={item.code}
          type="button"
          onClick={() => onChange(item.code)}
          aria-label={`${item.nativeLabel} (${item.englishName})`}
          aria-pressed={language === item.code}
          title={`${item.nativeLabel} · ${item.englishName}`}
          className={`group relative inline-flex items-center justify-center rounded-pill font-bold transition-colors ${btnSize} ${
            language === item.code
              ? 'bg-ink text-cream'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          <span>{item.shortLabel}</span>
          <span
            role="tooltip"
            className="pointer-events-none absolute top-full left-1/2 z-50 mt-1.5 -translate-x-1/2 whitespace-nowrap rounded-control bg-ink px-2.5 py-1 text-xs font-medium text-cream opacity-0 shadow-card transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
          >
            {item.nativeLabel === item.englishName
              ? item.englishName
              : `${item.nativeLabel} (${item.englishName})`}
          </span>
        </button>
      ))}
    </div>
  )
}
