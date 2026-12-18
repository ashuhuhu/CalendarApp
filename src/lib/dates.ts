import { addDays, addMonths, endOfMonth, format, startOfMonth, startOfWeek } from 'date-fns'
import type { DateKey } from '../data/db'

/** Local date as YYYY-MM-DD. Never use toISOString for this: it is UTC. */
export const toDateKey = (d: Date): DateKey => format(d, 'yyyy-MM-dd')
export const toMonthKey = (d: Date): string => format(d, 'yyyy-MM')
export const todayKey = (): DateKey => toDateKey(new Date())

export function fromDateKey(key: DateKey): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, m - 1, d)
}

export const weekStartKey = (d: Date): DateKey => toDateKey(startOfWeek(d, { weekStartsOn: 1 }))

/** The months the calendar shows, oldest first: `back` months before `center` to `ahead` after. */
export function monthRange(center = new Date(), back = 12, ahead = 18): Date[] {
  const start = startOfMonth(addMonths(center, -back))
  return Array.from({ length: back + ahead + 1 }, (_, i) => addMonths(start, i))
}

/** A Monday-first month grid: blank cells before the 1st, the days, and blank cells after the last day. */
export function monthLayout(month: Date): { lead: number; dates: Date[]; trail: number } {
  const first = startOfMonth(month)
  const lead = (first.getDay() + 6) % 7
  const dates: Date[] = []
  for (let d = first; d <= endOfMonth(month); d = addDays(d, 1)) dates.push(d)
  return { lead, dates, trail: (7 - ((lead + dates.length) % 7)) % 7 }
}

export const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
