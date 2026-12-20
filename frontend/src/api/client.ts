import {
  getEditKey,
  getSavedHomepageRecipes,
  saveEditKey,
  saveHomepageRecipe,
} from '../lib/storage'
import type {
  AnswerPayload,
  CreateRecipeResponse,
  GalleryRecipeSummary,
  Recipe,
  SpeechResponse,
} from '../types'
import {
  mapCreateRecipeResponse,
  mapGalleryIndex,
  mapRecipe,
  mapSpeechResponse,
} from './mapper'
import {
  mockCreateRecipe,
  mockDeleteRecipe,
  mockGetRecipe,
  mockGetStepSpeech,
  mockStartProcessing,
  mockSubmitAnswer,
  mockUploadFrame,
  mockUploadVideo,
} from './mock'

export const USE_MOCK = (import.meta.env.VITE_USE_MOCK ?? 'true') !== 'false'
const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/+$/, '')

export class ApiError extends Error {
  status: number

  constructor(message: string, status = 500) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
}

function requireBaseUrl(): string {
  if (!API_BASE_URL) {
    throw new ApiError(
      'VITE_API_BASE_URL is not configured while VITE_USE_MOCK is false.',
      500,
    )
  }
  return API_BASE_URL
}

async function requestJson<T>(path: string, init: RequestInit = {}): Promise<T> {
  const baseUrl = requireBaseUrl()
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: {
      'Content-Type': 'application/json',
      ...init.headers,
    },
  })

  if (!response.ok) {
    let message = `Request failed (${response.status})`
    try {
      const body = (await response.json()) as { error?: string; message?: string }
      message = body.error ?? body.message ?? message
    } catch {
      // Non-JSON error body
    }
    throw new ApiError(message, response.status)
  }

  if (response.status === 204) {
    return undefined as T
  }
  return (await response.json()) as T
}

function uploadBlobWithProgress(
  target: string,
  body: Blob,
  contentType: string,
  onProgress?: (percent: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    let payload: Blob | FormData = body

    if (target.startsWith('{')) {
      const post = JSON.parse(target) as { url: string; fields: Record<string, string> }
      const form = new FormData()
      for (const [k, v] of Object.entries(post.fields)) {
        form.append(k, v)
      }
      form.append('file', body)
      payload = form
      xhr.open('POST', post.url, true)
    } else {
      xhr.open('PUT', target, true)
      xhr.setRequestHeader('Content-Type', contentType)
    }

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100))
      }
    }

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        onProgress?.(100)
        resolve()
      } else {
        reject(new ApiError(`Upload failed (${xhr.status})`, xhr.status))
      }
    }

    xhr.onerror = () => {
      reject(new ApiError('Network error while uploading file', 0))
    }

    xhr.send(payload)
  })
}

export async function createRecipe(
  frameSeconds: number[] = [0],
  consent = true,
): Promise<CreateRecipeResponse> {
  if (USE_MOCK) {
    return mockCreateRecipe()
  }
  const raw = (await requestJson<Record<string, unknown>>('/uploads', {
    method: 'POST',
    body: JSON.stringify({ frameSeconds, consent }),
  })) as {
    recipeId?: string
    editKey?: string
    video?: { url: string; fields: Record<string, string> }
    frames?: Record<string, { url: string; fields: Record<string, string> }>
  }

  const frameEntries = Object.entries(raw.frames ?? {}).sort(
    ([a], [b]) => Number(a) - Number(b),
  )
  const mapped = mapCreateRecipeResponse({
    id: raw.recipeId ?? '',
    edit_key: raw.editKey ?? '',
    upload_url: raw.video ? JSON.stringify(raw.video) : '',
    frame_upload_urls: frameEntries.map(([, post]) => JSON.stringify(post)),
  })
  if (mapped.id && mapped.edit_key) {
    saveEditKey(mapped.id, mapped.edit_key)
  }
  return mapped
}

export async function uploadVideo(
  uploadUrl: string,
  file: File,
  onProgress?: (percent: number) => void,
): Promise<void> {
  if (USE_MOCK) {
    return mockUploadVideo(uploadUrl, file, onProgress)
  }
  const videoBlob = file.type === 'video/mp4' ? file : new Blob([file], { type: 'video/mp4' })
  return uploadBlobWithProgress(
    uploadUrl,
    videoBlob,
    'video/mp4',
    onProgress,
  )
}

export async function uploadFrame(uploadUrl: string, blob: Blob): Promise<void> {
  if (USE_MOCK) {
    return mockUploadFrame()
  }
  return uploadBlobWithProgress(uploadUrl, blob, 'image/jpeg')
}

export async function startProcessing(id: string): Promise<void> {
  if (USE_MOCK) {
    return mockStartProcessing(id)
  }
  const editKey = getEditKey(id)
  await requestJson<void>(`/recipes/${encodeURIComponent(id)}/process`, {
    method: 'POST',
    headers: editKey ? { 'X-Edit-Key': editKey } : {},
  })
}

let galleryCache: GalleryRecipeSummary[] | null = null
const staticSlugs = new Set<string>()

export function clearGalleryCache(): void {
  galleryCache = null
}

export async function listGalleryRecipes(): Promise<GalleryRecipeSummary[]> {
  if (galleryCache) {
    return galleryCache
  }
  const results: GalleryRecipeSummary[] = []
  const seen = new Set<string>()

  const pushItems = (items: GalleryRecipeSummary[]) => {
    for (const item of items) {
      if (!seen.has(item.slug)) {
        seen.add(item.slug)
        results.push(item)
      }
    }
  }

  if (USE_MOCK) {
    pushItems(getSavedHomepageRecipes())
  } else {
    try {
      const apiRaw = await requestJson<unknown>('/gallery', { method: 'GET' })
      pushItems(mapGalleryIndex(apiRaw))
    } catch {
      // Ignore if backend gallery is unavailable
    }
  }

  try {
    const response = await fetch('/recipes/index.json', { method: 'GET' })
    if (response.ok) {
      const raw = (await response.json()) as unknown
      const mapped = mapGalleryIndex(raw)
      for (const item of mapped) staticSlugs.add(item.slug)
      pushItems(mapped)
    }
  } catch {
    // Ignore static index errors
  }

  galleryCache = results
  return results
}

