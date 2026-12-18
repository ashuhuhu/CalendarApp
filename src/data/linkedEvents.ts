import { useLiveQuery } from 'dexie-react-hooks'
import { db, type DateKey, type LinkedEvent } from './db'

const byTime = (a: LinkedEvent, b: LinkedEvent) => (a.time ?? '').localeCompare(b.time ?? '')

export const linkedEventsBetween = async (first: DateKey, last: DateKey) =>
  (await db.linkedEvents.where('date').between(first, last, true, true).toArray()).sort(byTime)

export const useLinkedEventsOn = (date: DateKey) => useLiveQuery(() => linkedEventsBetween(date, date), [date])

/** Swaps in a fresh copy of the linked calendar in one step, so the grid never shows it half-loaded. */
export const replaceLinkedEvents = (events: LinkedEvent[]) =>
  db.transaction('rw', db.linkedEvents, async () => {
    await db.linkedEvents.clear()
    await db.linkedEvents.bulkAdd(events)
  })
