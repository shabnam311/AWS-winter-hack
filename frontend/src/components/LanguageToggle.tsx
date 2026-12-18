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
    ? 'px-4 min-h-14 min-w-14 text-base'
    : 'px-3 py-1.5 text-sm'

  return (
    <div
      role="group"
      aria-label="Recipe language"
      className="inline-flex items-center rounded-pill border border-rule bg-paper p-1 shadow-card"
    >
      <button
        type="button"
        onClick={() => onChange('en')}
        aria-pressed={language === 'en'}
        className={`rounded-pill font-semibold transition-colors ${btnPadding} ${
          language === 'en'
            ? 'bg-ink text-cream'
            : 'text-ink-muted hover:text-ink'
        }`}
      >
        EN
      </button>
      <button
        type="button"
        onClick={() => onChange('hi')}
        aria-pressed={language === 'hi'}
        className={`rounded-pill font-hindi font-semibold transition-colors ${btnPadding} ${
          language === 'hi'
            ? 'bg-ink text-cream'
            : 'text-ink-muted hover:text-ink'
        }`}
      >
        हिं
      </button>
    </div>
  )
}
