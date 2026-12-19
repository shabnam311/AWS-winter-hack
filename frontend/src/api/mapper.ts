import type {
  CookInfo,
  CreateRecipeResponse,
  GalleryRecipeSummary,
  Ingredient,
  Question,
  Recipe,
  RecipeNote,
  RecipeVideo,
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
  'PROCESSING',
  'READY',
  'FAILED',
])

const VALID_SOURCES: ReadonlySet<Source> = new Set(['said', 'shown', 'unknown'])

function warnFallback(context: string, detail?: unknown): void {
  if (import.meta.env.DEV) {
    console.warn(`[mapper fallback] ${context}`, detail ?? '')
  }
}

function asRecord(value: unknown, context?: string): UnknownRecord {
  if (value && typeof value === 'object') {
    return value as UnknownRecord
  }
  if (context) {
    warnFallback(`Expected object for ${context}`, value)
  }
  return {}
}

function asString(value: unknown, fallback: string, context: string): string {
  if (typeof value === 'string') return value
  warnFallback(`Missing string for ${context}, using fallback`, value)
  return fallback
}

function asOptionalString(value: unknown): string | undefined {
  if (typeof value === 'string' && value.trim().length > 0) {
    return value
  }
  return undefined
}

function asNullableString(value: unknown): string | null {
  if (value === null || value === undefined) return null
  if (typeof value === 'string') return value.trim() === '' ? null : value
  if (typeof value === 'number' && Number.isFinite(value)) return String(value)
  warnFallback('Unexpected non-string nullable value', value)
  return null
}

function asNumber(value: unknown, fallback: number, context: string): number {
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) return parsed
  }
  warnFallback(`Invalid number for ${context}, using ${fallback}`, value)
  return fallback
}

function asOptionalNumber(value: unknown, context?: string): number | undefined {
  if (value === null || value === undefined || value === '') return undefined
  if (typeof value === 'number' && Number.isFinite(value)) return value
  if (typeof value === 'string') {
    const parsed = Number(value)
    if (Number.isFinite(parsed)) return parsed
  }
  if (context) {
    warnFallback(`Invalid optional number for ${context}`, value)
  }
  return undefined
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return []
  return value.filter(
    (item): item is string => typeof item === 'string' && item.trim().length > 0,
  )
}

function normalizeStatus(raw: unknown): Status {
  const upper = typeof raw === 'string' ? raw.toUpperCase() : ''
  if (VALID_STATUSES.has(upper as Status)) {
    return upper as Status
  }
  warnFallback('Unknown recipe status, falling back to PROCESSING', raw)
  return 'PROCESSING'
}

function normalizeSource(raw: unknown): Source {
  const lower = typeof raw === 'string' ? raw.toLowerCase() : ''
  if (VALID_SOURCES.has(lower as Source)) {
    return lower as Source
  }
  if (lower === 'cook_said') return 'said'
  if (lower === 'video' || lower === 'visual') return 'shown'
  warnFallback('Unknown ingredient source, falling back to unknown', raw)
  return 'unknown'
}

export function mapIngredient(raw: unknown, index: number): Ingredient {
  const r = asRecord(raw, `ingredient[${index}]`)
  const rawGesture = r.gesture ? asRecord(r.gesture) : null
  const rawCorrected = r.corrected ? asRecord(r.corrected) : null

  return {
    id: asString(r.id, `ing-${index + 1}`, `ingredient[${index}].id`),
    name: asString(r.name, 'Unnamed ingredient', `ingredient[${index}].name`),
    name_hi: asOptionalString(r.name_hi ?? r.nameHi),
    name_ur: asOptionalString(r.name_ur ?? r.nameUr),
    name_ta: asOptionalString(r.name_ta ?? r.nameTa),
    name_te: asOptionalString(r.name_te ?? r.nameTe),
    quantity: asNullableString(r.quantity),
    unit: asNullableString(r.unit),
    source: normalizeSource(r.source),
    her_words: asNullableString(r.her_words ?? r.herWords ?? r.quote),
    at: asOptionalNumber(r.at ?? r.timestamp ?? r.time),
    gesture:
      rawGesture && typeof rawGesture.url === 'string' && rawGesture.url
        ? {
            url: rawGesture.url,
            note: asString(
              rawGesture.note,
              'Shown on video',
              `ingredient[${index}].gesture.note`,
            ),
          }
        : undefined,
    corrected:
      rawCorrected && typeof rawCorrected.value === 'string' && rawCorrected.value
        ? {
            value: rawCorrected.value,
            by: asString(
              rawCorrected.by,
              'Cook',
              `ingredient[${index}].corrected.by`,
            ),
          }
        : undefined,
  }
}