export async function publishRecipeToHomepage(
  recipe: Recipe,
  thumbDataUrl: string | null,
): Promise<void> {
  const counts = { said: 0, shown: 0, not_said: 0, answered: 0 }
  for (const ing of recipe.ingredients) {
    if (ing.corrected) counts.answered += 1
    else if (ing.quantity === null) counts.not_said += 1
    else if (ing.source === 'shown') counts.shown += 1
    else if (ing.source === 'said') counts.said += 1
    else counts.not_said += 1
  }
  const durationSec =
    recipe.duration_sec ??
    recipe.steps.reduce((max, s) => Math.max(max, s.end), 0)

  const summary: GalleryRecipeSummary = {
    slug: recipe.id,
    title: recipe.title,
    cook: recipe.cook ?? { name: 'Home cook' },
    tags: [],
    duration_sec: durationSec,
    thumb: thumbDataUrl ?? recipe.steps[0]?.frame_url,
    counts,
    verified: recipe.verified,
    video: recipe.video,
  }

  if (USE_MOCK) {
    saveHomepageRecipe(summary)
    clearGalleryCache()
    return
  }

  const editKey = getEditKey(recipe.id)
  if (!editKey) {
    throw new ApiError('This browser does not have edit access for this recipe.', 403)
  }
  await requestJson<void>(`/recipes/${encodeURIComponent(recipe.id)}/publish`, {
    method: 'POST',
    headers: {
      'X-Edit-Key': editKey,
    },
    body: JSON.stringify({ thumb: thumbDataUrl }),
  })
  saveHomepageRecipe(summary)
  clearGalleryCache()
}

export async function getRecipe(id: string): Promise<Recipe> {
  const gallery = await listGalleryRecipes()
  const galleryMatch = gallery.find((item) => item.slug === id && staticSlugs.has(item.slug))
  if (galleryMatch) {
    const response = await fetch(
      `/recipes/${encodeURIComponent(galleryMatch.slug)}.json`,
      { method: 'GET' },
    )
    if (!response.ok) {
      throw new ApiError(
        `Could not load gallery recipe (${response.status})`,
        response.status,
      )
    }
    const raw = (await response.json()) as unknown
    const mapped = mapRecipe(raw)
    return {
      ...mapped,
      id: galleryMatch.slug,
      status: 'READY',
      is_sample: false,
    }
  }

  if (USE_MOCK) {
    return mockGetRecipe(id)
  }
  const raw = (await requestJson<Record<string, unknown>>(
    `/recipes/${encodeURIComponent(id)}`,
    { method: 'GET' },
  )) as Record<string, unknown>
  const nested =
    raw.recipe && typeof raw.recipe === 'object'
      ? (raw.recipe as Record<string, unknown>)
      : {}
  const stage = typeof raw.stage === 'string' ? raw.stage : null
  const status = raw.status === 'PROCESSING' ? (stage ?? 'LISTENING') : raw.status
  const mapped = mapRecipe({
    id,
    ...raw,
    ...nested,
    status,
    video_url: raw.videoUrl ?? raw.video_url ?? nested.video_url,
  })
  const updates = Array.isArray(raw.updates)
    ? (raw.updates as Record<string, unknown>[])
    : []
  for (const u of updates) {
    const [kind, n] = String(u.target).split(':')
    if (kind !== 'question') continue
    const q = mapped.questions[Number(n)]
    if (!q) continue
    q.answered = String(u.value)
    const ing = mapped.ingredients.find((i) => i.id === q.ingredient_id)
    if (ing) {
      ing.corrected = {
        value: String(u.value),
        by: u.by === 'family' ? 'Family' : 'Cook',
      }
    }
  }
  return mapped
}

export async function submitAnswer(
  id: string,
  payload: AnswerPayload,
): Promise<void> {
  if (USE_MOCK) {
    return mockSubmitAnswer(id, payload.question_id, payload.value)
  }
  const editKey = getEditKey(id)
  if (!editKey) {
    throw new ApiError('This browser does not have edit access for this recipe.', 403)
  }
  await requestJson<void>(`/recipes/${encodeURIComponent(id)}/updates`, {
    method: 'POST',
    headers: {
      'X-Edit-Key': editKey,
    },
    body: JSON.stringify({
      target: payload.question_id,
      value: payload.value,
      by: 'cook',
    }),
  })
}

export async function deleteRecipe(id: string): Promise<void> {
  if (USE_MOCK) {
    return mockDeleteRecipe(id)
  }
  const editKey = getEditKey(id)
  if (!editKey) {
    throw new ApiError('This browser does not have permission to delete this recipe.', 403)
  }
  await requestJson<void>(`/recipes/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: {
      'X-Edit-Key': editKey,
    },
  })
}

export async function getStepSpeech(
  id: string,
  stepIndex: number,
  lang: string,
): Promise<SpeechResponse> {
  if (USE_MOCK) {
    return mockGetStepSpeech()
  }
  const raw = await requestJson<unknown>(
    `/recipes/${encodeURIComponent(id)}/speak`,
    {
      method: 'POST',
      body: JSON.stringify({ lang, step: stepIndex }),
    },
  )
  return mapSpeechResponse(raw)
}
