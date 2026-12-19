import { addDays, addMonths, addYears, differenceInCalendarDays, format } from 'date-fns'
import type { DateKey, Entry, NoteRepeat } from '../../data/db'
import { fromDateKey, toDateKey } from '../../lib/dates'

type Timing = Pick<Entry, 'date' | 'endDate' | 'repeat'>

/** How each repeat is named: `label` in the picker, `short` on the note's card. */
export const REPEAT_NAMES: Record<NoteRepeat, { label: string; short: string }> = {
  daily: { label: 'Every day', short: 'Daily' },
  weekly: { label: 'Every week', short: 'Weekly' },
  fortnightly: { label: 'Every 2 weeks', short: 'Fortnightly' },
  monthly: { label: 'Every month', short: 'Monthly' },
  yearly: { label: 'Every year', short: 'Yearly' },
}

/** Days in each repeat, for the repeats that are a fixed number of days apart. */
const STEP_DAYS: Partial<Record<NoteRepeat, number>> = { daily: 1, weekly: 7, fortnightly: 14 }

/** The first day of the note's `n`th occurrence (0 is the note itself). Counted from the start, so the 31st stays the 31st where a month has one. */
function nthStart(start: Date, repeat: NoteRepeat, n: number): Date {
  if (repeat === 'monthly') return addMonths(start, n)
  if (repeat === 'yearly') return addYears(start, n)
  return addDays(start, n * STEP_DAYS[repeat]!)
}

/** How many days after its first day each occurrence ends (0 for a one-day note). */
const spanDays = (note: Timing) =>
  note.endDate ? differenceInCalendarDays(fromDateKey(note.endDate), fromDateKey(note.date)) : 0

/** One day a note shows on, and whether it is the first day of that occurrence (where its time is shown). */
export interface NoteDay {
  date: DateKey
  isStart: boolean
}

/** Every day from `first` to `last` (inclusive) that the note covers, across all its repeats, in order. */
export function noteDays(note: Timing, first: DateKey, last: DateKey): NoteDay[] {
  const start = fromDateKey(note.date)
  const span = spanDays(note)
  const days: NoteDay[] = []
  const addOccurrence = (occStart: Date) => {
    for (let i = 0; i <= span; i++) {
      const date = toDateKey(addDays(occStart, i))
      if (date >= first && date <= last) days.push({ date, isStart: i === 0 })
    }
  }
  if (!note.repeat) {
    addOccurrence(start)
    return days
  }
  // Skip straight to the first occurrence that could reach `first`, rather than walking from the start.
  const step = STEP_DAYS[note.repeat]
  const gap = differenceInCalendarDays(fromDateKey(first), start) - span
  let n = step && gap > 0 ? Math.floor(gap / step) : 0
  for (let occ = nthStart(start, note.repeat, n); toDateKey(occ) <= last; occ = nthStart(start, note.repeat, ++n)) {
    if (toDateKey(addDays(occ, span)) >= first) addOccurrence(occ)
  }
  return days
}

export const coversDay = (note: Timing, date: DateKey) => noteDays(note, date, date).length > 0

/** Timed notes first, earliest first; then the rest in the order they were added. */
export const byTimeThenAdded = (a: Entry, b: Entry) =>
  (a.time && b.time ? a.time.localeCompare(b.time) : Number(!a.time) - Number(!b.time)) || a.createdAt - b.createdAt

/** What the tile shows: the time on an occurrence's first day, then the text. */
export const tileText = (note: Entry, day: NoteDay) =>
  note.time && day.isStart ? `${note.time} ${note.text}` : note.text

/** A short label for a note over several days, such as "18 – 20 Dec". */
export function spanLabel(note: Timing): string | undefined {
  if (!note.endDate || note.endDate === note.date) return undefined
  const start = fromDateKey(note.date)
  const end = fromDateKey(note.endDate)
  const sameMonth = format(start, 'yyyy-MM') === format(end, 'yyyy-MM')
  return `${format(start, sameMonth ? 'd' : 'd MMM')} – ${format(end, 'd MMM')}`
}

export const repeatLabel = (note: Timing) => (note.repeat ? REPEAT_NAMES[note.repeat].short : undefined)
