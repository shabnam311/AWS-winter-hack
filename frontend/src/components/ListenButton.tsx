import { speak } from '../lib/speak'
import type { Language } from '../types'
import { SpeakerIcon } from './Icons'

interface ListenButtonProps {
  text: string
  lang?: Language
  label?: string
}

export function ListenButton({
  text,
  lang = 'en',
  label = 'Listen',
}: ListenButtonProps) {
  return (
    <button
      type="button"
      onClick={() => speak(text, lang)}
      aria-label={`${label}: ${text}`}
      className="no-print inline-flex min-h-12 min-w-12 shrink-0 items-center justify-center gap-2 rounded-pill border-2 border-ink bg-paper px-4 text-sm font-semibold text-ink hover:bg-paper-warm"
    >
      <SpeakerIcon className="h-5 w-5" />
      <span>{label}</span>
    </button>
  )
}
