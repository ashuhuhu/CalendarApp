import { format } from 'date-fns'
import { useUI } from '../../app/uiStore'
import type { DateKey } from '../../data/db'
import { fromDateKey } from '../../lib/dates'
import { Sheet } from '../../ui/Sheet'
import { getLayer } from './layers'
import { PhotoStrip } from './PhotoStrip'
import { TintPicker } from './TintPicker'

/** The sheet for one day: tint, the active layer's editor, and photos. */
export function DaySheet({ date }: { date: DateKey }) {
  const layer = getLayer(useUI((s) => s.layer))
  const close = () => useUI.getState().setOpenDay(null)
  const d = fromDateKey(date)
  const { DayEditor } = layer

  return (
    <Sheet onClose={close} label={format(d, 'EEEE d MMMM')}>
      <div className="sheet-head">
        <div>
          <div className="sheet-kicker">{format(d, 'EEEE')}</div>
          <h3 className="sheet-title">{format(d, 'd MMMM')}</h3>
        </div>
        <span className="layer-pill">{layer.label}</span>
      </div>
      <TintPicker date={date} layer={layer.id} />
      <DayEditor date={date} />
      <PhotoStrip date={date} layer={layer.id} />
    </Sheet>
  )
}
