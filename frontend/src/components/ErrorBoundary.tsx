import { Component } from 'react'
import type { ErrorInfo, ReactNode } from 'react'

interface Props {
  children: ReactNode
}

interface State {
  hasError: boolean
  message: string
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = {
    hasError: false,
    message: '',
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error happened.',
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Unhandled UI error:', error, info)
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-cream px-4 py-12 text-ink">
          <div className="mx-auto max-w-lg rounded-card border border-rule bg-paper p-8 shadow-card">
            <p className="text-sm font-semibold uppercase tracking-wider text-gajar">
              Cook with Dadi
            </p>
            <h1 className="mt-2 font-serif text-2xl font-semibold text-ink">
              Something went wrong on this page
            </h1>
            <p className="mt-3 text-base text-ink-muted">
              Please reload the page.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="min-h-12 rounded-pill bg-gajar px-6 text-base font-semibold text-ink hover:bg-gajar-hover"
              >
                Reload page
              </button>
              <a
                href="#/"
                onClick={() => this.setState({ hasError: false, message: '' })}
                className="inline-flex min-h-12 items-center rounded-pill border border-rule bg-cream px-6 text-base font-medium text-ink hover:bg-paper-warm"
              >
                Go home
              </a>
            </div>
          </div>
        </div>
      )
    }
    return this.props.children
  }
}
