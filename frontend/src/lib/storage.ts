import type { Language } from '../types'
import { getQueryParam } from './format'

const LANG_STORAGE_KEY = 'andaaz_lang'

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

export function getStoredLanguage(): Language {
  const fromQuery = getQueryParam('lang')
  if (fromQuery === 'hi' || fromQuery === 'en') {
    return fromQuery
  }
  try {
    const stored = window.localStorage.getItem(LANG_STORAGE_KEY)
    if (stored === 'hi' || stored === 'en') {
      return stored
    }
  } catch {
    // Ignore storage errors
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
