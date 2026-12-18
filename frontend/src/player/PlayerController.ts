export interface PlayerController {
  seekTo(t: number): void
  play(): void
  pause(): void
  playSegment(start: number, end: number): void
  getTime(): number
  onTime(cb: (seconds: number) => void): () => void
}

export class Html5Player implements PlayerController {
  private video: HTMLVideoElement
  private segmentEnd: number | null = null
  private listeners = new Set<(seconds: number) => void>()
  private onSegmentEnd?: () => void
  private handleTimeUpdateBound: () => void
  private handleEndedBound: () => void

  constructor(video: HTMLVideoElement, onSegmentEnd?: () => void) {
    this.video = video
    this.onSegmentEnd = onSegmentEnd

    this.handleTimeUpdateBound = () => {
      const current = this.video.currentTime || 0
      if (this.segmentEnd !== null && current >= this.segmentEnd) {
        this.segmentEnd = null
        this.video.pause()
        this.onSegmentEnd?.()
      }
      for (const cb of this.listeners) {
        cb(current)
      }
    }

    this.handleEndedBound = () => {
      if (this.segmentEnd !== null) {
        this.segmentEnd = null
        this.onSegmentEnd?.()
      }
    }

    this.video.addEventListener('timeupdate', this.handleTimeUpdateBound)
    this.video.addEventListener('ended', this.handleEndedBound)
  }

  seekTo(t: number): void {
    const target = Math.max(0, t)
    this.segmentEnd = null
    const apply = () => {
      try {
        this.video.currentTime = target
      } catch {
        // Ignore seek errors before metadata loads
      }
    }
    if (this.video.readyState >= 1) {
      apply()
    } else {
      this.video.addEventListener('loadedmetadata', apply, { once: true })
    }
  }

  play(): void {
    const p = this.video.play()
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        // Ignore autoplay rejection
      })
    }
  }

  pause(): void {
    this.segmentEnd = null
    this.video.pause()
  }

  playSegment(start: number, end: number): void {
    const targetStart = Math.max(0, start)
    const targetEnd = end > targetStart ? end : null
    this.segmentEnd = targetEnd

    const run = () => {
      try {
        this.video.currentTime = targetStart
      } catch {
        // Ignore before seekable
      }
      this.play()
    }

    if (this.video.readyState >= 1) {
      run()
    } else {
      this.video.addEventListener('loadedmetadata', run, { once: true })
    }
  }

  getTime(): number {
    return this.video.currentTime || 0
  }

  onTime(cb: (seconds: number) => void): () => void {
    this.listeners.add(cb)
    return () => {
      this.listeners.delete(cb)
    }
  }

  destroy(): void {
    this.video.removeEventListener('timeupdate', this.handleTimeUpdateBound)
    this.video.removeEventListener('ended', this.handleEndedBound)
    this.listeners.clear()
  }
}

interface YTPlayerInstance {
  seekTo(seconds: number, allowSeekAhead: boolean): void
  playVideo(): void
  pauseVideo(): void
  loadVideoById(opts: {
    videoId: string
    startSeconds?: number
    endSeconds?: number
  }): void
  getCurrentTime(): number
  destroy(): void
}

interface YTNamespace {
  Player: new (
    element: HTMLElement,
    options: {
      videoId: string
      playerVars?: Record<string, number | string>
      events?: {
        onReady?: () => void
        onStateChange?: (event: { data: number }) => void
        onError?: () => void
      }
    },
  ) => YTPlayerInstance
  PlayerState: {
    ENDED: number
    PLAYING: number
    PAUSED: number
  }
}

declare global {
  interface Window {
    YT?: YTNamespace
    onYouTubeIframeAPIReady?: () => void
  }
}

let ytApiPromise: Promise<YTNamespace> | null = null

function loadYouTubeApi(): Promise<YTNamespace> {
  if (window.YT?.Player) {
    return Promise.resolve(window.YT)
  }
  if (ytApiPromise) {
    return ytApiPromise
  }

  ytApiPromise = new Promise<YTNamespace>((resolve, reject) => {
    const previousReady = window.onYouTubeIframeAPIReady
    window.onYouTubeIframeAPIReady = () => {
      previousReady?.()
      if (window.YT?.Player) {
        resolve(window.YT)
      } else {
        reject(new Error('YouTube IFrame API failed to initialize'))
      }
    }

    const existingScript = document.querySelector(
      'script[src="https://www.youtube.com/iframe_api"]',
    )
    if (!existingScript) {
      const script = document.createElement('script')
      script.src = 'https://www.youtube.com/iframe_api'
      script.async = true
      script.onerror = () => {
        ytApiPromise = null
        reject(new Error('Could not load YouTube IFrame API'))
      }
      document.head.appendChild(script)
    }
  })

  return ytApiPromise
}

