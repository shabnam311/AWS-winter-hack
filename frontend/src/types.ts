export type Status =
  | 'UPLOADING'
  | 'LISTENING'
  | 'WRITING'
  | 'LOOKING'
  | 'PROCESSING'
  | 'READY'
  | 'FAILED'

export type Source = 'said' | 'shown' | 'unknown'

export type DisplayStatus = 'said' | 'shown' | 'answered' | 'not_said'

export type Language = 'en' | 'hi' | 'ur' | 'ta' | 'te'

export interface Ingredient {
  id: string
  name: string
  name_hi?: string
  name_ur?: string
  name_ta?: string
  name_te?: string
  quantity: string | null
  unit: string | null
  source: Source
  her_words: string | null
  at?: number
  gesture?: {
    url: string
    note: string
  }
  corrected?: {
    value: string
    by: string
  }
}

export interface Step {
  id: string
  text_en: string
  text_hi: string
  text_ur?: string
  text_ta?: string
  text_te?: string
  start: number
  end: number
  checks: string[]
  checks_hi?: string[]
  checks_ur?: string[]
  checks_ta?: string[]
  checks_te?: string[]
  ingredient_ids?: string[]
  frame_url?: string
  timer_seconds?: number
  needs_review: boolean
  audio_url?: string
}

export interface Question {
  id: string
  ingredient_id?: string
  step_id?: string
  text: string
  answered?: string
}

export type RecipeVideo =
  | { kind: 'file'; url: string; credit?: string }
  | { kind: 'youtube'; id: string; credit?: string }

export interface CookInfo {
  name: string
  relation?: string
}

export interface RecipeNote {
  text: string
  at?: number
}

export interface Recipe {
  id: string
  title: string
  status: Status
  error?: string
  video: RecipeVideo
  duration_sec?: number
  cook?: CookInfo
  prep_minutes?: number
  cook_minutes?: number
  servings?: number
  notes?: RecipeNote[]
  verified?: {
    by: string
  }
  is_sample?: boolean
  warnings?: string[]
  ingredients: Ingredient[]
  steps: Step[]
  questions: Question[]
}

export interface CreateRecipeResponse {
  id: string
  upload_url: string
  edit_key: string
  frame_upload_urls?: string[]
}

export interface SpeechResponse {
  url: string
}

export interface AnswerPayload {
  question_id: string
  value: string
}

export interface GalleryCounts {
  said: number
  shown: number
  not_said: number
  answered: number
}

export interface GalleryRecipeSummary {
  slug: string
  title: string
  cook: CookInfo
  tags: string[]
  duration_sec: number
  thumb?: string
  counts: GalleryCounts
  verified?: {
    by: string
  }
  video: RecipeVideo
}
