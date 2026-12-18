import { useUI } from '../../../app/uiStore'
import { addEntry, deleteEntry, entriesBetween, useEntriesForDay } from '../../../data/entries'
import type { DateKey } from '../../../data/db'
import { QuickAdd } from '../../../ui/QuickAdd'
import type { CalendarLayer, DaySummary } from './types'

/** Anything you want to remember or plan for a day, as short handwritten notes. */
export const calendarLayer: CalendarLayer = {
  id: 'calendar',
  label: 'Calendar',
  async loadMonth(first, last) {
    const days = new Map<DateKey, DaySummary>()
    for (const e of await entriesBetween(first, last)) {
      const day = days.get(e.date) ?? { lines: [] }
      day.lines.push({ id: e.id, text: e.text, tone: 'memory' })
      days.set(e.date, day)
    }
    return days
  },
  DayEditor: EntriesEditor,
}

function EntriesEditor({ date }: { date: DateKey }) {
  const entries = useEntriesForDay(date)
  return (
    <div className="block">
      <QuickAdd
        id="entry-text"
        placeholder="Add something to this day…"
        onAdd={(text) => {
          addEntry(date, text)
          useUI.getState().setOpenDay(null) // Straight back to the calendar, with the note in its square.
        }}
      />
      <ul className="entries">
        {entries?.map((en) => (
          <li key={en.id} className="entry">
            <span className="entry-text">{en.text}</span>
            <button className="x" aria-label="Delete" onClick={() => deleteEntry(en.id)}>
              ×
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
