import { describe, expect, it } from 'vitest'
import { fromDateKey, monthLayout, monthRange, toDateKey, weekStartKey } from './dates'

describe('dates', () => {
  it('round-trips date keys in local time', () => {
    expect(toDateKey(fromDateKey('2026-12-18'))).toBe('2026-12-18')
    expect(toDateKey(new Date(2026, 0, 1, 23, 59))).toBe('2026-01-01')
  })

  it('lays out a Monday-first month with blanks before and after', () => {
    // December 2026 starts on a Tuesday and has 31 days.
    const dec = monthLayout(new Date(2026, 11, 1))
    expect(dec.lead).toBe(1)
    expect(dec.dates).toHaveLength(31)
    expect((dec.lead + dec.dates.length + dec.trail) % 7).toBe(0)
    expect(dec.trail).toBe(3)
  })

  it('has no blanks for a month that starts on Monday and fills whole weeks', () => {
    const feb = monthLayout(new Date(2027, 1, 1)) // Monday 1 Feb 2027, 28 days
    expect(feb).toMatchObject({ lead: 0, trail: 0 })
  })

  it('spans the requested months around the centre', () => {
    const months = monthRange(new Date(2026, 11, 18), 2, 1)
    expect(months.map(toDateKey)).toEqual(['2026-10-01', '2026-11-01', '2026-12-01', '2027-01-01'])
  })

  it('finds the Monday of a week', () => {
    expect(weekStartKey(new Date(2026, 11, 20))).toBe('2026-12-14') // Sunday
    expect(weekStartKey(new Date(2026, 11, 21))).toBe('2026-12-21') // Monday
  })
})
