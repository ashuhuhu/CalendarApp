import { useEffect, useRef, useState } from 'react'
import { format } from 'date-fns'
import { useLiveQuery } from 'dexie-react-hooks'
import { db, type DayStyle, type Entry, type Meals, type Photo } from '../db'
import { WEEKDAYS, monthCells, ym, ymd } from '../dates'
import { useUI } from '../store'
import DayCell from './DayCell'
import InkCanvas from './InkCanvas'

/** One month: the shared base grid, with the current layer's annotations on top. */
export default function Month({ month }: { month: Date }) {
  const ref = useRef<HTMLElement>(null)
  const [near, setNear] = useState(false)

  // Only load a month's data when it is close to the screen.
  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setNear(e.isIntersecting), { rootMargin: '900px 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const key = ym(month)
  return (
    <section ref={ref} className="month" data-month={key}>
      <h2 className="month-head">
        <span className="month-name">{format(month, 'MMMM')}</span>
        <span className="month-year">{format(month, 'yyyy')}</span>
      </h2>
      <div className="weekdays">
        {WEEKDAYS.map((d) => (
          <span key={d}>{d}</span>
        ))}
      </div>
      {near ? <MonthGrid month={month} /> : <div className="grid placeholder" />}
    </section>
  )
}

function MonthGrid({ month }: { month: Date }) {
  const layer = useUI((s) => s.layer)
  const setOpenDay = useUI((s) => s.setOpenDay)
  const cells = monthCells(month)
  const first = ymd(cells.find(Boolean)!)
  const last = ymd([...cells].reverse().find(Boolean)!)
  const key = ym(month)

  const data = useLiveQuery(async () => {
    const [entries, styles, meals, photos] = await Promise.all([
      layer === 'calendar' ? db.entries.where('date').between(first, last, true, true).toArray() : [],
      db.dayStyles.where('date').between(first, last, true, true).toArray(),
      layer === 'food' ? db.meals.where('date').between(first, last, true, true).toArray() : [],
      db.photos.where('date').between(first, last, true, true).toArray(),
    ])
    const byDate = <T extends { date: string }>(rows: T[]) => {
      const m = new Map<string, T[]>()
      for (const r of rows) m.set(r.date, [...(m.get(r.date) ?? []), r])
      return m
    }
    return {
      entries: byDate(entries as Entry[]),
      styles: new Map((styles as DayStyle[]).filter((s) => s.layer === layer).map((s) => [s.date, s])),
      meals: new Map((meals as Meals[]).map((m) => [m.date, m])),
      photos: byDate((photos as Photo[]).filter((p) => p.layer === layer)),
    }
  }, [first, last, layer])

  const todayKey = ymd(new Date())
  return (
    <div className="grid">
      {cells.map((d, i) => {
        if (!d) return <div key={i} className="cell empty" />
        const k = ymd(d)
        return (
          <DayCell
            key={k}
            date={d}
            isToday={k === todayKey}
            layer={layer}
            entries={data?.entries.get(k)}
            meals={data?.meals.get(k)}
            photos={data?.photos.get(k)}
            tint={data?.styles.get(k)?.tint ?? null}
            onOpen={() => setOpenDay(k)}
          />
        )
      })}
      <InkCanvas inkKey={`${key}:${layer}`} />
    </div>
  )
}
