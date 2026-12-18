import { useEffect, useRef } from 'react'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type Stroke } from '../db'
import { drawStrokes, hitStrokes, saveInk } from '../ink'
import { useUI } from '../store'

/** The drawing layer over one month's grid. Strokes are stored relative to the grid's size. */
export default function InkCanvas({ inkKey }: { inkKey: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const drawing = useUI((s) => s.drawing)
  const saved = useLiveQuery(() => db.ink.get(inkKey), [inkKey])
  const strokes = useRef<Stroke[]>([])
  const live = useRef<Stroke | null>(null)
  const before = useRef<Stroke[] | null>(null)
  const size = useRef({ w: 0, h: 0 })

  const paint = () => {
    const c = canvas.current
    if (!c) return
    const ctx = c.getContext('2d')!
    const { w, h } = size.current
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
    ctx.clearRect(0, 0, w, h)
    drawStrokes(ctx, live.current ? [...strokes.current, live.current] : strokes.current, w, h)
  }

  useEffect(() => {
    if (before.current) return // mid-gesture: keep local state
    strokes.current = saved?.strokes ?? []
    paint()
  }, [saved])

  useEffect(() => {
    const c = canvas.current!
    const ro = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect
      size.current = { w: width, h: height }
      c.width = Math.round(width * devicePixelRatio)
      c.height = Math.round(height * devicePixelRatio)
      paint()
    })
    ro.observe(c)
    return () => ro.disconnect()
  }, [])

  const point = (e: React.PointerEvent): [number, number, number] => {
    const r = canvas.current!.getBoundingClientRect()
    const pressure = e.pointerType === 'pen' ? e.pressure : 0.5
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, pressure]
  }

  const erase = (e: React.PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect()
    const { w, h } = size.current
    const hits = hitStrokes(strokes.current, e.clientX - r.left, e.clientY - r.top, 12, w, h)
    if (hits.length) {
      strokes.current = strokes.current.filter((s) => !hits.includes(s))
      paint()
    }
  }

  const down = (e: React.PointerEvent) => {
    const { tool, color, size: sz } = useUI.getState()
    canvas.current!.setPointerCapture(e.pointerId)
    before.current = strokes.current
    if (tool === 'eraser') erase(e)
    else live.current = { color, size: sz, points: [point(e)] }
    paint()
  }

  const move = (e: React.PointerEvent) => {
    if (!before.current) return
    if (live.current) {
      const evs = e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent]
      for (const ev of evs) live.current.points.push(point(ev as unknown as React.PointerEvent))
      requestAnimationFrame(paint)
    } else erase(e)
  }

  const up = () => {
    if (!before.current) return
    if (live.current) {
      strokes.current = [...strokes.current, live.current]
      live.current = null
    }
    const prev = before.current
    before.current = null
    if (prev !== strokes.current) saveInk(inkKey, prev, strokes.current)
    paint()
  }

  return (
    <canvas
      ref={canvas}
      className={'ink' + (drawing ? ' active' : '')}
      onPointerDown={drawing ? down : undefined}
      onPointerMove={drawing ? move : undefined}
      onPointerUp={drawing ? up : undefined}
      onPointerCancel={drawing ? up : undefined}
    />
  )
}
