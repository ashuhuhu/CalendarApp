import { useState } from 'react'
import { useUI } from '../../../app/uiStore'
import type { DateKey } from '../../../data/db'
import { addEntry, entriesBetween, useEntriesForDay } from '../../../data/entries'
import { eventColorMap, useEventColorMap } from '../../../data/eventColors'
import { linkedEventsBetween, useLinkedEventsOn } from '../../../data/linkedEvents'
import { todosDueBetween, useTodosDueOn } from '../../../data/todos'
import { ColorDots } from '../../../ui/ColorDots'
import { QuickAdd } from '../../../ui/QuickAdd'
import { seriesIdOf } from '../../linked-calendar/occurrences'
import { lastNoteColor, NOTE_COLORS, rememberNoteColor } from '../../notes/noteColors'
import { NoteTimingFields, type NoteTiming } from '../../notes/NoteTimingFields'
import { byTimeThenAdded, coversDay, noteDays, tileText } from '../../notes/noteTiming'
import { TodoItemView } from '../../todo/TodoItemView'
import { EventCard, NoteCard } from '../DayCards'
import type { CalendarLayer, CellLine, DaySummary } from './types'

/** Notes for a day, plus events from the linked iPhone calendar (read-only) and to-do tasks dated that day. */
export const calendarLayer: CalendarLayer = {
  id: 'calendar',
  label: 'Calendar',
  async loadMonth(first, last) {
    const [events, eventColors, entries, todos] = await Promise.all([
      linkedEventsBetween(first, last),
      eventColorMap(),
      entriesBetween(first, last),
      todosDueBetween(first, last),
    ])
    const days = new Map<DateKey, DaySummary>()
    const add = (date: DateKey, line: CellLine) => {
      const day = days.get(date) ?? { lines: [] }
      day.lines.push(line)
      days.set(date, day)
    }
    for (const ev of events)
      add(ev.date, { id: ev.id, text: ev.title, tone: 'event', color: eventColors.get(seriesIdOf(ev.id)) })
    for (const e of [...entries].sort(byTimeThenAdded))
      for (const day of noteDays(e, first, last))
        add(day.date, { id: e.id, text: tileText(e, day), tone: 'memory', color: e.color })
    for (const t of todos) add(t.due!, { id: t.id, text: t.text, tone: t.done ? 'done' : 'plan' })
    return days
  },
  DayEditor: EntriesEditor,
}

function EntriesEditor({ date }: { date: DateKey }) {
  const entries = useEntriesForDay(date)
    ?.filter((e) => coversDay(e, date))
    .sort(byTimeThenAdded)
  const todos = useTodosDueOn(date)
  const events = useLinkedEventsOn(date)
  const eventColors = useEventColorMap()
  const [color, setColor] = useState(lastNoteColor)
  const [timing, setTiming] = useState<NoteTiming>({})
  return (
    <div className="block">
      {(!!entries?.length || !!todos?.length || !!events?.length) && (
        <ul className="entries">
          {events?.map((ev) => (
            <EventCard key={ev.id} event={ev} color={eventColors?.get(seriesIdOf(ev.id))} />
          ))}
          {entries?.map((en) => (
            <NoteCard key={en.id} note={en} />
          ))}
          {todos?.map((t) => (
            <TodoItemView key={t.id} todo={t} showDue={false} />
          ))}
        </ul>
      )}
      <ColorDots colors={NOTE_COLORS} value={color} onChange={setColor} label="Colour for the new note" />
      <NoteTimingFields date={date} value={timing} onChange={setTiming} />
      <QuickAdd
        id="entry-text"
        label="Note for this day"
        onAdd={(text) => {
          addEntry({ date, text, color, ...timing })
          rememberNoteColor(color)
          useUI.getState().setOpenDay(null) // Straight back to the calendar, with the note in its square.
        }}
      />
    </div>
  )
}
