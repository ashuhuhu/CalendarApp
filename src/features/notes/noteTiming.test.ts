import { describe, expect, it } from 'vitest'
import type { Entry } from '../../data/db'
import { byTimeThenAdded, daysCovered, spanLabel, tileText } from './noteTiming'

const note = (over: Partial<Entry>): Entry => ({
  id: 'n',
  date: '2026-12-18',
  kind: 'memory',
  text: 'Trip',
  done: false,
  createdAt: 0,
  ...over,
})

describe('daysCovered', () => {
  it('lists every day of a note over several days, clipped to the range', () => {
    const trip = note({ date: '2026-12-30', endDate: '2027-01-02' })
    expect(daysCovered(trip, '2026-12-01', '2026-12-31')).toEqual(['2026-12-30', '2026-12-31'])
    expect(daysCovered(trip, '2027-01-01', '2027-01-31')).toEqual(['2027-01-01', '2027-01-02'])
  })

  it('gives a one-day note just its day', () => {
    expect(daysCovered(note({}), '2026-12-01', '2026-12-31')).toEqual(['2026-12-18'])
  })
})

it('orders timed notes by time before untimed ones', () => {
  const notes = [
    note({ id: 'plain', createdAt: 1 }),
    note({ id: 'late', time: '18:00' }),
    note({ id: 'early', time: '09:30' }),
  ]
  expect(notes.sort(byTimeThenAdded).map((n) => n.id)).toEqual(['early', 'late', 'plain'])
})

it('shows the time on the first day only', () => {
  const n = note({ time: '09:30', text: 'Dentist', endDate: '2026-12-19' })
  expect(tileText(n, '2026-12-18')).toBe('09:30 Dentist')
  expect(tileText(n, '2026-12-19')).toBe('Dentist')
})

it('labels a span of days', () => {
  expect(spanLabel(note({ endDate: '2026-12-20' }))).toBe('18 – 20 Dec')
  expect(spanLabel(note({ date: '2026-12-30', endDate: '2027-01-02' }))).toBe('30 Dec – 2 Jan')
  expect(spanLabel(note({}))).toBeUndefined()
})
