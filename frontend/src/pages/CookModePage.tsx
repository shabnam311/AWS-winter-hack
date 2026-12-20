import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router'
import { USE_MOCK, getStepSpeech } from '../api/client'
import {
  formatCountdown,
  formatDurationVerbose,
} from '../lib/format'
import { DISPLAY_STATUS_META, getDisplayStatus } from '../lib/status'
import { getStepChecks, getStepText, useI18n } from '../lib/i18n'
import { speak } from '../lib/speak'
import { isValidLanguage } from '../lib/storage'
import { useRecipePolling } from '../lib/useRecipePolling'
import type { Ingredient, Language } from '../types'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  PlayIcon,
  SpeakerIcon,
  TimerIcon,
} from '../components/Icons'
import { LanguageToggle } from '../components/LanguageToggle'
import { ListenButton } from '../components/ListenButton'
import { RecipeSkeleton } from '../components/RecipeSkeleton'
import { VideoPlayer, type VideoPlayerHandle } from '../components/VideoPlayer'

interface ActiveTimer {
  stepLabel: string
  remaining: number
  running: boolean
}

export function CookModePage() {
  const { id } = useParams<{ id: string }>()
  const [searchParams, setSearchParams] = useSearchParams()
  const { recipe, loading, error } = useRecipePolling(id)

  const [stepIndex, setStepIndex] = useState(0)
  const { lang: ctxLanguage, setLang, t } = useI18n()
  const urlLang = searchParams.get('lang')
  const language: Language = isValidLanguage(urlLang) ? urlLang : ctxLanguage
  const [checkedByStep, setCheckedByStep] = useState<Record<string, boolean[]>>({})
  const [activeTimer, setActiveTimer] = useState<ActiveTimer | null>(null)
  const [wakeLockActive, setWakeLockActive] = useState(false)

  // Audio / video playback states
  const [hearingCook, setHearingCook] = useState(false)
  const [readingAloud, setReadingAloud] = useState(false)
  const [audioNotice, setAudioNotice] = useState<string | null>(null)

  const videoPlayerRef = useRef<VideoPlayerHandle | null>(null)
  const pollyAudioRef = useRef<HTMLAudioElement | null>(null)

  // Screen Wake Lock API where supported
  useEffect(() => {
    let sentinel: WakeLockSentinel | null = null
    let cancelled = false

    const requestLock = async () => {
      if (!('wakeLock' in navigator) || document.visibilityState !== 'visible') {
        return
      }
      try {
        sentinel = await navigator.wakeLock.request('screen')
        if (!cancelled) {
          setWakeLockActive(true)
        }
        sentinel.addEventListener('release', () => {
          if (!cancelled) setWakeLockActive(false)
        })
      } catch {
        // Wake Lock may be disallowed or unsupported; fail silently
      }
    }

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void requestLock()
      }
    }

    void requestLock()
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      cancelled = true
      document.removeEventListener('visibilitychange', onVisibility)
      if (sentinel) {
        void sentinel.release().catch(() => undefined)
      }
    }
  }, [])

  const timerRunning = Boolean(activeTimer?.running)

  // Persistent timer countdown
  useEffect(() => {
    if (!timerRunning) return
    const interval = window.setInterval(() => {
      setActiveTimer((prev) => {
        if (!prev || !prev.running) return prev
        if (prev.remaining <= 1) {
          return { ...prev, remaining: 0, running: false }
        }
        return { ...prev, remaining: prev.remaining - 1 }
      })
    }, 1000)
    return () => window.clearInterval(interval)
  }, [timerRunning])

  const stopAllAudio = () => {
    videoPlayerRef.current?.pause()
    if (pollyAudioRef.current) {
      pollyAudioRef.current.pause()
      pollyAudioRef.current = null
    }
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel()
    }
    setHearingCook(false)
    setReadingAloud(false)
    setAudioNotice(null)
  }

  useEffect(() => {
    return () => {
      if (pollyAudioRef.current) {
        pollyAudioRef.current.pause()
        pollyAudioRef.current = null
      }
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  const handleLanguageChange = (next: Language) => {
    setLang(next)
    if (searchParams.has('lang')) {
      const updated = new URLSearchParams(searchParams)
      updated.set('lang', next)
      setSearchParams(updated, { replace: true })
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-cream pt-6">
        <RecipeSkeleton />
      </div>
    )
  }

  if (error || !recipe || recipe.steps.length === 0) {
    return (
      <div className="min-h-screen bg-cream px-4 py-12 text-ink">
        <div className="mx-auto max-w-lg rounded-card border border-rule bg-paper p-6 shadow-card">
          <h1 className="font-serif text-2xl font-semibold">
            {error ? 'Could not load cook mode' : 'No steps ready yet'}
          </h1>
          <p className="mt-2 text-base text-ink-muted">
            {error ?? 'This recipe does not have cooking steps yet.'}
          </p>
          <Link
            to={id ? `/r/${id}` : '/'}
            className="mt-6 inline-flex min-h-14 items-center rounded-pill bg-gajar px-6 text-base font-semibold text-ink"
          >
            Back to recipe
          </Link>
        </div>
      </div>
    )
  }

  const safeIndex = Math.min(stepIndex, recipe.steps.length - 1)
  const step = recipe.steps[safeIndex]
  const totalSteps = recipe.steps.length
  const stepText = getStepText(step, language)
  const checksList = getStepChecks(step, language)
  const checksState =
    checkedByStep[step.id] ?? checksList.map(() => false)

  const stepIngredients = (step.ingredient_ids ?? [])
    .map((ingId) => recipe.ingredients.find((ing) => ing.id === ingId))
    .filter((ing): ing is Ingredient => Boolean(ing))

  const hasNotSaidAmount = stepIngredients.some(
    (ing) => getDisplayStatus(ing) === 'not_said',
  )

  const toggleCheck = (checkIdx: number) => {
    setCheckedByStep((prev) => {
      const current = prev[step.id] ?? checksList.map(() => false)
      const next = current.map((val, idx) => (idx === checkIdx ? !val : val))
      return { ...prev, [step.id]: next }
    })
  }

  const handleHearCook = () => {
    if (hearingCook) {
      stopAllAudio()
      return
    }
    stopAllAudio()
    setHearingCook(true)
    videoPlayerRef.current?.playSegment(step.start, step.end)
  }

  const handleReadAloud = async () => {
    if (readingAloud) {
      stopAllAudio()
      return
    }
    stopAllAudio()
    setReadingAloud(true)

    const fallbackToBrowserSpeech = () => {
      const ok = speak(stepText, language, {
        onEnd: () => setReadingAloud(false),
        onError: () => {
          setReadingAloud(false)
          setAudioNotice('Read aloud is unavailable in this browser.')
        },
      })
      if (!ok) {
        setAudioNotice('Read aloud is unavailable in this browser.')
        setReadingAloud(false)
      }
    }

    if (language === 'en' || language === 'hi') {
      try {
        const { url } = await getStepSpeech(recipe.id, safeIndex, language)
        if (url) {
          const audio = new Audio(url)
          pollyAudioRef.current = audio
          audio.onended = () => setReadingAloud(false)
          audio.onerror = () => {
            fallbackToBrowserSpeech()
          }
          await audio.play()
          return
        }
      } catch {
        // Fall back to browser speech synthesis if Polly fails
      }
    }

    fallbackToBrowserSpeech()
  }

  const goToStep = (nextIndex: number) => {
    stopAllAudio()
    setStepIndex(Math.max(0, Math.min(totalSteps - 1, nextIndex)))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const startStepTimer = () => {
    if (!step.timer_seconds) return
    setActiveTimer({
      stepLabel: `Step ${safeIndex + 1}`,
      remaining: step.timer_seconds,
      running: true,
    })
  }

  const showSampleBanner =
    recipe.is_sample === true || (USE_MOCK && recipe.is_sample !== false)

  return (
    <div className="min-h-screen bg-cream text-ink flex flex-col pb-28">
      {showSampleBanner && (
        <div
          role="note"
          className="border-b border-amber-border bg-amber-surface px-4 py-2 text-center text-xs font-semibold text-ink"
        >
          Sample data, not from a real video
        </div>
      )}

      {/* Persistent Kitchen Timer Bar */}
      {activeTimer && (
        <div
          role="status"
          aria-live="polite"
          className={`sticky top-0 z-30 border-b px-4 py-3 shadow-card ${
            activeTimer.remaining === 0
              ? 'border-gajar bg-gajar text-ink'
              : 'border-rule bg-ink text-cream'
          }`}
        >
          <div className="mx-auto flex max-w-3xl flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <TimerIcon className="h-5 w-5" />
              <span className="text-sm font-semibold">
                {activeTimer.stepLabel} timer:{' '}
                <span className="font-mono text-lg font-bold">
                  {activeTimer.remaining === 0
                    ? 'Time is up!'
                    : formatCountdown(activeTimer.remaining)}
                </span>
              </span>
            </div>
            <div className="flex items-center gap-2">
              {activeTimer.remaining > 0 && (
                <button
                  type="button"
                  onClick={() =>
                    setActiveTimer((prev) =>
                      prev ? { ...prev, running: !prev.running } : prev,
                    )
                  }
                  className="min-h-14 rounded-pill border border-current/30 px-4 text-sm font-semibold"
                >
                  {activeTimer.running ? 'Pause' : 'Resume'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setActiveTimer(null)}
                className="min-h-14 rounded-pill border border-current/30 px-4 text-sm font-semibold"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Cook Header */}
      <header className="border-b border-rule bg-cream px-4 py-3.5">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3">
          <Link
            to={`/r/${recipe.id}`}
            className="inline-flex min-h-14 items-center gap-1.5 rounded-pill border border-rule bg-paper px-4 text-sm font-semibold text-ink hover:bg-paper-warm"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            <span>{t.cookRecipeBtn}</span>
          </Link>

          <LanguageToggle
            language={language}
            onChange={handleLanguageChange}
            large
            ariaLabel={t.languageLabel}
          />
        </div>
      </header>

      {/* Main Step Content */}
      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col justify-between px-4 py-6 sm:py-8">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-serif text-3xl font-bold text-ink sm:text-4xl">
              {t.cookStep} {safeIndex + 1} {t.cookOf} {totalSteps}
            </h1>
            {wakeLockActive && (
              <span className="rounded-pill bg-said-soft px-3 py-1 text-xs font-semibold text-said">
                {t.cookScreenAwake}
              </span>
            )}
          </div>

          <p className="mt-1 text-sm text-ink-muted">{recipe.title}</p>

          {/* Progress dots */}
          <div aria-hidden="true" className="mt-4 flex gap-1.5">
            {recipe.steps.map((s, idx) => (
              <div
                key={s.id}
                className={`h-2 flex-1 rounded-pill transition-colors ${
                  idx <= safeIndex ? 'bg-gajar' : 'bg-skeleton'
                }`}
              />
            ))}
          </div>

          {/* Always-visible Mini Player (shared VideoPlayer adapter) */}
          <div className="mt-5 max-w-md">
            <VideoPlayer
              ref={videoPlayerRef}
              video={recipe.video}
              title={recipe.title}
              compact
              onSegmentEnd={() => setHearingCook(false)}
            />
          </div>

          {hasNotSaidAmount && (
            <p className="mt-4 inline-flex items-center rounded-pill bg-unknown-soft px-3.5 py-1.5 text-sm font-semibold text-unknown">
              Amount not said by the cook
            </p>
          )}

          {/* Step Instruction (cook body token) */}
          <p
            lang={language}
            className={`mt-5 text-cook-body leading-relaxed font-medium text-ink ${
              language === 'hi' ? 'font-hindi' : ''
            }`}
          >
            {stepText}
          </p>

          <div className="mt-4">
            <ListenButton text={stepText} lang={language} label={t.cookListen} />
          </div>

          {stepIngredients.length > 0 && (
            <div className="mt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">
                {t.cookAmountsInStep}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                {stepIngredients.map((ing) => {
                  const st = getDisplayStatus(ing)
                  const meta = DISPLAY_STATUS_META[st]
                  const amt = ing.corrected
                    ? ing.corrected.value
                    : ing.quantity !== null
                      ? [ing.quantity, ing.unit].filter(Boolean).join(' ')
                      : 'Not said'
                  return (
                    <span
                      key={ing.id}
                      className={`inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-sm font-medium ${meta.chipClass}`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-2.5 w-2.5 rounded-pill ${meta.barClass}`}
                      />
                      <span>{ing.name}:</span>
                      <strong className="font-semibold">{amt}</strong>
                    </span>
                  )
                })}
              </div>
            </div>
          )}

          {/* Dual Audio Controls: Hear the Cook outlined, Next stays sole orange CTA */}
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={handleHearCook}
              className={`inline-flex min-h-14 flex-1 items-center justify-center gap-2.5 rounded-pill px-6 text-lg font-bold shadow-card transition-colors ${
                hearingCook
                  ? 'bg-ink text-cream'
                  : 'border-2 border-ink bg-paper text-ink hover:bg-paper-warm'
              }`}
            >
              <PlayIcon className="h-5 w-5" />
              <span>
                {hearingCook ? 'Stop' : 'Hear the cook say this'}
              </span>
            </button>

            <button
              type="button"
              onClick={handleReadAloud}
              className={`inline-flex min-h-14 items-center justify-center gap-2 rounded-pill border border-rule px-5 text-base font-semibold transition-colors ${
                readingAloud
                  ? 'bg-ink text-cream'
                  : 'bg-paper text-ink hover:bg-paper-warm'
              }`}
            >
              <SpeakerIcon className="h-5 w-5" />
              <span>{readingAloud ? 'Stop Reading' : 'Read Aloud'}</span>
            </button>
          </div>

          {audioNotice && (
            <p
              role="status"
              className="mt-3 rounded-control border border-rule bg-paper-warm px-3.5 py-2 text-sm text-ink-muted"
            >
              {audioNotice}
            </p>
          )}

          {/* Inline Kitchen Timer CTA */}
          {step.timer_seconds !== undefined && step.timer_seconds > 0 && (
            <div className="mt-5">
              <button
                type="button"
                onClick={startStepTimer}
                className="inline-flex min-h-14 w-full items-center justify-center gap-2.5 rounded-card border-2 border-dashed border-gajar bg-gajar-soft/60 px-5 text-base font-bold text-ink transition-colors hover:bg-gajar-soft sm:w-auto"
              >
                <TimerIcon className="h-5 w-5 text-gajar" />
                <span>
                  Start {formatDurationVerbose(step.timer_seconds)} timer
                </span>
              </button>
            </div>
          )}

          {/* Knuckle-friendly Done-Check Cards (>= 56px tall) */}
          {checksList.length > 0 && (
            <section
              aria-labelledby="checks-heading"
              className="mt-8 rounded-card border border-said/35 bg-said-soft/35 p-4 sm:p-5"
            >
              <h2
                id="checks-heading"
                className="text-sm font-bold uppercase tracking-wider text-said"
              >
                {t.lookForThis}
              </h2>
              <div className="mt-3 space-y-3">
                {checksList.map((checkText, idx) => {
                  const checked = Boolean(checksState[idx])
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => toggleCheck(idx)}
                      aria-pressed={checked}
                      className={`flex min-h-14 w-full items-center gap-3.5 rounded-card border px-4 py-3 text-left transition-colors ${
                        checked
                          ? 'border-said bg-said-soft text-ink'
                          : 'border-rule bg-paper text-ink hover:bg-paper-warm'
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-control border-2 ${
                          checked
                            ? 'border-said bg-said text-white'
                            : 'border-ink-muted/40 bg-cream'
                        }`}
                      >
                        {checked && <CheckIcon className="h-4 w-4" />}
                      </span>
                      <span
                        className={`text-lg font-medium ${
                          checked ? 'line-through opacity-75' : ''
                        }`}
                      >
                        {checkText}
                      </span>
                    </button>
                  )
                })}
              </div>
            </section>
          )}
        </div>
      </main>

      {/* Fixed Bottom Thumb Bar (>= 56px tall) */}
      <nav
        aria-label="Step navigation"
        className="fixed inset-x-0 bottom-0 z-20 border-t border-rule bg-cream/95 px-4 py-3 shadow-sticky backdrop-blur-sm"
      >
        <div className="mx-auto flex max-w-3xl items-center gap-3">
          <button
            type="button"
            disabled={safeIndex === 0}
            onClick={() => goToStep(safeIndex - 1)}
            className="inline-flex min-h-14 flex-1 items-center justify-center gap-2 rounded-pill border border-rule bg-paper px-5 text-lg font-semibold text-ink transition-colors hover:bg-paper-warm disabled:opacity-40"
          >
            <ArrowLeftIcon className="h-5 w-5" />
            <span>{t.cookPrevious}</span>
          </button>

          {safeIndex < totalSteps - 1 ? (
            <button
              type="button"
              onClick={() => goToStep(safeIndex + 1)}
              className="inline-flex min-h-14 flex-[1.4] items-center justify-center gap-2 rounded-pill bg-gajar px-6 text-lg font-bold text-ink shadow-card transition-colors hover:bg-gajar-hover"
            >
              <span>{t.cookNext}</span>
              <ArrowRightIcon className="h-5 w-5" />
            </button>
          ) : (
            <Link
              to={`/r/${recipe.id}`}
              className="inline-flex min-h-14 flex-[1.4] items-center justify-center gap-2 rounded-pill bg-said px-6 text-lg font-bold text-white shadow-card transition-opacity hover:opacity-95"
            >
              <CheckIcon className="h-5 w-5" />
              <span>{t.cookDone}</span>
            </Link>
          )}
        </div>
      </nav>
    </div>
  )
}
