import { useEffect, useRef, useState } from 'react'
import { format } from 'date-fns'
import { inkKey } from '../../data/ink'
import { WEEKDAYS, monthLayout, toDateKey, toMonthKey } from '../../lib/dates'
import { useUI } from '../../app/uiStore'
import { useToday } from '../../lib/useToday'
import { InkCanvas } from '../drawing/InkCanvas'
import { DayCell } from './DayCell'
import { getLayer } from './layers'
import { useMonthData } from './useMonthData'

/**
 * One month: heading, weekday row, and the grid. Its data loads once it comes near the screen; until then an
 * empty grid of the same shape holds its place, so the page height never changes and scrolling doesn't jump.
 */
export function Month({ month }: { month: Date }) {
  const ref = useRef<HTMLElement>(null)
  const near = useNearViewport(ref)
  return (
    <section ref={ref} className="month" data-month={toMonthKey(month)}>
      <h2 className="month-head">
        <span>{format(month, 'MMMM')}</span>
        <span>{format(month, 'yyyy')}</span>
      </h2>
      <div className="weekdays">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      {near ? <MonthGrid month={month} /> : <EmptyGrid month={month} />}
    </section>
  )
}

/** The shared base grid, with the active layer's annotations and drawing on top. */
function MonthGrid({ month }: { month: Date }) {
  const layer = getLayer(useUI((s) => s.layer))
  const openDay = useUI((s) => s.setOpenDay)
  const { lead, dates, trail } = monthLayout(month)
  const data = useMonthData(layer, toDateKey(dates[0]), toDateKey(dates[dates.length - 1]))
  const today = useToday()

  return (
    <div className="grid">
      {lead > 0 && <div className="cell blank" style={{ gridColumn: `span ${lead}` }} />}
      {dates.map((d) => {
        const key = toDateKey(d)
        return (
          <DayCell
            key={key}
            day={d.getDate()}
            isToday={key === today}
            summary={data?.summaries.get(key)}
            tint={data?.tints.get(key)}
            cover={data?.covers.get(key)}
            photoOnly={layer.photoReplacesLines}
            overlayKey={data?.layerId}
            onOpen={() => openDay(key)}
          />
        )
      })}
      {trail > 0 && <div className="cell blank" style={{ gridColumn: `span ${trail}` }} />}
      <InkCanvas key={layer.id} inkKey={inkKey(toMonthKey(month), layer.id)} />
    </div>
  )
}

/** Same layout as MonthGrid with no data, so swapping one for the other doesn't change the height. */
function EmptyGrid({ month }: { month: Date }) {
  const { lead, dates, trail } = monthLayout(month)
  return (
    <div className="grid">
      {lead > 0 && <div className="cell blank" style={{ gridColumn: `span ${lead}` }} />}
      {dates.map((d) => (
        <div key={d.getDate()} className="cell" />
      ))}
      {trail > 0 && <div className="cell blank" style={{ gridColumn: `span ${trail}` }} />}
    </div>
  )
}

/** Becomes true the first time the element comes within `margin` of the screen, and stays true. */
function useNearViewport(ref: React.RefObject<HTMLElement | null>, margin = '900px 0px') {
  const [near, setNear] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setNear(true)
        io.disconnect()
      },
      { rootMargin: margin },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin])
  return near
}
