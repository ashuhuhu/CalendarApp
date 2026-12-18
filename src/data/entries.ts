import { useLiveQuery } from 'dexie-react-hooks'
import { newId } from '../lib/id'
import { db, type DateKey } from './db'

export const useEntriesForDay = (date: DateKey) =>
  useLiveQuery(() => db.entries.where('date').equals(date).sortBy('createdAt'), [date])

export const entriesBetween = (first: DateKey, last: DateKey) =>
  db.entries.where('date').between(first, last, true, true).sortBy('createdAt')

/** New entries are plain notes; `kind` and `done` stay in the schema for entries saved by the first version. */
export const addEntry = (date: DateKey, text: string, color?: string) =>
  db.entries.add({ id: newId(), date, kind: 'memory', text, done: false, createdAt: Date.now(), color })

export const setEntryColor = (id: string, color: string | undefined) => db.entries.update(id, { color })

export const deleteEntry = (id: string) => db.entries.delete(id)
