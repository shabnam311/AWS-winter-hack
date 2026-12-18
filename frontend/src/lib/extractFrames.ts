export interface ExtractFramesOptions {
  intervalSec?: number
  width?: number
  maxFrames?: number
  quality?: number
  onProgress?: (completed: number, total: number) => void
}

function seekVideo(video: HTMLVideoElement, timeSec: number): Promise<void> {
  if (Math.abs(video.currentTime - timeSec) < 0.01) {
    return Promise.resolve()
  }
  return new Promise((resolve, reject) => {
    const timer = window.setTimeout(() => {
      cleanup()
      resolve()
    }, 3000)
    const onSeeked = () => {
      cleanup()
      resolve()
    }
    const onError = () => {
      cleanup()
      reject(new Error('Failed to seek video while extracting frames'))
    }
    const cleanup = () => {
      window.clearTimeout(timer)
      video.removeEventListener('seeked', onSeeked)
      video.removeEventListener('error', onError)
    }

    video.addEventListener('seeked', onSeeked, { once: true })
    video.addEventListener('error', onError, { once: true })
    video.currentTime = timeSec
  })
}

export async function readVideoDuration(file: File): Promise<number> {
  const objectUrl = URL.createObjectURL(file)
  const video = document.createElement('video')
  video.preload = 'metadata'
  video.muted = true
  video.playsInline = true

  try {
    const duration = await new Promise<number>((resolve, reject) => {
      const onLoaded = () => {
        cleanup()
        resolve(Number.isFinite(video.duration) ? video.duration : 0)
      }
      const onError = () => {
        cleanup()
        reject(new Error('Could not read video duration. Try an MP4 or MOV file.'))
      }
      const cleanup = () => {
        video.removeEventListener('loadedmetadata', onLoaded)
        video.removeEventListener('error', onError)
      }
      video.addEventListener('loadedmetadata', onLoaded, { once: true })
      video.addEventListener('error', onError, { once: true })
      video.src = objectUrl
    })
    return duration
  } finally {
    video.removeAttribute('src')
    video.load()
    URL.revokeObjectURL(objectUrl)
  }
}

export async function captureFrameAt(
  videoUrl: string,
  timeSeconds: number,
  width = 480,
): Promise<string | null> {
  if (!videoUrl) return null
  const video = document.createElement('video')
  video.crossOrigin = 'anonymous'
  video.preload = 'metadata'
  video.muted = true
  video.playsInline = true

  try {
    await new Promise<void>((resolve, reject) => {
      const cleanup = () => {
        video.removeEventListener('loadeddata', onLoaded)
        video.removeEventListener('error', onError)
      }
      const onLoaded = () => {
        cleanup()
        resolve()
      }
      const onError = () => {
        cleanup()
        reject(new Error('Failed to load video'))
      }
      video.addEventListener('loadeddata', onLoaded, { once: true })
      video.addEventListener('error', onError, { once: true })
      video.src = videoUrl
    })

    if (video.videoWidth <= 0 || video.videoHeight <= 0) {
      return null
    }

    const duration = Number.isFinite(video.duration) ? video.duration : timeSeconds
    const clamped = Math.max(0, Math.min(timeSeconds, Math.max(0, duration - 0.1)))
    await seekVideo(video, clamped)

    const canvas = document.createElement('canvas')
    canvas.width = width
    canvas.height = Math.max(1, Math.round((video.videoHeight / video.videoWidth) * width))
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL('image/jpeg', 0.78)
  } catch {
    return null
  } finally {
    video.removeAttribute('src')
    video.load()
  }
}

export async function extractFrames(
  file: File,
  options: ExtractFramesOptions = {},
): Promise<Blob[]> {
  const intervalSec = options.intervalSec ?? 2
  const targetWidth = options.width ?? 640
  const maxFrames = options.maxFrames ?? 300
  const quality = options.quality ?? 0.78

  const objectUrl = URL.createObjectURL(file)
  const video = document.createElement('video')
  video.preload = 'auto'
  video.muted = true
  video.playsInline = true

  try {
    await new Promise<void>((resolve, reject) => {
      const onLoaded = () => {
        cleanup()
        resolve()
      }
      const onError = () => {
        cleanup()
        reject(new Error('Could not open video for frame extraction'))
      }
      const cleanup = () => {
        video.removeEventListener('loadeddata', onLoaded)
        video.removeEventListener('error', onError)
      }
      video.addEventListener('loadeddata', onLoaded, { once: true })
      video.addEventListener('error', onError, { once: true })
      video.src = objectUrl
    })

    const duration = Number.isFinite(video.duration) ? video.duration : 0
    if (duration <= 0 || video.videoWidth <= 0 || video.videoHeight <= 0) {
      return []
    }

    const timestamps: number[] = []
    for (let t = 0; t < duration && timestamps.length < maxFrames; t += intervalSec) {
      timestamps.push(Number(t.toFixed(2)))
    }

    const scale = targetWidth / video.videoWidth
    const canvas = document.createElement('canvas')
    canvas.width = targetWidth
    canvas.height = Math.max(1, Math.round(video.videoHeight * scale))
    const ctx = canvas.getContext('2d')
    if (!ctx) return []

    const blobs: Blob[] = []
    for (let i = 0; i < timestamps.length; i += 1) {
      await seekVideo(video, timestamps[i])
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height)
      const blob = await new Promise<Blob | null>((resolve) => {
        canvas.toBlob((result) => resolve(result), 'image/jpeg', quality)
      })
      if (blob) {
        blobs.push(blob)
      }
      options.onProgress?.(i + 1, timestamps.length)
    }

    return blobs
  } finally {
    video.removeAttribute('src')
    video.load()
    URL.revokeObjectURL(objectUrl)
  }
}
