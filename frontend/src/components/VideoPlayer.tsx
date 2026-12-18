import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import { formatTimestamp } from '../lib/format'
import { PlayIcon } from './Icons'

export interface VideoPlayerHandle {
  seekTo: (seconds: number) => void
}

interface VideoPlayerProps {
  src: string
  title: string
}

export const VideoPlayer = forwardRef<VideoPlayerHandle, VideoPlayerProps>(
  function VideoPlayer({ src, title }, ref) {
    const videoRef = useRef<HTMLVideoElement | null>(null)
    const pulseTimerRef = useRef<number | null>(null)

    const [failedSrc, setFailedSrc] = useState<string | null>(null)
    const [jumpingLabel, setJumpingLabel] = useState<string | null>(null)
    const [isPulsing, setIsPulsing] = useState<boolean>(false)
    const [simTime, setSimTime] = useState<number>(0)
    const [simPlaying, setSimPlaying] = useState<boolean>(false)

    const videoFailed = !src || failedSrc === src

    useEffect(() => {
      if (!simPlaying || !videoFailed) return
      const interval = window.setInterval(() => {
        setSimTime((prev) => (prev >= 400 ? 0 : prev + 1))
      }, 1000)
      return () => window.clearInterval(interval)
    }, [simPlaying, videoFailed])

    useEffect(() => {
      return () => {
        if (pulseTimerRef.current !== null) {
          window.clearTimeout(pulseTimerRef.current)
        }
      }
    }, [])

    useImperativeHandle(
      ref,
      () => ({
        seekTo(seconds: number) {
          const targetSec = Math.max(0, seconds)
          setJumpingLabel(`Jumping to ${formatTimestamp(targetSec)}`)
          setIsPulsing(true)

          if (pulseTimerRef.current !== null) {
            window.clearTimeout(pulseTimerRef.current)
          }
          pulseTimerRef.current = window.setTimeout(() => {
            setJumpingLabel(null)
            setIsPulsing(false)
          }, 2200)

          if (videoFailed || !videoRef.current) {
            setSimTime(targetSec)
            setSimPlaying(true)
            return
          }

          const video = videoRef.current
          const seekAndPlay = () => {
            try {
              video.currentTime = targetSec
            } catch {
              // Ignore seek errors before metadata
            }
            const playPromise = video.play()
            if (playPromise && typeof playPromise.catch === 'function') {
              playPromise.catch(() => {
                // Autoplay may be blocked; seek still succeeded
              })
            }
          }

          if (video.readyState >= 1) {
            seekAndPlay()
          } else {
            video.addEventListener('loadedmetadata', seekAndPlay, {
              once: true,
            })
          }
        },
      }),
      [videoFailed],
    )

    return (
      <div
        className={`relative overflow-hidden rounded-card border-2 bg-ink shadow-sticky transition-colors ${
          isPulsing ? 'border-gajar animate-proof-pulse' : 'border-rule'
        }`}
      >
        {jumpingLabel && (
          <div
            role="status"
            aria-live="polite"
            className="pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-pill bg-gajar px-3 py-1 text-xs font-bold text-ink shadow-card"
          >
            <PlayIcon className="h-3.5 w-3.5" />
            <span>{jumpingLabel}</span>
          </div>
        )}

        {!videoFailed ? (
          <video
            ref={videoRef}
            src={src}
            controls
            playsInline
            preload="metadata"
            aria-label={`Cooking video for ${title}`}
            onError={() => setFailedSrc(src)}
            className="aspect-video w-full bg-ink object-contain"
          />
        ) : (
          <div
            className="flex aspect-video w-full flex-col justify-between bg-ink p-4 text-cream"
            aria-label={`Simulated video player for ${title}`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-pill bg-cream/15 px-2.5 py-0.5 text-xs font-medium text-cream">
                Video preview placeholder
              </span>
              <span className="font-mono text-sm font-semibold text-gajar-soft">
                {formatTimestamp(simTime)} / 06:40
              </span>
            </div>

            <div className="my-auto text-center">
              <p className="font-serif text-base font-semibold text-cream sm:text-lg">
                {title}
              </p>
              <p className="mt-1 text-xs text-cream/75">
                Drop{' '}
                <code className="rounded bg-cream/10 px-1 py-0.5">
                  sample.mp4
                </code>{' '}
                into{' '}
                <code className="rounded bg-cream/10 px-1 py-0.5">
                  frontend/public/
                </code>{' '}
                to play real video. Timestamp jumping still works live below.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSimPlaying((p) => !p)}
                className="inline-flex min-h-10 items-center gap-1.5 rounded-pill bg-gajar px-3.5 text-xs font-semibold text-ink hover:bg-gajar-hover"
              >
                <PlayIcon className="h-3.5 w-3.5" />
                <span>{simPlaying ? 'Pause' : 'Play'}</span>
              </button>
              <div className="h-2 flex-1 overflow-hidden rounded-pill bg-cream/20">
                <div
                  className="h-full rounded-pill bg-gajar transition-all"
                  style={{ width: `${Math.min(100, (simTime / 400) * 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>
    )
  },
)
