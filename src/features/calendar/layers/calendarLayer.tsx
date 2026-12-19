import { useUI } from '../../../app/uiStore'
import { useState, type CSSProperties } from 'react'
import { addEntry, deleteEntry, entriesBetween, setEntryColor, useEntriesForDay } from '../../../data/entries'
import type { DateKey, Entry } from '../../../data/db'
import { linkedEventsBetween, useLinkedEventsOn } from '../../../data/linkedEvents'
import { todosDueBetween, useTodosDueOn } from '../../../data/todos'
import { TodoItemView } from '../../todo/TodoItemView'
import { ColorDots } from '../../../ui/ColorDots'
import { QuickAdd } from '../../../ui/QuickAdd'
import { lastNoteColor, NOTE_COLORS, rememberNoteColor } from '../../notes/noteColors'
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
    for (const e of entries) add(e.date, { id: e.id, text: e.text, tone: 'memory', color: e.color })
    for (const t of todos) add(t.due!, { id: t.id, text: t.text, tone: t.done ? 'done' : 'plan' })
    return days
  },
  DayEditor: EntriesEditor,
}

function EntriesEditor({ date }: { date: DateKey }) {
  const entries = useEntriesForDay(date)
  const todos = useTodosDueOn(date)
  const events = useLinkedEventsOn(date)
  const [color, setColor] = useState(lastNoteColor)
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
            <NoteCard key={en.id} note={en} />
          ))}
          {todos?.map((t) => (
            <TodoItemView key={t.id} todo={t} showDue={false} />
          ))}
        </ul>
      )}
      <ColorDots colors={NOTE_COLORS} value={color} onChange={setColor} label="Colour for the new note" />
      <QuickAdd
        id="entry-text"
        label="Note for this day"
        onAdd={(text) => {
          addEntry(date, text, color)
          rememberNoteColor(color)
          useUI.getState().setOpenDay(null) // Straight back to the calendar, with the note in its square.
        }}
      />
    </div>
  )
}

/** A saved note: tap it to recolour, swipe it to delete. */
function NoteCard({ note }: { note: Entry }) {
  const [recolouring, setRecolouring] = useState(false)
  return (
    <SwipeRow
      className={'entry' + (note.color ? ' tinted' : '')}
      style={note.color ? ({ '--note-tint': note.color } as CSSProperties) : undefined}
      onDelete={() => deleteEntry(note.id)}
    >
      <button type="button" className="entry-text plain" onClick={() => setRecolouring((r) => !r)}>
        {note.text}
      </button>
      {recolouring && (
        <div className="entry-colors">
          <ColorDots
            colors={NOTE_COLORS}
            value={note.color}
            onChange={(c) => {
              setEntryColor(note.id, c)
              setRecolouring(false)
            }}
            label="Note colour"
          />
        </div>
      )}
    </SwipeRow>
  )
}
