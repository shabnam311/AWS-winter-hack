export function speak(text: string, lang: 'hi' | 'en' = 'en'): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    return false
  }
  window.speechSynthesis.cancel()
  const u = new SpeechSynthesisUtterance(text)
  u.lang = lang === 'hi' ? 'hi-IN' : 'en-IN'
  u.rate = 0.9
  window.speechSynthesis.speak(u)
  return true
}
