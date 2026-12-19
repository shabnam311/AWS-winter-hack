import { Link } from 'react-router'
import { Layout } from '../components/Layout'
import { useI18n } from '../lib/i18n'

export function NotFoundPage() {
  const { t } = useI18n()

  return (
    <Layout>
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <p className="text-sm font-semibold uppercase tracking-widest text-gajar">
          {t.notFoundCode}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-ink">
          {t.notFoundTitle}
        </h1>
        <p className="mt-3 text-base text-ink-muted">
          {t.notFoundDesc}
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-3">
          <Link
            to="/"
            className="inline-flex min-h-12 items-center rounded-pill bg-gajar px-6 text-base font-semibold text-ink hover:bg-gajar-hover"
          >
            {t.backToHome}
          </Link>
          <Link
            to="/r/sample"
            className="inline-flex min-h-12 items-center rounded-pill border border-rule bg-paper px-6 text-base font-semibold text-ink hover:bg-paper-warm"
          >
            {t.trySample}
          </Link>
        </div>
      </div>
    </Layout>
  )
}
