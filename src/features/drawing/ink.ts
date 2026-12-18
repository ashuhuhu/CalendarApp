import { getStroke } from 'perfect-freehand'
import type { Stroke } from '../../data/db'
import { getBrush } from './brushes'

/** Pressure used for finger and mouse input, which report none. */
export const NO_PRESSURE = 0.5

/** Draws strokes (stored as fractions of the grid) onto a canvas whose CSS size is w × h. */
export function drawStrokes(ctx: CanvasRenderingContext2D, strokes: Stroke[], w: number, h: number) {
  for (const s of strokes) {
    const brush = getBrush(s.brush)
    const pts = s.points.map(([x, y, p]) => [x * w, y * h, p])
    const outline = getStroke(pts, {
      ...brush.shape(s.size * w),
      simulatePressure: pts.every((p) => p[2] === NO_PRESSURE),
    })
    ctx.save()
    ctx.globalAlpha = brush.opacity
    ctx.globalCompositeOperation = brush.blend
    ctx.fillStyle = brush.grain ? grainPattern(ctx, s.color) : s.color
    ctx.fill(new Path2D(outlineToSvgPath(outline)))
    ctx.restore()
  }
}

/** Turns perfect-freehand's outline points into a smooth closed SVG path. */
export function outlineToSvgPath(points: number[][]): string {
  if (!points.length) return ''
  const d: (string | number)[] = ['M', ...points[0], 'Q']
  points.forEach(([x0, y0], i) => {
    const [x1, y1] = points[(i + 1) % points.length]
    d.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2)
  })
  return d.join(' ') + ' Z'
}

/** Strokes passing within r pixels of (x, y) on a grid of w × h pixels. */
export function strokesNear(strokes: Stroke[], x: number, y: number, r: number, w: number, h: number): Stroke[] {
  return strokes.filter((s) => s.points.some(([px, py]) => Math.hypot(px * w - x, py * h - y) <= r + (s.size * w) / 2))
}

const grainCache = new Map<string, CanvasPattern>()

/** A speckled fill in the given colour, so pencil strokes look like graphite on paper. */
function grainPattern(ctx: CanvasRenderingContext2D, color: string): CanvasPattern | string {
  const cached = grainCache.get(color)
  if (cached) return cached
  const tile = document.createElement('canvas')
  tile.width = tile.height = 32
  const t = tile.getContext('2d')
  if (!t) return color
  t.fillStyle = color
  // Deterministic speckle so the texture doesn't shimmer between repaints.
  let seed = 7
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
  for (let i = 0; i < 620; i++) t.fillRect(Math.floor(rand() * 32), Math.floor(rand() * 32), 1, 1)
  const pattern = ctx.createPattern(tile, 'repeat') ?? color
  if (typeof pattern !== 'string') grainCache.set(color, pattern)
  return pattern
}
