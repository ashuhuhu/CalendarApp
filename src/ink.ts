import { getStroke } from 'perfect-freehand'
import { db, type Stroke } from './db'

/** Undo history across all months and layers: each step restores one month's strokes. */
const history: { key: string; strokes: Stroke[] }[] = []
const listeners = new Set<() => void>()

export function canUndo() {
  return history.length > 0
}
export function onHistoryChange(fn: () => void) {
  listeners.add(fn)
  return () => void listeners.delete(fn)
}

export async function saveInk(key: string, before: Stroke[], after: Stroke[]) {
  history.push({ key, strokes: before })
  if (history.length > 100) history.shift()
  listeners.forEach((f) => f())
  await db.ink.put({ key, strokes: after })
}

export async function undo() {
  const step = history.pop()
  listeners.forEach((f) => f())
  if (step) await db.ink.put({ key: step.key, strokes: step.strokes })
}

/** Draw strokes stored as fractions onto a canvas of the given CSS size. */
export function drawStrokes(ctx: CanvasRenderingContext2D, strokes: Stroke[], w: number, h: number) {
  for (const s of strokes) {
    const pts = s.points.map(([x, y, p]) => [x * w, y * h, p])
    const outline = getStroke(pts, {
      size: s.size * w,
      thinning: 0.55,
      smoothing: 0.5,
      streamline: 0.45,
      simulatePressure: pts.every((p) => p[2] === 0.5),
    })
    ctx.fillStyle = s.color
    ctx.fill(new Path2D(svgPath(outline)))
  }
}

function svgPath(points: number[][]) {
  if (!points.length) return ''
  const d = points.reduce<(string | number)[]>(
    (acc, [x0, y0], i, arr) => {
      const [x1, y1] = arr[(i + 1) % arr.length]
      acc.push(x0, y0, (x0 + x1) / 2, (y0 + y1) / 2)
      return acc
    },
    ['M', ...points[0], 'Q'],
  )
  return d.join(' ') + ' Z'
}

/** Strokes with any point within r (in px) of (x, y). */
export function hitStrokes(strokes: Stroke[], x: number, y: number, r: number, w: number, h: number) {
  return strokes.filter((s) => s.points.some(([px, py]) => Math.hypot(px * w - x, py * h - y) <= r + (s.size * w) / 2))
}
