import { useLiveQuery } from 'dexie-react-hooks'
import { newId } from '../lib/id'
import { db, type DateKey, type Entry } from './db'

export const useEntriesForDay = (date: DateKey) =>
  useLiveQuery(() => db.entries.where('date').equals(date).sortBy('createdAt'), [date])

export const entriesBetween = (first: DateKey, last: DateKey) =>
  db.entries.where('date').between(first, last, true, true).sortBy('createdAt')

export const addEntry = (date: DateKey, kind: Entry['kind'], text: string) =>
  db.entries.add({ id: newId(), date, kind, text, done: false, createdAt: Date.now() })

export const setEntryDone = (id: string, done: boolean) => db.entries.update(id, { done })

export const deleteEntry = (id: string) => db.entries.delete(id)