export function mapStep(raw: unknown, index: number): Step {
  const r = asRecord(raw, `step[${index}]`)
  const textEn = asString(r.text_en ?? r.textEn ?? r.text, '', `step[${index}].text_en`)
  const textHiRaw = r.text_hi ?? r.textHi
  const textHi =
    typeof textHiRaw === 'string' && textHiRaw.trim().length > 0
      ? textHiRaw
      : (warnFallback(`Missing text_hi for step[${index}], falling back to text_en`), textEn)

  const checksHi = asStringArray(r.checks_hi ?? r.checksHi)
  const checksUr = asStringArray(r.checks_ur ?? r.checksUr)
  const checksTa = asStringArray(r.checks_ta ?? r.checksTa)
  const checksTe = asStringArray(r.checks_te ?? r.checksTe)
  const ingredientIds = asStringArray(r.ingredient_ids ?? r.ingredientIds)

  return {
    id: asString(r.id, `step-${index + 1}`, `step[${index}].id`),
    text_en: textEn,
    text_hi: textHi,
    text_ur: asOptionalString(r.text_ur ?? r.textUr),
    text_ta: asOptionalString(r.text_ta ?? r.textTa),
    text_te: asOptionalString(r.text_te ?? r.textTe),
    start: asNumber(r.start ?? r.start_sec, 0, `step[${index}].start`),
    end: asNumber(r.end ?? r.end_sec, 0, `step[${index}].end`),
    checks: asStringArray(r.checks),
    checks_hi: checksHi.length > 0 ? checksHi : undefined,
    checks_ur: checksUr.length > 0 ? checksUr : undefined,
    checks_ta: checksTa.length > 0 ? checksTa : undefined,
    checks_te: checksTe.length > 0 ? checksTe : undefined,
    ingredient_ids: ingredientIds.length > 0 ? ingredientIds : undefined,
    frame_url: asOptionalString(r.frame_url ?? r.frameUrl),
    timer_seconds: asOptionalNumber(
      r.timer_seconds ?? r.timerSeconds,
      `step[${index}].timer_seconds`,
    ),
    needs_review: Boolean(r.needs_review ?? r.needsReview ?? false),
    audio_url: asOptionalString(r.audio_url ?? r.audioUrl),
  }
}

export function mapQuestion(raw: unknown, index: number): Question {
  const r = asRecord(raw, `question[${index}]`)
  return {
    id: asString(r.id, `question:${index}`, `question[${index}].id`),
    ingredient_id:
      asOptionalString(r.ingredient_id ?? r.ingredientId) ??
      (typeof r.ingredient === 'number' ? `ing-${r.ingredient + 1}` : undefined),
    step_id:
      asOptionalString(r.step_id ?? r.stepId) ??
      (typeof r.step === 'number' ? `step-${r.step + 1}` : undefined),
    text: asString(r.text ?? r.question, '', `question[${index}].text`),
    answered: asOptionalString(r.answered ?? r.answer),
  }
}

function mapVideo(r: UnknownRecord): RecipeVideo {
  const rawVideo = r.video ? asRecord(r.video) : null
  if (rawVideo) {
    const kind = typeof rawVideo.kind === 'string' ? rawVideo.kind.toLowerCase() : ''
    if (kind === 'youtube' && typeof rawVideo.id === 'string' && rawVideo.id.trim()) {
      return {
        kind: 'youtube',
        id: rawVideo.id.trim(),
        credit: asOptionalString(rawVideo.credit),
      }
    }
    if (kind === 'file' && typeof rawVideo.url === 'string') {
      return {
        kind: 'file',
        url: rawVideo.url,
        credit: asOptionalString(rawVideo.credit),
      }
    }
    warnFallback('Invalid recipe.video object, falling back to video_url', rawVideo)
  }

  const legacyUrl = r.video_url ?? r.videoUrl
  if (typeof legacyUrl === 'string') {
    return { kind: 'file', url: legacyUrl }
  }
  warnFallback('Missing recipe.video and recipe.video_url, using empty file url', r)
  return { kind: 'file', url: '' }
}

