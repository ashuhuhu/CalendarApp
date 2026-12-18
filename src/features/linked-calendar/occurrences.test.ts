import { describe, expect, it } from 'vitest'
import { toDayRows } from './occurrences'

describe('toDayRows', () => {
  it('spreads an all-day event over each day up to its exclusive end', () => {
    const rows = toDayRows({ id: 'h', title: 'Holiday', allDay: true, start: '2026-12-24', end: '2026-12-27' })
    expect(rows.map((r) => [r.date, r.time])).toEqual([
      ['2026-12-24', null],
      ['2026-12-25', null],
      ['2026-12-26', null],
    ])
  })

  it('gives a timed event its local start time on its first day only', () => {
    const start = new Date(2026, 11, 21, 23, 0)
    const end = new Date(2026, 11, 22, 1, 0)
    const rows = toDayRows({
      id: 'p',
      title: 'Party',
      allDay: false,
      start: start.toISOString(),
      end: end.toISOString(),
    })
    expect(rows.map((r) => [r.date, r.time])).toEqual([
      ['2026-12-21', '23:00'],
      ['2026-12-22', null],
    ])
  })

  it("doesn't spill a timed event that ends at midnight into the next day", () => {
    const start = new Date(2026, 11, 21, 20, 0)
    const end = new Date(2026, 11, 22, 0, 0)
    const rows = toDayRows({
      id: 'd',
      title: 'Dinner',
      allDay: false,
      start: start.toISOString(),
      end: end.toISOString(),
    })
    expect(rows.map((r) => r.date)).toEqual(['2026-12-21'])
  })
})
