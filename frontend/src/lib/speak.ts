import type { Language } from '../types'

const SPEECH_LANG_MAP: Record<Language, string> = {
  en: 'en-IN',
  hi: 'hi-IN',
  ta: 'ta-IN',
  te: 'te-IN',
}

// Warm up browser voice list early so Chrome/Edge have voices ready on first click
if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
  window.speechSynthesis.getVoices()
}

function pickBestVoice(langTag: string): SpeechSynthesisVoice | null {
  const voices = window.speechSynthesis.getVoices()
  if (!voices.length) return null
  const prefix = langTag.split('-')[0].toLowerCase()
  const target = langTag.toLowerCase()

  const score = (v: SpeechSynthesisVoice): number => {
    const vl = v.lang.toLowerCase()
    if (vl !== target && !vl.startsWith(prefix)) return -1
    let s = vl === target ? 100 : 50
    if (/natural|neural|online|google/i.test(v.name)) s += 30
    if (/pallavi|shruti|swara|neerja|kajal|lekha/i.test(v.name)) s += 10
    if (!v.localService) s += 5
    return s
  }

  let best: SpeechSynthesisVoice | null = null
  let bestScore = -1
  for (const v of voices) {
    const sc = score(v)
    if (sc > bestScore) {
      best = v
      bestScore = sc
    }
  }
  return best
}

export interface SpeakCallbacks {
  onEnd?: () => void
  onError?: () => void
}

export function speak(
  text: string,
  lang: Language = 'en',
  callbacks?: SpeakCallbacks,
): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false
  }
  window.speechSynthesis.cancel()
  const langTag = SPEECH_LANG_MAP[lang] ?? 'en-IN'
  const u = new SpeechSynthesisUtterance(text)
  u.lang = langTag
  const voice = pickBestVoice(langTag)
  if (voice) {
    u.voice = voice
    u.lang = voice.lang
  }
  u.rate = 0.92
  u.pitch = 1
  if (callbacks?.onEnd) u.onend = callbacks.onEnd
  if (callbacks?.onError) u.onerror = callbacks.onError
  window.speechSynthesis.speak(u)
  return true
}
