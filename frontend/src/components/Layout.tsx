import { useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { USE_MOCK } from '../api/client'
import { applyTextSize, getStoredTextSize } from '../lib/textSize'
import { NotebookIcon } from './Icons'

interface LayoutProps {
  children: ReactNode
  compactHeader?: boolean
}

const TEXT_SIZES = [
  { pct: 100, label: 'A', aria: 'Text size normal' },
  { pct: 125, label: 'A+', aria: 'Text size large' },
  { pct: 150, label: 'A++', aria: 'Text size extra large' },
] as const

export function Layout({ children, compactHeader = false }: LayoutProps) {
  const [textSize, setTextSize] = useState<number>(() => getStoredTextSize())

  const handleTextSize = (pct: number) => {
    applyTextSize(pct)
    setTextSize(pct)
  }

  return (
    <div className="min-h-screen bg-cream text-ink flex flex-col">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-pill focus:bg-gajar focus:px-4 focus:py-2 focus:font-semibold focus:text-ink"
      >
        Skip to recipe content
      </a>

      <header className="border-b border-rule bg-cream/95">
        <div
          className={`mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 ${
            compactHeader ? 'py-2.5' : 'py-3.5'
          }`}
        >
          <Link
            to="/"
            className="inline-flex items-center gap-2.5 rounded-control py-1 text-ink hover:opacity-85"
          >
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-control bg-gajar-soft text-gajar">
              <NotebookIcon className="h-5 w-5" />
            </span>
            <span className="flex flex-col leading-tight">
              <span className="font-serif text-xl font-bold tracking-tight">
                Andaaz Se
              </span>
              {!compactHeader && (
                <span className="text-sm text-ink-muted">
                  Recipes from how people really cook
                </span>
              )}
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="flex flex-wrap items-center gap-3">
            <div
              role="group"
              aria-label="Text size"
              className="inline-flex items-center rounded-pill border border-rule bg-paper p-0.5"
            >
              {TEXT_SIZES.map((s) => (
                <button
                  key={s.pct}
                  type="button"
                  onClick={() => handleTextSize(s.pct)}
                  aria-label={s.aria}
                  aria-pressed={textSize === s.pct}
                  className={`min-h-10 rounded-pill px-2.5 text-xs font-bold transition-colors ${
                    textSize === s.pct
                      ? 'bg-ink text-cream'
                      : 'text-ink-muted hover:text-ink'
                  }`}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {USE_MOCK && (
              <Link
                to="/dev/status"
                className="inline-flex min-h-12 items-center rounded-pill border border-rule bg-paper-warm px-3 text-xs font-semibold text-ink-muted hover:text-ink"
              >
                Sample mode
              </Link>
            )}
            <Link
              to="/new"
              className="inline-flex min-h-12 items-center rounded-pill border border-rule bg-paper px-4 text-sm font-semibold text-ink hover:bg-paper-warm"
            >
              Make a recipe
            </Link>
          </nav>
        </div>
      </header>

      <main id="main-content" className="flex-1">
        {children}
      </main>
    </div>
  )
}
