import { describe, expect, it } from 'vitest'
import type { Entry } from '../../data/db'
import { byTimeThenAdded, coversDay, noteDays, spanLabel, tileText } from './noteTiming'

const note = (over: Partial<Entry>): Entry => ({
  id: 'n',
  date: '2026-12-18',
  kind: 'memory',
  text: 'Trip',
  done: false,
  createdAt: 0,
  ...over,
})

const dates = (n: Partial<Entry>, first: string, last: string) => noteDays(note(n), first, last).map((d) => d.date)

describe('noteDays', () => {
  it('lists every day of a note over several days, clipped to the range', () => {
    const trip = { date: '2026-12-30', endDate: '2027-01-02' }
    expect(dates(trip, '2026-12-01', '2026-12-31')).toEqual(['2026-12-30', '2026-12-31'])
    expect(dates(trip, '2027-01-01', '2027-01-31')).toEqual(['2027-01-01', '2027-01-02'])
  })

  it('gives a one-day note just its day', () => {
    expect(dates({}, '2026-12-01', '2026-12-31')).toEqual(['2026-12-18'])
  })

  it('repeats weekly from the first day, and never before it', () => {
    expect(dates({ repeat: 'weekly' }, '2026-12-01', '2027-01-08')).toEqual([
      '2026-12-18',
      '2026-12-25',
      '2027-01-01',
      '2027-01-08',
    ])
  })

  it('finds daily and fortnightly repeats far from the start', () => {
    expect(dates({ repeat: 'daily' }, '2030-03-01', '2030-03-03')).toEqual(['2030-03-01', '2030-03-02', '2030-03-03'])
    expect(dates({ date: '2026-12-07', repeat: 'fortnightly' }, '2027-02-01', '2027-02-28')).toEqual([
      '2027-02-01',
      '2027-02-15',
    ])
  })

  it('keeps monthly repeats on the same date, using the last day in short months', () => {
    expect(dates({ date: '2027-01-31', repeat: 'monthly' }, '2027-02-01', '2027-04-30')).toEqual([
      '2027-02-28',
      '2027-03-31',
      '2027-04-30',
    ])
  })

  it('repeats a several-day note, including one that started before the range', () => {
    const weekend = { date: '2026-12-19', endDate: '2026-12-20', repeat: 'weekly' as const }
    expect(noteDays(note(weekend), '2026-12-20', '2026-12-27')).toEqual([
      { date: '2026-12-20', isStart: false },
      { date: '2026-12-26', isStart: true },
      { date: '2026-12-27', isStart: false },
    ])
  })

  it('repeats yearly, for birthdays', () => {
    expect(coversDay(note({ date: '2001-03-04', repeat: 'yearly' }), '2027-03-04')).toBe(true)
    expect(coversDay(note({ date: '2001-03-04', repeat: 'yearly' }), '2027-03-05')).toBe(false)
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

it('shows the time on the first day of an occurrence only', () => {
  const n = note({ time: '09:30', text: 'Dentist' })
  expect(tileText(n, { date: '2026-12-18', isStart: true })).toBe('09:30 Dentist')
  expect(tileText(n, { date: '2026-12-19', isStart: false })).toBe('Dentist')
})

it('labels a span of days', () => {
  expect(spanLabel(note({ endDate: '2026-12-20' }))).toBe('18 – 20 Dec')
  expect(spanLabel(note({ date: '2026-12-30', endDate: '2027-01-02' }))).toBe('30 Dec – 2 Jan')
  expect(spanLabel(note({}))).toBeUndefined()
})
