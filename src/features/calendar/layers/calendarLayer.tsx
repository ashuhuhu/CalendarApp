import { useUI } from '../../../app/uiStore'
import { addEntry, deleteEntry, entriesBetween, useEntriesForDay } from '../../../data/entries'
import type { DateKey } from '../../../data/db'
import { linkedEventsBetween, useLinkedEventsOn } from '../../../data/linkedEvents'
import { todosDueBetween, useTodosDueOn } from '../../../data/todos'
import { TodoItemView } from '../../todo/TodoItemView'
import { QuickAdd } from '../../../ui/QuickAdd'
import { SwipeRow } from '../../../ui/SwipeRow'
import type { CalendarLayer, CellLine, DaySummary } from './types'

/** Notes for a day, plus events from the linked iPhone calendar (read-only) and to-do tasks dated that day. */
export const calendarLayer: CalendarLayer = {
  id: 'calendar',
  label: 'Calendar',
  async loadMonth(first, last) {
    const [events, entries, todos] = await Promise.all([
      linkedEventsBetween(first, last),
      entriesBetween(first, last),
      todosDueBetween(first, last),
    ])
    const days = new Map<DateKey, DaySummary>()
    const add = (date: DateKey, line: CellLine) => {
      const day = days.get(date) ?? { lines: [] }
      day.lines.push(line)
      days.set(date, day)
    }
    for (const ev of events) add(ev.date, { id: ev.id, text: ev.title, tone: 'event' })
    for (const e of entries) add(e.date, { id: e.id, text: e.text, tone: 'memory' })
    for (const t of todos) add(t.due!, { id: t.id, text: t.text, tone: t.done ? 'done' : 'plan' })
    return days
  },
  DayEditor: EntriesEditor,
}

function EntriesEditor({ date }: { date: DateKey }) {
  const entries = useEntriesForDay(date)
  const todos = useTodosDueOn(date)
  const events = useLinkedEventsOn(date)
  return (
    <div className="block">
      {(!!entries?.length || !!todos?.length || !!events?.length) && (
        <ul className="entries">
          {events?.map((ev) => (
            <li key={ev.id} className="event">
              <span className="time">{ev.time ?? 'All day'}</span>
              <span className="entry-text">{ev.title}</span>
            </li>
          ))}
          {entries?.map((en) => (
            <SwipeRow key={en.id} className="entry" onDelete={() => deleteEntry(en.id)}>
              <span className="entry-text">{en.text}</span>
            </SwipeRow>
          ))}
          {todos?.map((t) => (
            <TodoItemView key={t.id} todo={t} showDue={false} />
          ))}
        </ul>
      )}
      <QuickAdd
        id="entry-text"
        label="Note for this day"
        onAdd={(text) => {
          addEntry(date, text)
          useUI.getState().setOpenDay(null) // Straight back to the calendar, with the note in its square.
        }}
      />
    </div>
  )
}
