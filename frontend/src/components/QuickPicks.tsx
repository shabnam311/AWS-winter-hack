import { SpoonIcon } from './Icons'

const PICKS = [
  { value: '½ spoon', spoons: 1, label: '½' },
  { value: '1 spoon', spoons: 1, label: '1' },
  { value: '2 spoons', spoons: 2, label: '2' },
  { value: '1 pinch', spoons: 0, label: '✋ 1' },
  { value: 'a few drops', spoons: 0, label: '💧' },
]

export function QuickPicks({ onPick }: { onPick: (v: string) => void }) {
  return (
    <div className="mt-3 flex flex-wrap gap-3" role="group" aria-label="Quick answers">
      {PICKS.map((p) => (
        <button
          key={p.value}
          type="button"
          onClick={() => onPick(p.value)}
          aria-label={p.value}
          className="inline-flex min-h-14 min-w-14 items-center justify-center gap-1 rounded-card border-2 border-rule bg-paper px-4 text-lg font-bold text-ink hover:border-gajar"
        >
          {Array.from({ length: p.spoons }).map((_, i) => (
            <SpoonIcon key={i} className="h-6 w-6" />
          ))}
          <span>{p.label}</span>
        </button>
      ))}
    </div>
  )
}
