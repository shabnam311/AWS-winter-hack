import type { DisplayStatus, Ingredient } from '../types'

export function getDisplayStatus(ingredient: Ingredient): DisplayStatus {
  if (ingredient.corrected) {
    return 'answered'
  }
  if (ingredient.quantity === null) {
    return 'not_said'
  }
  if (ingredient.source === 'shown') {
    return 'shown'
  }
  if (ingredient.source === 'said') {
    return 'said'
  }
  return 'not_said'
}

export const DISPLAY_STATUS_META: Record<
  DisplayStatus,
  {
    label: string
    shortLabel: string
    badgeClass: string
    barClass: string
    pillClass: string
    chipClass: string
  }
> = {
  said: {
    label: 'Said',
    shortLabel: 'said',
    badgeClass: 'bg-said text-white',
    barClass: 'bg-said',
    pillClass: 'border-said/40 bg-said-soft text-ink',
    chipClass: 'border-said/40 bg-said-soft text-ink',
  },
  shown: {
    label: 'Shown on video',
    shortLabel: 'shown',
    badgeClass: 'bg-shown text-white',
    barClass: 'bg-shown',
    pillClass: 'border-shown/40 bg-shown-soft text-ink',
    chipClass: 'border-shown/40 bg-shown-soft text-ink',
  },
  not_said: {
    label: 'Not said',
    shortLabel: 'not said',
    badgeClass: 'bg-unknown text-white',
    barClass: 'bg-unknown',
    pillClass: 'border-unknown/40 bg-unknown-soft text-ink',
    chipClass: 'border-unknown/40 bg-unknown-soft text-ink',
  },
  answered: {
    label: 'Cook answered later',
    shortLabel: 'answered later',
    badgeClass: 'bg-answered text-white',
    barClass: 'bg-answered',
    pillClass: 'border-answered/40 bg-answered-soft text-ink',
    chipClass: 'border-answered/40 bg-answered-soft text-ink',
  },
}
