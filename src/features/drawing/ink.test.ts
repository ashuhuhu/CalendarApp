import { describe, expect, it } from 'vitest'
import type { Stroke } from '../../data/db'
import { outlineToSvgPath, strokesNear } from './ink'
import { BRUSHES, getBrush } from './brushes'

const stroke = (points: [number, number][]): Stroke => ({
  color: '#000',
  size: 0.01,
  points: points.map(([x, y]) => [x, y, 0.5]),
})

describe('strokesNear', () => {
  const a = stroke([
    [0.1, 0.1],
    [0.2, 0.1],
  ])
  const b = stroke([[0.8, 0.8]])

  it('finds strokes within the eraser radius, in pixels', () => {
    expect(strokesNear([a, b], 100, 50, 12, 1000, 500)).toEqual([a])
    expect(strokesNear([a, b], 800, 400, 12, 1000, 500)).toEqual([b])
  })

  it('misses strokes further away', () => {
    expect(strokesNear([a, b], 500, 250, 12, 1000, 500)).toEqual([])
  })
})

describe('outlineToSvgPath', () => {
  it('returns an empty path for no points and a closed path otherwise', () => {
    expect(outlineToSvgPath([])).toBe('')
    expect(
      outlineToSvgPath([
        [0, 0],
        [10, 0],
        [10, 10],
      ]),
    ).toMatch(/^M 0 0 Q .* Z$/)
  })
})

describe('brushes', () => {
  it('treats strokes saved before brushes existed as pen', () => {
    expect(getBrush(undefined).id).toBe('pen')
  })

  it('gives every brush three increasing sizes', () => {
    for (const b of BRUSHES) expect([...b.sizes]).toEqual([...b.sizes].sort((x, y) => x - y))
  })
})