export class YouTubePlayer implements PlayerController {
  private videoId: string
  private player: YTPlayerInstance | null = null
  private ready = false
  private destroyed = false
  private pollTimer: number | null = null
  private segmentEnd: number | null = null
  private listeners = new Set<(seconds: number) => void>()
  private queuedAction: (() => void) | null = null
  private onSegmentEnd?: () => void

  constructor(
    container: HTMLElement,
    videoId: string,
    options?: {
      onSegmentEnd?: () => void
      onError?: () => void
    },
  ) {
    this.videoId = videoId
    this.onSegmentEnd = options?.onSegmentEnd

    void loadYouTubeApi()
      .then((YT) => {
        if (this.destroyed) return
        this.player = new YT.Player(container, {
          videoId,
          playerVars: {
            playsinline: 1,
            rel: 0,
            modestbranding: 1,
          },
          events: {
            onReady: () => {
              if (this.destroyed) return
              this.ready = true
              const pending = this.queuedAction
              this.queuedAction = null
              pending?.()
            },
            onStateChange: (event) => {
              if (this.destroyed) return
              if (event.data === YT.PlayerState.PLAYING) {
                this.startPolling()
              } else {
                this.stopPolling()
                if (
                  event.data === YT.PlayerState.ENDED &&
                  this.segmentEnd !== null
                ) {
                  this.segmentEnd = null
                  this.onSegmentEnd?.()
                }
              }
            },
            onError: () => {
              options?.onError?.()
            },
          },
        })
      })
      .catch(() => {
        options?.onError?.()
      })
  }

  private runOrQueue(action: () => void): void {
    if (this.ready && this.player) {
      action()
    } else {
      this.queuedAction = action
    }
  }

  private startPolling(): void {
    if (this.pollTimer !== null) return
    this.pollTimer = window.setInterval(() => {
      if (!this.player || !this.ready) return
      const current = this.getTime()
      if (this.segmentEnd !== null && current >= this.segmentEnd) {
        this.segmentEnd = null
        this.player.pauseVideo()
        this.stopPolling()
        this.onSegmentEnd?.()
      }
      for (const cb of this.listeners) {
        cb(current)
      }
    }, 250)
  }

  private stopPolling(): void {
    if (this.pollTimer !== null) {
      window.clearInterval(this.pollTimer)
      this.pollTimer = null
    }
  }

  seekTo(t: number): void {
    const target = Math.max(0, t)
    this.segmentEnd = null
    this.runOrQueue(() => {
      this.player?.seekTo(target, true)
    })
  }

  play(): void {
    this.runOrQueue(() => {
      this.player?.playVideo()
    })
  }

  pause(): void {
    this.segmentEnd = null
    this.stopPolling()
    this.runOrQueue(() => {
      this.player?.pauseVideo()
    })
  }

  playSegment(start: number, end: number): void {
    const startSec = Math.max(0, Math.floor(start))
    const endSec = end > startSec ? Math.ceil(end) : undefined
    this.segmentEnd = endSec ?? null
    this.runOrQueue(() => {
      this.player?.loadVideoById({
        videoId: this.videoId,
        startSeconds: startSec,
        endSeconds: endSec,
      })
    })
  }

  getTime(): number {
    if (!this.player || !this.ready) return 0
    try {
      return this.player.getCurrentTime() || 0
    } catch {
      return 0
    }
  }

  onTime(cb: (seconds: number) => void): () => void {
    this.listeners.add(cb)
    return () => {
      this.listeners.delete(cb)
    }
  }

  destroy(): void {
    this.destroyed = true
    this.stopPolling()
    this.listeners.clear()
    this.queuedAction = null
    try {
      this.player?.destroy()
    } catch {
      // Ignore YT destroy errors
    }
    this.player = null
  }
}
