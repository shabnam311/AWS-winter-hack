import type { GalleryRecipeSummary, Language } from '../types'
import { getQueryParam } from './format'

const LANG_STORAGE_KEY = 'andaaz_lang'
const SAVED_GALLERY_KEY = 'andaaz_saved_gallery'

export function getEditKey(recipeId: string): string | null {
  try {
    return window.localStorage.getItem(`key:${recipeId}`)
  } catch {
    return null
  }
}

export function saveEditKey(recipeId: string, editKey: string): void {
  try {
    window.localStorage.setItem(`key:${recipeId}`, editKey)
  } catch {
    // Ignore storage quota / privacy mode errors
  }
}

export function removeEditKey(recipeId: string): void {
  try {
    window.localStorage.removeItem(`key:${recipeId}`)
  } catch {
    // Ignore storage errors
  }
}

const VALID_LANGS: ReadonlySet<Language> = new Set(['en', 'hi', 'ur', 'ta', 'te'])

export function isValidLanguage(value: string | null): value is Language {
  return value !== null && VALID_LANGS.has(value as Language)
}

export function getStoredLanguage(): Language {
  const fromQuery = getQueryParam('lang')
  if (isValidLanguage(fromQuery)) {
    return fromQuery
  }
  try {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY)
    if (isValidLanguage(stored)) {
      return stored
    }
  } catch {
    // Ignore storage errors
  }
  if (typeof navigator !== 'undefined') {
    const nav = navigator.language.toLowerCase()
    if (nav.startsWith('hi')) return 'hi'
    if (nav.startsWith('ur')) return 'ur'
    if (nav.startsWith('ta')) return 'ta'
    if (nav.startsWith('te')) return 'te'
  }
  return 'en'
}

export function saveLanguage(lang: Language): void {
  try {
    window.localStorage.setItem(LANG_STORAGE_KEY, lang)
  } catch {
    // Ignore storage errors
  }
}

export function getIngredientTicks(recipeId: string): Record<string, boolean> {
  try {
    const raw = window.sessionStorage.getItem(`ticks:${recipeId}`)
    if (!raw) return {}
    const parsed = JSON.parse(raw) as unknown
    if (!parsed || typeof parsed !== 'object') return {}
    const out: Record<string, boolean> = {}
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'boolean') out[k] = v
    }
    return out
  } catch {
    return {}
  }
}

export function saveIngredientTicks(
  recipeId: string,
  ticks: Record<string, boolean>,
): void {
  try {
    window.sessionStorage.setItem(`ticks:${recipeId}`, JSON.stringify(ticks))
  } catch {
    // Ignore storage errors
  }
}

export function getSavedHomepageRecipes(): GalleryRecipeSummary[] {
  try {
    const raw = window.localStorage.getItem(SAVED_GALLERY_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as unknown
    return Array.isArray(parsed) ? (parsed as GalleryRecipeSummary[]) : []
  } catch {
    return []
  }
}

export function isRecipeSavedToHomepage(slug: string): boolean {
  return getSavedHomepageRecipes().some((item) => item.slug === slug)
}

export function saveHomepageRecipe(entry: GalleryRecipeSummary): void {
  try {
    const existing = getSavedHomepageRecipes().filter(
      (item) => item.slug !== entry.slug,
    )
    const next = [entry, ...existing].slice(0, 24)
    window.localStorage.setItem(SAVED_GALLERY_KEY, JSON.stringify(next))
  } catch {
    // Ignore storage errors
  }
}
