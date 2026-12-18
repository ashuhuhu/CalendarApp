import { useLiveQuery } from 'dexie-react-hooks'
import { db, type DateKey, type Meals } from './db'

export const MEAL_NAMES = ['breakfast', 'lunch', 'dinner', 'snacks'] as const
export type MealName = (typeof MEAL_NAMES)[number]

export const emptyMeals = (date: DateKey): Meals => ({
  date,
  breakfast: '',
  lunch: '',
  dinner: '',
  snacks: '',
  water: 0,
})

/** The day's meals, `null` if none are saved yet, `undefined` while loading. */
export const useMealsForDay = (date: DateKey) => useLiveQuery(() => db.meals.get(date).then((m) => m ?? null), [date])

export const mealsBetween = (first: DateKey, last: DateKey) =>
  db.meals.where('date').between(first, last, true, true).toArray()

export const saveMeals = (meals: Meals) => db.meals.put(meals)
