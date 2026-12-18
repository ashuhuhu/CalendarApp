import { useLiveQuery } from 'dexie-react-hooks'
import { newId } from '../lib/id'
import { db, type DateKey, type Nutrients } from './db'

export const useFoodLogsForDay = (date: DateKey) =>
  useLiveQuery(() => db.foodLogs.where('date').equals(date).sortBy('createdAt'), [date])

export const foodLogsBetween = (first: DateKey, last: DateKey) =>
  db.foodLogs.where('date').between(first, last, true, true).sortBy('createdAt')

/** Saves the item and returns its id. */
export async function addFoodLog(date: DateKey, text: string): Promise<string> {
  const id = newId()
  await db.foodLogs.add({ id, date, text, createdAt: Date.now(), nutrients: null })
  return id
}

export const setFoodLogNutrients = (id: string, nutrients: Nutrients) => db.foodLogs.update(id, { nutrients })

export const deleteFoodLog = (id: string) => db.foodLogs.delete(id)
