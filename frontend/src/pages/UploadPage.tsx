import { useId, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router'
import {
  createRecipe,
  startProcessing,
  uploadFrame,
  uploadVideo,
} from '../api/client'
import { extractFrames, readVideoDuration } from '../lib/extractFrames'
import { formatDurationVerbose } from '../lib/format'
import {
  AlertIcon,
  ArrowLeftIcon,
  CameraIcon,
  SpeakerIcon,
  SpoonIcon,
  UploadCloudIcon,
} from '../components/Icons'
import { Layout } from '../components/Layout'

const MAX_DURATION_SECONDS = 600

export function UploadPage() {
  const navigate = useNavigate()
  const inputId = useId()
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const [file, setFile] = useState<File | null>(null)
  const [durationSec, setDurationSec] = useState<number | null>(null)
  const [durationLoading, setDurationLoading] = useState(false)
  const [fileError, setFileError] = useState<string | null>(null)
  const [consentChecked, setConsentChecked] = useState(false)
  const [isDragging, setIsDragging] = useState(false)

  const [submitting, setSubmitting] = useState(false)
  const [stageLabel, setStageLabel] = useState<string | null>(null)
  const [progressPct, setProgressPct] = useState<number>(0)
  const [submitError, setSubmitError] = useState<string | null>(null)

  const isTooLong =
    durationSec !== null && durationSec > MAX_DURATION_SECONDS

  const handleSelectedFile = async (picked: File | null) => {
    setSubmitError(null)
    setFileError(null)
    setDurationSec(null)

    if (!picked) {
      setFile(null)
      return
    }

    if (picked.type !== 'video/mp4') {
      setFile(null)
      setFileError('Please choose an MP4 video.')
      return
    }

    setFile(picked)
    setDurationLoading(true)
    try {
      const duration = await readVideoDuration(picked)
      setDurationSec(duration)
    } catch (err) {
      setFileError(
        err instanceof Error
          ? err.message
          : 'Could not read video duration.',
      )
    } finally {
      setDurationLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file || isTooLong || !consentChecked || submitting) return

    setSubmitting(true)
    setSubmitError(null)
    setProgressPct(0)

    try {
      setStageLabel('Getting ready…')
      const MAX_FRAMES = 12
      const totalSec = Math.min(Math.floor(durationSec ?? 0), MAX_DURATION_SECONDS)
      const frameInterval = Math.max(6, Math.ceil(Math.max(1, totalSec) / MAX_FRAMES))
      const frameSeconds: number[] = []
      for (let s = 0; s <= totalSec && frameSeconds.length < MAX_FRAMES; s += frameInterval) {
        frameSeconds.push(s)
      }
      if (frameSeconds.length === 0) frameSeconds.push(0)
      const created = await createRecipe(frameSeconds, consentChecked)

      setStageLabel('Uploading cooking video…')
      const framesPromise =
        created.frame_upload_urls && created.frame_upload_urls.length > 0
          ? extractFrames(file, {
              intervalSec: frameInterval,
              width: 360,
              quality: 0.6,
              maxFrames: Math.min(MAX_FRAMES, created.frame_upload_urls.length),
            }).catch(() => [] as Blob[])
          : Promise.resolve([] as Blob[])

      const [, frames] = await Promise.all([
        uploadVideo(created.upload_url, file, (pct) => {
          setProgressPct(pct)
        }),
        framesPromise,
      ])

      if (created.frame_upload_urls && frames.length > 0) {
        setStageLabel('Finishing upload…')
        setProgressPct(95)
        const limit = Math.min(frames.length, created.frame_upload_urls.length)
        await Promise.all(
          Array.from({ length: limit }, (_, idx) =>
            uploadFrame(created.frame_upload_urls![idx], frames[idx]),
          ),
        )
        setProgressPct(100)
      }

      setStageLabel('Starting your recipe…')
      await startProcessing(created.id)
      navigate(`/r/${created.id}`)
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : 'Upload failed. Please check your connection and try again.',
      )
      setSubmitting(false)
      setStageLabel(null)
    }
  }

  const submitDisabled =
    !file ||
    durationLoading ||
    isTooLong ||
    Boolean(fileError) ||
    !consentChecked ||
    submitting

  return (
    <Layout>
      <div className="mx-auto max-w-2xl px-4 py-8 sm:py-12">
        <Link
          to="/"
          className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-pill border border-rule bg-paper px-4 text-sm font-semibold text-ink hover:bg-paper-warm"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          <span>Back to home</span>
        </Link>
        <p className="text-xs font-semibold uppercase tracking-widest text-gajar">
          Make a recipe
        </p>
        <h1 className="mt-1 font-serif text-3xl font-bold text-ink sm:text-4xl">
          Add a cooking video
        </h1>
        <p className="mt-2 text-base text-ink-muted">
          MP4 video, up to 10 minutes. Hindi, English or both.
        </p>

        {/* 3-item visual recording checklist */}
        <section
          aria-label="Recording checklist"
          className="mt-6 grid gap-3 sm:grid-cols-3"
        >
          <div className="flex items-center gap-3 rounded-card border border-rule bg-paper p-3.5 shadow-card sm:flex-col sm:items-start">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-gajar-soft text-gajar">
              <CameraIcon className="h-5 w-5" />
            </span>
            <p className="text-sm font-semibold text-ink">
              Hands and pan visible
            </p>
          </div>

          <div className="flex items-center gap-3 rounded-card border border-rule bg-paper p-3.5 shadow-card sm:flex-col sm:items-start">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-said-soft text-said">
              <SpeakerIcon className="h-5 w-5" />
            </span>
            <p className="text-sm font-semibold text-ink">Quiet room</p>
          </div>

          <div className="flex items-center gap-3 rounded-card border border-rule bg-paper p-3.5 shadow-card sm:flex-col sm:items-start">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-control bg-shown-soft text-shown">
              <SpoonIcon className="h-5 w-5" />
            </span>
            <p className="text-sm font-semibold text-ink">
              Hold spoons and bowls up to the camera for a second
            </p>
          </div>
        </section>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6">
          {/* Dropzone >= 160px tall */}
          <div>
            <input
              ref={fileInputRef}
              id={inputId}
              type="file"
              accept="video/mp4"
              className="peer sr-only"
              onChange={(e) => {
                const picked = e.target.files?.[0] ?? null
                void handleSelectedFile(picked)
              }}
            />
            <label
              htmlFor={inputId}
              onDragOver={(e) => {
                e.preventDefault()
                setIsDragging(true)
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={(e) => {
                e.preventDefault()
                setIsDragging(false)
                const dropped = e.dataTransfer.files?.[0] ?? null
                void handleSelectedFile(dropped)
              }}
              className={`flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-card border-2 border-dashed px-6 py-8 text-center transition-colors peer-focus-visible:outline-3 peer-focus-visible:outline-gajar peer-focus-visible:outline-offset-2 ${
                isDragging
                  ? 'border-gajar bg-gajar-soft/40'
                  : 'border-rule bg-paper hover:border-gajar hover:bg-paper-warm'
              }`}
            >
              <UploadCloudIcon className="h-9 w-9 text-gajar" />
              <span className="mt-3 font-serif text-lg font-semibold text-ink">
                {file ? file.name : 'Tap to pick a cooking video'}
              </span>
              <span className="mt-1 text-sm text-ink-muted">
                {file
                  ? `${(file.size / (1024 * 1024)).toFixed(1)} MB · Tap to change`
                  : 'Or drag and drop an MP4 video here (max 10 minutes)'}
              </span>

              {durationLoading && (
                <span className="mt-3 rounded-pill bg-skeleton px-3 py-1 text-xs font-medium text-ink">
                  Checking video length…
                </span>
              )}

              {durationSec !== null && !durationLoading && (
                <span
                  className={`mt-3 rounded-pill px-3 py-1 text-xs font-semibold ${
                    isTooLong
                      ? 'bg-danger-soft text-danger'
                      : 'bg-said-soft text-said'
                  }`}
                >
                  Duration: {formatDurationVerbose(durationSec)}
                </span>
              )}
            </label>

            {file && file.size > 100 * 1024 * 1024 && (
              <div
                role="note"
                className="mt-3 flex items-start gap-2.5 rounded-control border border-amber-border bg-amber-surface p-3.5 text-sm text-ink"
              >
                <AlertIcon className="mt-0.5 h-5 w-5 shrink-0 text-gajar" />
                <p>
                  This file is{' '}
                  <strong>{(file.size / (1024 * 1024)).toFixed(0)} MB</strong>.
                  Large videos take longer to upload. Recording at 720p (2–3
                  minutes) is much faster.
                </p>
              </div>
            )}

            {isTooLong && durationSec !== null && (
              <div
                role="alert"
                className="mt-3 flex items-start gap-2.5 rounded-control border border-danger/35 bg-danger-soft p-3.5 text-sm text-ink"
              >
                <AlertIcon className="mt-0.5 h-5 w-5 shrink-0 text-danger" />
                <p>
                  This video is{' '}
                  <strong>{formatDurationVerbose(durationSec)}</strong>, which is
                  over our 10-minute limit. Please trim the video to 10 minutes
                  or under and pick it again.
                </p>
              </div>
            )}

            {fileError && (
              <p role="alert" className="mt-2 text-sm font-medium text-danger">
                {fileError}
              </p>
            )}
          </div>

          {/* Consent checkbox + India-processing note */}
          <div className="rounded-card border border-rule bg-paper-warm p-4">
            <label className="flex cursor-pointer items-start gap-3">
              <input
                type="checkbox"
                checked={consentChecked}
                onChange={(e) => setConsentChecked(e.target.checked)}
                className="mt-1 h-5 w-5 shrink-0 accent-gajar"
              />
              <span className="text-sm leading-relaxed text-ink">
                <strong>The cook agreed to be recorded.</strong> I understand
                this video and audio may be processed on cloud AI servers
                outside India to transcribe Hindi and build this recipe.
              </span>
            </label>
          </div>

          {/* Progress bar when submitting */}
          {submitting && (
            <div
              role="status"
              aria-live="polite"
              className="rounded-card border border-rule bg-paper p-4 shadow-card"
            >
              <div className="flex items-center justify-between text-sm font-semibold text-ink">
                <span>{stageLabel ?? 'Uploading…'}</span>
                <span>{progressPct}%</span>
              </div>
              <div className="mt-2.5 h-3 w-full overflow-hidden rounded-pill bg-skeleton">
                <div
                  className="h-full rounded-pill bg-gajar transition-all"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </div>
          )}

          {submitError && (
            <div
              role="alert"
              className="rounded-control border border-danger/35 bg-danger-soft p-3.5 text-sm font-medium text-danger"
            >
              {submitError}
            </div>
          )}

          <button
            type="submit"
            disabled={submitDisabled}
            className="min-h-14 w-full rounded-pill bg-gajar px-6 text-lg font-bold text-ink shadow-card transition-colors hover:bg-gajar-hover disabled:cursor-not-allowed disabled:opacity-45"
          >
            {submitting ? 'Uploading…' : 'Make my recipe'}
          </button>

          {submitDisabled && !submitting && (
            <p className="text-center text-sm text-ink-muted">
              Choose a video and tick the box to continue.
            </p>
          )}
        </form>
      </div>
    </Layout>
  )
}
