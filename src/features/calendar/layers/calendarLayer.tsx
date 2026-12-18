import { useUI } from '../../../app/uiStore'
import { addEntry, deleteEntry, entriesBetween, useEntriesForDay } from '../../../data/entries'
import type { DateKey } from '../../../data/db'
import { todosDueBetween, useTodosDueOn } from '../../../data/todos'
import { TodoItemView } from '../../todo/TodoItemView'
import { QuickAdd } from '../../../ui/QuickAdd'
import type { CalendarLayer, CellLine, DaySummary } from './types'

/** Notes for a day, plus the to-do tasks dated that day (tickable from the day sheet). */
export const calendarLayer: CalendarLayer = {
  id: 'calendar',
  label: 'Calendar',
  async loadMonth(first, last) {
    const [entries, todos] = await Promise.all([entriesBetween(first, last), todosDueBetween(first, last)])
    const days = new Map<DateKey, DaySummary>()
    const add = (date: DateKey, line: CellLine) => {
      const day = days.get(date) ?? { lines: [] }
      day.lines.push(line)
      days.set(date, day)
    }
    for (const e of entries) add(e.date, { id: e.id, text: e.text, tone: 'memory' })
    for (const t of todos) add(t.due!, { id: t.id, text: t.text, tone: t.done ? 'done' : 'plan' })
    return days
  },
  DayEditor: EntriesEditor,
}

function EntriesEditor({ date }: { date: DateKey }) {
  const entries = useEntriesForDay(date)
  const todos = useTodosDueOn(date)
  return (
    <div className="block">
      <QuickAdd
        id="entry-text"
        label="Note for this day"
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
      {todos && todos.length > 0 && (
        <ul className="todo-list">
          {todos.map((t) => (
            <TodoItemView key={t.id} todo={t} editing={false} showDue={false} />
          ))}
        </ul>
      )}
    </div>
  )
}
