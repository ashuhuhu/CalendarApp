import { addDays, format, parseISO } from 'date-fns'
import type { LinkedEvent } from '../../data/db'
import { fromDateKey, toDateKey } from '../../lib/dates'

/** An event occurrence as the calendar proxy sends it (see server/calendar-proxy/src/expand.ts). */
export interface Occurrence {
  id: string
  title: string
  allDay: boolean
  /** All-day: YYYY-MM-DD. Timed: ISO instant. */
  start: string
  /** All-day: the day after the last day. Timed: ISO instant. */
  end: string
}

/**
 * The event a day row belongs to, shared by every repeat of it: row ids are `${uid}@${start}#${date}`
 * (the proxy's occurrence id is `${uid}@${start}`).
 */
export const seriesIdOf = (rowId: string) => rowId.slice(0, rowId.lastIndexOf('@'))

/** One row per day an occurrence covers, in the phone's own time zone. */
export function toDayRows(occ: Occurrence): LinkedEvent[] {
  const first = occ.allDay ? fromDateKey(occ.start) : parseISO(occ.start)
  // The last day touched: all-day ends are exclusive; a timed event ending exactly at midnight doesn't touch the next day.
  const lastMoment = occ.allDay ? addDays(fromDateKey(occ.end), -1) : new Date(Math.max(+parseISO(occ.end) - 1, +first))
  const rows: LinkedEvent[] = []
  for (let d = first, i = 0; toDateKey(d) <= toDateKey(lastMoment) && i < 366; d = addDays(d, 1), i++) {
    const date = toDateKey(d)
    rows.push({
      id: `${occ.id}#${date}`,
      date,
      title: occ.title,
      time: !occ.allDay && i === 0 ? format(first, 'HH:mm') : null,
    })
  }
  return rows
}
