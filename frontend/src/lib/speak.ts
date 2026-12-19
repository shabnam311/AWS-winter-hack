import type { Language } from '../types'

const SPEECH_LANG_MAP: Record<Language, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  ur: 'ur-IN',
  ta: 'ta-IN',
  te: 'te-IN',
}

export function speak(text: string, lang: Language = 'en'): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false
  }
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = SPEECH_LANG_MAP[lang] ?? 'en-IN'
  u.rate = 0.9
  window.speechSynthesis.speak(u)
  return true
}
