import { useEffect, useMemo, useRef, useState } from 'react'
import { useUI } from '../../app/uiStore'
import { monthRange, toMonthKey } from '../../lib/dates'
import { Tabs } from '../../ui/Tabs'
import { DrawToolbar } from '../drawing/DrawToolbar'
import { useDrawing } from '../drawing/drawingStore'
import { SettingsSheet } from '../settings/SettingsSheet'
import { DaySheet } from './DaySheet'
import { LAYERS } from './layers'
import { Month } from './Month'
import { PaletteIcon, PencilIcon } from '../../ui/icons'

export function CalendarPage() {
  const { layer, setLayer, openDay, setOpenDay } = useUI()
  const drawing = useDrawing((s) => s.active)
  const setDrawing = useDrawing((s) => s.setActive)
  const [settingsOpen, setSettingsOpen] = useState(false)
  const months = useMemo(() => monthRange(), [])
  const scroller = useRef<HTMLDivElement>(null)
  const [slide, setSlide] = useState<'next' | 'prev' | null>(null)

  /** Switches layer and slides the tiles' contents in from the side of the tab you moved to. */
  const switchLayer = (next: typeof layer) => {
    if (next === layer) return
    const index = (id: typeof layer) => LAYERS.findIndex((l) => l.id === id)
    setSlide(index(next) > index(layer) ? 'next' : 'prev')
    setLayer(next)
  }

  // Stop sliding once the switch has played, so months that load later while scrolling just appear.
  useEffect(() => {
    if (!slide) return
    const t = setTimeout(() => setSlide(null), 600)
    return () => clearTimeout(t)
  }, [slide, layer])

  const scrollToThisMonth = (smooth: boolean) =>
    scroller.current
      ?.querySelector(`[data-month="${toMonthKey(new Date())}"]`)
      ?.scrollIntoView({ block: 'start', behavior: smooth ? 'smooth' : 'auto' })

  useEffect(() => {
    scrollToThisMonth(false)
  }, [])

  return (
    <>
      <header className="topbar">
        <Tabs tabs={LAYERS.map((l) => ({ id: l.id, label: l.label }))} value={layer} onChange={switchLayer} />
        <button className="chip" onClick={() => scrollToThisMonth(true)}>
          Today
        </button>
        <button className="iconbtn" aria-label="Settings" onClick={() => setSettingsOpen(true)}>
          <PaletteIcon />
        </button>
      </header>

      <main ref={scroller} className={'months' + (drawing ? ' drawing' : '')} data-slide={slide ?? undefined}>
        {months.map((m) => (
          <Month key={toMonthKey(m)} month={m} />
        ))}
      </main>

      {drawing ? (
        <DrawToolbar />
      ) : (
        <button
          className="fab"
          aria-label="Draw"
          onClick={() => {
            setOpenDay(null)
            setDrawing(true)
          }}
        >
          <PencilIcon />
        </button>
      )}

      {openDay && <DaySheet date={openDay} />}
      {settingsOpen && <SettingsSheet onClose={() => setSettingsOpen(false)} />}
    </>
  )
}
