const KEY = 'andaaz_text_size'

export function getStoredTextSize(): number {
  try {
    const val = Number(window.localStorage.getItem(KEY))
    return val === 125 || val === 150 ? val : 100
  } catch {
    return 100
  }
}

export function applyTextSize(pct: number): void {
  const safe = pct === 125 || pct === 150 ? pct : 100
  document.documentElement.style.fontSize = `${safe}%`
  try {
    window.localStorage.setItem(KEY, String(safe))
  } catch {
    // ignore storage errors
  }
}

export function loadTextSize(): void {
  applyTextSize(getStoredTextSize())
}
