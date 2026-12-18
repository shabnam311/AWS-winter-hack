import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { USE_MOCK } from '../api/client'
import { NotebookIcon } from './Icons'

interface LayoutProps {
  children: ReactNode
  compactHeader?: boolean
}

export function Layout({ children, compactHeader = false }: LayoutProps) {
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
          className={`mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 ${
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
                <span className="text-xs text-ink-muted">
                  Kitchen notebook · proof first
                </span>
              )}
            </span>
          </Link>

          <nav aria-label="Primary navigation" className="flex items-center gap-2 sm:gap-3">
            {USE_MOCK && (
              <Link
                to="/dev/status"
                className="inline-flex min-h-10 items-center rounded-pill border border-rule bg-paper-warm px-3 text-xs font-semibold text-ink-muted hover:text-ink"
              >
                Sample mode
              </Link>
            )}
            <Link
              to="/new"
              className="inline-flex min-h-10 items-center rounded-pill border border-rule bg-paper px-4 text-sm font-semibold text-ink hover:bg-paper-warm"
            >
              Add recipe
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
