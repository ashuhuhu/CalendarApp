import { addDays, format } from 'date-fns'
import type { DateKey, Entry } from '../../data/db'
import { fromDateKey, toDateKey } from '../../lib/dates'

/** The note's last day: its end date for a note over several days, otherwise its own day. */
export const lastDayOf = (note: Pick<Entry, 'date' | 'endDate'>) => note.endDate ?? note.date

/** The days between `first` and `last` (inclusive) that the note covers. */
export function daysCovered(note: Pick<Entry, 'date' | 'endDate'>, first: DateKey, last: DateKey): DateKey[] {
  const from = note.date > first ? note.date : first
  const to = lastDayOf(note) < last ? lastDayOf(note) : last
  const days: DateKey[] = []
  for (let d = fromDateKey(from); toDateKey(d) <= to; d = addDays(d, 1)) days.push(toDateKey(d))
  return days
}

/** Timed notes first, earliest first; then the rest in the order they were added. */
export const byTimeThenAdded = (a: Entry, b: Entry) =>
  (a.time && b.time ? a.time.localeCompare(b.time) : Number(!a.time) - Number(!b.time)) || a.createdAt - b.createdAt

/** What the tile shows: the time on the note's first day, then the text. */
export const tileText = (note: Entry, day: DateKey) =>
  note.time && day === note.date ? `${note.time} ${note.text}` : note.text

/** A short label for a note over several days, such as "18 – 20 Dec". */
export function spanLabel(note: Pick<Entry, 'date' | 'endDate'>): string | undefined {
  if (!note.endDate || note.endDate === note.date) return undefined
  const start = fromDateKey(note.date)
  const end = fromDateKey(note.endDate)
  const sameMonth = format(start, 'yyyy-MM') === format(end, 'yyyy-MM')
  return `${format(start, sameMonth ? 'd' : 'd MMM')} – ${format(end, 'd MMM')}`
}
