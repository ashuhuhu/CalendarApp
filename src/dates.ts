import { addDays, addMonths, endOfMonth, format, startOfMonth, startOfWeek } from 'date-fns'

/** Local date as YYYY-MM-DD (never via toISOString, which is UTC). */
export const ymd = (d: Date) => format(d, 'yyyy-MM-dd')
export const ym = (d: Date) => format(d, 'yyyy-MM')
export const today = () => ymd(new Date())

export const parseYmd = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}

/** The months shown, oldest first: 12 back to 18 ahead. */
export function monthRange(center = new Date()) {
  const start = startOfMonth(addMonths(center, -12))
  return Array.from({ length: 31 }, (_, i) => addMonths(start, i))
}

/** Cells for a Monday-first grid; null for padding before the 1st. */
export function monthCells(month: Date): (Date | null)[] {
  const first = startOfMonth(month)
  const lead = (first.getDay() + 6) % 7
  const days: (Date | null)[] = Array(lead).fill(null)
  for (let d = first; d <= endOfMonth(month); d = addDays(d, 1)) days.push(d)
  while (days.length % 7) days.push(null)
  return days
}

export const WEEKDAYS = Array.from({ length: 7 }, (_, i) =>
  format(addDays(startOfWeek(new Date(2026, 0, 5), { weekStartsOn: 1 }), i), 'EEE'),
)
