import { useState } from 'react'
import { Link } from 'react-router'
import { resetMockSample } from '../api/mock'
import { Layout } from '../components/Layout'

const LINKS = [
  { label: 'Home (/)', to: '/' },
  { label: 'Kitchen Gallery (/recipes)', to: '/recipes' },
  { label: 'Upload (/new)', to: '/new' },
  { label: 'Recipe View — READY (EN)', to: '/r/sample' },
  { label: 'Recipe View — READY (Hindi)', to: '/r/sample?lang=hi' },
  { label: 'Cook Mode (EN)', to: '/r/sample/cook' },
  { label: 'Cook Mode (Hindi)', to: '/r/sample/cook?lang=hi' },
  { label: 'Processing — UPLOADING', to: '/r/sample?state=UPLOADING' },
  { label: 'Processing — LISTENING', to: '/r/sample?state=LISTENING' },
  { label: 'Processing — WRITING', to: '/r/sample?state=WRITING' },
  { label: 'Processing — LOOKING (Watching the hands)', to: '/r/sample?state=LOOKING' },
  { label: 'Processing — WORKING ON IT (Unknown status)', to: '/r/sample?state=PROCESSING' },
  { label: 'Processing — FAILED', to: '/r/sample?state=FAILED' },
  { label: '404 Page', to: '/missing-page-check' },
]

export function DevStatusPage() {
  const [resetNotice, setResetNotice] = useState(false)

  const handleReset = () => {
    resetMockSample()
    setResetNotice(true)
    window.setTimeout(() => setResetNotice(false), 2500)
  }

  return (
    <Layout>
      <div className="mx-auto max-w-2xl px-4 py-10">
        <p className="text-xs font-semibold uppercase tracking-widest text-gajar">
          Mock Mode Directory
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-ink">
          All Screens &amp; States
        </h1>
        <p className="mt-2 text-sm text-ink-muted">
          This route is only shown when <code className="rounded bg-paper-warm px-1.5 py-0.5">VITE_USE_MOCK=true</code>.
          Use it to inspect or screenshot every screen and API state.
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="min-h-11 rounded-pill bg-gajar px-5 text-sm font-semibold text-ink hover:bg-gajar-hover"
          >
            Reset sample data &amp; edit key
          </button>
          {resetNotice && (
            <span className="text-sm font-semibold text-said">
              Sample recipe restored.
            </span>
          )}
        </div>

        <ul className="mt-6 space-y-2.5">
          {LINKS.map((item) => (
            <li key={item.to}>
              <Link
                to={item.to}
                className="flex min-h-12 items-center justify-between rounded-card border border-rule bg-paper px-4 py-3 text-sm font-semibold text-ink shadow-card hover:border-gajar hover:bg-paper-warm"
              >
                <span>{item.label}</span>
                <span className="font-mono text-xs text-ink-muted">
                  #{item.to}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </Layout>
  )
}
