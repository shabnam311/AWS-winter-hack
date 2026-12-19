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
  const btnPadding = large
    ? 'px-3.5 min-h-12 text-sm'
    : 'px-2.5 py-1.5 text-xs'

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
          aria-pressed={language === item.code}
          title={item.englishName}
          className={`rounded-pill font-semibold transition-colors ${btnPadding} ${
            language === item.code
              ? 'bg-ink text-cream'
              : 'text-ink-muted hover:text-ink'
          }`}
        >
          {item.nativeLabel}
        </button>
      ))}
    </div>
  )
}
