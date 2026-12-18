export type Status =
  | 'UPLOADING'
  | 'LISTENING'
  | 'WRITING'
  | 'LOOKING'
  | 'READY'
  | 'FAILED'

export type Source = 'said' | 'shown' | 'unknown'

export type Language = 'en' | 'hi'

export interface Ingredient {
  id: string
  name: string
  quantity: string | null
  unit: string | null
  source: Source
  her_words: string | null
  at: number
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
  start: number
  end: number
  checks: string[]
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

export interface Recipe {
  id: string
  title: string
  status: Status
  error?: string
  video_url: string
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
