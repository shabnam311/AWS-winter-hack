import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
import { USE_MOCK } from '../api/client'
import { formatTimestamp } from '../lib/format'
import {
  Html5Player,
  YouTubePlayer,
  type PlayerController,
} from '../player/PlayerController'
import type { RecipeVideo } from '../types'
import { PlayIcon } from './Icons'

export interface VideoPlayerHandle {
  seekTo: (seconds: number) => void
  play: () => void
  pause: () => void
  playSegment: (start: number, end: number) => void
  getTime: () => number
  getVideoElement: () => HTMLVideoElement | null
}

interface VideoPlayerProps {
  video: RecipeVideo
  title: string
  compact?: boolean
  onSegmentEnd?: () => void
}

export const VideoPlayer = forwardRef<VideoPlayerHandle, VideoPlayerProps>(
  function VideoPlayer(
    { video, title, compact = false, onSegmentEnd },
    ref,
  ) {
    const htmlVideoRef = useRef<HTMLVideoElement | null>(null)
    const ytContainerRef = useRef<HTMLDivElement | null>(null)
    const controllerRef = useRef<PlayerController | null>(null)
    const pulseTimerRef = useRef<number | null>(null)
    const simSegmentTimerRef = useRef<number | null>(null)
    const onSegmentEndRef = useRef(onSegmentEnd)
    useEffect(() => {
      onSegmentEndRef.current = onSegmentEnd
    }, [onSegmentEnd])

    const videoKey =
      video.kind === 'file' ? `file:${video.url}` : `yt:${video.id}`
    const [failedKey, setFailedKey] = useState<string | null>(null)
    const [jumpingLabel, setJumpingLabel] = useState<string | null>(null)
    const [isPulsing, setIsPulsing] = useState<boolean>(false)
    const [simTime, setSimTime] = useState<number>(0)
    const [simPlaying, setSimPlaying] = useState<boolean>(false)

    const isFileMissing =
      video.kind === 'file' && (!video.url || failedKey === videoKey)
    const isYtFailed =
      video.kind === 'youtube' && (!video.id || failedKey === videoKey)
    const showFallback = isFileMissing || isYtFailed

    const triggerPulse = (label: string) => {
      setJumpingLabel(label)
      setIsPulsing(true)
      if (pulseTimerRef.current !== null) {
        window.clearTimeout(pulseTimerRef.current)
      }
      pulseTimerRef.current = window.setTimeout(() => {
        setJumpingLabel(null)
        setIsPulsing(false)
      }, 2200)
    }

    // Mount HTML5 or YouTube controller adapter
    useEffect(() => {
      if (showFallback) {
        controllerRef.current = null
        return
      }

      if (video.kind === 'file') {
        const el = htmlVideoRef.current
        if (!el) return
        const player = new Html5Player(el, () => onSegmentEndRef.current?.())
        controllerRef.current = player
        return () => {
          player.destroy()
          if (controllerRef.current === player) {
            controllerRef.current = null
          }
        }
      }

      const container = ytContainerRef.current
      if (!container) return
      const mountNode = document.createElement('div')
      mountNode.className = 'h-full w-full'
      container.replaceChildren(mountNode)

      const player = new YouTubePlayer(mountNode, video.id, {
        onSegmentEnd: () => onSegmentEndRef.current?.(),
        onError: () => setFailedKey(videoKey),
      })
      controllerRef.current = player
      return () => {
        player.destroy()
        container.replaceChildren()
        if (controllerRef.current === player) {
          controllerRef.current = null
        }
      }
    }, [video, videoKey, showFallback])

    // Mock simulated timer
    useEffect(() => {
      if (!simPlaying || !showFallback || !USE_MOCK) return
      const interval = window.setInterval(() => {
        setSimTime((prev) => (prev >= 400 ? 0 : prev + 1))
      }, 1000)
      return () => window.clearInterval(interval)
    }, [simPlaying, showFallback])

    useEffect(() => {
      return () => {
        if (pulseTimerRef.current !== null) {
          window.clearTimeout(pulseTimerRef.current)
        }
        if (simSegmentTimerRef.current !== null) {
          window.clearTimeout(simSegmentTimerRef.current)
        }
      }
    }, [])

    useImperativeHandle(
      ref,
      () => ({
        seekTo(seconds: number) {
          const target = Math.max(0, seconds)
          triggerPulse(`Jumping to ${formatTimestamp(target)}`)

          if (showFallback) {
            if (USE_MOCK) {
              setSimTime(target)
              setSimPlaying(true)
            }
            return
          }

          controllerRef.current?.seekTo(target)
          controllerRef.current?.play()
        },
        play() {
          if (showFallback) {
            if (USE_MOCK) setSimPlaying(true)
            return
          }
          controllerRef.current?.play()
        },
        pause() {
          if (simSegmentTimerRef.current !== null) {
            window.clearTimeout(simSegmentTimerRef.current)
            simSegmentTimerRef.current = null
          }
          if (showFallback) {
            setSimPlaying(false)
            return
          }
          controllerRef.current?.pause()
        },
        playSegment(start: number, end: number) {
          const targetStart = Math.max(0, start)
          triggerPulse(`Jumping to ${formatTimestamp(targetStart)}`)

          if (showFallback) {
            if (USE_MOCK) {
              setSimTime(targetStart)
              setSimPlaying(true)
              if (simSegmentTimerRef.current !== null) {
                window.clearTimeout(simSegmentTimerRef.current)
              }
              const ms = Math.min(8000, Math.max(2500, (end - targetStart) * 1000))
              simSegmentTimerRef.current = window.setTimeout(() => {
                setSimPlaying(false)
                onSegmentEndRef.current?.()
              }, ms)
            } else {
              onSegmentEndRef.current?.()
            }
            return
          }

          controllerRef.current?.playSegment(targetStart, end)
        },
        getTime() {
          if (showFallback) return simTime
          return controllerRef.current?.getTime() ?? 0
        },
        getVideoElement() {
          return video.kind === 'file' && !showFallback
            ? htmlVideoRef.current
            : null
        },
      }),
      [showFallback, simTime, video.kind],
    )

    const sizeClass = compact
      ? 'aspect-video w-full max-h-52'
      : 'aspect-video w-full'

    return (
      <div>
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

          {!showFallback && video.kind === 'file' && (
            <video
              ref={htmlVideoRef}
              src={video.url}
              controls
              playsInline
              preload="metadata"
              aria-label={`Cooking video for ${title}`}
              onError={() => setFailedKey(videoKey)}
              className={`${sizeClass} bg-ink object-contain`}
            />
          )}

          {!showFallback && video.kind === 'youtube' && (
            <div
              ref={ytContainerRef}
              aria-label={`YouTube video for ${title}`}
              className={`${sizeClass} bg-ink`}
            />
          )}

          {showFallback && USE_MOCK && (
            <div
              className={`flex ${sizeClass} flex-col justify-between bg-ink p-4 text-cream`}
              aria-label={`Simulated playback for ${title}`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="rounded-pill bg-cream/15 px-2.5 py-0.5 text-xs font-medium text-cream">
                  Simulated playback
                </span>
                <span className="font-mono text-sm font-semibold text-gajar-soft">
                  {formatTimestamp(simTime)} / 06:40
                </span>
              </div>

              {!compact && (
                <div className="my-auto text-center">
                  <p className="font-serif text-base font-semibold text-cream sm:text-lg">
                    {title}
                  </p>
                  <p className="mt-1 text-xs text-cream/75">
                    No video file is loaded for this sample. Timestamp jumps
                    still preview below.
                  </p>
                </div>
              )}

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setSimPlaying((p) => !p)}
                  className={`inline-flex items-center gap-1.5 rounded-pill bg-gajar font-semibold text-ink hover:bg-gajar-hover ${
                    compact ? 'min-h-14 px-4 text-sm' : 'min-h-10 px-3.5 text-xs'
                  }`}
                >
                  <PlayIcon className="h-3.5 w-3.5" />
                  <span>{simPlaying ? 'Pause' : 'Play'}</span>
                </button>
                <div className="h-2 flex-1 overflow-hidden rounded-pill bg-cream/20">
                  <div
                    className="h-full rounded-pill bg-gajar transition-all"
                    style={{
                      width: `${Math.min(100, (simTime / 400) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          )}

          {showFallback && !USE_MOCK && (
            <div
              className={`flex ${sizeClass} items-center justify-center bg-ink p-6 text-center text-cream`}
              aria-label={`Video unavailable for ${title}`}
            >
              <div>
                <p className="font-serif text-lg font-semibold text-cream">
                  Video unavailable
                </p>
                <p className="mt-1 text-xs text-cream/75">
                  We couldn’t load the video for this recipe right now.
                </p>
              </div>
            </div>
          )}
        </div>

        {video.kind === 'youtube' && video.credit && (
          <p className="mt-2 text-xs text-ink-muted">
            Video credit: {video.credit}
          </p>
        )}
      </div>
    )
  },
)
