import { getEditKey, saveEditKey } from '../lib/storage'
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

function putBlobWithProgress(
  url: string,
  body: Blob,
  contentType: string,
  onProgress?: (percent: number) => void,
): Promise<void> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('PUT', url, true)
    xhr.setRequestHeader('Content-Type', contentType)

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

    xhr.send(body)
  })
}

export async function createRecipe(): Promise<CreateRecipeResponse> {
  if (USE_MOCK) {
    return mockCreateRecipe()
  }
  const raw = await requestJson<unknown>('/recipes', { method: 'POST' })
  const mapped = mapCreateRecipeResponse(raw)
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
  return putBlobWithProgress(
    uploadUrl,
    file,
    file.type || 'video/mp4',
    onProgress,
  )
}

export async function uploadFrame(uploadUrl: string, blob: Blob): Promise<void> {
  if (USE_MOCK) {
    return mockUploadFrame()
  }
  return putBlobWithProgress(uploadUrl, blob, 'image/jpeg')
}

export async function startProcessing(id: string): Promise<void> {
  if (USE_MOCK) {
    return mockStartProcessing(id)
  }
  await requestJson<void>(`/recipes/${encodeURIComponent(id)}/process`, {
    method: 'POST',
  })
}

let galleryCache: GalleryRecipeSummary[] | null = null

export async function listGalleryRecipes(): Promise<GalleryRecipeSummary[]> {
  if (galleryCache) {
    return galleryCache
  }
  try {
    const response = await fetch('/recipes/index.json', { method: 'GET' })
    if (!response.ok) {
      return []
    }
    const raw = (await response.json()) as unknown
    const mapped = mapGalleryIndex(raw)
    galleryCache = mapped
    return mapped
  } catch {
    return []
  }
}

export async function getRecipe(id: string): Promise<Recipe> {
  const gallery = await listGalleryRecipes()
  const galleryMatch = gallery.find((item) => item.slug === id)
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
  const raw = await requestJson<unknown>(`/recipes/${encodeURIComponent(id)}`, {
    method: 'GET',
  })
  return mapRecipe(raw)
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
  await requestJson<void>(`/recipes/${encodeURIComponent(id)}/answers`, {
    method: 'POST',
    headers: {
      'X-Edit-Key': editKey,
    },
    body: JSON.stringify(payload),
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
  stepId: string,
): Promise<SpeechResponse> {
  if (USE_MOCK) {
    return mockGetStepSpeech()
  }
  const raw = await requestJson<unknown>(
    `/recipes/${encodeURIComponent(id)}/steps/${encodeURIComponent(stepId)}/speech`,
    { method: 'GET' },
  )
  return mapSpeechResponse(raw)
}
