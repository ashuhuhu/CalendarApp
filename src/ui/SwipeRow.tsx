import { useRef, useState, type CSSProperties, type ReactNode } from 'react'

const BUTTON_WIDTH = 84
/** Swiping further than this share of the row deletes straight away, like iOS lists. */
const FULL_SWIPE = 0.5

/**
 * A list row that slides left to reveal a Delete button; a long swipe deletes at once.
 * Vertical drags are left to the page so lists still scroll.
 */
export function SwipeRow({
  className = '',
  style,
  onDelete,
  children,
}: {
  className?: string
  style?: CSSProperties
  onDelete: () => void
  children: ReactNode
}) {
  const [offset, setOffset] = useState(0)
  const [dragging, setDragging] = useState(false)
  const drag = useRef<{ x: number; y: number; base: number; axis?: 'x' | 'y'; width: number } | null>(null)
  const moved = useRef(false)

  const settle = (to: number) => {
    setDragging(false)
    setOffset(to)
  }

  return (
    <li className="swipe">
      <button className="swipe-del" tabIndex={offset ? 0 : -1} onClick={onDelete}>
        Delete
      </button>
      <div
        className={'swipe-front ' + className}
        style={{ ...style, transform: `translateX(${offset}px)`, transition: dragging ? 'none' : undefined }}
        onPointerDown={(e) => {
          drag.current = { x: e.clientX, y: e.clientY, base: offset, width: e.currentTarget.offsetWidth }
          moved.current = false
        }}
        onPointerMove={(e) => {
          const d = drag.current
          if (!d) return
          const dx = e.clientX - d.x
          const dy = e.clientY - d.y
          if (!d.axis && Math.hypot(dx, dy) > 8) {
            d.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y'
            if (d.axis === 'x') e.currentTarget.setPointerCapture(e.pointerId)
          }
          if (d.axis !== 'x') return
          moved.current = true
          setDragging(true)
          setOffset(Math.min(0, Math.max(-d.width, d.base + dx)))
        }}
        onPointerUp={() => {
          const d = drag.current
          drag.current = null
          if (d?.axis !== 'x') return
          if (offset < -d.width * FULL_SWIPE) {
            settle(-d.width)
            onDelete()
          } else settle(offset < -BUTTON_WIDTH / 2 ? -BUTTON_WIDTH : 0)
        }}
        onPointerCancel={() => {
          drag.current = null
          settle(0)
        }}
        onClickCapture={(e) => {
          // A swipe isn't a tap, and a tap on an open row just closes it.
          if (!moved.current && !offset) return
          e.stopPropagation()
          e.preventDefault()
          if (moved.current) moved.current = false
          else settle(0)
        }}
      >
        {children}
      </div>
    </li>
  )
}
