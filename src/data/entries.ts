import { useLiveQuery } from 'dexie-react-hooks'
import { newId } from '../lib/id'
import { db, type DateKey, type Entry } from './db'

/**
 * Notes on any day from `first` to `last`, including notes over several days that started earlier,
 * in the order they were added. A note over several days appears once.
 */
export async function entriesBetween(first: DateKey, last: DateKey): Promise<Entry[]> {
  const [startingInside, startedBefore] = await Promise.all([
    db.entries.where('date').between(first, last, true, true).toArray(),
    db.entries
      .where('endDate')
      .aboveOrEqual(first)
      .filter((e) => e.date < first)
      .toArray(),
  ])
  return [...startedBefore, ...startingInside].sort((a, b) => a.createdAt - b.createdAt)
}

export const useEntriesForDay = (date: DateKey) => useLiveQuery(() => entriesBetween(date, date), [date])

export interface NewNote {
  date: DateKey
  text: string
  color?: string
  time?: string
  endDate?: DateKey
}

/** New entries are plain notes; `kind` and `done` stay in the schema for entries saved by the first version. */
export const addEntry = ({ date, text, color, time, endDate }: NewNote) =>
  db.entries.add({
    id: newId(),
    date,
    kind: 'memory',
    text,
    done: false,
    createdAt: Date.now(),
    color,
    time: time || undefined,
    endDate: endDate && endDate > date ? endDate : undefined,
  })

export const setEntryColor = (id: string, color: string | undefined) => db.entries.update(id, { color })

export const deleteEntry = (id: string) => db.entries.delete(id)
