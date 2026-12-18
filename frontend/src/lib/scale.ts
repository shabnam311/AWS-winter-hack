import { getDisplayStatus } from './status'
import type { Ingredient } from '../types'

const UNICODE_FRACTIONS: Record<string, string> = {
  '¼': '1/4',
  '½': '1/2',
  '¾': '3/4',
  '⅓': '1/3',
  '⅔': '2/3',
  '⅛': '1/8',
  '⅜': '3/8',
  '⅝': '5/8',
  '⅞': '7/8',
}

function normalizeFractions(input: string): string {
  let out = input.trim()
  for (const [sym, ascii] of Object.entries(UNICODE_FRACTIONS)) {
    out = out.replaceAll(sym, ` ${ascii}`)
  }
  return out.replace(/\s+/g, ' ').trim()
}

function parseSingleValue(raw: string): number | null {
  const s = normalizeFractions(raw)
  // Mixed fraction e.g. "1 1/2"
  const mixedMatch = /^(\d+)\s+(\d+)\/(\d+)$/.exec(s)
  if (mixedMatch) {
    const whole = Number(mixedMatch[1])
    const num = Number(mixedMatch[2])
    const den = Number(mixedMatch[3])
    if (den > 0) return whole + num / den
    return null
  }
  // Simple fraction e.g. "3/4"
  const fracMatch = /^(\d+)\/(\d+)$/.exec(s)
  if (fracMatch) {
    const num = Number(fracMatch[1])
    const den = Number(fracMatch[2])
    if (den > 0) return num / den
    return null
  }
  // Plain integer or decimal
  if (/^\d+(?:\.\d+)?$/.test(s)) {
    const n = Number(s)
    return Number.isFinite(n) ? n : null
  }
  return null
}

const KITCHEN_DENOMS = [2, 3, 4, 8]

function formatNeatNumber(value: number): string {
  const rounded = Math.round(value * 1000) / 1000
  const whole = Math.floor(rounded + 1e-6)
  const frac = rounded - whole

  if (frac < 0.02) {
    return String(whole)
  }

  for (const den of KITCHEN_DENOMS) {
    const num = Math.round(frac * den)
    if (num > 0 && num < den && Math.abs(frac - num / den) < 0.02) {
      const gcd = (a: number, b: number): number => (b === 0 ? a : gcd(b, a % b))
      const g = gcd(num, den)
      const fracStr = `${num / g}/${den / g}`
      return whole > 0 ? `${whole} ${fracStr}` : fracStr
    }
  }

  if (Math.abs(1 - frac) < 0.02) {
    return String(whole + 1)
  }

  return Number(rounded.toFixed(2)).toString()
}

export function scaleMeasureString(
  rawValue: string,
  scale: number,
): string | null {
  if (scale === 1) return rawValue
  const trimmed = normalizeFractions(rawValue)

  // Match a range like "2-3" or "1/2 - 1" or "2–3"
  const rangeMatch =
    /^(\d+(?:\s+\d+\/\d+|\/\d+|\.\d+)?)\s*[-–]\s*(\d+(?:\s+\d+\/\d+|\/\d+|\.\d+)?)(.*)$/.exec(
      trimmed,
    )
  if (rangeMatch) {
    const low = parseSingleValue(rangeMatch[1])
    const high = parseSingleValue(rangeMatch[2])
    const suffix = rangeMatch[3] ?? ''
    if (low !== null && high !== null) {
      return `${formatNeatNumber(low * scale)}–${formatNeatNumber(high * scale)}${suffix}`
    }
  }

  // Match a single leading numeric/fraction value + optional trailing text
  const singleMatch = /^(\d+\s+\d+\/\d+|\d+\/\d+|\d+(?:\.\d+)?)(.*)$/.exec(
    trimmed,
  )
  if (singleMatch) {
    const num = parseSingleValue(singleMatch[1])
    const suffix = singleMatch[2] ?? ''
    if (num !== null) {
      return `${formatNeatNumber(num * scale)}${suffix}`
    }
  }

  return null
}

export interface ScaledIngredientDisplay {
  scaledText: string | null
  originalText: string | null
  wasScaled: boolean
}

export function scaleIngredient(
  ingredient: Ingredient,
  scale: number,
): ScaledIngredientDisplay {
  const status = getDisplayStatus(ingredient)
  const originalMeasure =
    ingredient.quantity !== null
      ? [ingredient.quantity, ingredient.unit].filter(Boolean).join(' ')
      : null

  const activeText = ingredient.corrected
    ? ingredient.corrected.value
    : originalMeasure

  if (scale === 1 || status === 'not_said' || activeText === null) {
    return {
      scaledText: activeText,
      originalText: originalMeasure,
      wasScaled: false,
    }
  }

  if (ingredient.corrected) {
    const scaledCorrected = scaleMeasureString(ingredient.corrected.value, scale)
    if (scaledCorrected !== null) {
      return {
        scaledText: scaledCorrected,
        originalText: originalMeasure,
        wasScaled: true,
      }
    }
    return {
      scaledText: ingredient.corrected.value,
      originalText: originalMeasure,
      wasScaled: false,
    }
  }

  const scaledQty =
    ingredient.quantity !== null
      ? scaleMeasureString(ingredient.quantity, scale)
      : null

  if (scaledQty !== null) {
    const combined = [scaledQty, ingredient.unit].filter(Boolean).join(' ')
    return {
      scaledText: combined,
      originalText: originalMeasure,
      wasScaled: true,
    }
  }

  return {
    scaledText: originalMeasure,
    originalText: originalMeasure,
    wasScaled: false,
  }
}
