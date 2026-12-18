import { useEffect, useMemo, useRef, useState } from 'react'
import { useUI } from '../store'
import { monthRange, ym } from '../dates'
import Month from './Month'
import DaySheet from './DaySheet'
import DrawToolbar from './DrawToolbar'
import SettingsSheet from './SettingsSheet'

export default function CalendarPage() {
  const layer = useUI((s) => s.layer)
  const setLayer = useUI((s) => s.setLayer)
  const drawing = useUI((s) => s.drawing)
  const setDrawing = useUI((s) => s.setDrawing)
  const openDay = useUI((s) => s.openDay)
  const [settings, setSettings] = useState(false)
  const months = useMemo(() => monthRange(), [])
  const scroller = useRef<HTMLDivElement>(null)

  const jumpToToday = (smooth: boolean) => {
    const el = scroller.current?.querySelector<HTMLElement>(`[data-month="${ym(new Date())}"]`)
    el?.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' })
  }

  useEffect(() => {
    jumpToToday(false)
  }, [])

  return (
    <>
      <header className="topbar">
        <div className="tabs" role="tablist">
          {(['calendar', 'food'] as const).map((l) => (
            <button
              key={l}
              role="tab"
              aria-selected={layer === l}
              className={'tab' + (layer === l ? ' on' : '')}
              onClick={() => setLayer(l)}
            >
              {l === 'calendar' ? 'Calendar' : 'Food'}
            </button>
          ))}
        </div>
        <button className="chip" onClick={() => jumpToToday(true)}>
          Today
        </button>
        <button className="iconbtn" aria-label="Settings" onClick={() => setSettings(true)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="5" cy="12" r="1.6" />
            <circle cx="12" cy="12" r="1.6" />
            <circle cx="19" cy="12" r="1.6" />
          </svg>
        </button>
      </header>

      <main ref={scroller} className={'months' + (drawing ? ' locked' : '')}>
        {months.map((m) => (
          <Month key={ym(m)} month={m} />
        ))}
      </main>

      {drawing ? (
        <DrawToolbar />
      ) : (
        <button className="fab" aria-label="Draw" onClick={() => setDrawing(true)}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 20l1.2-4.6L15.8 4.8a2 2 0 0 1 2.8 0l.6.6a2 2 0 0 1 0 2.8L8.6 18.8z" />
            <path d="M13.5 7l3.5 3.5" />
          </svg>
        </button>
      )}

      {openDay && <DaySheet date={openDay} />}
      {settings && <SettingsSheet onClose={() => setSettings(false)} />}
    </>
  )
}
