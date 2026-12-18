import type {
  CreateRecipeResponse,
  Ingredient,
  Question,
  Recipe,
  Source,
  SpeechResponse,
  Status,
  Step,
} from '../types'

type UnknownRecord = Record<string, unknown>

const VALID_STATUSES: ReadonlySet<Status> = new Set([
  'UPLOADING',
  'LISTENING',
  'WRITING',
  'LOOKING',
  'READY',
  'FAILED',
])

const VALID_SOURCES: ReadonlySet<Source> = new Set(['said', 'shown', 'unknown'])

function asRecord(value: unknown): UnknownRecord {
  return value && typeof value === 'object' ? (value as UnknownRecord) : {}
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function asNullableString(value: unknown): string | null {
  if (value === null || value === undefined) return null
  if (typeof value === 'string') return value.trim() === '' ? null : value
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  return null
}

function asNumber(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) return parsed
  }
  return fallback
}

function asOptionalNumber(value: unknown): number | undefined {
  if (value === null || value === undefined) return undefined
  const num = asNumber(value, Number.NaN)
  return Number.isFinite(num) ? num : undefined
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
}

function normalizeStatus(raw: unknown): Status {
  const upper = typeof raw === 'string' ? raw.toUpperCase() : ''
  if (VALID_STATUSES.has(upper as Status)) {
    return upper as Status
  }
  return 'UPLOADING'
}

function normalizeSource(raw: unknown): Source {
  const lower = typeof raw === 'string' ? raw.toLowerCase() : ''
  if (VALID_SOURCES.has(lower as Source)) {
    return lower as Source
  }
  if (lower === 'cook_said') return 'said'
  if (lower === 'video' || lower === 'visual') return 'shown'
  return 'unknown'
}

export function mapIngredient(raw: unknown, index: number): Ingredient {
  const r = asRecord(raw)
  const rawGesture = r.gesture ? asRecord(r.gesture) : null
  const rawCorrected = r.corrected ? asRecord(r.corrected) : null

  return {
    id: asString(r.id, `ing-${index + 1}`),
    name: asString(r.name, 'Unnamed ingredient'),
    quantity: asNullableString(r.quantity),
    unit: asNullableString(r.unit),
    source: normalizeSource(r.source),
    her_words: asNullableString(r.her_words ?? r.herWords ?? r.quote),
    at: asNumber(r.at ?? r.timestamp ?? r.time, 0),
    gesture:
      rawGesture && asString(rawGesture.url)
        ? {
            url: asString(rawGesture.url),
            note: asString(rawGesture.note, 'Shown on video'),
          }
        : undefined,
    corrected:
      rawCorrected && asString(rawCorrected.value)
        ? {
            value: asString(rawCorrected.value),
            by: asString(rawCorrected.by, 'Cook'),
          }
        : undefined,
  }
}

export function mapStep(raw: unknown, index: number): Step {
  const r = asRecord(raw)
  return {
    id: asString(r.id, `step-${index + 1}`),
    text_en: asString(r.text_en ?? r.textEn ?? r.text, ''),
    text_hi: asString(r.text_hi ?? r.textHi ?? r.text_en ?? r.text, ''),
    start: asNumber(r.start ?? r.start_sec, 0),
    end: asNumber(r.end ?? r.end_sec, 0),
    checks: asStringArray(r.checks),
    timer_seconds: asOptionalNumber(r.timer_seconds ?? r.timerSeconds),
    needs_review: Boolean(r.needs_review ?? r.needsReview ?? false),
    audio_url: asString(r.audio_url ?? r.audioUrl) || undefined,
  }
}

export function mapQuestion(raw: unknown, index: number): Question {
  const r = asRecord(raw)
  const answeredVal = asString(r.answered ?? r.answer)
  return {
    id: asString(r.id, `q-${index + 1}`),
    ingredient_id: asString(r.ingredient_id ?? r.ingredientId) || undefined,
    step_id: asString(r.step_id ?? r.stepId) || undefined,
    text: asString(r.text ?? r.question, ''),
    answered: answeredVal || undefined,
  }
}

export function mapRecipe(raw: unknown): Recipe {
  const r = asRecord(raw)
  const ingredientsRaw = Array.isArray(r.ingredients) ? r.ingredients : []
  const stepsRaw = Array.isArray(r.steps) ? r.steps : []
  const questionsRaw = Array.isArray(r.questions) ? r.questions : []

  return {
    id: asString(r.id ?? r.recipe_id, 'unknown'),
    title: asString(r.title, 'Family Kitchen Recipe'),
    status: normalizeStatus(r.status),
    error: asString(r.error) || undefined,
    video_url: asString(r.video_url ?? r.videoUrl, ''),
    ingredients: ingredientsRaw.map(mapIngredient),
    steps: stepsRaw.map(mapStep),
    questions: questionsRaw.map(mapQuestion),
  }
}

export function mapCreateRecipeResponse(raw: unknown): CreateRecipeResponse {
  const r = asRecord(raw)
  const frameUrls = Array.isArray(r.frame_upload_urls ?? r.frameUploadUrls)
    ? ((r.frame_upload_urls ?? r.frameUploadUrls) as unknown[]).filter(
        (u): u is string => typeof u === 'string',
      )
    : undefined

  return {
    id: asString(r.id ?? r.recipe_id),
    upload_url: asString(r.upload_url ?? r.uploadUrl),
    edit_key: asString(r.edit_key ?? r.editKey),
    frame_upload_urls: frameUrls,
  }
}

export function mapSpeechResponse(raw: unknown): SpeechResponse {
  const r = asRecord(raw)
  return {
    url: asString(r.url ?? r.audio_url ?? r.audioUrl),
  }
}
