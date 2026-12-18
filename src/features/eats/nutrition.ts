import type { FoodLog, Nutrients } from '../../data/db'

export const NUTRIENT_KEYS = ['calories', 'protein', 'carbs', 'fat', 'fibre', 'sugar'] as const

export const NUTRIENT_LABELS: Record<keyof Nutrients, string> = {
  calories: 'kcal',
  protein: 'Protein',
  carbs: 'Carbs',
  fat: 'Fat',
  fibre: 'Fibre',
  sugar: 'Sugar',
}

/**
 * Where nutrient estimates come from. The app only depends on this interface, so the
 * service behind it (an AI model plus a nutrition database) can change without touching UI.
 */
export interface NutritionProvider {
  /** Nutrients for a free-text description such as "2 eggs and toast", or null if unknown. */
  estimate(text: string): Promise<Nutrients | null>
}

/** Used until a nutrition service is connected: knows nothing, so items keep no totals. */
const noProvider: NutritionProvider = { estimate: async () => null }

/** Calls a backend at `url` that answers POST {text} with a Nutrients JSON object. */
export function httpProvider(url: string): NutritionProvider {
  return {
    async estimate(text) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text }),
        })
        if (!res.ok) return null
        return parseNutrients(await res.json())
      } catch {
        return null // Offline or service down: the item stays logged without totals.
      }
    },
  }
}

/** Accepts only an object with every nutrient as a non-negative number. */
export function parseNutrients(value: unknown): Nutrients | null {
  if (!value || typeof value !== 'object') return null
  const v = value as Record<string, unknown>
  const ok = NUTRIENT_KEYS.every((k) => typeof v[k] === 'number' && Number.isFinite(v[k]) && (v[k] as number) >= 0)
  return ok ? (Object.fromEntries(NUTRIENT_KEYS.map((k) => [k, v[k]])) as unknown as Nutrients) : null
}

/** Set VITE_NUTRITION_URL at build time to turn on totals. */
export const nutrition: NutritionProvider = import.meta.env.VITE_NUTRITION_URL
  ? httpProvider(import.meta.env.VITE_NUTRITION_URL)
  : noProvider

/** Day totals over the items that have nutrients, and how many items do. */
export function sumNutrients(logs: Pick<FoodLog, 'nutrients'>[]): { total: Nutrients; counted: number } {
  const total: Nutrients = { calories: 0, protein: 0, carbs: 0, fat: 0, fibre: 0, sugar: 0 }
  let counted = 0
  for (const { nutrients } of logs) {
    if (!nutrients) continue
    counted++
    for (const k of NUTRIENT_KEYS) total[k] += nutrients[k]
  }
  return { total, counted }
}
