import { useLiveQuery } from 'dexie-react-hooks'
import { newId } from '../lib/id'
import { db, REPEAT_KINDS, type DateKey, type Entry, type NoteRepeat } from './db'

/**
 * Notes that may show on a day from `first` to `last`, in the order they were added, each once: those starting
 * in the range, those over several days that started earlier, and every repeating note that has started by `last`.
 * Which days a repeating note actually lands on is worked out by the caller (see `noteDays`).
 */
export async function entriesBetween(first: DateKey, last: DateKey): Promise<Entry[]> {
  const found = await Promise.all([
    db.entries.where('date').between(first, last, true, true).toArray(),
    db.entries
      .where('endDate')
      .aboveOrEqual(first)
      .filter((e) => e.date < first)
      .toArray(),
    db.entries
      .where('repeat')
      .anyOf(REPEAT_KINDS)
      .filter((e) => e.date <= last)
      .toArray(),
  ])
  const byId = new Map(found.flat().map((e) => [e.id, e]))
  return [...byId.values()].sort((a, b) => a.createdAt - b.createdAt)
}

/** Candidates for one day; filter with `coversDay` to drop repeating notes that skip it. */
export const useEntriesForDay = (date: DateKey) => useLiveQuery(() => entriesBetween(date, date), [date])

export interface NewNote {
  date: DateKey
  text: string
  color?: string
  time?: string
  endDate?: DateKey
  repeat?: NoteRepeat
}

/** New entries are plain notes; `kind` and `done` stay in the schema for entries saved by the first version. */
export const addEntry = ({ date, text, color, time, endDate, repeat }: NewNote) =>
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
    repeat,
  })

export const setEntryColor = (id: string, color: string | undefined) => db.entries.update(id, { color })

export const deleteEntry = (id: string) => db.entries.delete(id)
