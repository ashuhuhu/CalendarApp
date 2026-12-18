import { useLiveQuery } from 'dexie-react-hooks'
import { db, type DateKey, type LayerId } from './db'

const key = (date: DateKey, layer: LayerId) => `${date}:${layer}`

export const useTint = (date: DateKey, layer: LayerId) =>
  useLiveQuery(() => db.dayStyles.get(key(date, layer)).then((s) => s?.tint ?? null), [date, layer])

export const setTint = (date: DateKey, layer: LayerId, tint: string | null) =>
  db.dayStyles.put({ key: key(date, layer), date, layer, tint })

/** Tints by date for one layer. */
export async function tintsBetween(first: DateKey, last: DateKey, layer: LayerId) {
  const rows = await db.dayStyles.where('date').between(first, last, true, true).toArray()
  return new Map(rows.filter((r) => r.layer === layer && r.tint).map((r) => [r.date, r.tint!]))
}
