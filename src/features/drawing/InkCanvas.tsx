import { useEffect, useRef } from 'react'
import type { Stroke } from '../../data/db'
import { useInk } from '../../data/ink'
import { NO_PRESSURE, drawStrokes, strokesNear } from './ink'
import { commit } from './inkHistory'
import { getBrush } from './brushes'
import { useDrawing } from './drawingStore'

const ERASER_RADIUS = 12

/** The drawing layer over one month's grid. Strokes are stored relative to the grid's size. */
export function InkCanvas({ inkKey }: { inkKey: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const active = useDrawing((s) => s.active)
  const saved = useInk(inkKey)
  const strokes = useRef<Stroke[]>([])
  const live = useRef<Stroke | null>(null)
  const gestureStart = useRef<Stroke[] | null>(null)
  const size = useRef({ w: 0, h: 0 })

  const paint = () => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    const { w, h } = size.current
    ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0)
    ctx.clearRect(0, 0, w, h)
    drawStrokes(ctx, live.current ? [...strokes.current, live.current] : strokes.current, w, h)
  }

  // Take saved strokes, except mid-gesture, when local state is ahead.
  useEffect(() => {
    if (gestureStart.current || !saved) return
    strokes.current = saved
    paint()
  }, [saved])

  useEffect(() => {
    const c = canvas.current!
    const observer = new ResizeObserver(([e]) => {
      const { width, height } = e.contentRect
      size.current = { w: width, h: height }
      c.width = Math.round(width * devicePixelRatio)
      c.height = Math.round(height * devicePixelRatio)
      paint()
    })
    observer.observe(c)
    return () => observer.disconnect()
  }, [])

  const toPoint = (e: PointerEvent): [number, number, number] => {
    const r = canvas.current!.getBoundingClientRect()
    const pressure = e.pointerType === 'pen' ? e.pressure : NO_PRESSURE
    return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height, pressure]
  }

  const eraseAt = (e: PointerEvent) => {
    const r = canvas.current!.getBoundingClientRect()
    const { w, h } = size.current
    const hit = strokesNear(strokes.current, e.clientX - r.left, e.clientY - r.top, ERASER_RADIUS, w, h)
    if (hit.length) {
      strokes.current = strokes.current.filter((s) => !hit.includes(s))
      paint()
    }
  }

  const onDown = (e: React.PointerEvent) => {
    const { tool, settings } = useDrawing.getState()
    canvas.current!.setPointerCapture(e.pointerId)
    gestureStart.current = strokes.current
    if (tool === 'eraser') eraseAt(e.nativeEvent)
    else {
      const { color, sizeIndex } = settings[tool]
      live.current = { brush: tool, color, size: getBrush(tool).sizes[sizeIndex], points: [toPoint(e.nativeEvent)] }
    }
    paint()
  }

  const onMove = (e: React.PointerEvent) => {
    if (!gestureStart.current) return
    if (!live.current) return eraseAt(e.nativeEvent)
    for (const ev of e.nativeEvent.getCoalescedEvents?.() ?? [e.nativeEvent]) live.current.points.push(toPoint(ev))
    requestAnimationFrame(paint)
  }

  const onUp = () => {
    const before = gestureStart.current
    if (!before) return
    if (live.current) strokes.current = [...strokes.current, live.current]
    live.current = null
    gestureStart.current = null
    if (before !== strokes.current) commit(inkKey, before, strokes.current)
    paint()
  }

  return (
    <canvas
      ref={canvas}
      className={'ink' + (active ? ' active' : '')}
      onPointerDown={active ? onDown : undefined}
      onPointerMove={active ? onMove : undefined}
      onPointerUp={active ? onUp : undefined}
      onPointerCancel={active ? onUp : undefined}
    />
  )
}