export function mapRecipe(raw: unknown): Recipe {
  const r = asRecord(raw, 'recipe')
  if (!Array.isArray(r.ingredients)) {
    warnFallback('recipe.ingredients is not an array', r.ingredients)
  }
  if (!Array.isArray(r.steps)) {
    warnFallback('recipe.steps is not an array', r.steps)
  }

  const ingredientsRaw = Array.isArray(r.ingredients) ? r.ingredients : []
  const stepsRaw = Array.isArray(r.steps) ? r.steps : []
  const questionsRaw = Array.isArray(r.questions) ? r.questions : []

  const rawVerified = r.verified ? asRecord(r.verified) : null
  const verifiedBy = rawVerified ? asOptionalString(rawVerified.by) : undefined

  const rawCook = r.cook ? asRecord(r.cook) : null
  const cookName = rawCook ? asOptionalString(rawCook.name) : undefined
  const cook: CookInfo | undefined = cookName
    ? { name: cookName, relation: asOptionalString(rawCook?.relation) }
    : undefined

  const notesRaw = Array.isArray(r.notes) ? r.notes : []
  const notes: RecipeNote[] = notesRaw
    .map((item) => {
      const nr = asRecord(item)
      const text = asOptionalString(nr.text)
      if (!text) return null
      const at = asOptionalNumber(nr.at ?? nr.timestamp)
      return at !== undefined ? { text, at } : { text }
    })
    .filter((n): n is RecipeNote => n !== null)

  return {
    id: asString(r.id ?? r.recipe_id, 'unknown', 'recipe.id'),
    title: asString(r.title, 'Family Kitchen Recipe', 'recipe.title'),
    status: normalizeStatus(r.status),
    error: asOptionalString(r.error),
    video: mapVideo(r),
    duration_sec: asOptionalNumber(r.duration_sec ?? r.durationSec),
    cook,
    prep_minutes: asOptionalNumber(r.prep_minutes ?? r.prepMinutes),
    cook_minutes: asOptionalNumber(r.cook_minutes ?? r.cookMinutes),
    servings: asOptionalNumber(r.servings),
    notes: notes.length > 0 ? notes : undefined,
    verified: verifiedBy ? { by: verifiedBy } : undefined,
    is_sample: typeof r.is_sample === 'boolean' ? r.is_sample : undefined,
    warnings: asStringArray(r.warnings),
    ingredients: ingredientsRaw.map(mapIngredient),
    steps: stepsRaw.map(mapStep),
    questions: questionsRaw.map(mapQuestion),
  }
}

export function mapCreateRecipeResponse(raw: unknown): CreateRecipeResponse {
  const r = asRecord(raw, 'createRecipeResponse')
  const frameUrls = Array.isArray(r.frame_upload_urls ?? r.frameUploadUrls)
    ? ((r.frame_upload_urls ?? r.frameUploadUrls) as unknown[]).filter(
        (u): u is string => typeof u === 'string',
      )
    : undefined

  return {
    id: asString(r.id ?? r.recipe_id, '', 'createRecipeResponse.id'),
    upload_url: asString(
      r.upload_url ?? r.uploadUrl,
      '',
      'createRecipeResponse.upload_url',
    ),
    edit_key: asString(
      r.edit_key ?? r.editKey,
      '',
      'createRecipeResponse.edit_key',
    ),
    frame_upload_urls: frameUrls,
  }
}

export function mapSpeechResponse(raw: unknown): SpeechResponse {
  const r = asRecord(raw, 'speechResponse')
  return {
    url: asString(
      r.url ?? r.audio_url ?? r.audioUrl,
      '',
      'speechResponse.url',
    ),
  }
}

export function mapGalleryIndex(raw: unknown): GalleryRecipeSummary[] {
  if (!Array.isArray(raw)) {
    warnFallback('Gallery index is not an array', raw)
    return []
  }

  return raw
    .map((entry, idx): GalleryRecipeSummary | null => {
      const r = asRecord(entry, `gallery[${idx}]`)
      const slug = asOptionalString(r.slug)
      const title = asOptionalString(r.title)
      if (!slug || !title) {
        warnFallback(`Gallery entry[${idx}] missing slug or title`, entry)
        return null
      }

      let cook: CookInfo = { name: 'Family cook' }
      if (typeof r.cook === 'string' && r.cook.trim()) {
        cook = { name: r.cook.trim() }
      } else if (r.cook && typeof r.cook === 'object') {
        const cr = asRecord(r.cook)
        const name = asOptionalString(cr.name)
        if (name) {
          cook = { name, relation: asOptionalString(cr.relation) }
        }
      }

      const countsRaw = asRecord(r.counts)
      const rawVerified = r.verified ? asRecord(r.verified) : null
      const verifiedBy = rawVerified ? asOptionalString(rawVerified.by) : undefined

      return {
        slug,
        title,
        cook,
        tags: asStringArray(r.tags),
        duration_sec: asNumber(r.duration_sec ?? r.durationSec, 0, `gallery[${idx}].duration_sec`),
        thumb: asOptionalString(r.thumb),
        counts: {
          said: asNumber(countsRaw.said, 0, `gallery[${idx}].counts.said`),
          shown: asNumber(countsRaw.shown, 0, `gallery[${idx}].counts.shown`),
          not_said: asNumber(countsRaw.not_said ?? countsRaw.notSaid, 0, `gallery[${idx}].counts.not_said`),
          answered: asNumber(countsRaw.answered, 0, `gallery[${idx}].counts.answered`),
        },
        verified: verifiedBy ? { by: verifiedBy } : undefined,
        video: mapVideo(r),
      }
    })
    .filter((item): item is GalleryRecipeSummary => item !== null)
    .slice(0, 6)
}
